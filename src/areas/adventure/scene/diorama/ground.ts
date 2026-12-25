// The diorama's ground (G0): a height-field mesh over the area and its forest margin, built from the tile grid (field.ts), lit by
// Three's own lights and shadows; its colour is painted once per area (groundPaint.ts) and looked up per pixel, with the cliff faces
// (steep slopes turn to stone) and the drifting cloud shadows live on top. It is cut into chunks so the camera skips the far woods.
import * as THREE from 'three';
import { GLSL_NOISE } from './noise';
import { DECK_TOP, type Deck } from './decks';
import { MARGIN, RES, heightAt, mossAt, weightsAt, type Grid } from './field';
import { paintGround } from './groundPaint';
import { plankTexture, softRectTexture } from './textures';

export interface GroundUniforms {
  uTime: { value: number };
  uCloud: { value: number };
  /** The party on screen (device px) and the radius of the see-through circle: the ground in it is never left in shadow. */
  uSee: { value: THREE.Vector3 };
  /** 1 at night: the dirt paths keep their warm brown under the blue moon (a light of their own hue, as bright as the moon's). */
  uNight: { value: number };
  /** 0–1, how far the night floors of open ground and paths are raised (a dark map keeps them readable well past the lantern). */
  uLift: { value: number };
  /** 1 with the wind on, 0 when motion is reduced: gusts that run over the open grass as soft light and shade. */
  uBreeze: { value: number };
  /** Colour of the light the ground is lifted with under the see-through crowns: the colour of the sun of the hour (a white lift made a pale disc at golden hour). */
  uSeeTint: { value: THREE.Color };
  /** The corruption's ink round a centre: x, z (tiles) and radius (0 = none): the ground greys toward it and ink crawls out of it. */
  uInk: { value: THREE.Vector3 };
  /** 0–1, how far the open grass is drained toward a cold blue-grey (a marsh). */
  uChill: { value: number };
}

/** Sets the ground's light of the hour: the clouds, the night floors, the breeze (off with the wind) and the tint of the see-through lift. */
export function setGroundMood(u: GroundUniforms, time: 'day' | 'golden' | 'night', wind: boolean, nightLift: number) {
  u.uCloud.value = time === 'night' ? 0.06 : 0.16;
  u.uNight.value = time === 'night' ? 1 : 0;
  u.uLift.value = nightLift;
  u.uBreeze.value = wind ? 1 : 0;
  u.uSeeTint.value.set(time === 'golden' ? 0xffc890 : 0xffffff);
}

export function buildGround(renderer: THREE.WebGLRenderer, g: Grid, grass: THREE.Texture | null, quality: 'full' | 'light', uniforms: GroundUniforms, pathTone = 0): THREE.Group {
  const w = g.W * RES;
  const h = g.H * RES;
  const geo = new THREE.PlaneGeometry(g.W, g.H, w, h);
  geo.rotateX(-Math.PI / 2);
  // Plane centred at 0: move it so x, z are area tile coordinates (the margin goes negative).
  geo.translate(g.W / 2 - MARGIN, 0, g.H / 2 - MARGIN);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const splat = new Float32Array(pos.count * 4);
  const moss = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i += 1) {
    const u = pos.getX(i);
    const v = pos.getZ(i);
    pos.setY(i, heightAt(g, u, v));
    const s = weightsAt(g, u, v);
    splat.set(s, i * 4);
    moss[i] = mossAt(g, u, v);
  }
  geo.setAttribute('aSplat', new THREE.BufferAttribute(splat, 4));
  geo.setAttribute('aMoss', new THREE.BufferAttribute(moss, 1));
  geo.computeVertexNormals();
  const painted = paintGround(renderer, geo, g, grass, quality, pathTone);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  mat.addEventListener('dispose', () => painted.dispose());
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.tPaint = { value: painted.texture };
    sh.uniforms.uSize = { value: new THREE.Vector2(g.W, g.H) };
    sh.uniforms.uTime = uniforms.uTime;
    sh.uniforms.uCloud = uniforms.uCloud;
    sh.uniforms.uSee = uniforms.uSee;
    sh.uniforms.uNight = uniforms.uNight;
    sh.uniforms.uLift = uniforms.uLift;
    sh.uniforms.uBreeze = uniforms.uBreeze;
    sh.uniforms.uSeeTint = uniforms.uSeeTint;
    sh.uniforms.uInk = uniforms.uInk;
    sh.uniforms.uChill = uniforms.uChill;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aSplat;\nvarying vec3 vGW;\nvarying vec3 vGN;\nvarying float vPath;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvGN = normalize(mat3(modelMatrix) * objectNormal);\nvPath = aSplat.x;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D tPaint; uniform vec2 uSize; uniform float uTime; uniform float uCloud; uniform vec3 uSee; uniform float uNight; uniform float uLift; uniform float uBreeze; uniform vec3 uSeeTint; uniform vec3 uInk; uniform float uChill;
