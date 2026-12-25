// Pieces of the R4 v6_050 "Ngân Hà Thức Giấc" that are not in the part kits: the great star (a camera-facing plane: a white heart,
// long and short rays turning slowly, its colour split by a soft line that moves across it, gold on one side and void blue-violet on
// the other, so it can be shown half way through its change), a column of starlight (a thin lathe open at the top, lit only at its
// rim so the unit inside shows through, bands of light climbing it) and the point on a comet's orbit round a unit. Pure functions.
import * as THREE from 'three';
import { NOISE, UV_VERT } from '../../glsl';
import { lightBlend } from '../../quads';
import { FACE } from './twinEclipseParts';

type U = Record<string, { value: number }>;

const STAR_FRAG = `
${NOISE}
varying vec2 vUv; uniform float uT, uFade, uSplit, uHeat;
void main(){
  vec2 p=(vUv-.5)*2.; float r=length(p); float a=atan(p.y,p.x);
  // Eight long rays and sixteen fine ones, turning the opposite ways; a soft round heart, white in the middle.
  float lng=pow(.5+.5*cos((a+uT*.6)*8.),9.)*smoothstep(1.,.2,r)*(.8+.4*fbm(vec2(a*3.,r*4.-uT*2.)));
  float fine=pow(.5+.5*cos((a-uT*.35)*16.),24.)*smoothstep(.72,.15,r)*.7;
  float glow=exp(-r*r/.1)*.95;
  float heart=exp(-r*r/.008);
  float n=fbm(p*3.+uT);
  vec3 gold=vec3(1.25,.78,.14), vo=vec3(.6,.45,1.5);
  // The split runs across the star (x in its own plane), a little wavy.
  float k=smoothstep(uSplit-.12,uSplit+.12,p.x+(n-.5)*.18);
  vec3 tone=mix(gold,vo,k);
  vec3 col=tone*(lng*1.2+fine+glow*.8)+vec3(1.5,1.4,1.2)*heart*(.5+.4*uHeat);
  float al=clamp(lng+fine+glow*.8+heart,0.,1.)*.9;
  gl_FragColor=vec4(col,al*uFade);
}`;
/** The great star (light) on a camera-facing plane: `set(sec, fade, split −1.2 (all void) .. 1.2 (all gold), heat 0..1)`. */
export function bigStar(root: THREE.Object3D) {
  const names = ['uT', 'uFade', 'uSplit', 'uHeat'];
  const uniforms: Record<string, { value: number }> = {};
  for (const n of names) uniforms[n] = { value: 0 };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: UV_VERT, fragmentShader: STAR_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  lightBlend(mat);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.rotation.x = FACE;
  mesh.visible = false;
  mesh.renderOrder = 9;
  root.add(mesh);
  const u = uniforms as U;
  return {
    mesh,
    set(sec: number, fade: number, split: number, heat = 1) {
      mesh.visible = fade > 0.01;
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uSplit!.value = split;
      u.uHeat!.value = heat;
    },
  };
}

const COL_VERT = `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
const COL_FRAG = `
${NOISE}
varying vec2 vUv; varying vec3 vN; varying vec3 vV; uniform float uT, uFade, uGrow;
void main(){
  // Seen through: only its rim is lit (the middle stays clear for the unit inside), bands of light climb it.
  float rim=pow(1.-abs(dot(vN,vV)),2.2);
  float y=vUv.y;
  float bands=.55+.45*sin(y*22.-uT*9.+fbm(vec2(vUv.x*8.,y*3.-uT))*3.);
  float top=smoothstep(uGrow,uGrow-.12,y)*smoothstep(0.,.06,y);
  vec3 col=mix(vec3(.6,.45,1.35),vec3(1.25,.85,.3),smoothstep(.2,.95,y)*.6+.2*bands);
  gl_FragColor=vec4(col,clamp(rim*1.1*bands+.06,0.,1.)*top*uFade);
}`;
/** A column of starlight (light), `radius` wide at its foot and `height` tall: `set(sec, fade, grow 0..1 up its height)`. */
export function starColumn(root: THREE.Object3D, radius: number, height: number) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    pts.push(new THREE.Vector2(radius * (1 - 0.18 * t + 0.08 * Math.sin(t * Math.PI)), height * t));
  }
  const uniforms: Record<string, { value: number }> = { uT: { value: 0 }, uFade: { value: 0 }, uGrow: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: COL_VERT, fragmentShader: COL_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  lightBlend(mat);
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mat);
  mesh.visible = false;
  mesh.renderOrder = 8;
  root.add(mesh);
  const u = uniforms as U;
  return {
    mesh,
    set(sec: number, fade: number, grow: number) {
      mesh.visible = fade > 0.01 && grow > 0.01;
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uGrow!.value = grow;
    },
  };
}

const AX = new THREE.Vector3();
/**
 * A point of a comet's orbit round `c`: angle `th` on a level ellipse (`rx` across, `rz` deep), then the whole ring leaned by `tilt`
 * radians in the picture's plane (about the view axis, approximated by z). `back` (0..1) is how far behind the centre the point is.
 */
export function orbitPoint(c: THREE.Vector3, rx: number, rz: number, tilt: number, th: number, out: THREE.Vector3): { p: THREE.Vector3; back: number } {
  const x = Math.cos(th) * rx;
  const z = Math.sin(th) * rz;
  // Lean: the ring's right side rises, its left side falls (rotation about z of the level ring's x).
  AX.set(x * Math.cos(tilt), x * Math.sin(tilt), z);
  out.copy(c).add(AX);
  return { p: out, back: Math.max(0, -Math.sin(th)) };
}
