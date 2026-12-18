// Pieces of v6_038 "Chòm Sao Lạc Nhịp" (R4) that are not in the shared part kits: the band of night sky (a long ribbon of night with
// soft, rolling edges, nebula and twinkling stars inside, its lips split blue on top and rose underneath like riftParts.rift) drawn
// as a signed distance on one upright plane, so it can pinch down into a funnel over each foe, fork into tongues toward the allies and
// break into star dust; and the camera ray onto that plane (where a unit's head appears on it). The plane's x / z never change.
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
uniform vec3 uF0, uF1, uF2, uB0, uB1, uB2;
float stars(vec2 p, float seed, float t){
  vec2 g=floor(p*9.); float s=step(.955,hash21(g+seed));
  vec2 f=fract(p*9.)-.5; float d=length(f);
  return s*smoothstep(.22,.0,d)*(.55+.45*sin(t*4.+hash21(g+3.1)*30.));
}
// Pinches the centre line down to a funnel tip over a foe: f = (x, tip y, pinch 0..1).
void funnel(vec3 f, float x, inout float c, inout float w){
  float g=exp(-pow((x-f.x)/.62,2.))*f.z;
  c=mix(c,f.y,g); w*=1.-.72*g;
}
// A tongue from the split point (uForkX, c0) to b = (x, y, grow 0..1): distance in half widths (below 1 is inside).
float tongue(vec2 p, vec3 b, float c0, float w0){
  if(b.z<.01) return 9.;
  float s=(uForkX-p.x)/max(.01,uForkX-b.x);
  float lim=b.z;
  float yc=mix(c0,b.y,smoothstep(0.,1.,clamp(s,0.,1.)));
  float w=w0*uForkW*(1.-.45*clamp(s,0.,1.));
  vec2 tip=vec2(mix(uForkX,b.x,lim),mix(c0,b.y,smoothstep(0.,1.,lim)));
  // Only between the split and the tongue's front, which ends in a round cap.
  float body=s>=0. && s<=lim ? abs(p.y-yc)/w : 9.;
  return min(body,length(p-tip)/(w0*uForkW*(1.-.45*lim)));
}
void main(){
  vec2 p=vec2((vUv.x-.5)*uW,uY0+(vUv.y-.5)*uH);
  float x=p.x;
  // The centre line rolls slowly; the band swells and narrows like a drifting cloud and ends in round, blunt caps (no point).
  float c=uY+.22*sin(x*1.15+uT*.9)+.08*sin(x*2.7-uT*1.3);
  float cap=uHalf*1.5;
  float ex=clamp((abs(x)-(uLen-cap))/cap,0.,1.);
  float end=sqrt(max(0.,1.-ex*ex));
  float w=uHalf*end*(1.+.22*sin(x*1.3+uT*.7)+.12*sin(x*3.1-uT*.5));
  funnel(uF0,x,c,w); funnel(uF1,x,c,w); funnel(uF2,x,c,w);
  float c0=uY+.22*sin(uForkX*1.15+uT*.9)+.08*sin(uForkX*2.7-uT*1.3);
  // Past the split the body gives way to the tongues.
  w*=1.-uFork*smoothstep(uForkX-.05,uForkX-.6,x);
  // Billowing lips: broad lobes (different on the top and the bottom edge) and a finer ripple on them.
  float e=(vnoise(vec2(x*1.3+uT*.35,p.y>c ? 3.:9.))-.5)*.4+(vnoise(vec2(x*4.+uT*.6,p.y*2.))-.5)*.16;
  float d=w>.002 ? (p.y-c)/w : 9.;
  float t=min(min(tongue(p,uB0,c0,uHalf),tongue(p,uB1,c0,uHalf)),tongue(p,uB2,c0,uHalf));
  float ad=min(abs(d),t)+e;
  float inside=smoothstep(1.,.72,ad);
  float lip=smoothstep(.5,.82,ad)*inside;
  float neb=fbm(p*1.3+vec2(uT*.12,0.));
  vec3 night=mix(vec3(.04,.04,.13),vec3(.2,.12,.42),neb*neb*1.6)+vec3(.9,.9,1.5)*stars(p,3.,uT)*(1.-lip);
  vec3 fringe=(d>0. && t>abs(d)) ? vec3(.5,.72,1.75) : vec3(1.35,.55,1.25);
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
  const uniforms = { uW: n(w), uH: n(h), uY0: n(y), uT: n(), uFade: n(), uLen: n(), uHalf: n(), uY: n(y), uDust: n(), uForkX: n(), uFork: n(), uForkW: n(1), uGlow: n(), uF0: v(), uF1: v(), uF2: v(), uB0: v(), uB1: v(), uB2: v() };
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

/** A point on a quadratic curve from `a` over `c` to `b` at `t` 0..1. */
export function curve(a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3, t: number, out: THREE.Vector3): THREE.Vector3 {
  const s = 1 - t;
  return out.set(s * s * a.x + 2 * s * t * c.x + t * t * b.x, s * s * a.y + 2 * s * t * c.y + t * t * b.y, s * s * a.z + 2 * s * t * c.z + t * t * b.z);
}
