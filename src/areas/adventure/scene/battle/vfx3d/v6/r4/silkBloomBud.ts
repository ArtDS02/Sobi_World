// The `_plus` ending of v6_041 "Lụa Lửa Khai Hoa" (R4): a green silk bud over the caster's shoulder, three closed petals wrapped
// round one another (each a cupped band of the flower's silk, pale green outside, dark green inside, a bright rolled hem), which
// grows as the two coal-held petals fly home into it and then opens; and the heal signs it lets go: thick green pluses (two
// rounded bars with a dark outline and a lit bevel, not glints) rising round the caster. Pure functions of what they are given.
import * as THREE from 'three';
import { smooth } from '../../effectParts';
import { h } from '../../fxKit';
import { UV_VERT } from '../../glsl';
import { silk, type Silk } from './silkBloomParts';

const PLUS_FRAG = `
varying vec2 vUv; uniform float uFade;
float box(vec2 p, vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }
void main(){
  vec2 p=(vUv-.5)*2.;
  float d=min(box(p,vec2(.72,.2)),box(p,vec2(.2,.72)))-.1;
  // Dark green outline round a bright body; the bevel catches light on the upper left and falls dark on the lower right.
  float body=smoothstep(.015,-.015,d);
  float line=smoothstep(.17,.13,d);
  float bev=smoothstep(-.16,-.02,d);
  vec3 c=mix(vec3(.55,1.25,.5),vec3(.85,1.4,.75),smoothstep(.4,-.6,p.y-p.x*.3));
  c=mix(c,mix(vec3(1.2,1.45,1.05),vec3(.25,.7,.28),step(0.,p.x-p.y)),bev*.6);
  c=mix(vec3(.05,.28,.1),c,body);
  gl_FragColor=vec4(c,line*uFade);
}`;

const CAM_AT = new THREE.Vector3(0, 23.7, 36.4);
const UP = new THREE.Vector3(0, 1, 0);
/** Number of heal signs. */
const SIGNS = 9;

export interface Bud {
  /**
   * Bud standing at `base` (world), `grow` 0..1 its size, `open` 0..1 how far it has opened, `fade` its alpha; heal signs rising
   * round `feet` from `signSec` (seconds since the first is let go).
   */
  update(sec: number, base: THREE.Vector3, grow: number, open: number, fade: number, feet: THREE.Vector3, signSec: number): void;
}

export function healBud(root: THREE.Object3D, T: number, dir: number): Bud {
  // One petal at the front, two behind it to either side; the front one drawn last.
  const ths = [Math.PI / 2, Math.PI / 2 + 2.1, Math.PI / 2 - 2.1];
  const petals: Silk[] = ths.map((_, k) => {
    const s = silk(root, 14, 70 + k);
    s.mesh.renderOrder = 7 + (k === 0 ? 0.3 : 0.1 * k);
    s.look(1.05, 0.5);
    return s;
  });
  const mats = Array.from({ length: SIGNS }, () => new THREE.ShaderMaterial({ uniforms: { uFade: { value: 0 } }, vertexShader: UV_VERT, fragmentShader: PLUS_FRAG, transparent: true, depthWrite: false, depthTest: false }));
  const geo = new THREE.PlaneGeometry(1, 1);
  const signs = mats.map((m) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.visible = false;
    mesh.renderOrder = 8;
    root.add(mesh);
    return mesh;
  });
  const rad = new THREE.Vector3();
  const tan = new THREE.Vector3();
  return {
    update(sec, base, grow, open, fade, feet, signSec) {
      petals.forEach((s, k) => {
        const H = 0.5 * T * grow;
        s.pose(
          (u, c, sd) => {
            // Each petal wraps a little round the bud toward its tip (closed, they spiral shut, their hems showing as lines).
            const th = ths[k]! + 0.55 * u * (1 - open);
            rad.set(Math.cos(th), 0, Math.sin(th));
            tan.set(-Math.sin(th), 0, Math.cos(th));
            // Closed: bellied out at the middle, the tips meeting over the axis. Opening: the tips fall outward.
            const r = T * grow * (0.04 + 0.12 * Math.sin(Math.PI * Math.min(1, u ** 0.85)) + open * 0.26 * u ** 1.6);
            c.copy(base).addScaledVector(UP, H * u * (1 - 0.25 * open * u)).addScaledVector(rad, r);
            sd.copy(tan);
          },
          (u) => 0.1 * T * grow * Math.sin(Math.PI * Math.min(1, 0.08 + 0.92 * u)) ** 0.7 * (1 + 0.25 * open),
          () => -0.55 * (1 - 0.5 * open),
        );
        s.set(sec + k, fade, 0, 1, 0);
      });
      signs.forEach((m, k) => {
        const t = signSec - h(k, 0, 81) * 0.55;
        const life = 1.15;
        if (t <= 0 || t >= life || fade <= 0.01) {
          m.visible = false;
          return;
        }
        const l = t / life;
        // Born round the bud and the caster's shoulders (behind and above the body), rising and drifting a little apart.
        const side = (h(k, 1, 81) - 0.5) * 1.3 * T;
        m.position.set(feet.x + side * (1 + 0.3 * l) - dir * 0.1 * T, T * (0.75 + 0.45 * h(k, 2, 81) + 0.7 * l), feet.z - 0.25);
        m.lookAt(CAM_AT);
        m.scale.setScalar(T * (0.2 + 0.06 * h(k, 3, 81)) * (0.7 + 0.3 * smooth(0, 0.2, l)));
        m.visible = true;
        (mats[k]!.uniforms.uFade as { value: number }).value = smooth(0, 0.12, l) * (1 - smooth(0.65, 1, l));
      });
    },
  };
}
