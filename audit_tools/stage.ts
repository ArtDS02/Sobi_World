import * as Phaser from 'phaser';
import manifest from '../public/assets/manifest/assets.json';
import enemies from '../content/adventure/enemies.json';
import lineages from '../content/adventure/lineages.json';
import layout from '../content/plaza/layout.json';
import npcs from '../content/shared/npcs.json';
import fish from '../content/aquarium/fish.json';
import { RIGS, rigImages } from '../src/systems/animation/rigs';
import { Puppet } from '../src/ui/puppet/puppet';
import { mirrored, poseArts } from '../src/areas/adventure/ui/motionProfiles';
import { TurtlePaddleRig } from '../src/areas/aquarium/scene/turtlePaddleRig';
import { Walker } from '../src/areas/adventure/scene/walker';
import { textureKey } from '../src/ui/world/keys';
import type { Walkable } from '../src/systems/character';
import * as THREE from 'three';
import { MAP_LIST } from '../src/areas/adventure/logic/config/content';
import { gridOf } from '../src/areas/adventure/scene/diorama/field';
import { fallSite, Waterfall } from '../src/areas/adventure/scene/diorama/waterfall';
import { blobTexture } from '../src/areas/adventure/scene/diorama/textures';
import { Birds } from '../src/areas/adventure/scene/diorama/birds';
import { Life } from '../src/areas/adventure/scene/diorama/life';

const rows = new Map(Object.values(manifest).flat().filter((x: any) => x?.id).map((x: any) => [x.id, x]));
const subjects = new Map<string, { art: string; rig: boolean; enemy: boolean }>();
const add = (art: string, id = art, rig = false, enemy = false) => { if (rows.has(art) || RIGS.has(art)) subjects.set(id, { art, rig, enemy }); };
manifest.pigs.filter((p) => p.collection === 'species').forEach((p) => add(p.id, `farm_${p.id}`));
fish.fish.forEach((f) => add(f.art, `aquarium_${f.id}`));
enemies.enemies.forEach((e) => add(e.art, e.art, RIGS.has(e.art), true));
for (const [id] of RIGS) add(id, id, true, id.startsWith('enemy_'));
for (const id of Object.keys(lineages.species)) add(`pig_${id.toLowerCase().replace(/^pig_/, '')}`, `pig_${id.toLowerCase().replace(/^pig_/, '')}`, RIGS.has(id));
npcs.npcs.forEach((n) => add(n.artId, n.id));
for (const id of rows.keys()) if (/^chr_(so|bi)$|^prop_(animal_|butterfly_|cloud_(bird|caterpillar)|.*drone)|^guardian_|^adv_npc_traveler/.test(id)) add(id);