varying vec3 vGW; varying vec3 vGN; varying float vPath;
${GLSL_NOISE}
vec3 srgb(vec3 c){ return pow(c, vec3(2.2)); }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `// Gusts over the grass: a travelling band of light (the front the trees lean to) with a finer sheen moving faster inside it, so open ground
// is never still in a frame 0.1 s later. Gentle (a few percent) and weaker on the dirt paths.
if (uBreeze > 0. && vGN.y > .9) {
  float band = sin(wp.x * .55 + wp.y * .25 - uTime * 2.2);
  float sheen = dNoise(wp * 1.6 + vec2(uTime * 1.7, uTime * .6));
  outgoingLight *= 1. + uBreeze * (1. - .7 * smoothstep(.3, .62, vPath)) * (.05 * band * smoothstep(-.3, 1., band) + .1 * (sheen - .5));
}
// Under the crowns the party is seen through, the ground it reveals is lit like the open ground, with a soft edge (no dark disc).
outgoingLight = max(outgoingLight, diffuseColor.rgb * uSeeTint * (.8 * seeLift));
// At night a dirt path is lit by a light of its own warm hue, as bright as the moon and the lantern there (with a floor), so it stays a
// dark warm brown a step lighter than the grass, instead of the flat grey-blue the moon makes of it.
if (uNight > 0.) {
  // The moon on open ground: never darker than a dim cool fraction of its own colour, so clearings read well away from the lantern.
  outgoingLight = max(outgoingLight, diffuseColor.rgb * vec3(.72, .86, 1.1) * ((.2 + .28 * uLift) * uNight));
  float pathK = smoothstep(.3, .62, vPath) * step(.9, vGN.y) * uNight;
  vec3 lw = vec3(.2126, .7152, .0722);
  float lit = dot(outgoingLight, lw) / max(1e-3, dot(diffuseColor.rgb, lw));
  outgoingLight = mix(outgoingLight, diffuseColor.rgb * max(lit * 1.15, .27 + .26 * uLift) * vec3(1.08, .94, .76), pathK);
}
#include <opaque_fragment>`,
      )
      .replace(
        '#include <map_fragment>',
        `vec2 wp = vGW.xz;
vec3 col = texture2D(tPaint, (wp + ${MARGIN}.) / uSize).rgb;
// In the see-through circle the dark forest floor is shown as leafy grass, so it is no dark disc round the party.
float seeLift = uSee.z > 0. ? 1. - smoothstep(uSee.z * .5, uSee.z * 1.25, distance(gl_FragCoord.xy, uSee.xy)) : 0.;
col = mix(col, max(col, srgb(vec3(.38, .54, .26)) * (.8 + .4 * dFbm(wp * 1.3))), seeLift);
// Cliff faces show the stone: strata, vertical cracks, dark at the foot, a grass lip on top (only where the ground is steep).
if (vGN.y < .9) {
  float steep = 1. - smoothstep(.45, .8, vGN.y);
  float strata = .8 + .2 * smoothstep(.3, .7, dNoise(vec2(wp.x * .6 + wp.y * .4, vGW.y * 5.)));
  float crack = smoothstep(.75, .9, dNoise(vec2((wp.x + wp.y) * 3.5, vGW.y * .8)));
  vec3 face = mix(srgb(vec3(.6, .53, .45)), srgb(vec3(.72, .66, .57)), dFbm(vec2(wp.x + wp.y, vGW.y * 2.5) * 1.5)) * strata * (1. - crack * .35);
  face *= .62 + .38 * smoothstep(.0, .9, vGW.y);
  col = mix(col, face, steep);
  col = mix(col, srgb(vec3(.5, .7, .3)), smoothstep(.62, .78, vGN.y) * (1. - smoothstep(.78, .9, vGN.y)) * step(.5, vGW.y) * .6);
}
// Corruption: the ground greys (violet cast) toward the dead tree, and black ink with a purple rim crawls out of its foot: a noisy
// edge that tendrils out along the angle and breathes on a 3 s pulse, thin where a path runs.
if (uInk.z > 0. && vGN.y > .9) {
  vec2 dv = wp - uInk.xy;
  float dist = length(dv);
  float lum = dot(col, vec3(.2126, .7152, .0722));
  float grey = .3 + .4 * (1. - smoothstep(1.5, uInk.z * 2.4, dist));
  col = mix(col, vec3(lum) * vec3(.86, .78, .98) * .9, grey);
  float pulse = .5 + .5 * sin(uTime * 2.0944);
  vec2 dir = dv / max(dist, .001);
  float reach = uInk.z * (.5 + .55 * dFbm(dir * 1.7 + 4.)) * (.94 + .1 * pulse);
  float field = reach - dist + (dFbm(wp * 2.2 + vec2(uTime * .05, -uTime * .035)) - .5) * 1.6;
  float pathK = smoothstep(.3, .62, vPath) * .8;
  float core = smoothstep(.05, .6, field) * (1. - pathK);
  float rim = smoothstep(-.5, .12, field) * (1. - smoothstep(.12, .7, field)) * (1. - pathK * .9);
  float mottle = .88 + .12 * dNoise(wp * 5.);
  col = mix(col, srgb(vec3(.08, .04, .11)) * (.7 + .6 * mottle), core * .95 * mottle);
  col = mix(col, srgb(vec3(.48, .3, .7)) * (.85 + .3 * pulse), rim * .95);
}
// A cold marsh: the open grass drains toward a blue-grey (less on the dirt paths, which keep their own colour).
if (uChill > 0. && vGN.y > .9) {
  float lc = dot(col, vec3(.2126, .7152, .0722));
  col = mix(col, lc * vec3(.8, 1., 1.14), uChill * (1. - .5 * smoothstep(.3, .62, vPath)));
}
// Drifting cloud shadows.
float cl = smoothstep(.56, .74, dFbm(wp * .045 + vec2(uTime * .006, uTime * .004)));
col *= 1. - uCloud * cl;
diffuseColor.rgb *= col;`,
      );
  };
  return chunkGround(geo, mat, w, h);
}

