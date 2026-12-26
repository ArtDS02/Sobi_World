// Positions and lengths are in portrait heights. Paths are sampled at the current age, including their tails.
// All paint shares one pair of atlas batches. Meshes are pooled per cast, never kept by the next one.
import * as THREE from 'three';
import { F, type Frame } from '../atlas';
import { flame } from '../flameParts';
import { waveRing } from '../waterParts';
import { Materials } from './materials';
import type { V6Track } from '../../../../../../../content/schemas/adventure/v6';
import { stem } from '../plantParts';
import { h } from '../fxKit';
import { forked, lines } from '../lines';
import { quads, rgb } from '../quads';
import type { Vfx3dEnv } from '../stage3d';

export { F, h };
export type P = THREE.Vector3;
export const { sin, cos, PI } = Math;
export const tau = 2 * PI;
export const sat = (t: number) => Math.max(0, Math.min(1, t));
export const ease = (t: number) => sat(t) ** 2 * (3 - 2 * sat(t));
export const arc = (t: number) => sin(PI * sat(t));
export const move = (p: P, x = 0, y = 0, z = 0) => new THREE.Vector3(p.x + x, p.y + y, p.z + z);
export const path = (p: P, q: P, t: number, lift = 0, bow = 0) => move(p.clone().lerp(q, sat(t)), 0, lift * arc(t), bow * arc(t));
export const orbit = (p: P, r: number, a: number, ground = false) => move(p, r * cos(a), ground ? 0 : r * sin(a), ground ? r * sin(a) : 0);
export const each = (count: number, draw: (i: number, angle: number) => void) => {
  for (let i = 0; i < count; i++) draw(i, (i * tau) / count);
};
export const ink = 0x291935,
  pearl = 0xfff9d9,
  gold = 0xffc43b,
  mint = 0x7ff397,
  blue = 0x53ceff,
  plum = 0xb557ec;
export type Curve = (u: number) => P;
export class Paint {
  readonly root = new THREE.Group();
  private readonly paint = quads(this.root, 2400, false);
  private readonly glow = quads(this.root, 480);
  private readonly sparks = lines(this.root, 1024);
  private readonly fires: ReturnType<typeof flame>[] = [];
  private readonly waves: ReturnType<typeof waveRing>[] = [];
  private readonly vines: ReturnType<typeof stem>[] = [];
  private readonly bells: THREE.Mesh<THREE.LatheGeometry, THREE.MeshPhongMaterial>[] = [];
  readonly parts: Materials;
  private readonly veil: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private count = { paint: 0, glow: 0, sparks: 0, fire: 0, water: 0, vine: 0, bell: 0 };
  ms = 0;
  fade = 1;
  constructor(
    readonly env: Vfx3dEnv,
    readonly track: V6Track,
    /** How much larger than the unit the motif is drawn; the env handed in is already scaled. */
    readonly grow = 1,
  ) {
    this.parts = new Materials(this.root, env, track);
    // Draw the cast tint behind the paint in both the live stage and the standalone viewer.
    const mat = new THREE.ShaderMaterial({
      uniforms: { strength: { value: 0 } },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 v;uniform float strength;void main(){float edge=dot(v-.5,v-.5);gl_FragColor=vec4(.042,.054,.14,strength*(.58+.77*edge+.27*v.y));}',
    });
    this.veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    this.veil.frustumCulled = false;
    this.veil.renderOrder = -100;
    this.root.add(this.veil);
    env.scene.add(this.root);
  }

  start(ms: number, fade: number) {
    this.ms = ms;
    this.fade = fade;
    this.count = { paint: 0, glow: 0, sparks: 0, fire: 0, water: 0, vine: 0, bell: 0 };
    for (const pool of [this.fires, this.waves, this.vines]) for (const p of pool) p.mesh.visible = false;
    this.parts.begin(ms, fade);
    const { card, n, end, impact } = this.track;
    const storm = card.element === 'LIGHTNING' || card.secondary === 'LIGHTNING';
    const night = card.element === 'DARK' || card.element === 'VOID' || card.secondary === 'VOID';
    const tint = storm
      ? 0.42
      : night
        ? 0.31
        : n >= 37 && n <= 50
          ? 0.3
          : n >= 75 && n <= 122
            ? 0.16
            : card.element === 'FIRE' || card.element === 'LIGHT'
              ? 0.17
              : 0;
    this.veil.material.uniforms.strength!.value = tint * ease(ms / Math.max(175, this.track.release * 0.92)) * ease((end - ms) / Math.max(270, end - impact));
    this.veil.visible = tint > 0;
    for (const p of this.bells) p.visible = false;
  }

