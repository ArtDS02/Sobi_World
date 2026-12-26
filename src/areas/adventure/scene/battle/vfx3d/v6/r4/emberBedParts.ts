// Parts of the R4 v6_044 "Rừng Hoa Rực Cháy" rebuild, also used by v6_047 "Suối Nguồn Sự Sống": a painted petal (a bent sheet
// whose outline is a soft oval with a noise-eaten edge, an inner and an outer tone, a pale rim and a vein; heat turns it to the fire
// ramp from the rim inward and can eat it away), and the burning bloom of 044 (a bud of standing petals on a stem tip that opens
// into a fire flower: back petals behind its flame tongues, front petals over their feet, hot heart). Pure functions of what they
// are given.
import * as THREE from 'three';
import { clamp, easeOutBack, smooth } from '../../effectParts';
import { flame, hotIron, type Flame } from '../../flameParts';
import type { Rgb } from '../../fxKit';
import { NOISE, RAMPS } from '../../glsl';

type U = Record<string, { value: number }>;

const PETAL_VERT = `
varying vec2 vUv; uniform float uCup, uCurl;
void main(){
  vUv=uv; vec3 p=position;
  // Bent on its own uv: hollowed across (a cup toward +z) and curled back along its length.
  float x=uv.x-.5, y=uv.y;
  p.z+=uCup*x*x*4.-uCurl*y*y;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const PETAL_FRAG = `
