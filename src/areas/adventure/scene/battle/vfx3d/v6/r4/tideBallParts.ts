// Pieces of v6_042 "Rạp Xiếc Thủy Triều" (R4) that are not in the shared kits: a breaking wave (a curl rising behind a foe and
// falling over it in front, a thick translucent body with a bright core, ragged foam on its outer edge, spray off the crest; the
// foe left clear in its hollow), the riding wave (a long low swell whose soft crest follows the ball, no straight edge), the clear
// water ball (a liquid core inside a soap-bubble skin) and a water lens (clear middle thickening to the edge, slanted glints,
// faint caustics, no hard ring). Shapes are signed distances / spirals from basic shapes, edges broken by noise.
import * as THREE from 'three';
import { NOISE, UV_VERT } from '../../glsl';
import { bubbleSkin, liquid } from '../../waterParts';

/** A shader plane with numeric uniforms, hidden until set; `pivot` moves the plane so (0,0) is its bottom centre or bottom left. */
function plane(root: THREE.Object3D, frag: string, names: string[], pivot: 'centre' | 'left' | 'mid', order: number) {
  const u: Record<string, { value: number }> = {};
  for (const k of names) u[k] = { value: 0 };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: UV_VERT, fragmentShader: frag, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(1, 1);
  if (pivot !== 'mid') geo.translate(pivot === 'left' ? 0.5 : 0, 0.5, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  mesh.renderOrder = order;
  root.add(mesh);
  return { mesh, u };
}

const CURL_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uT, uFade, uLip, uTail, uSeed;
const float A0=-.2;
// The curl is a band along a tightening spiral round a hollow over the foe: a fat back body that thins into a falling lip.
float rad(float a){ return .66*(1.-.18*(a-A0)/3.1416); }
float bandW(float a){ return mix(.3,.09,smoothstep(.4,3.5,a)); }
void main(){
  vec2 p=vec2((vUv.x-.5)*2.2,vUv.y*1.75);
  vec2 d=p-vec2(-.1,.76);
  float a=atan(d.y,d.x);
  if(a<A0) a+=6.2832;
  float n=fbm(vec2(a*2.5+uSeed,length(d)*3.-uT*2.));
  float toHead=uLip-a;
  float hw=bandW(a)*(1.+.3*(n-.5))*(1.+.8*smoothstep(.5,0.,toHead));
  float s=(length(d)-rad(a))/hw;
  float edge=smoothstep(1.08,.85,abs(s)+.3*(n-.5)+.25*step(0.,s)*(fbm(vec2(a*30.,uT*4.+uSeed))-.5));
  float head=smoothstep(-.05,.12,toHead+.15*(fbm(vec2(s*2.,uT*5.+uSeed))-.5));
  float tail=smoothstep(-.05,.3,a-uTail);
  float foot=smoothstep(A0,A0+.9,a+.35*(n-.5));
  float m=edge*head*tail*foot;
  // Water running along the band: a bright core line with streaks, deep teal on the hollow's side.
  float fl=fbm(vec2(a*9.-uT*7.+uSeed,s*1.5));
  float cs=(s-.1)/.38;
  float core=exp(-cs*cs);
  vec3 col=mix(vec3(.02,.3,.55),vec3(.15,.66,.9),smoothstep(-1.,.3,s));
  col=mix(col,vec3(.8,1.,1.),core*(.35+.5*fl));
  // Ragged white foam on the outer edge, heaviest over the crest, and boiling at the falling head.
  float crest=smoothstep(.5,1.8,a)*smoothstep(3.7,2.7,a);
  float foam=smoothstep(.05,.7,s+.7*(fbm(vec2(a*12.+uSeed,uT*3.))-.5))*(.6+.6*crest);
  foam=max(foam,smoothstep(.4,0.,toHead)*smoothstep(.35,.6,fbm(vec2(a*8.,s*3.+uT*4.))+.15));
  foam=clamp(foam,0.,1.);
  col=mix(col,vec3(.96,1.,1.),foam);
  float al=m*(.6+.2*core+.3*foam);
  // Spray torn off the outer edge over the crest and the head.
  float sp=smoothstep(.66,.74,fbm(vec2(a*26.+uSeed,length(d)*14.-uT*6.)))*smoothstep(.9,1.3,s)*smoothstep(2.2,1.4,s);
  sp*=max(crest,smoothstep(.6,0.,toHead))*head*tail*foot;
  col=mix(col,vec3(.96,1.,1.),sp*(1.-m));
  gl_FragColor=vec4(col,max(al,sp*.85)*uFade);
}`;

/**
 * A breaking wave on a plane with its pivot at the bottom centre (the foe's feet), its back on +x (scale x = ±2.2 × size,
 * y = 1.75 × size; the hollow is about 0.6 size wide at 0.8 size up). `set(sec, fade, lip, tail)`: `lip` the spiral angle the
 * falling head has reached (0.3 rising .. 1.9 over the crest .. 3.6 down in front), `tail` how far the back has drained.
 */
export function waterCurl(root: THREE.Object3D, seed: number, order = 6) {
  const { mesh, u } = plane(root, CURL_FRAG, ['uT', 'uFade', 'uLip', 'uTail', 'uSeed'], 'centre', order);
  u.uSeed!.value = seed * 3.1;
  return {
    mesh,
    set(sec: number, fade: number, lip: number, tail: number) {
      mesh.visible = fade > 0.01 && tail < lip - 0.05;
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uLip!.value = lip;
      u.uTail!.value = tail;
    },
  };
}

const RIDE_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uT, uFade, uC, uTop;
void main(){
  float x=vUv.x, y=vUv.y;
  float n=fbm(vec2(x*7.-uT*1.5,y*2.+uT));
  // A long back slope and a steeper front under the crest at uC; small running swells elsewhere.
  float dx=x-uC;
  float prof=exp(-dx*dx/(dx<0.?.06:.008));
  float top=.07+(uTop-.07)*prof+.03*(n-.5)+.02*sin(x*48.-uT*9.)*(1.-prof);
  float body=smoothstep(top+.01,top-.04,y)*smoothstep(0.,.14,x)*smoothstep(1.,.84,x)*smoothstep(0.,.05,y);
  float streak=fbm(vec2(x*16.-uT*2.,y*5.));
  vec3 col=mix(vec3(.05,.5,.62),vec3(.4,.9,.94),clamp(y/max(.1,uTop),0.,1.)*.6+.2*n);
  // Foam: a soft broken band along the whole top, thickest on the crest, a few streaks down the face.
  float crest=smoothstep(top-.07-.06*prof,top-.01,y)*(.7+.3*smoothstep(.35,.6,fbm(vec2(x*20.,uT*2.))));
  float foam=clamp(crest+smoothstep(.62,.75,streak)*.35*prof,0.,1.);
  col=mix(col,vec3(.96,1.,1.),foam);
  gl_FragColor=vec4(col,body*(.4+.55*foam)*uFade);
}`;

/** The riding wave on a plane with its pivot at the bottom left (scale x = ±length, y = height): `set(sec, fade, crest 0..1, top 0..1)`. */
export function rideWave(root: THREE.Object3D, order = 4) {
  const { mesh, u } = plane(root, RIDE_FRAG, ['uT', 'uFade', 'uC', 'uTop'], 'left', order);
  return {
    mesh,
    set(sec: number, fade: number, crest: number, top: number) {
      mesh.visible = fade > 0.01;
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uC!.value = crest;
      u.uTop!.value = top;
    },
  };
}

/** The clear ball: a faint liquid core and an iridescent skin, both unit spheres under one group (scale the group by the radius). */
export function waterBall(root: THREE.Object3D) {
  const group = new THREE.Group();
  group.visible = false;
  root.add(group);
  const core = liquid();
  core.mat.depthTest = false;
  core.mat.depthWrite = false;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.9, 40, 24), core.mat);
  body.renderOrder = 6;
  const skin = bubbleSkin();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), skin.mat);
  shell.renderOrder = 7;
  group.add(body, shell);
  return {
    group,
    body,
    set(sec: number, fade: number, glow = 0) {
      group.visible = fade > 0.01;
      core.set(sec, 0.42 * fade, glow);
      skin.set(sec, fade);
    },
  };
}

