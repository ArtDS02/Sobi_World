// Bark limbs for v6_049 "Đại Thụ Hộ Mệnh" (R4): a ribbon laid across the stage camera like `plantParts.stem`, but painted as a round
// limb of bark (long fissures along it, knots, a ragged outline, a knobbly width) instead of a smooth stalk with joint rings, and cut
// off below the ground (y < 0) so a root can dive into the soil and arch out of it again. Optional moss on its top side. Also the
// sprouts of green that bud along a root. Pure functions of the values they are given.
import * as THREE from 'three';
import { F } from '../../atlas';
import { clamp } from '../../effectParts';
import { h } from '../../fxKit';
import { NOISE } from '../../glsl';
import type { Quads } from '../../quads';

type Rgb = readonly [number, number, number];

const VERT = `attribute float aLen; attribute float aY; varying vec2 vUv; varying float vLen, vY;
void main(){ vUv=uv; vLen=aLen; vY=aY; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const FRAG = `
${NOISE}
varying vec2 vUv; varying float vLen, vY; uniform float uFade, uGrow, uSeed, uMoss; uniform vec3 uDark, uLight;
void main(){
  if(vUv.x>uGrow) discard;
  float a=vUv.y;
  // A ragged outline: the bark edge is never a ruled line.
  float edge=1.-abs(a)+(vnoise(vec2(vLen*9.+uSeed,a*2.))-.5)*.22;
  float cover=smoothstep(0.,.12,edge);
  // Below the soil nothing shows; a dark wet band where it goes in.
  float soil=smoothstep(-.005,.03,vY);
  if(cover*soil<.01) discard;
  // Round limb lit from above, then bark: long fissures along it, plates between them, a few knots.
  float n=sqrt(max(0.,1.-a*a));
  float l=n*.6+a*.4;
  vec3 col=mix(uDark,uLight,smoothstep(-.15,.45,l));
  float fis=vnoise(vec2(vLen*1.6+uSeed,a*5.5));
  float crack=smoothstep(.5,.66,abs(fis-.5)*2.);
  float plate=fbm(vec2(vLen*4.+uSeed,a*3.));
  col*=.78+.42*plate;
  col=mix(col,uDark*.55,crack*.75);
  float knot=smoothstep(.82,.95,vnoise(vec2(vLen*3.3+uSeed*1.7,a*1.4+3.)));
  col=mix(col,uDark*.6,knot*.6);
  col=mix(col,uLight*1.25,smoothstep(.72,.95,l)*(1.-crack)*.5);
  // Moss on the top side in patches.
  float moss=uMoss*smoothstep(.1,.6,a)*smoothstep(.45,.7,fbm(vec2(vLen*2.4+uSeed*3.,a*2.)));
  col=mix(col,vec3(.32,.56,.18)*(.8+.4*plate),moss);
  col*=mix(.55,1.,smoothstep(0.,.05,vY));
  gl_FragColor=vec4(col,cover*soil*uFade);
}`;

export interface BarkLimb {
  mesh: THREE.Mesh;
  /** As `Stem.set`: the limb along `path(u)` (root → tip), `width(u)` its half width, drawn up to `grow`, tapering at its tip. */
  set(path: (u: number, out: THREE.Vector3) => THREE.Vector3, width: (u: number) => number, grow: number, fade: number): void;
}
const VIEW = new THREE.Vector3(0, 23.7, 36.4).normalize();

/** A bark limb of `n` joints in two tones; `moss` 0..1 paints green patches on its top; `knobs` how lumpy its width is. */
export function barkLimb(root: THREE.Object3D, n: number, dark: Rgb, light: Rgb, seed: number, moss = 0, knobs = 0.14): BarkLimb {
  const geo = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(n * 6), 3);
  pos.setUsage(THREE.DynamicDrawUsage);
  const len = new THREE.BufferAttribute(new Float32Array(n * 2), 1);
  len.setUsage(THREE.DynamicDrawUsage);
  const ys = new THREE.BufferAttribute(new Float32Array(n * 2), 1);
  ys.setUsage(THREE.DynamicDrawUsage);
  const uv = new Float32Array(n * 4);
  const idx: number[] = [];
  for (let i = 0; i < n; i++) {
    uv.set([i / (n - 1), -1, i / (n - 1), 1], i * 4);
    if (i < n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  geo.setAttribute('position', pos);
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('aLen', len);
  geo.setAttribute('aY', ys);
  geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uFade: { value: 0 }, uGrow: { value: 0 }, uSeed: { value: seed * 3.7 }, uMoss: { value: moss }, uDark: { value: new THREE.Vector3(...dark) }, uLight: { value: new THREE.Vector3(...light) } },
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 5;
  root.add(mesh);
  const pts = Array.from({ length: n }, () => new THREE.Vector3());
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();
  return {
    mesh,
    set(path, width, grow, fade) {
      mesh.visible = fade > 0.01 && grow > 0.01;
      if (!mesh.visible) return;
      for (let i = 0; i < n; i++) path(i / (n - 1), pts[i]!);
      let s = 0;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const p = pts[i]!;
        if (i) s += p.distanceTo(pts[i - 1]!);
        tan.subVectors(pts[Math.min(n - 1, i + 1)]!, pts[Math.max(0, i - 1)]!);
        side.crossVectors(tan, VIEW);
        if (side.lengthSq() < 1e-8) side.set(1, 0, 0);
        const knob = 1 + knobs * Math.sin(s * 7.3 + seed) * Math.sin(s * 3.1 + seed * 2);
        side.normalize().multiplyScalar(width(u) * knob * clamp((grow - u) / 0.14));
        pos.setXYZ(i * 2, p.x - side.x, p.y - side.y, p.z - side.z);
        pos.setXYZ(i * 2 + 1, p.x + side.x, p.y + side.y, p.z + side.z);
        len.setX(i * 2, s);
        len.setX(i * 2 + 1, s);
        ys.setX(i * 2, p.y);
        ys.setX(i * 2 + 1, p.y);
      }
      pos.needsUpdate = true;
      len.needsUpdate = true;
      ys.needsUpdate = true;
      mat.uniforms.uGrow!.value = grow;
      mat.uniforms.uFade!.value = fade;
    },
  };
}

const LEAF_TONES: Rgb[] = [
  [0.42, 0.74, 0.28],
  [0.3, 0.6, 0.22],
  [0.6, 0.84, 0.36],
];
const SP = new THREE.Vector3();
/**
 * Sprouts budding along a root: `count` small leaves of `q` (from `from`) at the points `at(u)` of the root, each opening as the
 * root's grown end has passed it; only where the root is above the soil. `size` full leaf size, `alpha` overall.
 */
export function sprouts(q: Quads, from: number, count: number, seed: number, at: (u: number, out: THREE.Vector3) => THREE.Vector3, grow: number, size: number, alpha: number, sec: number) {
  const p = SP;
  for (let k = 0; k < count; k++) {
    const i = from + k;
    const u = 0.12 + 0.82 * ((k + 0.5 * h(k, 0, seed)) / count);
    const open = clamp((grow - u) / 0.12);
    at(u, p);
    if (open <= 0 || alpha < 0.02 || p.y < 0.01) {
      q.hide(i);
      continue;
    }
    const c = LEAF_TONES[k % 3]!;
    const s = size * (0.6 + 0.5 * h(k, 1, seed)) * (0.35 + 0.65 * open);
    q.put(i, p.x + (h(k, 2, seed) - 0.5) * size * 0.4, p.y + s * 0.45, p.z + 0.02, s, c[0], c[1], c[2], alpha * Math.min(1, open * 1.6));
    q.look(i, F.leaf, (h(k, 3, seed) - 0.5) * 1.6 + 0.12 * Math.sin(sec * 3 + k), 1.25);
  }
}
