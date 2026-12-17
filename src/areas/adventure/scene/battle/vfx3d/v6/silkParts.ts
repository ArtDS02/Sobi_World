// Continuous strips in world space. The two rails of a strip follow the curve normal in the battle camera.
// Flow is carried by the shader, so the core and the two painted edges move even on a held frame of a cast.
import * as THREE from 'three';
import { NOISE, RAMPS } from '../glsl';
import type { Curve } from './paint';
import type { V6Element } from '../../../../../../../content/schemas/adventure/v6';

const PAINT = `
${NOISE}
${RAMPS}
varying vec2 vUv;
uniform float uSeconds,uAge,uAlpha,uFeather,uKind;
uniform vec3 uColor;
void main(){
  float x=vUv.x,y=vUv.y*2.-1.;
  float z=x*4.-uSeconds*5.;
  float grain=fbm(vec2(z*2.,y*3.5+sin(z*3.)*.35));
  float grain2=vnoise(vec2(z*3.,y*5.+uSeconds));
  float f=abs(y+.095*(grain-.5));
  float front=1.-smoothstep(.94,1.,x);
  float mask=1.-smoothstep(.84,1.,f);
  float taper=mix(1.,smoothstep(0.,.24,x)*front,min(uFeather,1.));
  float falls=step(1.5,uFeather);
  // A pouring stream has a torn lip and foam that follows its silhouette, even as the path shortens.
  float lip=x+.088*f*f+.086*(grain2-.36);
  if(falls>.5)taper=smoothstep(.01,.12,x)*(1.-smoothstep(.93,.967,lip));
  float high=smoothstep(.47,.77,grain);
  vec3 col=uColor*mix(.42,1.1,1.-f);
  if(uKind==1.){
    float heat=1.-f*1.3+.55*(grain-.43)+.32*grain2;
    mask=smoothstep(-.08,.13,heat)*(1.-smoothstep(.83,1.,f));
    col=fireRamp(heat);
  } else if(uKind==2.){
    float foam=smoothstep(.72,.8,f+.22*(grain-.47))+.75*smoothstep(.68,.82,grain2)*high;
    foam+=falls*smoothstep(.87,.93,lip);
    col=mix(waterRamp(.22+.58*grain+.18*sin(z+y*6.)),vec3(.93,.99,1.),clamp(foam,0.,1.));
  } else if(uKind==3.){
    float band=.48+.44*sin(y*4.+x*3.)+.17*sin(z);
    col=mix(uColor*.26,uColor*1.06,smoothstep(.29,.48,band));
    col+=vec3(.46,.54,.65)*smoothstep(.74,.86,band)+.7*smoothstep(.8,.89,f);
    col+=1.-smoothstep(.012,.078,abs(x-uAge));
  } else if(uKind==4.){
    float v=f+.55*(grain-.5);
    mask=1.-smoothstep(.48,1.,v);
    col=mix(vec3(.046,.025,.094),vec3(.46,.19,.76),smoothstep(.41,.8,v));
    col+=vec3(.19,.083,.29)*high*grain2;
  } else if(uKind==5.){
    vec3 edge = y<0.?vec3(.99,.35,.85):vec3(.22,.7,1.);
    col=mix(vec3(.07,.05,.21),edge,smoothstep(.51,.84,f))+.26*high;
    col+=vec3(.7,.72,.96)*step(.955,grain2);
  } else if(uKind==6.){
    col=mix(uColor*.29,uColor,smoothstep(.28,.61,grain+(.58-f)*.43));
    col*=1.-.42*smoothstep(.42,.88,f);
  } else {
    col+=.34*uColor*high+vec3(.46)*smoothstep(.69,.97,1.-f+.12*grain);
  }
  gl_FragColor=vec4(col,mask*taper*uAlpha);
}`;
const kind: Partial<Record<V6Element, number>> = { FIRE: 1, WATER: 2, METAL: 3, DARK: 4, VOID: 5, EARTH: 6, NATURE: 6 };
const steps = 48;

export function silk(root: THREE.Object3D) {
  const geo = new THREE.PlaneGeometry(1, 1, steps, 1);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  pos.setUsage(THREE.DynamicDrawUsage);
  const uniforms = {
    uSeconds: { value: 0 },
    uAge: { value: 0 },
    uAlpha: { value: 0 },
    uFeather: { value: 0 },
    uKind: { value: 0 },
    uColor: { value: new THREE.Vector3() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: PAINT,
  });
  material.forceSinglePass = true;
  const mesh = new THREE.Mesh(geo, material);
  mesh.renderOrder = 6;
  mesh.frustumCulled = false;
  root.add(mesh);
  const pts = Array.from({ length: steps + 1 }, () => new THREE.Vector3());
  return (
    fn: Curve,
    start: number,
    end: number,
    width: number,
    scale: number,
    color: number,
    alpha: number,
    sec: number,
    element: V6Element,
    feather: boolean | 'pour',
  ) => {
    mesh.visible = true;
    uniforms.uColor.value.set((color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255);
    uniforms.uKind.value = kind[element] ?? 0;
    uniforms.uAlpha.value = alpha;
    uniforms.uSeconds.value = sec;
    uniforms.uFeather.value = feather === 'pour' ? 2 : feather ? 1 : 0;
    uniforms.uAge.value = ((sec * 1.9) % 1.5) - 0.22;
    for (let i = 0; i <= steps; i++) pts[i]!.copy(fn(start + ((end - start) * i) / steps)).multiplyScalar(scale);
    for (let i = 0; i <= steps; i++) {
      const p = pts[i]!,
        prev = pts[Math.max(0, i - 1)]!,
        next = pts[Math.min(steps, i + 1)]!;
      const dx = next.x - prev.x,
        dy = (next.y - prev.y) * 0.838 - (next.z - prev.z) * 0.546;
      const t = i / steps;
      const taper = feather === true ? 0.11 + 0.9 * Math.sin(t * 2.16) ** 0.8 : 1;
      const w = (0.54 * width * scale * taper) / Math.max(1e-6, Math.hypot(dx, dy));
      pos.setXYZ(i, p.x - dy * w, p.y + dx * w * 0.838, p.z - dx * w * 0.546);
      pos.setXYZ(i + steps + 1, p.x + dy * w, p.y - dx * w * 0.838, p.z + dx * w * 0.546);
    }
    pos.needsUpdate = true;
  };
}