const LENS_FRAG = `
varying vec2 vUv;
uniform float uFade, uT;
void main(){
  vec2 p=(vUv-.5)*2.4;
  float ang=atan(p.y,p.x);
  // A water lens: the outline wobbles a little, the middle is clear and the glass thickens toward the edge (fresnel).
  float rr=1.+.03*sin(ang*3.+uT*4.)+.02*sin(ang*5.-uT*3.);
  float r=length(p)/rr;
  float inside=smoothstep(1.03,.96,r);
  float fres=pow(clamp(r,0.,1.),3.);
  // Light from above-left: a broad slanted glint across the face, a thin second one, a bright spot, the far edge lit through.
  float sx=(p.x-p.y)*.7071;
  float glint=smoothstep(.2,.0,abs(sx+.35+.06*sin(uT*1.3)))*.55+smoothstep(.05,0.,abs(sx+.02+.05*sin(uT*1.3)))*.35;
  glint*=smoothstep(.95,.5,r);
  float spot=smoothstep(.17,0.,length(p-vec2(-.42,.5)));
  float far=smoothstep(.6,.97,r)*smoothstep(.2,.9,dot(p/max(r,.01),vec2(.6,-.8)));
  // Bent light inside the glass: faint caustic lines that drift.
  float cau=smoothstep(.9,1.,sin(p.x*5.+sin(p.y*4.+uT*1.7)*1.4))*.25*(1.-fres);
  float rim=smoothstep(.05,0.,abs(r-.985))*.3;
  vec3 col=mix(vec3(.45,.86,.98),vec3(.82,.98,1.),fres);
  col=mix(col,vec3(1.05),clamp(glint+spot+.6*far+cau,0.,1.));
  float a=inside*(.05+.4*fres+.55*glint+.85*spot+.45*far+cau)+rim;
  gl_FragColor=vec4(col,clamp(a,0.,1.)*uFade);
}`;

/** A glass lens on a plane facing the camera (scale = 2.4 × radius): `set(sec, fade)`. */
export function lens(root: THREE.Object3D) {
  const { mesh, u } = plane(root, LENS_FRAG, ['uFade', 'uT'], 'mid', 7);
  return {
    mesh,
    set(sec: number, fade: number) {
      mesh.visible = fade > 0.01;
      u.uT!.value = sec;
      u.uFade!.value = fade;
    },
  };
}
