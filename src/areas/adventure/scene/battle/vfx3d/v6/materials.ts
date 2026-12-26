// Reuse the shipped elemental shaders and emitters. All dimensions passed to this class are in unit heights.
// Each slot owns its meshes for one act. Inactive slots disappear even if the director seeks backwards.
import * as THREE from 'three';
import { dome, SPD, DEF, HEAL, signsUp, pillar, sigil } from '../boonParts';
import { fireBurst, smokeUp } from '../flameParts';
import { dazzle, halo } from '../glowParts';
import { flower, leafBurst } from '../plantParts';
import { lightBlend, quads, rgb } from '../quads';
import { rift, shatter, voidCore } from '../riftParts';
import { blot, murk } from '../shadeParts';
import { clang, metal, STEEL } from '../steelParts';
import { boulder, cracks, rock, rubble } from '../stoneParts';
import { weatherCloud } from './weather';
import { stormRig } from '../stormParts';
import { bubbleSkin, pool, surge } from '../waterParts';
import { silk } from './silkParts';
import type { Vfx3dEnv } from '../stage3d';
import type { Curve, P } from './paint';
import type { V6Element, V6Track } from '../../../../../../../content/schemas/adventure/v6';

interface Slot {
  group: THREE.Group;
  part: unknown;
}
const unit = (t: number) => Math.max(0, Math.min(1, t));
export class Materials {
  private slots = new Map<string, { next: number; list: Slot[] }>();
  readonly size: number;
  readonly element: V6Element;
  sec = 0;
  fade = 1;
  constructor(
    readonly root: THREE.Group,
    readonly env: Vfx3dEnv,
    readonly track: V6Track,
  ) {
    this.size = env.tall;
    this.element = track.card.element;
  }
  begin(ms: number, fade: number) {
    this.sec = ms * 0.001;
    this.fade = fade;
    for (const bucket of this.slots.values()) {
      bucket.next = 0;
      for (const { group } of bucket.list) group.visible = false;
    }
  }
  // Shipped impact rigs write straight into their own instance buffers. Apply the exit
  // envelope after they run, including the scorch underneath a late strike.
  softenImpacts() {
    if (this.fade >= 1) return;
    for (const [key, bucket] of this.slots) {
      if (!/^(burst|dust|arc|heal)/.test(key)) continue;
      for (let i = 0; i < bucket.next; i++) {
        bucket.list[i]!.group.traverseVisible((mesh) => {
          if (!(mesh instanceof THREE.Mesh)) return;
          const col = mesh.geometry.getAttribute('iCol');
          if (col) {
            for (let j = 0; j < col.count; j++) col.setW(j, col.getW(j) * this.fade);
            col.needsUpdate = true;
          }
          const u = mesh.material.uniforms?.uFade;
          if (u) u.value *= this.fade;
        });
      }
    }
  }
  take<T>(key: string, build: (root: THREE.Group) => T): T {
    let bucket = this.slots.get(key);
    if (!bucket) {
      bucket = { next: 0, list: [] };
      this.slots.set(key, bucket);
    }
    const index = bucket.next++;
    let slot = bucket.list[index];
    if (!slot) {
      const group = new THREE.Group();
      // Preserve renderOrder across buckets. Groups otherwise sort their children in isolated layers.
      this.root.add(group);
      slot = { group, part: build(group) };
      group.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material.blending === THREE.AdditiveBlending) lightBlend(child.material);
      });
      bucket.list.push(slot);
    }
    // A hidden quad can retain a velocity from a later frame. Zero the dynamic channels on reuse,
    // so going back to a particle's birth matches a fresh cast (including its first GPU upload).
    slot.group.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const geo = node.geometry as THREE.BufferGeometry;
      if (!geo.hasAttribute('iMisc')) return;
      for (const key of ['iPos', 'iVel', 'iCol']) geo.getAttribute(key).array.fill(0);
      const misc = geo.getAttribute('iMisc');
      for (let j = 0; j < misc.count; j++) misc.setXYZW(j, 0, 0, 0, 1);
    });
    slot.group.visible = true;
    return slot.part as T;
  }
  world(p: P) {
    return p.clone().multiplyScalar(this.size);
  }
  place(mesh: THREE.Object3D, p: P, x: number, y = x, z = x) {
    mesh.position.copy(p).multiplyScalar(this.size);
    mesh.scale.set(x * this.size, y * this.size, z * this.size);
  }
  ribbon(fn: Curve, start: number, end: number, w: number, color: number, a: number, feather: boolean | 'pour' = false, element = this.element) {
    if (end <= start || w <= 0.0005 || a < 0.005) return;
    this.take('silk', silk)(fn, start, end, w, this.size, color, a * this.fade, this.sec, element, feather);
  }
  shadow(at: P, w: number, height: number, a: number, ground = false) {
    const fog = this.take('ink', (root) => murk(root, 8));
    this.place(fog.mesh, at, w, height);
    fog.mesh.rotation.x = ground ? -Math.PI / 2 : -0.57;
    fog.set(this.sec, a * this.fade);
  }
  tear(at: P, w: number, open: number, a: number, tilt = 0) {
    const gap = this.take('void', (root) => rift(root, 27));
    this.place(gap.mesh, at, w, w * 0.66);
    gap.mesh.rotation.set(-0.56, 0, tilt);
    gap.set(open, a * this.fade, this.sec);
  }
  well(at: P, w: number, open: number, a: number) {
    const well = this.take('well', voidCore);
    this.place(well.mesh, at, w);
    well.mesh.rotation.x = -0.56;
    well.set(this.sec, this.fade * a, 0.12 + 0.38 * open, 1.6);
  }
  cloud(at: P, w: number, height: number, a: number, charge: number, grow = 1, offset = 0) {
    const m = this.take('cloud', weatherCloud);
    // Keep the centre fixed. Reducing the shader's shape weight to zero leaves unrelated noise across the plane.
    this.place(m.mesh, at, w * (0.68 + 0.32 * grow), height * (0.48 + 0.52 * grow));
    m.uniforms.uT.value = this.sec + offset;
    m.uniforms.uFade.value = a * this.fade * (0.36 + 0.64 * grow);
    m.uniforms.uFlash.value = charge;
    m.uniforms.uGrow.value = grow;
    m.mesh.visible = m.uniforms.uFade.value > 0.006;
  }
  sun(at: P, r: number, a: number) {
    const sun = this.take('sun', (root) => halo(root, undefined, 0.75, 0.58));
    this.place(sun.mesh, at, r * 2.55);
    sun.mesh.rotation.x = -0.57;
    sun.set(this.sec, a * this.fade);
  }
  bubble(at: P, r: number, k: number, a: number) {
    const skin = this.take('bubble', (root) => {
      const shell = bubbleSkin(),
        mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 18), shell.mat);
      root.add(mesh);
      return { shell, mesh };
    });
    this.place(skin.mesh, at, r * k, r / k, r);
    skin.shell.set(this.sec, this.fade * a);
  }
  sheet(at: P, r: number, k: number, a: number) {
    const wet = this.take('wet', (root) => pool(root, 1, 1));
    this.place(wet.mesh, at, r * 2.4, r * 1.95, 1);
    wet.set(k, this.sec, a * this.fade);
  }
  crest(at: P, x: number, y: number, curl: number, a: number) {
    const wave = this.take('surge', surge);
    this.place(wave.mesh, at, x, y, 1);
    wave.set(this.sec, a * this.fade, curl);
  }
  ward(at: P, r: number, k: number, a: number, c: number) {
    const guard = this.take('dome' + c, (root) => dome(root, rgb(c)));
    this.place(guard.mesh, at, r * 2.37, r * 2.26);
    guard.mesh.rotation.x = -0.56;
    guard.set(k, a * this.fade, this.sec, 0.53 * Math.sin(Math.PI * k));
  }
  blessing(at: P, r: number, k: number, a: number, c: number) {
    const marks = this.take('blessing' + c, (root) => ({ sign: sigil(root, rgb(c)), beam: pillar(root, rgb(c)) }));
    this.place(marks.sign.mesh, at, r * 2.62);
    marks.sign.mesh.rotation.x = -Math.PI / 2;
    marks.sign.set(k, a * this.fade, this.sec);
    this.place(marks.beam.mesh, at, r * 1.5, 1.32);
    marks.beam.set(k * 0.46 * a * this.fade, this.sec);
  }
  plus(at: P, t: number, stat?: 'speed' | 'guard') {
    const count = Math.max(4, Math.round(9 * this.env.quality));
    const q = this.take('heal', (root) => quads(root, count * 2, true));
    signsUp(
      q,
      0,
      count,
      381,
      t * 0.81,
      this.world(at),
      this.size,
      stat === 'speed' ? SPD : stat === 'guard' ? DEF : HEAL,
      stat ? 'up' : 'plus',
      0.31,
      0.58,
      this.size * 0.135,
    );
    q.flush();
  }
  blossom(at: P, r: number, open: number, spin: number, c: number, count: number, a: number) {
    const q = this.take('petals' + count, (root) => quads(root, 2 * count + 2, false));
    const pos = this.world(at),
      tone = rgb(c);
    flower(q, 0, count, pos, r * this.size * 1.08, open, spin, [tone[0] * 0.69, tone[1] * 0.48, tone[2] * 0.57], [0.83, 0.44, 0.06], a * this.fade);
    flower(q, count + 1, count, pos, r * this.size * 0.89, open, spin + 0.16, tone, [1, 0.86, 0.29], a * this.fade);
    q.flush();
  }
  stone(at: P, r: number, c: number, rotation: number, aspect: number, a: number) {
    const { mesh, surface } = this.take('stone' + c, (root) => {
      const surface = rock(rgb(c)),
        mesh = new THREE.Mesh(boulder(c % 211, 1), surface.mat);
      root.add(mesh);
      return { mesh, surface };
    });
    this.place(mesh, at, r, r * aspect, r * 0.74);
    mesh.rotation.set(0.21, rotation * 0.39, rotation);
    surface.set(a * this.fade);
  }
  steel(at: P, r: number, length: number, rotation: number, a: number, c = STEEL) {
    const { mesh, surface } = this.take('blade' + c.join(), (root) => {
      const surface = metal(c),
        mesh = new THREE.Mesh(new THREE.OctahedronGeometry(1), surface.mat);
      root.add(mesh);
      return { mesh, surface };
    });
    this.place(mesh, at, r, length, r * 0.73);
    mesh.rotation.set(-0.56, 0.25 * Math.sin(this.sec * 10), rotation);
    surface.set(a * this.fade, 0, ((this.sec * 3) % 2) - 1);
  }
  // The impact is attached to the actual struck point. Ground debris and airborne hits have different centres.
  impact(at: P, age: number, scale: number, element: V6Element, seed: number) {
    if (age < 0 || age >= 1200) return;
    const t = age * 0.001,
      pos = this.world(at),
      foot = pos.clone().setY(0.025);
    const n = Math.max(16, Math.round(62 * this.env.quality)),
      power = scale * Math.min(1.85, this.size * 0.62);
    if (element === 'LIGHTNING') {
      const rig = this.take('arc' + seed, (root) => {
        const rig = stormRig(root, 1, this.env.quality);
        rig.spot(0, foot, 3 * scale);
        return rig;
      });
      rig.begin();
      rig.hit(0, age, power * 0.76);
      rig.end();
      return;
    }
    const { paint, light } = this.take('burst' + element, (root) => ({ paint: quads(root, n, false), light: quads(root, n, true) }));
    switch (element) {
      case 'METAL':
        clang(light, 0, n, paint, 0, n, seed, t, pos, Math.min(1.05, power * 0.67));
        break;
      case 'FIRE':
        fireBurst(light, 0, n, seed, t, pos, power * 0.78);
        smokeUp(paint, 0, n, seed, t, foot, 0.54, 0.54);
        break;
      case 'EARTH': {
        const split = this.take('cracks' + seed, (root) => cracks(root, foot, this.size * 1.58, seed));
        split(unit(age / 105), unit(1.4 - t * 1.85) * this.fade);
        const dust = this.take('dust', (root) => quads(root, 14, false));
        rubble(paint, 0, n, dust, 0, 14, seed, t, foot, power);
        dust.flush();
        break;
      }
      case 'NATURE':
        leafBurst(paint, 0, n, seed, t, pos, power * 0.8);
        break;
      case 'VOID':
        shatter(paint, 0, n, light, 0, n, seed, t, pos, power);
        break;
      case 'DARK':
        blot(paint, 0, n, light, 0, n, seed, t, pos, power * 0.88);
        break;
      case 'LIGHT':
      case 'SELF':
      case 'SUPPORT':
        dazzle(light, 0, n, seed, t, pos, power * (element === 'LIGHT' ? 0.44 : 0.26));
        break;
      case 'WATER':
        this.sheet(at.clone().setY(0.02), 0.59 * power, unit(age / 210), 0.65 * unit(1.4 - t * 1.7));
        break;
    }
    paint.flush();
    light.flush();
  }
}
