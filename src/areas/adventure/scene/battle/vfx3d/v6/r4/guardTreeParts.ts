// Pieces of v6_049 "Đại Thụ Hộ Mệnh" (R4) that are not in the shared part kits: a canopy sheet (the thunderhead idea of
// oceanStormParts in greens: a dome of foliage whose edge the noise eats into lobes and tufts, a dark under-canopy, a body green and
// pale sunlit tops, never glowing; it can turn autumn yellow), the earth mound the tree comes out of (two halves of faceted earth
// boulders that can tip apart), the loop of roots round each ally's feet (closed, or opened into an arc under them) and the measure
// that sizes the canopy to a share of the frame. Pure functions of the values they are given.
import * as THREE from 'three';
import { h } from '../../fxKit';
import { NOISE, UV_VERT } from '../../glsl';
import { boulder } from '../../stoneParts';

const CANOPY_FRAG = `
${NOISE}
varying vec2 vUv; uniform float uT, uFade, uGrow, uAspect, uSeed, uAutumn;
void main(){
  vec2 p=(vUv-.5)*2.;
  vec2 w=vec2(p.x*uAspect,p.y)*.9+vec2(uSeed,uSeed*.7);
  float n=fbm(w*1.6+vec2(uT*.05,0.));
  float up=fbm((w+vec2(0.,.12))*1.6+vec2(uT*.05,0.));
  float m=fbm(w*4.2-vec2(uT*.08,0.));
  // A dome with a flat-ish underside; the noise eats its edge into lobes and small tufts of leaves.
  float shape=1.-length(vec2(p.x,(p.y+.2)*1.5-.22*abs(p.x)));
  float d=shape-(1.-uGrow)*.85+(n-.5)*.62+(m-.5)*.3;
  float mask=smoothstep(1.,.74,abs(p.x))*smoothstep(1.,.8,abs(p.y));
  float a=smoothstep(0.,.1,d)*mask;
  // Three greens: the shade under the canopy, the body, pale tops where a lobe faces the sky; leaf grain over all of it.
  float vy=clamp(p.y*.75+.5+(m-.5)*.4,0.,1.);
  vec3 dark=mix(vec3(.07,.2,.09),vec3(.26,.2,.06),uAutumn);
  vec3 body=mix(vec3(.2,.48,.17),vec3(.62,.55,.16),uAutumn);
  vec3 lit=mix(vec3(.5,.78,.3),vec3(.92,.8,.3),uAutumn);
  vec3 col=mix(dark,body,smoothstep(.15,.6,vy));
  float tops=clamp((n-up)*8.+.1,0.,1.)*smoothstep(.3,.9,vy);
  col=mix(col,lit,clamp(tops*.85,0.,1.));
  float grain=vnoise(w*22.);
  col*=.86+.24*grain;
  // A darker rim of leaves round the outline keeps the shape readable on the bright sky.
  col*=1.-.3*(1.-smoothstep(0.,.18,d));
  gl_FragColor=vec4(col,a*uFade);
}`;
/** A canopy sheet facing the camera (`width` × `height`): `set(sec, fade, grow 0..1, autumn 0..1)`. */
export function canopy(root: THREE.Object3D, width: number, height: number, seed: number) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uFade: { value: 0 }, uGrow: { value: 1 }, uAspect: { value: width / height }, uSeed: { value: seed }, uAutumn: { value: 0 } },
    vertexShader: UV_VERT, fragmentShader: CANOPY_FRAG, transparent: true, depthWrite: false, depthTest: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.rotation.x = -0.3;
  mesh.visible = false;
  mesh.renderOrder = 6;
  root.add(mesh);
  const u = mat.uniforms as Record<string, { value: number }>;
  return {
    mesh,
    set(sec: number, fade: number, grow: number, autumn = 0) {
      mesh.visible = fade > 0.01 && grow > 0.02;
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uGrow!.value = grow;
      u.uAutumn!.value = autumn;
    },
  };
}

/**
 * Half of the earth mound: a group whose origin is its outer foot (the pivot it tips over on), holding three boulders that lean
 * in toward the middle. `side` −1 left, 1 right; sizes in units of `w` (the half's width).
 */
export function moundHalf(mat: THREE.Material, side: number, w: number, seed: number): THREE.Group {
  const g = new THREE.Group();
  const stones: [number, number, number, number, number][] = [
    [0.55, 0.42, 0.5, 0.5, 0.18],
    [0.42, 0.55, 0.42, 0.72, 0.5],
    [0.32, 0.3, 0.34, 0.6, 0.92],
  ];
  stones.forEach(([sx, sy, sz, x, y], k) => {
    const m = new THREE.Mesh(boulder(seed * 5 + k, 1), mat);
    m.scale.set(sx * w, sy * w, sz * w);
    m.position.set(-side * x * w, y * w, (h(k, 0, seed) - 0.5) * 0.2 * w);
    m.rotation.set(h(k, 1, seed) * 3, h(k, 2, seed) * 3, h(k, 3, seed) * 3);
    g.add(m);
  });
  return g;
}

/** Mirrors Stage3d's fixed camera (stage3d.ts), only to measure where things fall on screen; it never renders. */
const CAM = new THREE.PerspectiveCamera(10, 16 / 9, 1, 160);
CAM.position.set(0, 23.7, 36.4);
CAM.lookAt(0, 0, 0);
CAM.updateMatrixWorld(true);
const V = new THREE.Vector3();
/** Screen point (NDC, −1..1) of a world point. */
export const ndc = (x: number, y: number, z: number) => V.set(x, y, z).project(CAM).clone();
/** World width that spans `share` of the frame's width at (x, y, z). */
export function widthFor(share: number, x: number, y: number, z: number): number {
  const per = Math.abs(ndc(x + 0.5, y, z).x - ndc(x - 0.5, y, z).x);
  return (share * 2) / Math.max(1e-4, per);
}

/**
 * A loop of root round one ally's feet: the point at `u` 0..1 of it (it starts and ends behind the feet and passes in front of
 * them at u = 0.5), `cover` the share of the full turn it spans (1 closed, less: an arc open at the back), `rx` its half width.
 */
export function footLoop(feet: THREE.Vector3, rx: number, cover: number, u: number, lift: number, out: THREE.Vector3): THREE.Vector3 {
  const th = Math.PI / 2 + (u - 0.5) * Math.PI * 2 * cover;
  const wob = 1 + 0.06 * Math.sin(th * 5 + feet.x * 3);
  return out.set(feet.x + Math.cos(th) * rx * wob, lift, feet.z + 0.05 + Math.sin(th) * rx * 0.46 * wob);
}
