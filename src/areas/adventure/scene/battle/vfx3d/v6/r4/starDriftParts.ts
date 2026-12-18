// Pieces of v6_038 "Chòm Sao Lạc Nhịp" (R4) that are not in the shared part kits: the band of night sky (a long ribbon of night with
// soft, rolling edges, nebula and twinkling stars inside, its lips split blue on top and rose underneath like riftParts.rift) drawn
// as a signed distance on one upright plane, so it can fork into tongues toward the allies and break into star dust; the funnel of
// night hanging from it over one foe (its own mesh: a thick tapering body with a round tip, soft rolling edges, the same night and
// split lips); and the camera ray onto that plane (where a unit's head appears on it). The planes' x / z never change.
import * as THREE from 'three';
import { NOISE, UV_VERT } from '../../glsl';

/** The stage camera's eye (stage3d): a world point is laid onto the band's plane along the ray from here. */
const EYE = new THREE.Vector3(0, 23.7, 36.4);

/** Where world point `p` appears on the upright plane z = `z` (along the camera ray). */
export function onPlane(p: THREE.Vector3, z: number, out: THREE.Vector3): THREE.Vector3 {
  const t = (z - EYE.z) / (p.z - EYE.z);
  return out.set(EYE.x + (p.x - EYE.x) * t, EYE.y + (p.y - EYE.y) * t, z);
}

