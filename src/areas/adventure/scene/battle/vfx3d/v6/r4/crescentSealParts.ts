// Pieces of v6_040 "Ấn Mực Đêm" (R4) that are not in the shared kits: an ink arc (a brush stroke laid along part of a circle, thick
// at its head and tapering to a dry tail, its outline eaten by slow noise, ink-black paint with a thin bright rim) and the crescent
// seal (a crescent moon of ink with a silver rim that stands up behind its foe and can lie down into the ground as an engraved mark).
// Both are drawn as signed distances from basic shapes. Dark is painted, never lit: only the rims are light-coloured.
import * as THREE from 'three';
import type { Rgb } from '../../fxKit';
import { NOISE, UV_VERT } from '../../glsl';

const ARC_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uT, uFade, uR, uA0, uA1, uLo, uHi, uWh, uWt, uSeed;
uniform vec3 uRim;
void main(){
  vec2 p=(vUv-.5)*2.;
  float r=length(p);
  float span=uA1-uA0;
  float s=sign(span);
  float d=mod((atan(p.y,p.x)-uA0)*s+12.5664,6.2832);
  // The share along the arc from its tail (0) to its head (1); the wrapped reading is taken when it lies nearer the drawn part.
  float t1=d/abs(span), t2=(d-6.2832)/abs(span);
  float t=abs(t2-clamp(t2,uLo,uHi))<abs(t1-clamp(t1,uLo,uHi))?t2:t1;
  float tc=clamp(t,uLo,uHi);
  // Width runs from the tail to the head over the part that is drawn, so a shortened arc keeps a thick head.
  float k=clamp((tc-uLo)/max(.001,uHi-uLo),0.,1.);
  float w=mix(uWt,uWh,pow(k,.8))*(1.-.5*smoothstep(.86,1.,k));
  float ang=uA0+span*tc;
  float dist=length(p-uR*vec2(cos(ang),sin(ang)))-w*.5;
  float n=fbm(p*3.6+vec2(uSeed,-uT*.3));
  dist+=(n-.5)*.045+(fbm(p*11.+vec2(-uT*.25,uSeed))-.5)*.016;
  float a=smoothstep(.01,-.01,dist);
  // The dry tail: bristle gaps break the last third of the stroke.
  float across=(r-uR)/max(.01,w);
  float bristle=fbm(vec2(t*7.+uSeed,across*5.));
  a*=1.-smoothstep(.35,0.,k)*smoothstep(.45,.62,bristle);
  // Ink with faint violet fibres along the stroke, a bright rim on the edge.
  vec3 col=vec3(.045,.03,.09);
  float fib=smoothstep(.55,.75,fbm(vec2(t*14.,across*3.+uSeed)));
  col=mix(col,vec3(.2,.12,.36),fib*.55);
  float rim=smoothstep(-.035,-.008,dist);
  col=mix(col,uRim,rim*.95);
  gl_FragColor=vec4(col,a*uFade);
}`;

export interface ArcLook {
  sec: number;
  fade: number;
  /** Drawn part of the arc, tail share `lo` to head share `hi` (0..1). */
  lo: number;
  hi: number;
}

/**
 * An ink arc on a square plane (`size` world units) centred on the circle it follows: radius `r` (share of the half size), from
 * the tail angle `a0` to the head angle `a1` (radians, counter-clockwise when a1 > a0), head width `wh`, tail width `wt` (shares).
 */
export function inkArc(root: THREE.Object3D, size: number, r: number, a0: number, a1: number, wh: number, wt: number, rim: Rgb, seed: number, order = 5) {
  const u: Record<string, { value: number | THREE.Vector3 }> = {
    uT: { value: 0 }, uFade: { value: 0 }, uR: { value: r }, uA0: { value: a0 }, uA1: { value: a1 }, uLo: { value: 0 }, uHi: { value: 1 },
    uWh: { value: wh }, uWt: { value: wt }, uSeed: { value: seed * 2.3 }, uRim: { value: new THREE.Vector3(...rim) },
  };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: UV_VERT, fragmentShader: ARC_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  mesh.visible = false;
  mesh.renderOrder = order;
  root.add(mesh);
  /** World offset of the arc point at share `t` from the plane's centre, before the plane is turned. */
  const at = (t: number, out: THREE.Vector3) => {
    const ang = a0 + (a1 - a0) * t;
    return out.set(Math.cos(ang) * r * size * 0.5, Math.sin(ang) * r * size * 0.5, 0);
  };
  return {
    mesh,
    at,
    set(l: ArcLook) {
      mesh.visible = l.fade > 0.01 && l.hi - l.lo > 0.01;
      u.uT!.value = l.sec;
      u.uFade!.value = l.fade;
      u.uLo!.value = l.lo;
      u.uHi!.value = l.hi;
    },
  };
}

const MOON_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uT, uFade, uGrow, uCarve, uThick, uSeed;
float cres(vec2 p,float g){ return max(length(p)-.95*g,-(length(p-vec2(-.5,.08)*g)-.85*g)); }
void main(){
  vec2 p=(vUv-.5)*2.;
  // Wet ink wobbles the outline a little; the same wobble is used for the face and its side so they stay one body.
  vec2 w=(vec2(fbm(p*2.4+vec2(uSeed,uT*.2)),fbm(p*2.4+vec2(-uT*.2,uSeed)))-.5)*.07;
  vec2 pw=p+w;
  float g=max(.05,uGrow);
  float d=cres(pw,g)+(fbm(p*10.+vec2(uSeed,-uT*.3))-.5)*.02;
  // The body's depth: the crescent pushed back and down, seen as a dark violet side under the face.
  float ds=cres(pw-vec2(.07,-.08)*g*(.6+.4*uThick),g);
  float face=smoothstep(.012,-.012,d);
  float side=smoothstep(.012,-.012,ds)*(1.-face)*(.15+.85*uThick);
  // Ink soaking out past the edge in ragged blots.
  float bleed=smoothstep(.13,0.,d)*smoothstep(.5,.72,fbm(p*7.+vec2(uSeed,1.3)))*(1.-face)*.6;
  // Bevel: near the edge the surface turns outward; the side facing the light (up-left) catches silver, the other stays violet.
  float e=.012;
  vec2 grad=vec2(cres(pw+vec2(e,0.),g)-cres(pw-vec2(e,0.),g),cres(pw+vec2(0.,e),g)-cres(pw-vec2(0.,e),g));
  vec2 nrm=grad/max(1e-4,length(grad));
  float lit=clamp(dot(nrm,normalize(vec2(-.6,.8))),0.,1.);
  float band=smoothstep(-.11,-.01,d)*face;
  // Ink: near black, wet stains with a violet sheen drifting through, deepest in the thick of the body.
  float stain=fbm(p*3.+vec2(uT*.15,-uT*.1)+uSeed);
  vec3 col=mix(vec3(.03,.02,.06),vec3(.16,.1,.3),smoothstep(.5,.78,stain)*.8);
  col=mix(col,vec3(.42,.3,.7),band*(1.-lit)*.55);
  col=mix(col,vec3(.95,.93,1.05),band*pow(lit,1.5)*1.1);
  float gloss=smoothstep(.05,0.,abs(d+.16))*lit*.5*face;
  col+=vec3(.5,.45,.7)*gloss;
  vec3 sc=mix(vec3(.08,.05,.15),vec3(.4,.28,.7),smoothstep(-.03,0.,ds)*.8);
  col=mix(col,sc,side);
  col=mix(col,vec3(.05,.03,.09),bleed*(1.-side));
  // Carved: the face sinks into a dark groove; the lit lip and the side stay as the cut edges of a mark in the ground.
  float fill=mix(1.,.45,uCarve*(1.-.6*uThick));
  float al=max(face*max(band*lit,fill),max(side*.95,bleed));
  gl_FragColor=vec4(col,clamp(al,0.,1.)*uFade);
}`;

/** The crescent seal on a square plane with its pivot on its bottom edge (scale x by ±size to open the hollow toward ∓x). */
export function inkMoon(root: THREE.Object3D, seed: number, order = 4) {
  const names = ['uT', 'uFade', 'uGrow', 'uCarve', 'uThick', 'uSeed'];
  const u: Record<string, { value: number }> = {};
  for (const k of names) u[k] = { value: 0 };
  u.uSeed!.value = seed * 1.7;
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: UV_VERT, fragmentShader: MOON_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  mesh.renderOrder = order;
  root.add(mesh);
  return {
    mesh,
    set(sec: number, fade: number, grow: number, carve: number, thick: number) {
      mesh.visible = fade > 0.01 && grow > 0.02;
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uGrow!.value = grow;
      u.uCarve!.value = carve;
      u.uThick!.value = thick;
    },
  };
}
