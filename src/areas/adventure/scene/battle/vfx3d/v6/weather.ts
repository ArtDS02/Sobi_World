// Weather stays over its footprint. Only the noise field inside the condensed volume moves.
import * as THREE from 'three';
import { NOISE, RAMPS, UV_VERT } from '../glsl';
import type { Materials } from './materials';
import type { P } from './paint';

const billows = `
${NOISE}
varying vec2 vUv;
uniform float uT,uFade,uFlash,uGrow;
void main(){
  vec2 p=2.*vUv-1.;
  vec2 q=vec2(p.x*3.3,p.y*2.7);
  float fog=fbm(q+vec2(.1*uT,-.21*uT));
  float detail=fbm(q*2.37+vec2(.24*uT,6.7));
  float belly=p.y+.095+.065*cos(p.x*6.4);
  float depth=1.-length(vec2(p.x*1.01,belly*1.42));
  depth+=(fog-.5)*.77+(detail-.5)*.29-.15*(1.-uGrow);
  float edge=smoothstep(.015,.115,depth)*(1.-smoothstep(.81,.996,max(abs(p.x),abs(p.y))));
  float sky=.52+belly*.78+.82*(detail-.51)+.26*(fog-.5);
  vec3 col=mix(vec3(.128,.124,.236),vec3(.295,.317,.48),smoothstep(.25,.52,sky));
  col=mix(col,vec3(.61,.68,.83),smoothstep(.73,.88,sky)*smoothstep(.024,.29,depth));
  float rim=(1.-smoothstep(.0,.21,depth))*.39;
  float fissure=1.-smoothstep(.03,.17,abs(fog-.52));
  col+=vec3(1.24,1.01,.56)*uFlash*(.22+rim+fissure*.35)*(1.-smoothstep(-.64,.66,belly));
  gl_FragColor=vec4(col,edge*uFade);
}`;
export function weatherCloud(root: THREE.Group) {
  const uniforms = { uT: { value: 0 }, uFade: { value: 0 }, uFlash: { value: 0 }, uGrow: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: UV_VERT,
    fragmentShader: billows,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  mesh.rotation.x = -0.55;
  mesh.renderOrder = 2;
  root.add(mesh);
  return { mesh, uniforms };
}

// Hollow column. A displaced rim throws foam upward while the transparent centre leaves the target legible.
const columnVertex = `
uniform float phase;
varying vec3 local;
void main(){
  float y=uv.y;
  vec2 radial=position.xz;
  float theta=atan(radial.y,radial.x);
  float curl=theta*3.+phase*3.-y*7.;
  float lip=.085*sin(curl)+.073*cos(5.*theta+phase*4.);
  float r=1.+.13*cos(y*5.)+.08*sin(curl)+.07*sin(theta*4.+y*6.-phase*5.);
  local=vec3(radial,y);
  vec3 q=vec3(radial.x*r,y*(1.+lip*y*y),radial.y*r);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
}`;
const columnFragment = `
${NOISE}
${RAMPS}
uniform float phase,alpha,flash;
varying vec3 local;
void main(){
  float y=local.z;
  float theta=atan(local.y,local.x);
  float shade=fbm(local.xy*3.1+vec2(y*3.7-phase*3.8,y*4.6-phase*2.8));
  float flow=sin(theta*4.+y*11.-phase*6.4+shade*3.);
  float rim=smoothstep(.895,.977,y+.065*(shade-.42));
  float side=smoothstep(.48,.96,abs(local.x));
  float foam=max(rim,smoothstep(.88,.99,flow)*smoothstep(.32,.67,shade));
  vec3 c=waterRamp(.26+.29*shade+.21*flow+.13*y);
  c=mix(c,vec3(.85,.99,1.),foam);
  c+=flash*vec3(.74,.61,.2)*(.19+.44*side+.35*foam);
  float density=.065+side*.48+foam*.36+rim*.12;
  gl_FragColor=vec4(c,density*alpha*smoothstep(.0,.14,y));
}`;
function column(root: THREE.Group) {
  const uniforms = { phase: { value: 0 }, alpha: { value: 0 }, flash: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: columnVertex,
    fragmentShader: columnFragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48, 16, true), material);
  mesh.renderOrder = 4;
  mesh.frustumCulled = false;
  root.add(mesh);
  return { mesh, uniforms };
}
export function waterspout(parts: Materials, foot: P, height: number, alpha: number, flash: number, index: number) {
  const { mesh, uniforms } = parts.take('spout', column);
  parts.place(mesh, foot, 0.296, height, 0.23);
  mesh.visible = height > 0.005;
  uniforms.phase.value = parts.sec + index * 1.41;
  uniforms.alpha.value = alpha * parts.fade;
  uniforms.flash.value = flash;
}
