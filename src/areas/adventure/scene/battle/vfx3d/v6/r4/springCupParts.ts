// Parts of the R4 v6_047 "Suối Nguồn Sự Sống" rebuild: a tube of water laid along a curve (thick at the root, thin at the end,
// revealed or cut from either end through its draw range), a flower cup of six thin hollow petals (lathe sectors painted white and
// pink in two tones, a pale rim, a small sheet of water in its hollow) and a veil of water shaped like a bell (a thin lathe, only
// its rim and bands of light are drawn, the middle stays clear). Pure functions of what they are given.
import * as THREE from 'three';
import type { Rgb } from '../../fxKit';
import { NOISE } from '../../glsl';
import { pool } from '../../waterParts';
import { box, overlap, petalSheet, type Box, type PetalSheet } from './emberBedParts';

type U = Record<string, { value: number }>;

export interface Tube {
  mesh: THREE.Mesh;
  /** Shows the part from share `a` to share `b` of its length (0 root, 1 end); seconds, fade, glow. */
  set(a: number, b: number, sec: number, fade: number, glow?: number): void;
}
const TUBE_VERT = `
varying vec3 vN; varying vec3 vV; varying vec2 vUv;
void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
// Clear water: the body is nearly see-through, the rim is white, bands of light run along the length.
const TUBE_FRAG = `
${NOISE}
varying vec3 vN; varying vec3 vV; varying vec2 vUv; uniform float uT, uFade, uGlow, uLen;
void main(){
  float rim=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.5);
  float f=fbm(vec2(vUv.x*uLen-uT*3.2, sin(vUv.y*6.2832)*1.4));
  float bands=smoothstep(.5,.58,f)*(1.-smoothstep(.64,.72,f));
  float a=clamp(.09+rim*.85+bands*.4,0.,1.);
  vec3 col=mix(vec3(.5,.84,1.),vec3(.97,1.,1.),clamp(rim*1.1+bands,0.,1.));
  col*=1.+uGlow*1.2;
  gl_FragColor=vec4(col,a*uFade);
}`;
/** Clear water along `curve`, `r(u)` its radius at share `u`, `segs` steps long, `radial` round, `len` bands along its length. */
export function waterTube(root: THREE.Object3D, curve: THREE.Curve<THREE.Vector3>, segs: number, radial: number, r: (u: number) => number, len = 4): Tube {
  const geo = new THREE.TubeGeometry(curve, segs, 1, radial, false);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const c = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    curve.getPointAt(i / segs, c);
    const k = r(i / segs);
    for (let j = 0; j <= radial; j++) {
      const v = i * (radial + 1) + j;
      pos.setXYZ(v, c.x + (pos.getX(v) - c.x) * k, c.y + (pos.getY(v) - c.y) * k, c.z + (pos.getZ(v) - c.z) * k);
    }
  }
  geo.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uFade: { value: 0 }, uGlow: { value: 0 }, uLen: { value: len } }, vertexShader: TUBE_VERT, fragmentShader: TUBE_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const u = mat.uniforms as U;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  root.add(mesh);
  const per = radial * 6;
  return {
    mesh,
    set(a, b, sec, fade, glow = 0) {
      const i0 = Math.max(0, Math.floor(a * segs));
      const i1 = Math.min(segs, Math.ceil(b * segs));
      mesh.visible = fade > 0.01 && i1 > i0;
      geo.setDrawRange(i0 * per, (i1 - i0) * per);
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uGlow!.value = glow;
    },
  };
}

/** Cup profile (radius, height) of one petal, root to lip, for a cup one unit tall. */
const PROFILE: readonly (readonly [number, number])[] = [[0.08, 0], [0.3, 0.12], [0.5, 0.38], [0.62, 0.7], [0.66, 1]];
const SIDE = 6;

export interface Cup {
  g: THREE.Group;
  petals: PetalSheet[];
  /** Fade; `fill` 0..1 the water level in it; `tone` 0 white-pink, 1 a closed green bud; seconds. */
  set(fade: number, fill: number, tone: number, sec: number): void;
}
const OUT_PINK: Rgb = [0.98, 0.66, 0.78];
const IN_WHITE: Rgb = [1, 0.9, 0.93];
const OUT_BUD: Rgb = [0.26, 0.56, 0.22];
const IN_BUD: Rgb = [0.5, 0.8, 0.34];
/** A flower cup one unit tall at the group's origin, opening upward (tip the group toward the camera to see into it). */
export function flowerCup(root: THREE.Object3D, seed: number, size: number): Cup {
  const g = new THREE.Group();
  root.add(g);
  const pts = PROFILE.map(([r, y]) => new THREE.Vector2(r, y));
  const curve = new THREE.SplineCurve(pts);
  const span = ((Math.PI * 2) / SIDE) * 1.22;
  const petals = Array.from({ length: SIDE }, (_, k) => {
    const geo = new THREE.LatheGeometry(curve.getPoints(14), 10, (k / SIDE) * Math.PI * 2 - span / 2, span);
    // The outer face is the lathe's front face: pink outside, white inside.
    const p = petalSheet(g, geo, OUT_PINK, IN_WHITE, seed * 6 + k);
    p.mesh.renderOrder = 6;
    return p;
  });
  const water = pool(g, 1, 1);
  water.mesh.renderOrder = 6;
  const tones = petals.map((p) => (p.mesh.material as THREE.ShaderMaterial).uniforms as Record<string, { value: THREE.Vector3 }>);
  g.scale.setScalar(size);
  return {
    g,
    petals,
    set(fade, fill, tone, sec) {
      g.visible = fade > 0.01;
      petals.forEach((p, k) => {
        p.set(fade, 0, 0.09, 0, sec);
        tones[k]!.uIn!.value.set(...lerp(OUT_PINK, OUT_BUD, tone));
        tones[k]!.uOut!.value.set(...lerp(IN_WHITE, IN_BUD, tone));
      });
      const y = 0.18 + 0.6 * fill;
      water.mesh.position.y = y;
      const r = 2 * (0.26 + 0.28 * Math.min(1, fill * 1.3));
      water.mesh.scale.set(r, r, 1);
      water.set(fill > 0.02 ? 0.95 : 0, sec, 0.7 * fade * (1 - tone) * Math.min(1, fill * 4));
    },
  };
}
const lerp = (a: Rgb, b: Rgb, t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const VEIL_VERT = `
varying vec3 vN; varying vec3 vV; varying vec2 vUv;
void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
const VEIL_FRAG = `
${NOISE}
varying vec3 vN; varying vec3 vV; varying vec2 vUv; uniform float uT, uFade, uGrow, uBreak;
void main(){
  // Drawn from the top down as it closes (uv.y 1 at the top); breaks up into holes as it dissolves.
  float y=vUv.y;
  float edge=1.-uGrow*1.08+.05*sin(vUv.x*37.+uT*6.);
  if(y<edge) discard;
  float n=fbm(vec2(vUv.x*14.,y*5.-uT*2.));
  if(n<uBreak*1.1-.05) discard;
  float rim=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);
  float bands=smoothstep(.55,.62,fbm(vec2(vUv.x*9.,y*3.+uT*2.4)))*(1.-smoothstep(.68,.76,fbm(vec2(vUv.x*9.,y*3.+uT*2.4))));
  float front=smoothstep(edge,edge+.05,y)*(1.-smoothstep(edge+.05,edge+.14,y));
  float a=clamp(rim*.95+bands*.35+front*.6+.04,0.,1.);
  vec3 col=mix(vec3(.55,.85,1.),vec3(.97,1.,1.),clamp(rim+bands+front,0.,1.));
  gl_FragColor=vec4(col*1.08,a*uFade);
}`;
/** Bell profile (radius, height) of the veil for a bell one unit tall: wide at the feet, narrow at the top. */
const BELL: readonly (readonly [number, number])[] = [[0.62, 0], [0.6, 0.12], [0.52, 0.42], [0.4, 0.72], [0.26, 0.94], [0.2, 1]];
export interface Veil {
  mesh: THREE.Mesh;
  /** Closed share 0..1 (from the top down), seconds, fade, break-up 0..1. */
  set(grow: number, sec: number, fade: number, brk: number): void;
}
/** A veil of water hanging like a bell, `w` wide (its foot) and `hgt` tall, standing at its group origin. */
export function waterVeil(root: THREE.Object3D, w: number, hgt: number): Veil {
  const curve = new THREE.SplineCurve(BELL.map(([r, y]) => new THREE.Vector2(r, y)));
  const geo = new THREE.LatheGeometry(curve.getPoints(24), 40);
  const mat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uFade: { value: 0 }, uGrow: { value: 0 }, uBreak: { value: 0 } }, vertexShader: VEIL_VERT, fragmentShader: VEIL_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(w / 1.24, hgt, w / 1.24);
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  root.add(mesh);
  const u = mat.uniforms as U;
  return {
    mesh,
    set(grow, sec, fade, brk) {
      mesh.visible = fade > 0.01 && grow > 0.01;
      u.uGrow!.value = grow;
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uBreak!.value = brk;
    },
  };
}

