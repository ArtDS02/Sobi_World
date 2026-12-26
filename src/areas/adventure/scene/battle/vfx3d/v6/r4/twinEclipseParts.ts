// Pieces of the R4 v6_046 "Nhật Nguyệt Giao Hòa" (also used by v6_050) that are not in the part kits: one half of a thick eclipse
// disc (a camera-facing plane whose signed-distance shape is a disc tilted about 20°: a lit face, a darker wall showing its thickness
// below, a bright rim on the upper edge only; the cut between the halves bends with slow noise, never a straight line), the hollow
// core left between the halves (the sash both skills use is in twinEclipseSash.ts), and a curtain of warm light that runs across the
// team. Pure functions of the values set.
import * as THREE from 'three';
import { NOISE, UV_VERT } from '../../glsl';
import { lightBlend } from '../../quads';

type U = Record<string, { value: number }>;
/** The stage's camera looks down this way (fixed, see stage3d.ts). */
export const VIEW = new THREE.Vector3(0, 23.7, 36.4).normalize();
/** Turn (about x) that makes a +z plane face the stage's camera. */
export const FACE = -Math.atan2(23.7, 36.4);

function shaded(frag: string, names: readonly string[], light: boolean, vert = UV_VERT) {
  const uniforms: Record<string, { value: number | THREE.Vector3 }> = {};
  for (const n of names) uniforms[n] = { value: 0 };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  if (light) lightBlend(mat);
  return { mat, u: uniforms as U };
}