/** Tiles per side of a ground chunk: each chunk is culled by the camera on its own. */
const GROUND_CHUNK = 12;

/** The ground as chunks sharing one vertex buffer (each with its own index range and bounds), so the off-screen woods cost nothing. */
function chunkGround(geo: THREE.PlaneGeometry, mat: THREE.Material, w: number, h: number): THREE.Group {
  const group = new THREE.Group();
  const src = geo.index!.array;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const step = GROUND_CHUNK * RES;
  for (let y0 = 0; y0 < h; y0 += step)
    for (let x0 = 0; x0 < w; x0 += step) {
      const x1 = Math.min(w, x0 + step);
      const y1 = Math.min(h, y0 + step);
      const idx: number[] = [];
      for (let y = y0; y < y1; y += 1) for (let i = (y * w + x0) * 6; i < (y * w + x1) * 6; i += 1) idx.push(src[i]!);
      const part = new THREE.BufferGeometry();
      part.setAttribute('position', pos);
      part.setAttribute('normal', geo.attributes.normal!);
      part.setAttribute('uv', geo.attributes.uv!);
      part.setAttribute('aSplat', geo.attributes.aSplat!);
      part.setAttribute('aMoss', geo.attributes.aMoss!);
      part.setIndex(idx);
      const box = new THREE.Box3();
      const p = new THREE.Vector3();
      for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) box.expandByPoint(p.fromBufferAttribute(pos, y * (w + 1) + x));
      part.boundingBox = box;
      part.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const mesh = new THREE.Mesh(part, mat);
      mesh.receiveShadow = true;
      group.add(mesh);
    }
  return group;
}