${NOISE}${RAMPS}
varying vec2 vUv; uniform float uFade, uHot, uRim, uBurn, uSeed, uT; uniform vec3 uIn, uOut;
void main(){
  float x=vUv.x-.5, y=vUv.y;
  // Half width of an oval petal, rounded at both ends, with a ragged noise edge.
  float w=.47*sqrt(max(0.,y*(.98-y)))/.49;
  float n=fbm(vec2(x*7.+uSeed, y*5.+uSeed*.7));
  float d=w-abs(x)+(n-.5)*.1-uBurn*(.55*(1.-y)+.45)*.6;
  if(d<0.) discard;
  float body=smoothstep(0.,.025,d);
  vec3 base=gl_FrontFacing ? uIn : uOut;
  // Darker at the root, lighter to the tip, a vein down the middle, a pale rim.
  vec3 col=base*(.62+.5*smoothstep(0.,.8,y));
  col*=1.-.22*smoothstep(.035,0.,abs(x))*smoothstep(.05,.3,y)*(1.-smoothstep(.75,.95,y));
  float rim=smoothstep(uRim,0.,d);
  col=mix(col,min(base*1.45+.12,vec3(1.)),rim*.75);
  // Heat creeps in from the rim: the fire ramp, white-hot at the very edge.
  float heat=uHot*clamp(rim*1.1+.35+.3*n-.25*(1.-y),0.,1.15);
  col=mix(col,fireRamp(clamp(heat,0.,1.))*(1.+smoothstep(.9,1.15,heat)*.6),smoothstep(.15,.45,heat));
  // A charred edge as it burns away.
  col=mix(col,vec3(.12,.07,.06),smoothstep(.2,.0,d)*uBurn);
  gl_FragColor=vec4(col,body*uFade);
}`;

export interface PetalSheet {
  mesh: THREE.Mesh;
  /** Fade, heat 0..1, rim width (uv), burn 0..1 (edge eaten), seconds. */
  set(fade: number, hot: number, rim: number, burn: number, sec: number): void;
  /** Bend: `cup` hollows it across, `curl` rolls the tip back (local units of its own length). */
  bend(cup: number, curl: number): void;
}
/** A petal on `geo` (uv x across, y root → tip), toned `inner` (front face) and `outer` (back face). */
export function petalSheet(root: THREE.Object3D, geo: THREE.BufferGeometry, inner: Rgb, outer: Rgb, seed: number): PetalSheet {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uFade: { value: 0 }, uHot: { value: 0 }, uRim: { value: 0.05 }, uBurn: { value: 0 }, uSeed: { value: seed * 2.3 }, uT: { value: 0 }, uCup: { value: 0 }, uCurl: { value: 0 }, uIn: { value: new THREE.Vector3(...inner) }, uOut: { value: new THREE.Vector3(...outer) } },
    vertexShader: PETAL_VERT, fragmentShader: PETAL_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  mesh.frustumCulled = false;
  root.add(mesh);
  const u = mat.uniforms as U;
  return {
    mesh,
    set(fade, hot, rim, burn, sec) {
      mesh.visible = fade > 0.01 && burn < 0.98;
      u.uFade!.value = fade;
      u.uHot!.value = hot;
      u.uRim!.value = rim;
      u.uBurn!.value = burn;
      u.uT!.value = sec;
    },
    bend(cup, curl) {
      u.uCup!.value = cup;
      u.uCurl!.value = curl;
    },
  };
}

/** A flat petal sheet: 1 × 1, its root at the origin, growing along +y. */
export function petalPlane() {
  const g = new THREE.PlaneGeometry(1, 1, 6, 10);
  g.translate(0, 0.5, 0);
  return g;
}

const GREEN_IN: Rgb = [0.5, 0.82, 0.32];
const GREEN_OUT: Rgb = [0.24, 0.55, 0.2];
/** Fan angle (0 = straight up) and back / front of every petal of the bloom; front petals are shorter and lean to the camera. */
const FAN: readonly (readonly [number, boolean])[] = [[-1.3, false], [-0.43, false], [0.43, false], [1.3, false], [-0.78, true], [0, true], [0.78, true]];

export interface Bloom {
  /** Poses it at `at` (the stem tip), petal length `L`: `open` 0..1, `hot` 0..1, `fire` flame size 0..1, `burn` per petal by index. */
  set(at: THREE.Vector3, L: number, open: number, hot: number, fire: number, rim: number, fade: number, burn: (k: number) => number, droop: number, sec: number): void;
  readonly petals: number;
}
/** The 044 bud / fire flower: seven petals, three flame tongues standing in it, a hot heart covering their feet. */
export function bloom(root: THREE.Object3D, seed: number): Bloom {
  const geo = petalPlane();
  const petals = FAN.map(([, front], k) => {
    const p = petalSheet(root, geo, GREEN_IN, GREEN_OUT, seed * 7 + k);
    p.mesh.renderOrder = front ? 7 : 5;
    return p;
  });
  const tongues: Flame[] = [0, 1, 2].map((j) => flame(root, seed * 5 + j));
  const heart = hotIron(0x3a1a0c);
  heart.mat.depthTest = false;
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), heart.mat);
  core.renderOrder = 7;
  core.visible = false;
  root.add(core);
  return {
    petals: FAN.length,
    set(at, L, open, hot, fire, rim, fade, burn, droop, sec) {
      const o = easeOutBack(clamp(open));
      FAN.forEach(([fan, front], k) => {
        const p = petals[k]!;
        const len = L * (front ? 0.68 + 0.27 * (1 - o) : 1) * (0.95 + 0.05 * o);
        // Closed: all stand together, cupped and curled in; open: fanned, the front ones lean out toward the camera.
        const a = fan * (0.1 + 0.9 * o) + droop * 0.5;
        p.mesh.position.set(at.x, at.y - (front ? 0.04 * L * o : 0), at.z + (front ? 0.06 * L : -0.02 * L));
        p.mesh.rotation.set(front ? -0.1 + 0.55 * o : -0.45 - 0.15 * o, 0, -a, 'XYZ');
        p.mesh.scale.set(len * (0.42 + 0.12 * o), len, len);
        p.bend(0.18 - 0.08 * o, (front ? -0.08 : 0.06) + (front ? 0.25 : 0.2) * o);
        const b = burn(k);
        p.set(fade * (1 - smooth(0.75, 1, b)), hot, rim, b, sec);
      });
      tongues.forEach((f, j) => {
        const off = (j - 1) * 0.22 * L;
        f.mesh.position.set(at.x + off, at.y + 0.05 * L, at.z);
        f.mesh.rotation.set(-0.35, 0, -off * 0.6 - droop * 0.3);
        const tall = (j === 1 ? 1.05 : 0.72) * L * fire * (0.9 + 0.12 * Math.sin(sec * 11 + j * 2));
        f.set(0.55 * L * (0.6 + 0.4 * fire), tall, sec * 1.4 + j + seed, smooth(0.02, 0.15, fire) * fade, 0.25 * Math.sin(sec * 6 + j));
      });
      core.visible = fade > 0.01 && open > 0.05;
      core.position.set(at.x, at.y + 0.08 * L, at.z + 0.08 * L);
      const r = 0.14 * L * smooth(0, 0.4, open);
      core.scale.set(r * 1.3, r, r);
      heart.set(0.6 + 0.6 * hot, fade);
    },
  };
}

/** The stage's fixed camera (Stage3d: fov 10, 16:9, at (0, 23.7, 36.4) looking at the origin), to fit shapes to the frame. */
const CAM = new THREE.PerspectiveCamera(10, 16 / 9, 1, 160);
CAM.position.set(0, 23.7, 36.4);
CAM.lookAt(0, 0, 0);
CAM.updateMatrixWorld();
CAM.updateProjectionMatrix();
const V = new THREE.Vector3();
/** Screen box (ndc centre and half sizes) of a world box centred at (x, y, z) with half width `hw`, half height `hh`. */
export function box(x: number, y: number, z: number, hw: number, hh: number) {
  V.set(x, y, z).project(CAM);
  const cx = V.x;
  const cy = V.y;
  V.set(x + hw, y + hh, z).project(CAM);
  return { cx, cy, hx: Math.abs(V.x - cx), hy: Math.abs(V.y - cy) };
}
export type Box = ReturnType<typeof box>;
export const overlap = (a: Box, b: Box) => Math.max(0, a.hx + b.hx - Math.abs(a.cx - b.cx)) * Math.max(0, a.hy + b.hy - Math.abs(a.cy - b.cy));

/**
 * Where each foe's plant stands (ground point) and how tall its stalk is: beside its foe (preferably on the caster's side, `dir`
 * points from caster to foes), the open flowers (petal length `Ls[i]`) kept off every unit's body (`bodies`: foes and allies), off
 * each other and inside the frame. Every combination of a few candidates per foe is scored through the stage camera.
 */
export function placePlants(foes: readonly THREE.Vector3[], others: readonly THREE.Vector3[], dir: number, T: number, Ls: readonly number[]) {
  const bodies = [...foes, ...others].map((f) => box(f.x, 0.3 * T, f.z, 0.28 * T, 0.3 * T));
  const cands = foes.map((f, i) => {
    const L = Ls[i]!;
    const head = box(f.x, 0.6 * T, f.z, 0, 0);
    const out: { base: THREE.Vector3; H: number; fl: Box; cost: number }[] = [];
    for (const side of [-dir, dir]) {
      for (const d of [0.62, 0.85, 1.1]) {
        for (const H of [0.68, 0.82, 0.96]) {
          for (const dz of [-0.12, -0.8, -1.5]) {
            const x = f.x + side * d * T;
            const fl = box(x - dir * 0.06 * T, H * T + 0.5 * L, f.z + dz, 0.95 * L, 0.6 * L);
            let c = 0;
            for (const b of bodies) c += overlap(fl, b) * 40;
            // Out of the frame or under the cut-in bars at the top and bottom counts heavily.
            c += (Math.max(0, fl.cx + fl.hx - 0.97) + Math.max(0, fl.hx - fl.cx - 0.97) + Math.max(0, fl.cy + fl.hy - 0.74) + Math.max(0, fl.hy - fl.cy - 0.74)) * 30;
            // A flower far from its own foe reads as someone else's.
            c += Math.hypot(fl.cx - head.cx, (fl.cy - head.cy) * 0.6) * 0.8;
            c += (side === dir ? 0.3 : 0) + (d - 0.62) * 0.05 + (H - 0.68) * 0.02 - dz * 0.01;
            out.push({ base: new THREE.Vector3(x, 0, f.z + dz), H: H * T, fl, cost: c });
          }
        }
      }
    }
    return out;
  });
  // Depth-first over the foes, pruned by the best total found so far.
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
  return cands.map((c, i) => {
    const k = cands.length <= 3 ? pick[i]! : c.reduce((b, x, j) => (x.cost < c[b]!.cost ? j : b), 0);
    return { base: c[k]!.base, H: c[k]!.H };
  });
}
