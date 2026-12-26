// The ink print of v6_001: a standing side-view silhouette of a small creature like the units (a rounded body, a big round head up
// front with a snout and two pointed ears, four stubby legs, a long brush-stroke tail, ink running down its back), drawn as a
// signed distance from basic shapes only. Deep ink paint with a violet sheen toward the shoulders, a thin bright violet rim, the outline
// eaten by slow noise like the approved murk, two small pale eyes on the facing side and a hollow pale curve in the chest. It rises
// out of the ground (cut at the ground line), can sink back, can have a hole punched through the chest and can break into holes.
import * as THREE from 'three';
import { NOISE, UV_VERT } from '../../glsl';

/** Width / height of the print's plane. */
export const PRINT_ASPECT = 1.05;

const PRINT_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uT, uFade, uLift, uEye, uCurve, uHole, uBreak, uSeed;
float smin(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float ell(vec2 p, vec2 r){ return (length(p/r)-1.)*min(r.x,r.y); }
// An isosceles triangle with its tip at the origin and its base q.y below (half width q.x).
float tri(vec2 p, vec2 q){
  p.x=abs(p.x); p.y=-p.y;
  vec2 a=p-q*clamp(dot(p,q)/dot(q,q),0.,1.);
  vec2 b=p-q*vec2(clamp(p.x/q.x,0.,1.),1.);
  float s=-sign(q.y);
  vec2 d=min(vec2(dot(a,a),s*(p.x*q.y-p.y*q.x)),vec2(dot(b,b),s*(p.y-q.y)));
  return -sqrt(d.x)*sign(d.y);
}
// A segment from a to b whose radius tapers from ra to rb.
float taper(vec2 p, vec2 a, vec2 b, float ra, float rb){
  vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
  return length(pa-ba*h)-mix(ra,rb,h);
}
void main(){
  vec2 p=vec2((vUv.x-.5)*${PRINT_ASPECT.toFixed(2)},vUv.y);
  // Lifted: the shape is sampled higher, so it stands lower and the ground cuts it (rising out of / sinking into the pool).
  vec2 q=p+vec2(0.,uLift);
  // Side view, facing +x: a rounded body, a big round head up front with a short snout, two pointed ears leaning back, four stubby
  // legs and a long thin brush-stroke tail curling up behind (an ink beast of its own, not any known character).
  float body=ell(q-vec2(-.07,.34),vec2(.3,.2));
  float head=length(q-vec2(.19,.6))-.24;
  float snout=ell(q-vec2(.41,.54),vec2(.075,.065));
  float ears=min(tri(q-vec2(.03,.98)-vec2(-(q.y-.98)*.25,0.),vec2(.065,.22)),tri(q-vec2(.27,.97)-vec2(-(q.y-.97)*.2,0.),vec2(.06,.2)));
  float tail=min(taper(q,vec2(-.33,.4),vec2(-.45,.52),.05,.03),taper(q,vec2(-.45,.52),vec2(-.47,.78),.03,.006));
  float legs=min(min(ell(q-vec2(-.29,.1),vec2(.06,.1)),ell(q-vec2(-.15,.09),vec2(.06,.1))),min(ell(q-vec2(.02,.1),vec2(.06,.1)),ell(q-vec2(.15,.09),vec2(.06,.1))));
  float bits=min(snout,tail);
  float d=smin(body,head,.07);
  d=smin(d,ears,.04); d=smin(d,bits,.04); d=smin(d,legs,.05);
  // A slow noisy outline (never a hard cut-out edge).
  float n=fbm(q*3.4+vec2(uSeed,-uT*.25));
  d+=(n-.5)*.05+(fbm(q*9.+vec2(-uT*.2,uSeed))-.5)*.014;
  // The hole the blow punches through the chest, ragged.
  float hole=length(q-vec2(-.05,.4))-uHole*.11+(n-.5)*.04;
  d=max(d,-hole);
  float body_a=smoothstep(.012,-.012,d);
  // Breaking: holes spread through it from the noise.
  float cut=uBreak*.95-fbm(q*6.+uSeed*3.);
  body_a*=1.-smoothstep(-.02,.02,cut);
  float rim=max(smoothstep(-.03,-.006,d),smoothstep(.05,0.,abs(cut))*step(.01,uBreak));
  // Deep ink at the feet, a violet sheen toward the shoulders and the top of the head.
  vec3 col=mix(vec3(.04,.025,.09),vec3(.22,.12,.4),smoothstep(.15,.9,q.y));
  col+=vec3(.11,.07,.22)*smoothstep(.55,.78,fbm(q*3.+vec2(uT*.2,uT*.13)))*(1.-rim);
  // Ink running down the back: thin wavering streaks from the top of the back and the head, fading as they drip.
  float w=fract(q.x*8.+(fbm(vec2(q.x*5.,q.y*2.5-uT*.15))-.5)*1.8);
  float drip=smoothstep(.14,.04,abs(w-.5)-.3)*smoothstep(.36,.56,q.y+.35*fbm(vec2(floor(q.x*8.)*3.1,uSeed)))*smoothstep(.3,.0,q.x+.05);
  col=mix(col,vec3(.34,.2,.58),drip*.38*(1.-rim));
  col=mix(col,vec3(.62,.44,1.),rim*.85);
  // The hollow curve: a pale open arc in the chest.
  vec2 c=q-vec2(-.06,.45);
  float ang=atan(c.y,c.x);
  float arc=smoothstep(.014,.004,abs(length(c)-.075))*smoothstep(-.2,.4,-cos(ang))*uCurve;
  col=mix(col,vec3(.86,.74,1.),arc*.8);
  // Two small pale eyes on the facing (+x) side of the head.
  float eh=.004+.036*uEye;
  float e=max(smoothstep(1.,.7,length((q-vec2(.22,.64))/vec2(.028,eh))),smoothstep(1.,.7,length((q-vec2(.33,.63))/vec2(.026,eh))));
  col=mix(col,vec3(.95,.86,1.1),e*step(.05,uEye));
  float ground=smoothstep(0.,.03,p.y);
  // A dim violet haze painted around the feet (paint, not light).
  float haze=smoothstep(.16,0.,p.y)*smoothstep(.42,.12,abs(p.x+.05))*.45*(1.-clamp(uLift,0.,1.));
  float a=body_a*ground;
  col=mix(vec3(.32,.18,.58),col,a);
  gl_FragColor=vec4(col,max(a,haze)*uFade);
}`;

export interface PrintLook {
  sec: number;
  fade: number;
  /** 0 = standing on the ground, 1 = entirely under it. */
  lift: number;
  eye: number;
  curve: number;
  hole: number;
  broken: number;
}

/** The print on a plane whose pivot is at its feet; scale it (width = PRINT_ASPECT × height, negative x to face −x) and place it. */
export function inkPrint(root: THREE.Object3D, seed: number, order = 5) {
  const names = ['uT', 'uFade', 'uLift', 'uEye', 'uCurve', 'uHole', 'uBreak', 'uSeed'];
  const u: Record<string, { value: number }> = {};
  for (const k of names) u[k] = { value: 0 };
  u.uSeed!.value = seed * 2.3;
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: UV_VERT, fragmentShader: PRINT_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  mesh.renderOrder = order;
  root.add(mesh);
  return {
    mesh,
    set(l: PrintLook) {
      mesh.visible = l.fade > 0.01 && l.lift < 0.98;
      u.uT!.value = l.sec;
      u.uFade!.value = l.fade;
      u.uLift!.value = l.lift;
      u.uEye!.value = l.eye;
      u.uCurve!.value = l.curve;
      u.uHole!.value = l.hole;
      u.uBreak!.value = l.broken;
    },
  };
}