/**
 * Where each ally's cup hangs (its foot, world): behind and above that ally, its foot clear above the head and to one side, the cups (`size` tall) kept
 * off every unit's body (`bodies`: allies and others), off each other and inside the frame. Every combination of a few candidates
 * per ally is scored through the stage camera; the nearest to straight behind-above wins a tie.
 */
export function placeCups(allies: readonly THREE.Vector3[], others: readonly THREE.Vector3[], T: number, size: number) {
  const bodies = [...allies, ...others].map((f) => box(f.x, 0.52 * T, f.z, 0.3 * T, 0.55 * T));
  const cands = allies.map((a) => {
    const out: { at: THREE.Vector3; fl: Box; cost: number }[] = [];
    for (const dx of [-0.5, 0.5, -0.8, 0.8]) {
      for (const y of [1.2, 1.35, 1.5]) {
        for (const dz of [-0.35, -1.0]) {
          const at = new THREE.Vector3(a.x + dx * T, y * T, a.z + dz);
          const fl = box(at.x, at.y + 0.5 * size, at.z, 0.7 * size, 0.55 * size);
          let c = 0;
          for (const b of bodies) c += overlap(fl, b) * 40;
          c += (Math.max(0, fl.cx + fl.hx - 0.97) + Math.max(0, fl.hx - fl.cx - 0.97) + Math.max(0, fl.cy + fl.hy - 0.74) + Math.max(0, fl.hy - fl.cy - 0.74)) * 30;
          c += Math.abs(dx) * 0.05 + (y - 1.2) * 0.03 - dz * 0.01;
          out.push({ at, fl, cost: c });
        }
      }
    }
    return out;
  });
  let best = Infinity;
  let pick: number[] = cands.map(() => 0);
  const cur: number[] = [];
  const walk = (i: number, sum: number) => {
    if (sum >= best) return;
    if (i === cands.length) {
      best = sum;
      pick = cur.slice();
      return;
    }
    cands[i]!.forEach((c, k) => {
      let s = sum + c.cost;
      for (let j = 0; j < i; j++) s += overlap(c.fl, cands[j]![cur[j]!]!.fl) * 25;
      cur[i] = k;
      walk(i + 1, s);
    });
  };
  if (cands.length <= 3) walk(0, 0);
  return cands.map((c, i) => (cands.length <= 3 ? c[pick[i]!]! : c.reduce((b, x) => (x.cost < b.cost ? x : b))).at);
}