const DISC_FRAG = `
${NOISE}
varying vec2 vUv;
uniform float uT, uFade, uGrow, uBody, uKind, uAng, uSeed, uOx, uOy, uLit, uSide, uRays;
void main(){
  vec2 p=(vUv-.5)*3.;
  float n=fbm(p*1.7+vec2(uSeed,uT*.12));
  float n2=fbm(p*4.3+vec2(-uT*.2,uSeed*1.7));
  // Ink frays at its edge, gold only shimmers.
  float fray=mix(.04,.075,uKind)*(n-.5)*2.+mix(.012,.03,uKind)*(n2-.5)*2.;
  // A disc tilted toward the camera: the face, and its wall (the thickness) showing below it.
  float face=1.-length(vec2(p.x,p.y/.92))+fray;
  float wall=1.-length(vec2(p.x,(p.y+.17)/.92))+fray;
  // The cut between the halves: through the middle at angle uAng, bending softly, sliding with the noise.
  vec2 dn=vec2(cos(uAng),sin(uAng)); vec2 dt=vec2(-dn.y,dn.x);
  float along=dot(p,dt);
  float cut=(dot(p,dn)-(.15*sin(along*2.1+1.3)+(fbm(vec2(along*1.6+1.3,uT*.2))-.5)*.26))*uSide;
  float side=smoothstep(-.015,.04,cut);
  // Reveal from a point (gold grows from its middle, ink spreads from the side its source is on).
  float reveal=smoothstep(0.,.18,uGrow*3.2-length(p-vec2(uOx,uOy))+(n-.5)*.5);
  if(uRays>.5){
    // The gold's corona (light, its own mesh): long and short rays turning slowly, only outside the face and on the gold side.
    float r0=length(vec2(p.x,p.y/.92)); float a0=atan(p.y,p.x);
    float ry=pow(.5+.5*cos((a0+uT*.25)*13.),6.)*smoothstep(1.48,1.04,r0+(n-.5)*.2)+.55*pow(.5+.5*cos((a0-uT*.18)*31.),12.)*smoothstep(1.25,1.02,r0);
    float out0=smoothstep(.96,1.04,r0)*smoothstep(-.1,.25,cut);
    float ga=ry*out0*reveal*(uBody+(1.-uBody)*.3);
    gl_FragColor=vec4(vec3(1.4,1.05,.45)*(.8+.4*n2),ga*uFade);
    return;
  }
  float inFace=smoothstep(0.,.03,face);
  float inWall=smoothstep(0.,.03,wall)*(1.-inFace);
  // Shading as a tilted disc lit from the upper left: lit upper face, a shadowed lower face, a bright rim only along the top.
  float up=clamp(dot(normalize(p+1e-4),vec2(-.35,.94))*.5+.5,0.,1.);
  float r=length(vec2(p.x,p.y/.92));
  float band=smoothstep(.7,.76,r+fray*.5);
  float rimTop=smoothstep(.09,0.,face)*smoothstep(.45,.85,up);
  float seam=smoothstep(.09,0.,cut)*inFace;
  vec3 col;
  if(uKind<.5){
    // Gold: two painted tones (a warm inner field, a deeper outer band), a glint running round the band, a hot rim.
    vec3 inner=mix(vec3(.92,.5,.1),vec3(1.38,1.08,.45),smoothstep(.2,.9,up));
    vec3 outer=mix(vec3(.62,.27,.04),vec3(1.05,.66,.18),smoothstep(.25,.95,up));
    col=mix(inner,outer,band);
    // Painted mottling, and a soft highlight where the light meets the face.
    col+=vec3(.2,.13,.03)*(smoothstep(.5,.8,n2)-.4)*(1.-band);
    col+=vec3(.45,.38,.22)*exp(-dot(p-vec2(-.32,.42),p-vec2(-.32,.42))/.09)*(1.-band);
    // The disc's thickness where it was cut: a deep amber face just past the cut.
    float cutFace=smoothstep(-.17,-.12,cut)*(1.-side)*inFace;
    float a=atan(p.y,p.x);
    float run=exp(-pow(mod(a-uT*1.9+3.14159,6.28318)-3.14159,2.)/.08)*band;
    col+=vec3(.9,.8,.5)*run;
    col=mix(col,vec3(.42,.2,.04),inWall);
    col=mix(col,vec3(1.75,1.6,1.15),rimTop*.9);
    col=mix(col,vec3(1.6,1.35,.8),seam*.75);
    col=mix(col,mix(vec3(.38,.15,.02),vec3(.62,.3,.05),smoothstep(-.17,-.02,cut)),cutFace);
    col*=.55+.45*uLit;
    side=max(side,cutFace);
  } else {
    // Ink: deep ink with a slow violet sheen; its only light is a thin violet rim, on the top edge and along the cut.
    col=mix(vec3(.035,.02,.08),vec3(.17,.09,.31),smoothstep(.35,.75,fbm(p*2.2+vec2(uT*.18,-uT*.1))));
    col+=vec3(.07,.04,.13)*smoothstep(.3,.95,up);
    col=mix(col,vec3(.02,.01,.04),inWall);
    col=mix(col,vec3(.62,.42,1.05),max(rimTop*.85,seam*.6));
  }
  float body=max(inFace,inWall*.97)*side*reveal;
  // When the body goes the rim stays: a thin eclipse ring.
  float ring=smoothstep(.07,0.,abs(face-.035+(n2-.5)*.05))*(.45+.55*smoothstep(.3,.7,n))*side*reveal;
  vec3 ringCol=uKind<.5?vec3(1.6,1.3,.6):vec3(.7,.5,1.2);
  col=mix(ringCol,col,uBody);
  float a=max(body*uBody,ring*(1.-uBody)*.55);
  if(a*uFade<.004) discard;
  gl_FragColor=vec4(col,a*uFade);
}`;
export interface DiscLook {
  sec: number;
  fade: number;
  /** 0..1 how far the half has been revealed from its start point (ox, oy in disc radii). */
  grow: number;
  /** 1 = the painted body, 0 = only its thin rim (the eclipse ring). */
  body: number;
  /** Brightness of the gold (0..1); ink ignores it. */
  lit: number;
}
/** Width of a half's plane as a share of its disc's diameter. */
export const DISC_PLANE = 1.5;
/**
 * One half of the eclipse disc (`ink` false = gold, which also gets a corona of rays as light) on a camera-facing plane,
 * DISC_PLANE × its diameter: gold keeps the side the normal at `ang` (radians, in the plane) points into, ink the other, so both
 * share one bending cut; place, scale (diameter × DISC_PLANE) and turn `mesh` yourself.
 */
