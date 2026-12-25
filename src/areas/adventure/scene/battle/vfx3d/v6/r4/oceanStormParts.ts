// Pieces of v6_043 "Bão Điện Đại Dương" (R4) that are not in the shared part kits: a thunderhead sheet (the stormCloud idea with soft,
// wispy edges, a dark belly and silver-lit billow tops, so a sheet never shows a straight cut), the foam a crashing wall sheds, the
// rewind guard every pure-of-age effect with particles needs, and the closing ring of lightning round a wet foe's feet (`_plus`).
import * as THREE from 'three';
import { BOLT_HOT } from '../../stormParts';
import { forked, type Lines } from '../../lines';
import { h, type Rgb } from '../../fxKit';
import { F } from '../../atlas';
import type { Quads } from '../../quads';
import { NOISE, UV_VERT } from '../../glsl';

const HEAD_FRAG = `
${NOISE}
varying vec2 vUv; uniform float uT, uFade, uFlash, uGrow, uAspect, uSeed;
void main(){
  vec2 p=(vUv-.5)*2.;
  // Noise in the sheet's own proportions, so billows stay round instead of smeared sideways.
  vec2 w=vec2(p.x*uAspect,p.y)*.85+vec2(uSeed,uSeed*.6);
  float n=fbm(w*1.25+vec2(uT*.12,0.));
  float up=fbm((w+vec2(0.,.14))*1.25+vec2(uT*.12,0.));
  float m=fbm(w*2.9-vec2(uT*.2,uT*.05));
  // A dome with a flatter base; growing pushes its edge out, the noise eats it into billows and wisps.
  float shape=1.-length(vec2(p.x,(p.y+.22)*1.45-.28*abs(p.x)));
  float d=shape-(1.-uGrow)*.8+(n-.5)*.6+(m-.5)*.22;
  float mask=smoothstep(1.,.72,abs(p.x))*smoothstep(1.,.8,abs(p.y));
  float a=smoothstep(0.,.32,d)*mask;
  // Tones: a near-black belly, slate body, silver where a billow's top faces the sky and along the upper rim.
  float vy=clamp(p.y*.75+.5+(m-.5)*.35,0.,1.);
  vec3 col=mix(vec3(.06,.06,.13),vec3(.23,.24,.37),smoothstep(.12,.7,vy));
  float tops=clamp((n-up)*7.+.15,0.,1.)*smoothstep(.25,.85,vy);
  float rim=(1.-smoothstep(0.,.22,d))*smoothstep(.45,.9,vy);
  col=mix(col,vec3(.74,.78,.9),clamp(tops*.75+rim*.8,0.,1.));
  // Lit from inside when it fires: cool white, strongest in the belly.
  col+=vec3(.95,.92,.8)*uFlash*(.35+.65*(1.-vy))*(.4+.6*m);
  gl_FragColor=vec4(col,clamp(a*(1.08-.15*vy),0.,1.)*uFade);
}`;
/** A thunderhead sheet facing the camera (`width` × `height`): `set(sec, fade, flash, grow 0..1)`. */
export function thunderhead(root: THREE.Object3D, width: number, height: number, seed: number) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uFade: { value: 0 }, uFlash: { value: 0 }, uGrow: { value: 1 }, uAspect: { value: width / height }, uSeed: { value: seed } },
    vertexShader: UV_VERT, fragmentShader: HEAD_FRAG, transparent: true, depthWrite: false, depthTest: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.rotation.x = -0.3;
  mesh.visible = false;
  mesh.renderOrder = 2;
  root.add(mesh);
  const u = mat.uniforms as Record<string, { value: number }>;
  return {
    mesh,
    set(sec: number, fade: number, flash: number, grow: number) {
      mesh.visible = fade > 0.01;
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uFlash!.value = flash;
      u.uGrow!.value = grow;
    },
  };
}

/**
 * Keeps an effect a pure function of its age: the particle and line buffers under `root` are put back to how they were built before
 * every frame, so a hidden particle never keeps a position from an earlier frame (rewinding gives the very same picture).
 */
export function rewindGuard(root: THREE.Object3D): () => void {
  const saved: [THREE.InstancedBufferAttribute, Float32Array][] = [];
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !(o.geometry instanceof THREE.InstancedBufferGeometry)) return;
    for (const a of Object.values(o.geometry.attributes)) {
      if (a instanceof THREE.InstancedBufferAttribute && a.array instanceof Float32Array) saved.push([a, a.array.slice()]);
    }
  });
  return () => {
    for (const [a, copy] of saved) a.array.set(copy);
  };
}

const P = new THREE.Vector3();
const Q = new THREE.Vector3();
/**
 * The `_plus` mark: a ring of lightning closing round a wet foe's feet (`close` 0..1 is how much of it has run round), thick and
 * re-striking every 50 ms, fading with `fade`. Returns the next free segment of `out`.
 */
export function shackle(out: Lines, n: number, at: THREE.Vector3, rx: number, rz: number, ms: number, close: number, fade: number): number {
  if (close <= 0 || fade <= 0.01) return n;
  const parts = 12;
  const step = Math.floor(ms / 50);
  const pt = (k: number, o: THREE.Vector3) => {
    const a = (k / parts) * Math.PI * 2 + 0.4;
    return o.set(at.x + Math.cos(a) * rx * (1 + 0.06 * (h(k, step, 3) - 0.5)), 0.08 + 0.05 * h(k, step, 5), at.z + Math.sin(a) * rz);
  };
  const shown = Math.ceil(parts * Math.min(1, close));
  for (let k = 0; k < shown; k++) {
    // Two passes per arc: a hot white core and a wider gold body with a spur, so the ring reads twice as heavy as a torn shock ring.
    n = forked(out, n, pt(k, P), pt(k + 1, Q), step * 29 + k, { width: 0.14, color: BOLT_HOT, forks: 1, jag: 0.22, gain: 1.3 * fade });
    if (n < out.max) out.put(n++, P, Q, 0.07, 0.07, 1.6, 1.55, 1.3, 1.2 * fade);
  }
  return n;
}

const FOAM: Rgb = [0.92, 1, 1];
const SPRAY: Rgb = [0.55, 0.75, 1];
const C = new THREE.Vector3();
/**
 * Foam shed off a crashing wall's crest (`age` ms since its strike): `count` drops of `out` from `from`, each leaving the crest point
 * `at(u 0..1 along the crest, hash 0..1, out)` in turn, thrown a little outward on `side` and falling down beside the foe.
 */
export function shedFoam(out: Quads, from: number, count: number, age: number, seed: number, side: number, at: (u: number, hk: number, o: THREE.Vector3) => THREE.Vector3) {
  for (let k = 0; k < count; k++) {
    const j = from + k;
    const t = (age - 20 - 90 * h(k, 1, 30 + seed)) / 1000;
    const c = at((k + 0.5) / count, h(k, 2, 31 + seed), C);
    const y = c.y + 0.9 * t - 5.5 * t * t;
    if (t < 0 || t > 0.75 || y < 0.02) {
      out.hide(j);
      continue;
    }
    const f = t / 0.75;
    out.put(j, c.x + side * (0.3 + 0.5 * h(k, 4, seed)) * t, y, c.z + 0.2 * t, 0.15 + 0.07 * h(k, 5, seed), FOAM[0] + (SPRAY[0] - FOAM[0]) * f, FOAM[1] + (SPRAY[1] - FOAM[1]) * f, FOAM[2], 0.9 * (1 - f * f));
    out.stretch(j, 0, -0.5, 0);
    out.look(j, F.drop, 0, 0.5);
  }
}