/**
 * One straight deck per group of bridge tiles (its bounding box: today's grids paint bridges with ragged edges), planks across the
 * way, a heavy side beam along each long edge, a row of piles driven into the river bed along both long sides (the posts of the rail,
 * cross-braced under the deck) with the rail beam on top, and the deck's soft shadow on the water (the water is unlit: it takes no real
 * shadow).
 * Everything is made of the code-drawn planks.
 */
export function buildBridges(decks: readonly Deck[], lift = 0): THREE.Group {
  const group = new THREE.Group();
  const planks = plankTexture();
  const wood = new THREE.MeshLambertMaterial({ color: 0x6a4428 });
  const grain = planks.clone();
  grain.repeat.set(0.25, 1);
  grain.needsUpdate = true;
  // The structure under the deck: the same planks, darker (wet and in shade).
  const under = new THREE.MeshLambertMaterial({ map: grain, color: 0x8a6e58 });
  // A pile: from the river bed up through the deck's edge to the top of the rail.
  const pile = new THREE.CylinderGeometry(0.075, 0.1, 1.55, 7).translate(0, -0.155, 0);
  const shade = new THREE.MeshBasicMaterial({ map: softRectTexture(), color: 0x06121a, transparent: true, opacity: 0.5, depthWrite: false });
  for (const { cx, cz, w, d, along } of decks) {
    const tex = planks.clone();
    tex.repeat.set(along ? w : 1, along ? 1 : d);
    if (!along) tex.rotation = Math.PI / 2;
    tex.needsUpdate = true;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(w, DECK_TOP, d), new THREE.MeshLambertMaterial({ map: tex, emissiveMap: lift ? tex : null, emissive: new THREE.Color(lift * 0.55, lift * 0.5, lift * 0.45) }));
    deck.position.set(cx, DECK_TOP / 2, cz);
    // It casts but takes no real shadow: a tree's round crown shadow lay on the planks like a black blob.
    deck.castShadow = true;
    group.add(deck);
    // The shadow on the water (drawn after it): under the whole deck, cast out north-east of it (the sun stands south-west by day), and a
    // narrow dark band under its camera side.
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shade);
    s.position.set(cx + 0.3, -0.105, cz - 0.15);
    s.scale.set(w + 0.6, 1, d + 1.5);
    s.renderOrder = 3;
    group.add(s);
    const len = along ? w : d;
    for (const side of [-1, 1]) {
      const n = Math.max(2, Math.round(len / 1.1) + 1);
      const step = len / (n - 1);
      const edge = (along ? d : w) / 2;
      const at = (k: number, out: number, y: number, m: THREE.Object3D) => m.position.set(along ? cx + k : cx + side * (edge + out), y, along ? cz + side * (edge + out) : cz + k);
      for (let i = 0; i < n; i += 1) {
        const k = -len / 2 + step * i;
        const post = new THREE.Mesh(pile, wood);
        at(k, 0.2, 0, post);
        post.castShadow = true;
        group.add(post);
        // A cross-brace from this pile down to the next, between the deck and the water (and on under it).
        if (i < n - 1) {
          const drop = 0.5;
          const brace = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(step, drop), 0.055, 0.055), under);
          at(k + step / 2, 0.2, -0.04, brace);
          const a = (i % 2 ? 1 : -1) * Math.atan2(drop, step);
          if (along) brace.rotation.z = a;
          else brace.rotation.set(a, Math.PI / 2, 0, 'YXZ');
          group.add(brace);
        }
      }
      // The heavy side beam (stringer) the planks rest on, hanging below the deck's edge down to the water.
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(along ? len + 0.2 : 0.16, 0.28, along ? 0.16 : len + 0.2), under);
      at(0, 0.03, -0.06, stringer);
      stringer.castShadow = true;
      group.add(stringer);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(along ? len : 0.09, 0.08, along ? 0.09 : len), wood);
      at(0, 0.2, 0.56, beam);
      beam.castShadow = true;
      group.add(beam);
    }
  }
  return group;
}
