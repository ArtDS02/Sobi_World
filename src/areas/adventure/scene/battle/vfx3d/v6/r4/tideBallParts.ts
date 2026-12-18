// Pieces of v6_042 "Rạp Xiếc Thủy Triều" (R4) that are not in the shared kits: a water roof (a half ellipse of water poured from
// the top over a foe and running down both sides to the ground, translucent teal with white foam on its outer edge and its falling
// heads, the foe left clear inside), the riding wave (a long low swell whose soft crest follows the ball, no straight edge), the
// clear water ball (a liquid core inside a soap-bubble skin) and a glass lens (a bright rim lit from above-left, a dark outline so
// it reads on any ground, a faint clear face). Shapes are signed distances from basic shapes, edges broken by noise.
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

const ROOF_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uT, uFade, uFall, uDrain, uSeed;
void main(){
  // x across (-1..1), y up (0..1); the roof is a half ellipse from the ground on one side, over the top, to the other.
  vec2 p=vec2((vUv.x-.5)*2.,vUv.y);
  vec2 q=vec2(p.x/.8,p.y/.86);
  float r=length(q);
  float th=atan(q.y,q.x);
  float s=abs(th-1.5708)/1.5708; // 0 at the top, 1 at the ground
  float n=fbm(vec2(th*3.+uSeed,r*4.-uT*3.));
  // The falling heads are fat and ragged; the band thins where it has drained from the top.
  float head=smoothstep(uFall-.25,uFall,s);
  float hw=.1+.08*head+.03*(n-.5);
  float off=r-1.-.02*sin(th*9.-uT*10.);
  float lead=s-uFall+.06*(fbm(vec2(r*7.,uT*4.+uSeed))-.5);
  float tail=uDrain-s;
  float d=max(abs(off)-hw,max(lead,tail)*.45);
  float a=smoothstep(.02,-.02,d)*smoothstep(0.,.03,p.y);
  float streak=smoothstep(.55,.72,fbm(vec2(th*14.+uSeed,r*2.-uT*6.)));
  vec3 col=mix(vec3(.06,.52,.64),vec3(.36,.88,.93),.45*streak+.3*(1.-s));
  // Foam on the outer edge (thick), the inner edge (thin) and the heads; spray torn off the outer edge.
  float foam=smoothstep(hw-.08,hw-.01,off)+.7*smoothstep(hw-.035,hw,-off)+1.2*smoothstep(-.16,0.,lead)+.35*streak;
  float spray=smoothstep(.62,.8,fbm(vec2(th*20.+uSeed,uT*5.)))*smoothstep(.1,0.,off-hw)*step(0.,off-hw)*step(s,uFall)*step(uDrain,s);
  foam=clamp(foam,0.,1.);
  col=mix(col,vec3(.96,1.,1.),foam);
  // A thin deep-teal line just outside the foam so the roof reads on a bright field.
  float line=smoothstep(.025,0.,abs(off-hw-.012))*step(s,uFall)*step(uDrain,s)*step(0.,p.y);
  col=mix(mix(col,vec3(.96,1.,1.),spray),vec3(.04,.32,.42),line*(1.-a));
  float al=max(max(a*(.46+.54*foam),spray*.8),line*.6);
  gl_FragColor=vec4(col,al*uFade);
}`;

/**
 * A water roof on a plane with its pivot at the bottom centre: scale x = 2.5 × half width, y = 1.16 × height (the ellipse fills
 * 0.8 / 0.86 of the plane). `set(sec, fade, fall, drain)`: `fall` how far the two heads have run down (0 top .. 1 ground), `drain`
 * how far the top has emptied.
 */
export function waterRoof(root: THREE.Object3D, seed: number, order = 6) {
  const { mesh, u } = plane(root, ROOF_FRAG, ['uT', 'uFade', 'uFall', 'uDrain', 'uSeed'], 'centre', order);
  u.uSeed!.value = seed * 3.1;
  return {
    mesh,
    set(sec: number, fade: number, fall: number, drain: number) {
      mesh.visible = fade > 0.01 && fall > 0.01 && drain < 0.99;
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uFall!.value = fall;
      u.uDrain!.value = drain;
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
  float r=length(p);
  float ang=atan(p.y,p.x);
  float lit=.5+.5*cos(ang-2.36);
  // A glass rim: bright white where the light falls (up-left), clear cyan round the rest, a sheen sliding along it.
  float rim=smoothstep(.1,.07,abs(r-.9));
  vec3 col=mix(vec3(.35,.88,.98),vec3(1.05,1.05,1.05),lit*.85);
  col+=vec3(.25)*smoothstep(.9,1.,cos(ang*2.-uT*3.))*rim;
  // A thin dark teal outline outside the rim, a rainbow fringe inside it, a faint face and a curved highlight.
  float line=smoothstep(.03,.0,abs(r-1.01));
  float fringe=smoothstep(.05,0.,abs(r-.79));
  vec3 rb=.5+.5*cos(6.2832*(ang*.16+uT*.2+vec3(0.,.33,.67)));
  float spec=smoothstep(.07,0.,abs(r-.6))*smoothstep(.75,.98,lit);
  float face=step(r,.8)*.07;
  vec3 c=col*rim+vec3(.05,.3,.38)*line*(1.-rim)+rb*fringe*(1.-rim)+vec3(1.)*spec+vec3(.6,.9,1.)*face;
  float a=max(max(rim*(.8+.2*lit),line*.7),max(fringe*.35,max(spec*.8,face)));
  gl_FragColor=vec4(min(c/max(a,.05),vec3(1.2)),a*uFade);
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
