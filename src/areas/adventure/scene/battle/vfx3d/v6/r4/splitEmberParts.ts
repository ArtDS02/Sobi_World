// Parts of the R4 v6_048 "Thiên Lôi Hỏa Vũ" rebuild: a drop of molten fire with a body. It is a sphere of many segments whose
// surface is pushed in and out by slow noise and pulled into a tail behind its motion, painted as a dark cracked crust over glowing
// seams with a hot orange rim (the lava idea of flameParts, wrapped on a solid). Flat planes can cut it: everything past a plane is
// laid on it, and that face is a molten cap. Three pieces cut from one sphere at the same planes make up the whole drop exactly,
// so the drop can be split by moving them apart. Pure: the caller poses it every frame.
import * as THREE from 'three';
import { NOISE, RAMPS } from '../../glsl';

const DROP_VERT = `
${NOISE}
uniform float uT, uSeed, uLo, uHi, uLump; uniform vec3 uVel;
varying vec3 vN; varying vec3 vP; varying float vCap;
void main(){
  vec3 s=normalize(position);
  // Lumps that roll slowly over the surface: the outline is never a clean circle.
  float lump=(fbm3(s*2.1+vec3(uSeed,uSeed*.7,uT*.35))-.5)*uLump;
  vec3 p=s*(1.+lump);
  // Pulled into a tail behind its motion (uVel = direction x stretch, in its own space); the front flattens a little.
  float sp=length(uVel);
  if(sp>1e-4){ vec3 v=uVel/sp; float back=max(0.,-dot(s,v)); float front=max(0.,dot(s,v)); p+=-v*sp*back*back*1.3-v*sp*.12*front; }
  vec3 n=normal; vCap=0.;
  if(p.y>uHi){ p.y=uHi; n=vec3(0.,1.,0.); vCap=1.; }
  if(p.y<uLo){ p.y=uLo; n=vec3(0.,-1.,0.); vCap=1.; }
  vP=s; vN=normalize(normalMatrix*n);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const DROP_FRAG = `
${NOISE}${RAMPS}
uniform float uT, uSeed, uHeat, uCap, uFade;
varying vec3 vN; varying vec3 vP; varying float vCap;
void main(){
  vec3 n=normalize(vN);
  float l=.25+.75*max(dot(n,normalize(vec3(-.35,.75,.55))),0.);
  float rim=pow(1.-abs(n.z),2.);
  // Plates of dark crust; the seams between them glow, finer cracks a little less.
  vec3 q=vP*2.3+vec3(uSeed,uSeed*.3,uT*.12);
  float cell=fbm3(q+fbm3(q*1.8+uT*.1)*1.2);
  float seam=1.-smoothstep(.0,.11,abs(cell-.5));
  float fine=1.-smoothstep(.0,.05,abs(fbm3(q*3.1+5.)-.5));
  float heat=clamp((seam*.85+fine*.3+rim*.5)*uHeat,0.,1.);
  vec3 crust=mix(vec3(.08,.03,.03),vec3(.34,.15,.09),l);
  vec3 col=mix(crust,fireRamp(heat*.88),smoothstep(.2,.55,heat));
  col+=vec3(1.,.38,.05)*rim*rim*.55*uHeat;
  // A cut face: molten gold and orange swirling (kept under white), hottest at its edge.
  float m=fbm3(vec3(vP.xz*3.4,uT*.9)+uSeed);
  vec3 cap=fireRamp(.42+.3*m)*(1.+.3*smoothstep(.6,.95,m));
  col=mix(col,mix(crust,cap,uCap),smoothstep(.55,.95,vCap));
  col+=vec3(1.,.55,.12)*uCap*.6*(smoothstep(.1,.5,vCap)-smoothstep(.6,1.,vCap));
  gl_FragColor=vec4(col,uFade);
}`;

type U = Record<string, { value: number | THREE.Vector3 }>;

export interface DropPose {
  /** World centre of what shows (the part between the planes), radius of the whole sphere it is cut from. */
  x: number;
  y: number;
  z: number;
  r: number;
  /** Cut planes in the sphere's own units (-1..1; past ±1 no cut). */
  lo: number;
  hi: number;
  sec: number;
  /** Glow of the seams 0..1.2, heat of the cut faces 0..1, opacity. */
  heat: number;
  cap: number;
  fade: number;
  /** Motion: direction × stretch (in radii); null for none. */
  vel?: THREE.Vector3 | null;
}

export interface DropPiece {
  mesh: THREE.Mesh;
  set(o: DropPose): void;
}

const ZERO = new THREE.Vector3();
/** One piece of the molten drop (all pieces of one drop share `seed`, so their surfaces meet). */
export function emberDrop(root: THREE.Object3D, seed: number, order = 7): DropPiece {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uSeed: { value: seed }, uLo: { value: -2 }, uHi: { value: 2 }, uLump: { value: 0.16 }, uVel: { value: new THREE.Vector3() }, uHeat: { value: 1 }, uCap: { value: 0 }, uFade: { value: 0 } },
    vertexShader: DROP_VERT, fragmentShader: DROP_FRAG, transparent: true, depthWrite: true, depthTest: true,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 36), mat);
  mesh.visible = false;
  mesh.renderOrder = order;
  mesh.frustumCulled = false;
  root.add(mesh);
  const u = mat.uniforms as U;
  return {
    mesh,
    set(o) {
      mesh.visible = o.fade > 0.01 && o.r > 0.01;
      // The visible slab's middle sits at the given centre (posed even when hidden: callers read the position back).
      const yc = (Math.max(o.lo, -1) + Math.min(o.hi, 1)) / 2;
      mesh.position.set(o.x, o.y - yc * o.r, o.z);
      mesh.scale.setScalar(Math.max(0.001, o.r));
      if (!mesh.visible) return;
      u.uT!.value = o.sec;
      u.uLo!.value = o.lo;
      u.uHi!.value = o.hi;
      (u.uVel!.value as THREE.Vector3).copy(o.vel ?? ZERO);
      u.uHeat!.value = o.heat;
      u.uCap!.value = o.cap;
      u.uFade!.value = o.fade;
    },
  };
}