class Audit extends Phaser.Scene {
  private subject?: Phaser.GameObjects.Image | Puppet | TurtlePaddleRig;
  private ink: Phaser.GameObjects.GameObject[] = [];
  private zero = 0;
  private last = -1;
  private action = '';
  private direction = false;
  private walker?: Walker;
  private walk: Walkable = { bounds: { x: 0, y: 0, width: 640, height: 520 }, obstacles: [], halfW: 16, halfH: 7 };
  private place = { x: 320, y: 490, scale: 0.95, mirrored: false, depth: 1 };
  create() {
    (window as any).auditStage = {
      ids: [...subjects.keys()],
      load: (id: string) => this.loadSubject(id),
      frame: (a: string, t: number, d: boolean) => this.frame(a, t, d),
      duration: () => this.subject instanceof Puppet ? this.subject.rig.clips.idle!.len / this.subject.rig.feel.tempo : 2400,
      walkSetup: () => this.walkSetup(),
      walkFrame: () => this.walkFrame(),
      procedural: () => this.procedural(),
    };
  }
  private async procedural() {
    const blob = blobTexture();
    const birds = new Birds(blob);
    const life = new Life(null, 1, { wings: false, petals: false, leaves: 0 });
    const map = MAP_LIST.find((m) => m.terrain.some((s) => s.includes('w')))!;
    const grid = gridOf(map);
    const fall = Waterfall.create(fallSite(grid)!, grid, { value: new THREE.Color(1, 1, 1) }, null, blob, 1);
    const fish = fall.group.children.find((o) => o instanceof THREE.Sprite && o.material.alphaTest === 0.3) as THREE.Sprite;
    const sources = [['diorama_bird', birds.group.children[0]], ['diorama_firefly', life.group.children[0]], ['diorama_silver_fish', fish]] as const;
    const out: Record<string, string> = {};
    for (const [id, object] of sources) {
      const sprite = object as THREE.Sprite;
      const canvas = sprite.material.map!.image as HTMLCanvasElement;
      if (!canvas) throw new Error(`No runtime texture for ${id}`);
      this.textures.addCanvas(id, canvas);
      this.cameras.main.setBackgroundColor(id === 'diorama_firefly' ? '#41464d' : '#dddddd');
      this.subject = this.add.image(320, 245, id).setScale(Math.min(12, 320 / Math.max(canvas.width, canvas.height)));
      if (id === 'diorama_firefly') (this.subject as Phaser.GameObjects.Image).setTint(0xffffa7);
      out[`${id}_rest_01`] = await this.frame('idle', 0, false);
      out[`${id}_debug_01`] = await this.frame('idle', 0, true);
      this.subject.destroy();
    }
    return out;
  }
  private async walkSetup() {
    this.children.removeAll(true);
    const row = rows.get('chr_so');
    const variants = Object.values(row ?? {}).find((v: any) => v?.down_idle) as Record<string, string>;
    for (const [frame, file] of Object.entries(variants)) this.load.image(textureKey('chr_so', frame), `/assets/${file}`);
    await new Promise<void>((resolve) => { this.load.once('complete', resolve); this.load.start(); });
    this.walker = new Walker(this);
    this.walker.place({ x: 210, y: 290, facing: 'right' });
  }
  private async walkFrame() {
    for (let i = 0; i < 3; i++) this.walker!.update({ x: 1, y: 0 }, 1000 / 60, this.walk, 'chr_so', true);
    await new Promise<void>((resolve) => this.game.events.once('postrender', resolve));
    return this.game.canvas.toDataURL();
  }
  private async loadSubject(id: string) {
    if (this.subject instanceof TurtlePaddleRig) this.subject.root.destroy(true);
    else this.subject?.destroy();
    this.subject = undefined;
    this.last = -1;
    this.action = '';
    const entry = subjects.get(id)!;
    const { art } = entry;
    const rig = entry.rig ? RIGS.get(art) : undefined;
    this.direction = entry.enemy && mirrored(art, 'enemy');
    const still = entry.enemy ? poseArts(art, 'idle').find((k) => rows.get(k)?.asset) ?? art : art;
    const keys = rig ? rigImages(rig) : [still];
    for (const key of keys) {
      const row = rows.get(key);
      const url = row?.asset ?? row?.variants?.down_idle ?? row?.poses?.down_idle ?? Object.values(row ?? {}).find((v: any) => v?.down_idle)?.down_idle;
      if (!url) throw new Error(`No image for ${key}`);
      if (!this.textures.exists(key)) this.load.image(key, `/assets/${url}`);
    }
    if (this.load.list.size) await new Promise<void>((resolve, reject) => {
      this.load.once('complete', () => keys.every((k) => this.textures.exists(k)) ? resolve() : reject(new Error(`Missing texture ${id}`)));
      this.load.start();
    });
    if (rig) {
      this.subject = new Puppet(this, rig, id, () => {});
      this.place = { x: 320, y: 490, scale: 0.92, mirrored: this.direction, depth: 1 };
    } else if (id === 'aquarium_fish_sea_turtle' && this.textures.get(still).getSourceImage().width === 192) {
      const turtle = new TurtlePaddleRig(this, still);
      turtle.root.setPosition(320, 240).setScale(2.1);
      this.subject = turtle;
    } else {
      const img = this.add.image(320, 245, still).setFlipX(this.direction);
      const rect = this.textures.get(still).getSourceImage() as HTMLImageElement;
      img.setScale(Math.min(3.5, 435 / Math.max(rect.width, rect.height)));
      this.subject = img;
    }
  }
  private dot(x: number, y: number, label: string) {
    this.ink.push(this.add.circle(x, y, 4, 0xd42136).setDepth(5), this.add.text(x + 5, y - 12, label, { fontSize: '13px', color: '#000', backgroundColor: '#ffffffcc' }).setDepth(6));
  }
  private box(x: number, y: number, w: number, h: number, color = 0x39749b) {
    this.ink.push(this.add.rectangle(x, y, w, h).setOrigin(0).setStrokeStyle(1, color).setDepth(4));
  }
  private async frame(action: string, t: number, debug: boolean) {
    for (const o of this.ink) o.destroy();
    this.ink.length = 0;
    const obj = this.subject!;
    if (obj instanceof Puppet) {
      if (action !== this.action || t <= this.last) {
        this.zero += 2000;
        obj.update(this.zero, { action, key: `${this.zero}` }, this.place);
      }
      const f = obj.update(this.zero + t, { action, key: `${this.zero}` }, this.place)!;
      if (debug) {
        const scale = this.place.scale;
        const project = (x: number, y: number) => ({ x: this.place.x + x * scale * (this.place.mirrored ? -1 : 1), y: this.place.y + y * scale });
        const r = obj.rig;
        const parts = [...f.drawn.map((d) => ({ part: d.part, label: d.kind === 'part' ? d.bone : d.id })), ...(r.skin ? [{ part: r.skin.part, label: 'skin' }] : [])];
        for (const {part, label} of parts) {
          const [x, y, w, h] = r.parts[part]!.box;
          const p = project(this.place.mirrored ? x + w : x, y);
          this.box(p.x, p.y, w * scale, h * scale);
          this.ink.push(this.add.text(p.x, p.y, `${label}: ${part}`, { fontSize: '12px', color: '#174967', backgroundColor: '#ffffffcc' }).setDepth(5));
        }
        for (const bone of r.bones) { const p = obj.point(bone.id); if (p) this.dot(p.x, p.y, bone.id); }
        for (const [key, points] of f.chains) points.forEach((p, i) => { const q = project(p.x, p.y); this.dot(q.x, q.y, `${key}.${i}`); });
      }
    } else if (obj instanceof TurtlePaddleRig) {
      obj.animate(t);
      if (debug) for (const c of obj.root.list as Phaser.GameObjects.Image[]) {
        const b = c.getBounds();
        this.box(b.x, b.y, b.width, b.height);
        const p = c.getWorldTransformMatrix().transformPoint(0, 0);
        this.dot(p.x, p.y, c.frame.name);
      }
    } else if (debug) {
      const b = obj.getBounds();
      this.box(b.x, b.y, b.width, b.height);
      this.dot(obj.x, obj.y, 'Image origin (.5,.5) • export');
    }
    this.action = action;
    this.last = t;
    await new Promise<void>((resolve) => this.game.events.once('postrender', resolve));
    return this.game.canvas.toDataURL();
  }
}

new Phaser.Game({ type: Phaser.AUTO, parent: 'stage', width: 640, height: 520, backgroundColor: 0xdddddd, banner: false, render: { preserveDrawingBuffer: true }, audio: { noAudio: true }, scene: [Audit] });
