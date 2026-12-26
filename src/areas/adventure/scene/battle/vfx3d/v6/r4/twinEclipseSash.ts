// The sash shared by the R4 rebuilds of v6_046 and v6_050: a painted or lit ribbon laid along any curve, always turned to the camera,
// tapering as the caller wants, its edges eaten by noise, a thin rim on its outer side; it can turn toward another tone along its
// tail (a comet) and break into separate pieces. Pure function of the values it is set to.
import * as THREE from 'three';
import type { Rgb } from '../../fxKit';
import { NOISE } from '../../glsl';
import { lightBlend } from '../../quads';
import { VIEW } from './twinEclipseParts';

type U = Record<string, { value: number }>;
const SASH_VERT = `attribute float aU; attribute float aV; attribute float aDim; varying vec2 vUv; varying float vDim;
void main(){ vUv=vec2(aU,aV); vDim=aDim; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const SASH_FRAG = `
${NOISE}
varying vec2 vUv; varying float vDim;
uniform float uHead, uTail, uFade, uT, uSeed, uBreak, uGrad;
uniform vec3 uCore, uEdge, uRim, uTailCol;
void main(){
  float u=vUv.x, v=vUv.y, e=abs(v-.5)*2.;
  float n=fbm(vec2(u*7.-uT*1.4+uSeed,v*2.3));
  // Soft frayed edges, a body tone in the middle, a thin rim on the outer side only.
  float body=smoothstep(1.,.7+(n-.5)*.4,e);
  vec3 col=mix(uCore,uEdge,smoothstep(.15,.85,e+(n-.5)*.3));
  col=mix(col,uRim,smoothstep(.7,.92,v)*smoothstep(1.,.9,v));
  // Toward the tail the tone turns to uTailCol (a comet's head bright, its tail another colour).
  col=mix(uTailCol,col,mix(1.,smoothstep(.0,.75,u),uGrad));
  // Breaking: gaps open along it from the noise, leaving separate pieces.
  float piece=fract(u*7.+uSeed*.31);
  body*=1.-smoothstep(.5-uBreak*.42,.56-uBreak*.42,abs(piece-.5)*(1.+.3*n));
  float head=smoothstep(uHead+.005,uHead-.05,u);
  float tail=smoothstep(uTail-.02,uTail+.16,u);
  float a=body*head*tail*uFade*vDim;
  if(a<.004) discard;
  gl_FragColor=vec4(col,a);
}`;
export interface Sash {
  mesh: THREE.Mesh;
  /** Breaks it into separate pieces (0 whole .. 1 broken). */
  crack(k: number): void;
  /** Turns the tone toward `color` along its tail (`k` 0 none .. 1 full). */
  tailTone(color: Rgb, k: number): void;
  /**
   * Lays it along `path(u 0..1 from tail to head)` with full width `width(u)`; shown between `tail` and `head` (0..1), `dim(u)` an
   * alpha share per point (1 by default), fading with `fade`.
   */
  set(path: (u: number, out: THREE.Vector3) => THREE.Vector3, width: (u: number) => number, head: number, tail: number, fade: number, sec: number, dim?: (u: number) => number): void;
}
const PA = new THREE.Vector3();
const PB = new THREE.Vector3();
const SIDE = new THREE.Vector3();
/** A ribbon of `n` segments with the tones `core` (middle), `edge`, `rim` (outer side); `light` adds it, otherwise it is paint. */
export function sash(root: THREE.Object3D, n: number, core: Rgb, edge: Rgb, rim: Rgb, light: boolean, seed = 0): Sash {
  const un: Record<string, { value: number | THREE.Vector3 }> = {};
  for (const n of ['uHead', 'uTail', 'uFade', 'uT', 'uSeed', 'uBreak', 'uGrad']) un[n] = { value: 0 };
  const u = un as U;
  const mat = new THREE.ShaderMaterial({ uniforms: un, vertexShader: SASH_VERT, fragmentShader: SASH_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  if (light) lightBlend(mat);
  un.uCore = { value: new THREE.Vector3(...core) };
  un.uEdge = { value: new THREE.Vector3(...edge) };
  un.uRim = { value: new THREE.Vector3(...rim) };
  un.uTailCol = { value: new THREE.Vector3(...core) };
  u.uSeed!.value = seed;
  const pos = new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3);
  pos.setUsage(THREE.DynamicDrawUsage);
  const dimA = new THREE.BufferAttribute(new Float32Array((n + 1) * 2).fill(1), 1);
  dimA.setUsage(THREE.DynamicDrawUsage);
  const us = new Float32Array((n + 1) * 2);
  const vs = new Float32Array((n + 1) * 2);
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    us.set([i / n, i / n], i * 2);
    vs.set([0, 1], i * 2);
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', pos);
  g.setAttribute('aU', new THREE.BufferAttribute(us, 1));
  g.setAttribute('aV', new THREE.BufferAttribute(vs, 1));
  g.setAttribute('aDim', dimA);
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = light ? 8 : 7;
  root.add(mesh);
  return {
    mesh,
    crack(k) {
      u.uBreak!.value = k;
    },
    tailTone(color, k) {
      (un.uTailCol!.value as THREE.Vector3).set(...color);
      u.uGrad!.value = k;
    },
    set(path, width, head, tail, fade, sec, dim) {
      mesh.visible = fade > 0.01 && head > tail;
      if (!mesh.visible) return;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        path(Math.max(0, t - 0.5 / n), PA);
        path(Math.min(1, t + 0.5 / n), PB);
        SIDE.subVectors(PB, PA).cross(VIEW);
        if (SIDE.lengthSq() < 1e-10) SIDE.set(0, 1, 0);
        SIDE.normalize().multiplyScalar(width(t) / 2);
        path(t, PA);
        pos.setXYZ(i * 2, PA.x - SIDE.x, PA.y - SIDE.y, PA.z - SIDE.z);
        pos.setXYZ(i * 2 + 1, PA.x + SIDE.x, PA.y + SIDE.y, PA.z + SIDE.z);
        const d = dim ? dim(t) : 1;
        dimA.setX(i * 2, d);
        dimA.setX(i * 2 + 1, d);
      }
      pos.needsUpdate = true;
      dimA.needsUpdate = true;
      u.uHead!.value = head;
      u.uTail!.value = tail;
      u.uFade!.value = fade;
      u.uT!.value = sec;
    },
  };
}