const BAND_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uW, uH, uY0, uT, uFade, uLen, uHalf, uY, uDust, uForkX, uFork, uForkW, uGlow;
uniform vec3 uB0, uB1, uB2;
float stars(vec2 p, float seed, float t){
  vec2 g=floor(p*9.); float s=step(.955,hash21(g+seed));
  vec2 f=fract(p*9.)-.5; float d=length(f);
  return s*smoothstep(.22,.0,d)*(.55+.45*sin(t*4.+hash21(g+3.1)*30.));
}
// A tongue from the split point (uForkX, c0) to b = (x, y, grow 0..1): distance in half widths (below 1 is inside) and the signed
// side of its centre line (positive above), so its lips split blue over rose like the band's.
vec2 tongue(vec2 p, vec3 b, float c0, float w0){
  if(b.z<.01) return vec2(9.,0.);
  float s=(uForkX-p.x)/max(.01,uForkX-b.x);
  float lim=b.z;
  float yc=mix(c0,b.y,smoothstep(0.,1.,clamp(s,0.,1.)));
  float w=w0*uForkW*(1.-.45*clamp(s,0.,1.));
  vec2 tip=vec2(mix(uForkX,b.x,lim),mix(c0,b.y,smoothstep(0.,1.,lim)));
  // Only between the split and the tongue's front, which ends in a round cap.
  // Before the split it starts in a round end (no straight cut where it leaves the band).
  float body=s<0. ? length(p-vec2(uForkX,c0))/w : s<=lim ? abs(p.y-yc)/w : 9.;
  float rt=w0*uForkW*(1.-.45*lim);
  float cap=length(p-tip)/rt;
  return body<cap ? vec2(body,(p.y-yc)/w) : vec2(cap,(p.y-tip.y)/rt);
}
void main(){
  vec2 p=vec2((vUv.x-.5)*uW,uY0+(vUv.y-.5)*uH);
  float x=p.x;
  // The centre line rolls slowly; the band swells and narrows like a drifting cloud and ends in round, blunt caps (no point).
  float c=uY+.14*sin(x*1.15+uT*.9)+.06*sin(x*2.7-uT*1.3);
  float cap=uHalf*1.05;
  float ex=clamp((abs(x)-(uLen-cap))/cap,0.,1.);
  float end=sqrt(max(0.,1.-ex*ex));
  float w=uHalf*end*(1.+.16*sin(x*1.3+uT*.7)+.1*sin(x*3.1-uT*.5));
  float c0=uY+.14*sin(uForkX*1.15+uT*.9)+.06*sin(uForkX*2.7-uT*1.3);
  // Past the split the body gives way to the tongues.
  w*=1.-uFork*smoothstep(uForkX-.05,uForkX-.6,x);
  // Billowing lips: broad lobes (different on the top and the bottom edge) and a finer ripple on them.
  float e=(vnoise(vec2(x*1.3+uT*.35,p.y>c ? 3.:9.))-.5)*.4+(vnoise(vec2(x*4.+uT*.6,p.y*2.))-.5)*.16;
  float d=w>.002 ? (p.y-c)/w : 9.;
  vec2 t0=tongue(p,uB0,c0,uHalf), t1=tongue(p,uB1,c0,uHalf), t2=tongue(p,uB2,c0,uHalf);
  vec2 tn=t0.x<t1.x ? t0 : t1; tn=tn.x<t2.x ? tn : t2;
  float t=tn.x;
  float ad=min(abs(d),t)+e;
  float inside=smoothstep(1.,.72,ad);
  float lip=smoothstep(.5,.82,ad)*inside;
  float neb=fbm(p*1.3+vec2(uT*.12,0.));
  vec3 night=mix(vec3(.04,.04,.13),vec3(.2,.12,.42),neb*neb*1.6)+vec3(.9,.9,1.5)*stars(p,3.,uT)*(1.-lip);
  // Blue on the upper lip, rose on the lower, for the band and the tongues alike, blended softly where one hands over to the other.
  float side=mix(tn.y,d,smoothstep(-.35,.35,t-abs(d)));
  vec3 fringe=mix(vec3(1.35,.55,1.25),vec3(.5,.72,1.75),smoothstep(-.35,.35,side));
  vec3 col=mix(night,fringe*(1.+uGlow),lip*.9)+vec3(.25,.3,.8)*uGlow*inside*(1.-lip);
  float a=inside*(.8+.15*lip);
  // Breaking into star dust: holes open by fine noise, the stars and the lips stay longest.
  float grain=vnoise(p*7.5+3.)*.7+.3*hash21(floor(p*28.));
  float keep=smoothstep(uDust-.05,uDust+.08,grain);
  a*=mix(keep,1.,step(uDust,.001));
  gl_FragColor=vec4(col,clamp(a,0.,1.)*uFade);
}`;

export interface NightBand {
  mesh: THREE.Mesh;
  /** Uniforms (world units on the plane: x from the band's middle toward the foes, y world height). */
  u: Record<string, { value: number | THREE.Vector3 }>;
  set(sec: number, fade: number): void;
}

/**
 * The band of night on an upright plane `w` × `h` world units centred at (`x`, `y`, `z`); `dir` +1 when the foes are toward +x. All
 * the uniform x positions are along the band, from its middle toward the foes.
 */
export function nightBand(root: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, dir: number): NightBand {
  const v = () => ({ value: new THREE.Vector3() });
  const n = (k = 0) => ({ value: k });
  const uniforms = { uW: n(w), uH: n(h), uY0: n(y), uT: n(), uFade: n(), uLen: n(), uHalf: n(), uY: n(y), uDust: n(), uForkX: n(), uFork: n(), uForkW: n(1), uGlow: n(), uB0: v(), uB1: v(), uB2: v() };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: UV_VERT, fragmentShader: BAND_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.position.set(x, y, z);
  // Mirrored when the foes are to the left, so the shader always reads "toward the foes" as +x.
  mesh.scale.set(w * dir, h, 1);
  mesh.renderOrder = 5;
  mesh.visible = false;
  root.add(mesh);
  const u = uniforms as NightBand['u'];
  return {
    mesh,
    u,
    set(sec, fade) {
      mesh.visible = fade > 0.01;
      u.uT!.value = sec;
      u.uFade!.value = fade;
    },
  };
}

const FUNNEL_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uW, uH, uT, uFade, uTop, uTip, uEnd, uRa, uRb, uBend, uGlow, uSeed;
// Distance to a tapering body from a (radius ra) down to b (radius rb), both ends round.
float body(vec2 p, vec2 a, vec2 b, float ra, float rb){
  p-=a; b-=a; float h=dot(b,b); float k=ra-rb;
  if(h<=k*k+1e-4) return length(p)-ra;
  vec2 q=vec2(dot(p,vec2(b.y,-b.x)),dot(p,b))/h; q.x=abs(q.x);
  vec2 c=vec2(sqrt(h-k*k),k);
  float cr=c.x*q.y-c.y*q.x, n=dot(q,q);
  if(cr<0.) return sqrt(h*n)-ra;
  if(cr>c.x) return sqrt(h*(n+1.-2.*q.y))-rb;
  return dot(c,q)-ra;
}
void main(){
  vec2 p=(vUv-.5)*vec2(uW,uH);
  // Along the full funnel (0 at its top, 1 at its final tip): it bends a little to one side, more toward the tip.
  float s=clamp((uTop-p.y)/max(.01,uTop-uEnd),0.,1.);
  p.x-=uBend*s*s;
  float r=mix(uRa,uRb,s);
  float d=body(p,vec2(0.,uTop),vec2(0.,uTip),uRa,uRb)/r;
  // Soft rolling edges (no ruled side).
  d+=(vnoise(vec2(p.y*2.6+uT*.6,uSeed))-.5)*.3;
  float inside=smoothstep(.06,-.28,d);
  float lip=smoothstep(-.62,-.22,d)*inside;
  float neb=fbm(p*1.3+vec2(uSeed,uT*.15));
  vec2 g=floor(p*9.);
  float star=step(.95,hash21(g+uSeed))*smoothstep(.22,0.,length(fract(p*9.)-.5))*(.55+.45*sin(uT*4.+hash21(g)*30.));
  vec3 night=mix(vec3(.04,.04,.13),vec3(.2,.12,.42),neb*neb*1.6)+vec3(.9,.9,1.5)*star*(1.-lip);
  vec3 fringe=mix(vec3(.5,.72,1.75),vec3(1.35,.55,1.25),smoothstep(-.3*r,.3*r,p.x));
  vec3 col=mix(night,fringe*(1.+.6*uGlow),lip*.9);
  // The tip gathers a soft pale glow while it presses down.
  col+=vec3(.45,.55,1.3)*uGlow*exp(-dot(p-vec2(0.,uTip),p-vec2(0.,uTip))/(uRb*uRb*2.2))*inside;
  // Its top melts into the band (no seam, no cap over the band).
  float join=smoothstep(uTop+.2*uRa,uTop-.7*uRa,p.y);
  gl_FragColor=vec4(col,clamp(inside*(.82+.12*lip)*join,0.,1.)*uFade);
}`;

