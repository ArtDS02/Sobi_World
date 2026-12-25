// V6 117 Biển Treo Ngược. Dark sediment, an upside-down surf line, then backwash crossing the foam.
import * as THREE from 'three';
import { NOISE, RAMPS, UV_VERT } from '../glsl';
const tide = `
${NOISE}
${RAMPS}
varying vec2 vUv;
uniform float clockT, alpha, release;
void main(){
  float x=vUv.x;
  float t=clockT;
  float wave=.052*sin(x*19.+t*3.)+.043*sin(41.*x-t*3.8);
  float cut=.16+.13*abs(x*2.-1.)+wave;
  float z=vUv.y-cut;
  vec2 flow=vec2(x*12.-t*.73,z*4.+.21*sin(x*34.-t*4.));
  float drift=fbm(flow);
  float foam=fbm(vec2(30.*x+t*1.3,z*9.-t*2.2));
  float depth=z+.13*(drift-.5);
  float edge=smoothstep(-.022,.016,depth)*(1.-smoothstep(.3,.77,depth));
  float envelope=smoothstep(.01,.16,x)*(1.-smoothstep(.85,.99,x));
  float crest=1.-smoothstep(.032,.065,depth-.067*(foam-.5));
  vec3 sea=waterRamp(.57+.32*sin(z*21.+drift*3.1+t)+.16*foam);
  float undertow=smoothstep(.03,.52,depth+.4*(drift-.5));
  sea=mix(sea,vec3(.077,.041,.17)+vec3(.127,.058,.21)*foam,undertow);
  sea=mix(sea,vec3(.83,.97,1.),max(crest,smoothstep(.73,.78,foam)*(1.-undertow)));
  gl_FragColor=vec4(sea,alpha*edge*envelope*(1.-release*.55));
}`;
export function hangingSea(root: THREE.Group) {
  const uniforms = { clockT: { value: 0 }, release: { value: 0 }, alpha: { value: 0 } };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: UV_VERT, fragmentShader: tide, transparent: true, depthTest: false, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  mesh.rotation.x = -0.56;
  mesh.renderOrder = 3;
  root.add(mesh);
  return { mesh, uniforms };
}
