// 102 Thánh Đường Không Bóng. Eleven glass sectors slide together over a recessed arch.
// Each tile has a lead border, a lozenge and one inset of opaque glass per fourth tile.
import * as THREE from 'three';
import { NOISE, UV_VERT } from '../glsl';

const glass = `
${NOISE}
varying vec2 vUv;
uniform float uAssemble,uTime,uFade;
void main(){
  vec2 p=vec2((vUv.x-.5)*2.,vUv.y*1.5);
  float theta=atan(p.y,p.x);
  float f=clamp(theta/3.14159265,0.,.99999)*11.;
  float tile=floor(f);
  float sweep=sin(uTime*4.+tile*1.43);
  float spread=(1.-uAssemble)*(.11+.14*sweep);
  float r=length(p)-spread;
  float x=abs(fract(f)-.5)*2.;
  float y=(r-.69)*4.1;
  float bounds=max(abs(y),x+.34*(1.-uAssemble));
  float lead=1.-smoothstep(.77,.92,bounds);
  float diamond=x+abs(y)*.94;
  float cut=1.-smoothstep(.58,.67,diamond);
  float luster=vnoise(p*21.)*.161+.07*sweep;
  vec3 amber=mix(vec3(.48,.18,.11),vec3(1.,.81,.27),.76-.13*y+luster);
  vec3 inlay=mod(tile,4.)==1.?vec3(.098,.065,.18):vec3(.99,.88,.54);
  vec3 col=mix(amber,inlay,cut);
  col*=1.-.41*(1.-smoothstep(.01,.06,abs(diamond-.631)));
  col=mix(vec3(.207,.124,.19),col,lead);
  float rim=1.-smoothstep(.017,.032,abs(abs(y)-.939));
  col=mix(col,vec3(1.,.83,.53),rim);
  gl_FragColor=vec4(col,(1.-smoothstep(.96,1.,bounds))*uFade);
}`;
export function vault(root: THREE.Group) {
  const uniforms = { uAssemble: { value: 0 }, uTime: { value: 0 }, uFade: { value: 0 } };
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: UV_VERT, fragmentShader: glass, transparent: true, depthTest: false, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -0.56;
  mesh.renderOrder = 4;
  root.add(mesh);
  return { mesh, uniforms };
}