export function halfDisc(root: THREE.Object3D, ink: boolean, ang: number, seed: number, ox = 0, oy = 0) {
  const names = ['uT', 'uFade', 'uGrow', 'uBody', 'uKind', 'uAng', 'uSeed', 'uOx', 'uOy', 'uLit', 'uSide', 'uRays'];
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1));
  mesh.rotation.x = FACE;
  mesh.visible = false;
  mesh.renderOrder = ink ? 6 : 5;
  root.add(mesh);
  const layers = (ink ? [false] : [false, true]).map((rays) => {
    const { mat, u } = shaded(DISC_FRAG, names, rays);
    u.uKind!.value = ink ? 1 : 0;
    u.uAng!.value = ang;
    u.uSeed!.value = seed;
    u.uOx!.value = ox;
    u.uOy!.value = oy;
    u.uSide!.value = ink ? -1 : 1;
    u.uRays!.value = rays ? 1 : 0;
    return { mat, u };
  });
  mesh.material = layers[0]!.mat;
  const corona = layers[1] ? new THREE.Mesh(mesh.geometry, layers[1].mat) : null;
  if (corona) {
    corona.renderOrder = 4;
    mesh.add(corona);
  }
  return {
    mesh,
    set(l: DiscLook) {
      mesh.visible = l.fade > 0.01 && l.grow > 0.01;
      for (const { u } of layers) {
        u.uT!.value = l.sec;
        u.uFade!.value = l.fade;
        u.uGrow!.value = l.grow;
        u.uBody!.value = l.body;
        u.uLit!.value = l.lit;
      }
    },
  };
}

const CORE_FRAG = `
${NOISE}
varying vec2 vUv; uniform float uT, uFade, uFill, uOpen;
void main(){
  vec2 p=(vUv-.5)*2.; vec2 e=vec2(p.x,p.y/.9);
  float r=length(e); float a=atan(e.y,e.x);
  float n=fbm(vec2(a*2.+uT*.6,r*3.));
  float rr=.78+.04*(n-.5);
  // A thin silver rim, even all round; light runs round it.
  float th=.03*uOpen;
  float rim=smoothstep(th+.02,th*.3,abs(r-rr))*step(.002,uOpen);
  float run=.6+.4*sin(a*3.-uT*4.);
  // Inside: empty, until the motes fill it with a warm glow from the middle out.
  float fill=smoothstep(rr*uFill+.05,rr*uFill-.25,r)*uFill;
  vec3 col=vec3(1.05,1.08,1.25)*rim*run*1.2+vec3(1.3,.95,.45)*fill*(.75+.25*n);
  gl_FragColor=vec4(col,clamp(rim*run+fill,0.,1.)*uFade);
}`;
/** The hollow core between the halves (light; a camera-facing plane): `set(sec, fade, open 0..1, fill 0..1)`. */
export function hollowCore(root: THREE.Object3D) {
  const { mat, u } = shaded(CORE_FRAG, ['uT', 'uFade', 'uFill', 'uOpen'], true);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.rotation.x = FACE;
  mesh.visible = false;
  mesh.renderOrder = 4;
  root.add(mesh);
  return {
    mesh,
    set(sec: number, fade: number, open: number, fill: number) {
      mesh.visible = fade > 0.01 && (open > 0.01 || fill > 0.01);
      u.uT!.value = sec;
      u.uFade!.value = fade;
      u.uOpen!.value = open;
      u.uFill!.value = fill;
    },
  };
}

const WASH_FRAG = `
${NOISE}
varying vec2 vUv; uniform float uPos, uFade, uT;
void main(){
  vec2 p=(vUv-.5)*2.;
  // A curtain of warm light crossing the team along x: a bright waving front, brightest near the ground, fading upward, a soft
  // glow left behind it; light only, so the allies stay readable through it.
  float wav=(fbm(vec2(p.y*1.8,uT*.9))-.5)*.22;
  float x=p.x-wav;
  float front=exp(-pow((x-uPos)/.09,2.));
  float behind=smoothstep(uPos+.04,uPos-.45,x)*smoothstep(uPos-1.3,uPos-.45,x)*.22;
  float v=smoothstep(1.,-.2,p.y)*smoothstep(-1.,-.8,p.y);
  float streak=.7+.3*sin(p.y*9.-uT*14.+x*3.);
  vec3 col=mix(vec3(1.15,.82,.32),vec3(1.45,1.3,.8),front);
  gl_FragColor=vec4(col,(front*streak*.75+behind)*v*uFade*smoothstep(1.,.85,abs(p.x)));
}`;
/** A curtain of warm light (light; a camera-facing plane, 1 × 1): `set(front −1..1 along x, fade, sec)`. */
export function wash(root: THREE.Object3D) {
  const { mat, u } = shaded(WASH_FRAG, ['uPos', 'uFade', 'uT'], true);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.rotation.x = FACE;
  mesh.visible = false;
  mesh.renderOrder = 3;
  root.add(mesh);
  return {
    mesh,
    set(front: number, fade: number, sec: number) {
      mesh.visible = fade > 0.01;
      u.uPos!.value = front;
      u.uFade!.value = fade;
      u.uT!.value = sec;
    },
  };
}
