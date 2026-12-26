// Pieces of v6_039 "Cầu Vồng Qua Mưa" (R4) that are not in the shared part kits. The bridge of light: a wide arc on one upright plane
// drawn as one thick band with a real light profile across it (a white-hot middle that warms toward its edges, then a soft hand-over
// into a clear-blue rim on the inside and a rose-orange rim on the outside, each rim under a quarter of the core's thickness and
// melting into the core, never a set of solid stripes), with bright beads (the drops) woven into its core. It is two layers on the
// same shape: a painted body (so it reads on a bright sky) and a light pass that makes the core glow through the bloom. It shows near
// the drops first and closes into one arc, then draws back from its feet; its feet melt before the team's heads. The plane's x / z
// never change. Also the sweep: a clear column of the bridge's light rising over one ally (rims at its sides, a bright front).
import * as THREE from 'three';
import { NOISE, UV_VERT } from '../../glsl';
import { lightBlend } from '../../quads';

/** Where the drops sit along the arc (share of it from one foot to the other). */
export const DROP_FROM = 0.12;
export const DROP_TO = 0.88;

const ARC_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uW, uH, uY0, uR, uCy, uCore, uRim, uWeave, uRet, uT, uFade, uA0, uA1, uN, uFoot, uPass;
void main(){
  vec2 p=vec2((vUv.x-.5)*uW,uY0+(vUv.y-.5)*uH);
  vec2 d=p-vec2(0.,uCy);
  float ang=atan(d.y,d.x);
  float u=(uA0-ang)/(uA0-uA1);
  // Signed place across the band in core half-thicknesses (negative inside the arc).
  float v=(length(d)-uR)/uCore;
  float rr=uRim/uCore;
  // Only the outer silhouette ripples a little (no ruled edge); the colours inside follow the smooth arc.
  float edge=1.+rr+(vnoise(vec2(u*30.,uT*.7))-.5)*.22;
  float inside=smoothstep(edge+.06,edge-.2,abs(v));
  float s=(${DROP_TO}-${DROP_FROM})/(uN-1.);
  float k=clamp(floor((u-${DROP_FROM})/s+.5),0.,uN-1.);
  float du=abs(u-(${DROP_FROM}+k*s));
  float woven=smoothstep(uWeave*.17+.012,uWeave*.17-.012,du);
  float kept=smoothstep(uRet*.5-.01,uRet*.5+.04,min(u,1.-u));
  float foot=smoothstep(uFoot,uFoot+.9,p.y)*step(0.,u)*step(u,1.);
  // The light across the band: a white-hot middle, warm toward the core's edges.
  float hot=exp(-v*v*2.2);
  // Fine streaks of light running along the arc, drifting.
  float run=vnoise(vec2(u*70.-uT*2.2,v*3.));
  // A bead of light where each drop is woven in: a bright knot in the core with a faint prism ring.
  float along=du*abs(uA0-uA1)*uR/uCore;
  float bd=length(vec2(along,v*1.1));
  float bead=exp(-bd*bd*4.)*uWeave;
  // Each bead: a clear drop held in the core, a bright rim with a darker, cooler middle (it stays visible on the warm core).
  float bring=exp(-pow((bd-.42)*7.,2.))*uWeave;
  if(uPass<.5){
    // A warm cream core (never pure white), its streaks a shade apart; the rims are thin pastel edges, not stripes.
    vec3 col=mix(vec3(1.,.8,.56),vec3(1.,.9,.72),hot);
    col*=.9+.14*run;
    float tb=smoothstep(.85,1.+rr*.4,-v);
    float to=smoothstep(.85,1.+rr*.4,v);
    col=mix(col,vec3(.55,.75,1.),tb);
    col=mix(col,vec3(1.,.62,.62),to);
    col=mix(col,vec3(.86,.88,.9),bead*.15);
    col=mix(col,vec3(1.,.95,.86),bring*.2);
    float a=inside*(.6+.25*hot+.25*max(tb,to));
    gl_FragColor=vec4(col,clamp(a,0.,1.)*woven*kept*foot*uFade);
  } else {
    // The glow: a soft warm light in the middle and on the beads' rims, a faint halo round the whole band (no white burn).
    float halo=exp(-v*v/((1.+rr)*(1.+rr)*.8))*.1;
    float g=hot*(.07+.06*run)+bring*.1+halo;
    vec3 col=mix(vec3(1.,.8,.58),vec3(1.05,.95,.8),min(1.,hot+bring));
    gl_FragColor=vec4(col,clamp(g,0.,1.)*woven*kept*foot*uFade);
  }
}`;

export interface Bridge {
  mesh: THREE.Mesh;
  /** Point on the arc's middle line at `u` 0..1 from the first foot (world). */
  at(u: number, out: THREE.Vector3): THREE.Vector3;
  /** Height of the arc's middle line over world x (null off the arc). */
  yAt(x: number): number | null;
  set(sec: number, fade: number, weave: number, retract: number): void;
}

/**
 * The bridge on an upright plane at depth `z`: feet on the ground at `x0` / `x1` (x0 the first foot), top at height `top`; core
 * half thickness `core`, each rim `rim` wide; `n` drops along it. Its legs melt away below `footY` (over the team's heads).
 */
export function bridge(root: THREE.Object3D, x0: number, x1: number, top: number, z: number, core: number, rim: number, n: number, footY = 0): Bridge {
  const cx = (x0 + x1) / 2;
  const a = Math.abs(x1 - x0) / 2;
  top = Math.min(top, a * 0.95);
  const R = (a * a + top * top) / (2 * top);
  const cy = top - R;
  const dir = x1 >= x0 ? 1 : -1;
  // Angles of the two feet round the circle's centre (below the ground while the arc is lower than half its width).
  const foot0 = Math.atan2(-cy, -a);
  const foot1 = Math.atan2(-cy, a);
  const W = 2 * a + 5 * (core + rim) + 0.4;
  const H = top + 2 * (core + rim) + 0.5;
  const y0 = H / 2 - 0.2;
  const n0 = (k = 0) => ({ value: k });
  const uniforms = { uW: n0(W), uH: n0(H), uY0: n0(y0), uR: n0(R), uCy: n0(cy), uCore: n0(core), uRim: n0(rim), uWeave: n0(), uRet: n0(), uT: n0(), uFade: n0(), uA0: n0(foot0), uA1: n0(foot1), uN: n0(n), uFoot: n0(footY - 0.05), uPass: n0(0) };
  const make = (pass: number, order: number) => {
    const mat = new THREE.ShaderMaterial({ uniforms: { ...uniforms, uPass: n0(pass) }, vertexShader: UV_VERT, fragmentShader: ARC_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
    if (pass) lightBlend(mat);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    m.position.set(cx, y0, z);
    // Mirrored when the first foot is to the right, so `u` always runs from it.
    m.scale.set(W * dir, H, 1);
    m.renderOrder = order;
    m.visible = false;
    root.add(m);
    return m;
  };
  const mesh = make(0, 4);
  const glow = make(1, 5);
  const u = uniforms as Record<string, { value: number }>;
  return {
    mesh,
    at(t, out) {
      const ang = foot0 + (foot1 - foot0) * t;
      return out.set(cx + dir * R * Math.cos(ang), cy + R * Math.sin(ang), z);
    },
    yAt(x) {
      const lx = x - cx;
      return Math.abs(lx) < a ? cy + Math.sqrt(R * R - lx * lx) : null;
    },
    set(sec, fade, weave, retract) {
      mesh.visible = glow.visible = fade > 0.01 && weave > 0.01;
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uWeave!.value = weave;
      u.uRet!.value = retract;
    },
  };
}

const SWEEP_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uUp, uFade, uT, uFace0, uFace1;
void main(){
  float x=(vUv.x-.5)*2.;
  float y=vUv.y;
  float shown=smoothstep(uUp+.03,uUp-.14,y);
  // The rims stand at both sides of the ally (blue on one side, rose-orange on the other), the middle stays clear.
  float rl=exp(-pow((x+.74)/.1,2.)), rr=exp(-pow((x-.74)/.1,2.));
  float mid=smoothstep(.95,.4,abs(x));
  float streak=smoothstep(.5,.85,vnoise(vec2(x*9.,y*4.-uT*3.)));
  // The bright front climbing with it, softer over the face so the ally reads through.
  float face=1.-.65*smoothstep(uFace0-.05,uFace0+.05,y)*smoothstep(uFace1+.05,uFace1-.05,y);
  float front=exp(-pow((uUp-y)*11.,2.))*mid*face*step(.02,uUp);
  vec3 col=vec3(1.,.93,.76);
  col=mix(col,vec3(.5,.8,1.2),rl);
  col=mix(col,vec3(1.25,.66,.5),rr);
  float a=mid*(.03+.12*streak)*face+(rl+rr)*(.45+.35*streak)+front*.5;
  gl_FragColor=vec4(col,clamp(a,0.,1.)*shown*smoothstep(0.,.12,y)*uFade);
}`;

/** A clear column standing on its mesh's position (foot at the origin, 1 wide, 1 tall): `set(up 0..1, fade, sec)`. */
export function sweepColumn(root: THREE.Object3D, face0: number, face1: number) {
  const n0 = (k = 0) => ({ value: k });
  const mat = new THREE.ShaderMaterial({ uniforms: { uUp: n0(), uFade: n0(), uT: n0(), uFace0: n0(face0), uFace1: n0(face1) }, vertexShader: UV_VERT, fragmentShader: SWEEP_FRAG, transparent: true, depthWrite: false, depthTest: false });
  lightBlend(mat);
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  mesh.renderOrder = 5;
  root.add(mesh);
  const u = mat.uniforms as Record<string, { value: number }>;
  return {
    mesh,
    set(up: number, fade: number, sec: number) {
      mesh.visible = fade > 0.01;
      u.uUp!.value = up;
      u.uFade!.value = fade;
      u.uT!.value = sec;
    },
  };
}
