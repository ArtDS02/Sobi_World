// Curled leaves (019, 035, 086, 115) and ink film (023). Displace a grid in camera space,
// folding both edges independently. Inks, cuticle, rim and veins stay attached to the moving surface.
import * as THREE from 'three';
import { NOISE } from '../glsl';
import type { Materials } from './materials';
import type { P } from './paint';

const bend = `
varying vec2 vUv;
uniform float curl,clockT,film;
void main(){
  vUv=uv;
  vec3 p=position;
  float x=2.*p.x, y=2.*p.y;
  float wave=sin(x*4.+clockT*5.);
  if(film<.5){
    p.x*=1.-.21*curl*x*x;
    p.z+=curl*.19*x*x+.045*y*y;
    p.y+=curl*.54*x*x+.036*wave-.068*(1.-x*x);
  }else{
    p.z+=.23*curl*x*x;
    p.y+=.061*wave+.14*curl*x*x+.098*curl*x*y;
    p.x+=.046*sin(y*3.+clockT*6.)+.074*y*curl;
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const skin = `
${NOISE}
varying vec2 vUv;
uniform float curl,clockT,film,alpha,dry;
void main(){
  vec2 p=(vUv-.5)*2.;
  float grain=vnoise(p*12.);
  float fleck=fbm(p*5.+vec2(clockT*.73,.0));
  if(film>.5){
    vec2 q=abs(p)-vec2(.75,.77);
    float r=length(max(q,0.))+.054*(grain-.5);
    float edge=1.-smoothstep(.153,.188,r);
    float border=smoothstep(.081,.13,r);
    float streak=1.-smoothstep(.018,.16,abs(p.x+.39*p.y-sin(clockT*4.)));
    vec3 col=mix(vec3(.046,.026,.078),vec3(.32,.117,.47),fleck);
    col+=vec3(.52,.23,.77)*(border+.49*streak);
    col+=vec3(.31,.19,.68)*step(.79,grain);
    gl_FragColor=vec4(col,edge*alpha);
  }else{
    float l=p.x;
    float width=pow(max(.0,1.-abs(l)),.59)*1.05*(.93-.19*l);
    float r=abs(p.y)/max(.001,width)+.063*grain;
    float rim=smoothstep(.84,.98,r);
    float mid=1.-smoothstep(.017,.046,abs(p.y));
    float vein=abs(fract((l-.51*abs(p.y)-.14*p.y*p.y)*3.46)-.5);
    float veins=(1.-smoothstep(.017,.06,vein))*(1.-smoothstep(.46,.95,r));
    vec3 tone=mix(vec3(.08,.26,.19),vec3(.5,.78,.19),clamp(.63+.19*sign(p.y)+.5*fleck-.41*r,0.,1.));
    tone=mix(tone,vec3(.46,.36,.29)+vec3(.31,.28,.19)*fleck,dry);
    tone+=vec3(.29,.24,.12)*(mid+.64*veins);
    tone*=1.-.53*rim;
    gl_FragColor=vec4(tone,(1.-smoothstep(.96,1.,r))*alpha);
  }
}`;
export function fold(m: Materials, at: P, w: number, h: number, curl: number, angle: number, a: number, dry = 0, film = false) {
  if (a < 0.002 || w < 0.002 || h < 0.002) return;
  const { mesh, params } = m.take('leafGrid', (root) => {
    const params = { alpha: { value: 0 }, curl: { value: 0 }, clockT: { value: 0 }, film: { value: 0 }, dry: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
      uniforms: params,
      vertexShader: bend,
      fragmentShader: skin,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    mat.forceSinglePass = true;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 28, 14), mat);
    mesh.renderOrder = -1;
    root.add(mesh);
    return { mesh, params };
  });
  params.alpha.value = a * m.fade;
  params.curl.value = curl;
  params.clockT.value = m.sec;
  params.film.value = film ? 1 : 0;
  params.dry.value = dry;
  m.place(mesh, at, w, h, w);
  mesh.rotation.set(-0.56, 0, angle);
}