export interface Funnel {
  mesh: THREE.Mesh;
  /** `grow` 0..1 how far it has come down, `fade` its alpha, `glow` the tip's light. */
  set(sec: number, grow: number, fade: number, glow: number): void;
}

/**
 * A funnel of night on the upright plane `z`, hanging at world x `x` from height `top` (inside the band) down to a round tip whose
 * centre is at `tip`; `ra` / `rb` its half widths at the top and the tip; `bend` how far the tip leans sideways.
 */
export function funnel(root: THREE.Object3D, x: number, top: number, tip: number, z: number, ra: number, rb: number, bend: number, seed: number): Funnel {
  const W = 2 * (ra + Math.abs(bend)) + 0.8;
  const H = top - tip + ra + rb + 0.8;
  const yc = (top + ra + tip - rb) / 2;
  const n = (k = 0) => ({ value: k });
  const uniforms = { uW: n(W), uH: n(H), uT: n(), uFade: n(), uTop: n(top - yc), uTip: n(top - yc), uEnd: n(tip - yc), uRa: n(ra), uRb: n(rb), uBend: n(bend), uGlow: n(), uSeed: n(seed) };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: UV_VERT, fragmentShader: FUNNEL_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.position.set(x, yc, z);
  mesh.scale.set(W, H, 1);
  mesh.renderOrder = 6;
  mesh.visible = false;
  root.add(mesh);
  const u = uniforms as Record<string, { value: number }>;
  return {
    mesh,
    set(sec, grow, fade, glow) {
      // Always drawn (its shader compiles on the first frame, not mid-burst), shrunk to nothing and clear while idle.
      const on = fade > 0.01 && grow > 0.01;
      mesh.visible = true;
      mesh.scale.set(on ? W : 1e-4, on ? H : 1e-4, 1);
      u.uT!.value = sec;
      u.uFade!.value = on ? fade : 0;
      u.uGlow!.value = glow;
      u.uTip!.value = top - yc + (tip - top) * grow;
    },
  };
}

/** A point on a quadratic curve from `a` over `c` to `b` at `t` 0..1. */
export function curve(a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3, t: number, out: THREE.Vector3): THREE.Vector3 {
  const s = 1 - t;
  return out.set(s * s * a.x + 2 * s * t * c.x + t * t * b.x, s * s * a.y + 2 * s * t * c.y + t * t * b.y, s * s * a.z + 2 * s * t * c.z + t * t * b.z);
}
