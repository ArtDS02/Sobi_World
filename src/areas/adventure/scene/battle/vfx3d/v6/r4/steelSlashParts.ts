// Pieces of the R4 v6_126 "Chém Thép" that are not in the part kits: a crescent of polished steel laid along a curve (a painted
// ribbon, not light — a grey-blue body with a pale reflective strip, a glint that runs along it and a hard white rim only on its
// outer edge, tapering to points at both ends), and a straight split in armour (a dark crack with a low red-orange glow in its lips).
// Both are drawn from a list of points; pure functions of the values they are set to.
import * as THREE from 'three';
import type { Rgb } from '../../fxKit';

type U = Record<string, { value: number }>;
const VERT = `attribute float aU; attribute float aV; varying vec2 vUv; void main(){ vUv=vec2(aU,aV); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

/** A strip along `pts` (xy plane, z kept): `width(u)` across it, the outer side (v = 1) toward `out`. */
function ribbon(pts: THREE.Vector3[], width: (u: number) => number, out: THREE.Vector3) {
  const n = pts.length - 1;
  const pos = new Float32Array((n + 1) * 2 * 3);
  const us = new Float32Array((n + 1) * 2);
  const vs = new Float32Array((n + 1) * 2);
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const p = pts[i]!;
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(n, i + 1)]!;
    let nx = -(b.y - a.y);
    let ny = b.x - a.x;
    const l = Math.hypot(nx, ny) || 1;
    nx /= l;
    ny /= l;
    if (nx * out.x + ny * out.y < 0) {
      nx = -nx;
      ny = -ny;
    }
    const u = i / n;
    const w = width(u) / 2;
    pos.set([p.x - nx * w, p.y - ny * w, p.z, p.x + nx * w, p.y + ny * w, p.z], i * 6);
    us.set([u, u], i * 2);
    vs.set([0, 1], i * 2);
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aU', new THREE.BufferAttribute(us, 1));
  g.setAttribute('aV', new THREE.BufferAttribute(vs, 1));
  g.setIndex(idx);
  return g;
}

const ARC_FRAG = `
varying vec2 vUv; uniform float uHead, uTail, uFade, uShine; uniform vec3 uTone;
void main(){
  float u=vUv.x, v=vUv.y;
  // Across the blade: a dark belly on the inner side, the steel's tone, a pale strip of reflected sky, a thin dark line, then a
  // hard bright rim on the outer edge only.
  vec3 col=mix(uTone*.38,uTone*.9,smoothstep(.05,.5,v));
  col=mix(col,uTone*1.25+.18,smoothstep(.46,.56,v)*(1.-smoothstep(.64,.72,v)));
  col=mix(col,uTone*.55,smoothstep(.74,.8,v)*(1.-smoothstep(.85,.88,v)));
  col=mix(col,vec3(1.45,1.5,1.6),smoothstep(.87,.95,v));
  // A glint running along the arc, slanted across it.
  float g=exp(-pow((u-uShine+.06*v)/.045,2.));
  col+=vec3(.9,.95,1.05)*g*(.35+.65*v);
  float head=smoothstep(uHead+.01,uHead-.05,u);
  float tail=smoothstep(uTail-.02,uTail+.18,u);
  float a=smoothstep(0.,.22,v)*head*tail*uFade;
  if(a<.004) discard;
  gl_FragColor=vec4(col,a);
}`;
export interface SteelArc {
  mesh: THREE.Mesh;
  /** Drawn up to `head` (0..1 along it), erased below `tail`, overall `fade`; a glint at `shine` (0..1 along it). */
  set(head: number, tail: number, fade: number, shine: number): void;
}
/** A crescent of polished steel along `pts`, widest in the middle (`width`) and pointed at both ends. */
export function steelArc(root: THREE.Object3D, pts: THREE.Vector3[], width: number, out: THREE.Vector3, tone: Rgb): SteelArc {
  const mat = new THREE.ShaderMaterial({ uniforms: { uHead: { value: 0 }, uTail: { value: 0 }, uFade: { value: 0 }, uShine: { value: -1 }, uTone: { value: new THREE.Vector3(...tone) } }, vertexShader: VERT, fragmentShader: ARC_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(ribbon(pts, (u) => width * Math.sin(Math.PI * u) ** 0.7, out), mat);
  mesh.renderOrder = 7;
  mesh.visible = false;
  root.add(mesh);
  const uf = mat.uniforms as U;
  return {
    mesh,
    set(head, tail, fade, shine) {
      mesh.visible = fade > 0.01 && head > 0 && tail < 1.15;
      uf.uHead!.value = head;
      uf.uTail!.value = tail;
      uf.uFade!.value = fade;
      uf.uShine!.value = shine;
    },
  };
}

const GROOVE_FRAG = `
varying vec2 vUv; uniform float uGrow, uFade, uGlow; uniform vec3 uGlowCol;
float hh(float x){ return fract(sin(x*12.9898)*43758.5453); }
void main(){
  float u=vUv.x, d=abs(vUv.y-.5)*2.;
  // A broken lip: the width steps a little every few hundredths along the split.
  float k=floor(u*46.), f=fract(u*46.);
  float jag=.62+.3*mix(hh(k),hh(k+1.),smoothstep(0.,1.,f));
  float core=smoothstep(jag*.62,jag*.42,d);
  float rim=smoothstep(jag,jag*.45,d);
  vec3 col=mix(uGlowCol*(.55+.6*uGlow),vec3(.08,.05,.05),core);
  // Under the blow a hot thread lights up down the middle of the split.
  col=mix(col,uGlowCol*1.6+.2,smoothstep(.16,0.,d)*uGlow*uGlow);
  float reach=1.-smoothstep(uGrow-.06,uGrow,abs(u-.5)*2.);
  float ends=smoothstep(0.,.05,u)*smoothstep(1.,.95,u);
  float a=max(core*.95,rim*(.55+.4*uGlow))*reach*ends*uFade;
  if(a<.004) discard;
  gl_FragColor=vec4(col,a);
}`;
/** A straight split along `pts`, `width` thick: call with `(grow 0..1 out from its middle, fade, glow 0..1)`. */
export function groove(root: THREE.Object3D, pts: THREE.Vector3[], width: number, out: THREE.Vector3, glowCol: Rgb) {
  const mat = new THREE.ShaderMaterial({ uniforms: { uGrow: { value: 0 }, uFade: { value: 0 }, uGlow: { value: 0 }, uGlowCol: { value: new THREE.Vector3(...glowCol) } }, vertexShader: VERT, fragmentShader: GROOVE_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(ribbon(pts, (u) => width * (0.55 + 0.45 * Math.sin(Math.PI * u)), out), mat);
  mesh.renderOrder = 6;
  mesh.visible = false;
  root.add(mesh);
  const uf = mat.uniforms as U;
  return (grow: number, fade: number, glow: number) => {
    mesh.visible = fade > 0.01 && grow > 0.01;
    uf.uGrow!.value = grow;
    uf.uFade!.value = fade;
    uf.uGlow!.value = glow;
  };
}