  finish() {
    this.parts.softenImpacts();
    this.root.visible = this.fade > 0.001;
    for (const key of ['paint', 'glow'] as const) {
      const q = this[key];
      (q.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = Math.min(q.n, this.count[key]);
      q.flush();
    }
    this.sparks.show(this.count.sparks, this.fade);
    this.sparks.flush();
  }

  dot(p: P, size: number, color: number, a = 1, frame: Frame = F.disc, rot = 0, aspect = 1, lit = false) {
    if (size <= 0.001 || a <= 0.003) return;
    if (frame === F.bubble && size > 0.29 && this.parts.element === 'WATER') {
      this.parts.bubble(p, size * 0.42, 1 + 0.047 * sin(this.ms * 0.017), a);
      return;
    }
    if (frame === F.shard && this.parts.element === 'METAL' && size > 0.16) {
      this.parts.steel(p, size * 0.39, size * 0.49 * aspect, rot, a);
      return;
    }
    const key = lit ? 'glow' : 'paint';
    const q = this[key],
      i = this.count[key]++;
    if (i >= q.n) return;
    const s = this.env.tall;
    q.put(i, p.x * s, p.y * s, p.z * s, size * s, ...rgb(color), this.fade * a);
    q.look(i, frame, rot, aspect);
  }

  gleam(p: P, size: number, color: number, a = 1) {
    this.dot(p, size * 2, color, 0.48 * a, F.soft, 0, 1, true);
    this.dot(p, size * 0.41, pearl, a, F.star, this.ms * 0.002, 1, true);
  }

  stroke(p: P, q: P, w: number, color: number, a = 1) {
    const dx = q.x - p.x,
      dy = 0.838 * (q.y - p.y) - 0.546 * (q.z - p.z);
    const len = Math.hypot(dx, dy) * 1.25 + w;
    this.dot(path(p, q, 0.5), len, color, a, F.disc, Math.atan2(dy, dx), w / len);
  }

  trace(fn: Curve, w: number, color: number, a = 1, start = 0, end = 1) {
    this.parts.ribbon(fn, start, end, w, color, a);
  }

  ring(p: P, r: number, c: number, a = 1, floor = false, span = 1, spin = 0, w = 0.035) {
    if (r < 0.008 || a < 0.01 || span < 0.002) return;
    const element = this.parts.element;
    const haze = element === 'DARK' || element === 'VOID';
    const fn = (t: number) => orbit(p, r * (1 + (haze ? 0.051 : element === 'WATER' ? 0.029 : 0) * sin(6 * t * tau + this.ms * 0.006)), spin + t * tau, floor);
    this.parts.ribbon(fn, 0, span, w * (haze ? 1.96 : 1), c, a, span < 0.89);
  }

  bolt(p: P, q: P, width: number, gain = 1, reveal = 1, color = gold) {
    if (gain < 0.01 || reveal < 0.01 || p.distanceToSquared(q) < 0.0001) return;
    const s = this.env.tall;
    this.count.sparks = forked(
      this.sparks,
      this.count.sparks,
      p.clone().multiplyScalar(s),
      q.clone().multiplyScalar(s),
      Math.floor(this.ms / 45) * 7 + Math.floor(p.x * 71),
      { width: width * s, gain, color: rgb(color), forks: 2, reveal },
    );
  }

  fire(p: P, w: number, height: number, a = 1, lean = 0) {
    const i = this.count.fire++,
      s = this.env.tall;
    const part = (this.fires[i] ??= flame(this.root, i + 1));
    part.mesh.position.copy(p).multiplyScalar(s);
    part.mesh.visible = a > 0.01 && height > 0.01;
    part.set(s * w, s * height, this.ms * 0.001, a * this.fade, lean);
  }

  wave(p: P, radius: number, height: number, a = 1) {
    const i = this.count.water++,
      s = this.env.tall;
    const part = (this.waves[i] ??= waveRing(this.root, 0.28, 0.65));
    part.mesh.position.copy(p).multiplyScalar(s);
    part.mesh.visible = a > 0.01 && height > 0.01;
    part.set(s * radius, s * height, this.ms * 0.001, a * this.fade);
  }

  vine(fn: Curve, grow: number, a = 1, width = 0.042) {
    const i = this.count.vine++,
      s = this.env.tall;
    const part = (this.vines[i] ??= stem(this.root, 28, [0.21, 0.32, 0.13], [0.69, 0.86, 0.29]));
    part.mesh.visible = a > 0.01 && grow > 0.01;
    part.set(
      (u, out) => {
        out.copy(fn(u));
        const wave = 0.054 * sin(u * PI) * sin(11 * u - this.ms * 0.006);
        out.x += wave;
        out.z += wave * 0.65;
        return out.multiplyScalar(s);
      },
      (u) => width * s * (1 - 0.65 * u),
      sat(grow),
      a * this.fade,
    );
  }

  // Bell profile from the flared lip up to the crown. Tilt the opening towards the raised camera.
  bellShell(p: P, radius: number, swing: number, color: number, alpha: number) {
    if (radius < 0.003 || alpha < 0.003) return;
    const i = this.count.bell++;
    let mesh = this.bells[i];
    if (!mesh) {
      const profile = [
        [0.96, -0.55],
        [1, -0.51],
        [0.98, -0.43],
        [0.9, -0.4],
        [0.78, -0.26],
        [0.67, 0.07],
        [0.65, 0.24],
        [0.69, 0.28],
        [0.66, 0.32],
        [0.62, 0.34],
        [0.52, 0.55],
        [0.32, 0.69],
        [0.16, 0.72],
        [0, 0.74],
      ] as const;
      const geo = new THREE.LatheGeometry(
        profile.map(([x, y]) => new THREE.Vector2(x, y)),
        40,
      );
      const colors: number[] = [];
      for (let j = 0; j < geo.attributes.position!.count; j++) {
        const row = j % profile.length;
        const shade = [0, 3, 6, 8].includes(row) ? 0.48 : [1, 7, 11].includes(row) ? 1.28 : 0.88;
        colors.push(shade, shade, shade * 0.98);
      }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      const mat = new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, shininess: 28, specular: 0x766862, depthWrite: false });
      mesh = this.bells[i] = new THREE.Mesh(geo, mat);
      this.root.add(mesh);
    }
    mesh.position.copy(p).multiplyScalar(this.env.tall);
    mesh.rotation.set(-0.83, 0, -swing);
    mesh.material.color.setHex(color);
    mesh.material.opacity = this.fade * alpha;
    mesh.scale.setScalar(this.env.tall * radius);
    mesh.visible = true;
  }

  rock(p: P, r: number, c: number, turn = 0, aspect = 1, a = 1) {
    if (r > 0.002 && aspect > 0.002 && a > 0.002) this.parts.stone(p, r, c, turn, aspect, a);
  }

  scatter(p: P, t: number, c: number, frame: Frame, reach = 0.58, lift = 0.48, count = 22) {
    if (t < 0 || t >= 1) return;
    each(Math.ceil(count * this.env.quality), (i) => {
      const angle = tau * h(i, 4),
        r = reach * (0.3 + h(i, 3)) * (1 - (1 - t) ** 3);
      const up = lift * t * (2.9 * h(i, 7) + 0.9 - 2.4 * t);
      this.dot(
        move(p, cos(angle) * r, Math.max(-p.y, up), sin(angle) * r),
        (0.055 + h(i, 9) * 0.105) * (1 - t * 0.6),
        i % 4 ? c : pearl,
        1 - t * t,
        frame,
        angle + t * 5,
        1 + 0.6 * (1 - t),
      );
    });
  }
}
