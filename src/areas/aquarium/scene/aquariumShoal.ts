// The fish of the Aquarium scene: one swimmer per fish of the state, in one of three depths, keeping room between them and following
// their own kind (fishSchool.ts), going for food, nibbling at the surface when hungry. Presentation only.
import * as Phaser from 'phaser';
import { hashSeed, mulberry32, type Rng } from '../../../core/rng';
import { FALLBACK_PROP_KEY, textureKey } from '../../../ui/world/keys';
import { FISH } from '../logic/config/content';
import type { SceneState } from '../logic/derived';
import { shyOf } from './aquariumFit';
import type { AquariumFx } from './aquariumFx';
import { AQ_FX } from './aquariumFxTextures';
import { AQUARIUM_VIEW, fishMark, fishScale, type AquariumPlace, type Spot } from './aquariumView';
import { FishBody } from './fishBody';
import { laneOf, LANES, leaders, roomiest, schoolSlot, spread, type SchoolBody } from './fishSchool';
import { nextLeg, Swimmer, type Mood } from './fishSwim';
import type { LivingLight } from './water/AquariumWater';

export interface ShoalDeps {
  fx: AquariumFx;
  place: () => AquariumPlace;
  still: () => boolean;
  onTouch: (id: string) => void;
  /** An egg cracked here. */
  hatch: (at: Spot) => void;
}

/** Fish that carry a light of their own after dark. */
const GLOWING: Readonly<Record<string, { color: number; r: number }>> = {
  fish_jellyfish: { color: 0xffb4e4, r: 135 },
  fish_lanternfish: { color: 0xffd27a, r: 150 },
  fish_glowfish: { color: 0x9dffb0, r: 125 },
  fish_moonfish: { color: 0xcfdcff, r: 125 },
};
/** A goal it cannot reach (others are there) is given up after this long. */
const LEG_MS = 13_000;

interface Member {
  s: Swimmer;
  /** The mark over it: ill or hungry. */
  icon: Phaser.GameObjects.Image;
  lane: number;
  /** Id of the fish it follows. */
  lead: string | null;
  /** Its number in that school (1..). */
  slot: number;
  legAt: number;
}

const byte = (n: number, at: number) => (n >> at) & 255;
const tintOf = (a: number, b: number): number => [16, 8, 0].reduce((out, at) => out | (Math.round((byte(a, at) * byte(b, at)) / 255) << at), 0);
const moodOf = (f: { sick: boolean; hunger: number }): Mood => (f.sick ? 'sick' : f.hunger < 30 ? 'hungry' : 'calm');
const keyOf = (textures: Phaser.Textures.TextureManager, art: string) => (textures.exists(textureKey(art)) ? textureKey(art) : FALLBACK_PROP_KEY);

export class AquariumShoal {
  private readonly members = new Map<string, Member>();
  private readonly rng = mulberry32(hashSeed('aquarium-shoal'));

  constructor(private readonly scene: Phaser.Scene, private readonly d: ShoalDeps) {}

  *swimmers(): Iterable<Swimmer> {
    for (const m of this.members.values()) yield m.s;
  }

  get(id: string): Swimmer | undefined {
    return this.members.get(id)?.s;
  }

  /** Everyone somewhere in the water of a new place, where there is room. */
  scatter() {
    const taken: Spot[] = [];
    for (const { s } of this.members.values()) {
      const at = this.freeSpot(s.rng, taken);
      taken.push(at);
      s.place(at.x, at.y);
    }
  }

  /** The window changed shape: whoever is outside the water now swims back in. */
  gather() {
    const w = this.d.place().water;
    for (const { s } of this.members.values()) {
      const x = Phaser.Math.Clamp(s.m.x, w.left + 30, w.right - 30);
      const y = Phaser.Math.Clamp(s.m.y, w.top + 20, w.bottom - 20);
      if (x !== s.m.x || y !== s.m.y) s.place(x, y);
    }
  }

  private freeSpot(rng: Rng, taken: readonly Spot[]): Spot {
    const place = this.d.place();
    const w = place.water;
    const make = () => ({ x: w.left + 60 + rng.next() * (w.right - w.left - 120), y: w.top + 34 + rng.next() * (w.bottom - w.top - 64) });
    return roomiest(rng, make, taken, shyOf(place), 14);
  }

  /** Who is in the tank: adds the new (out of a hatching egg when eggs went), updates the known, drops the gone. */
  sync(state: SceneState, hatched: Spot[]) {
    const v = AQUARIUM_VIEW;
    const ids = new Set(state.fish.map((f) => f.id));
    for (const [id, m] of this.members) {
      if (ids.has(id)) continue;
      m.s.img.destroy();
      m.icon.destroy();
      this.members.delete(id);
    }
    const lead = leaders(state.fish.map((f) => ({ species: f.species, calm: !f.sick && f.hunger >= 30 })));
    const count = new Map<number, number>();
    state.fish.forEach((f, i) => {
      const art = FISH[f.species]?.art ?? '';
      let m = this.members.get(f.id);
      if (!m) {
        const rng = mulberry32(hashSeed('swim', f.id));
        const egg = hatched.shift();
        const at = egg ? { x: egg.x, y: egg.y - 20 } : this.freeSpot(rng, [...this.members.values()].map((o) => o.s.m));
        if (egg) this.d.hatch(egg);
        const lane = laneOf(i);
        const depth = v.depth.fish + LANES[lane]!.depth * 0.5;
        const img = new FishBody(this.scene, at.x, at.y, keyOf(this.scene.textures, art), depth, art);
        img.hit.on(Phaser.Input.Events.POINTER_DOWN, () => this.d.onTouch(f.id));
        const icon = this.scene.add.image(at.x, at.y, AQ_FX.sick).setDepth(v.depth.badge - 2).setVisible(false);
        icon.setScale(v.markPx / icon.width);
        m = { s: new Swimmer(img, icon, rng, f.species), icon, lane, lead: null, slot: 0, legAt: 0 };
        m.s.fedAt = f.fedAt;
        this.members.set(f.id, m);
      }
      const s = m.s;
      if (s.species !== f.species) {
        s.species = f.species;
        s.img.setTexture(keyOf(this.scene.textures, art));
        s.img.useFramesOf(art);
      }
      const li = lead[i]!;
      m.lead = li < 0 ? null : state.fish[li]!.id;
      if (li >= 0) count.set(li, (m.slot = (count.get(li) ?? 0) + 1));
      s.mood = moodOf(f);
      s.hearts = f.hearts;
      s.base = fishScale(f.growth) * LANES[m.lane]!.size;
      s.img.setTint(f.sick ? tintOf(v.sickTint, LANES[m.lane]!.tint) : LANES[m.lane]!.tint);
      const mark = fishMark(f);
      m.icon.setVisible(mark !== null);
      if (mark) m.icon.setTexture(mark === 'sick' ? AQ_FX.sick : AQ_FX.hungry);
      if (this.d.still()) s.still();
    });
  }

  still() {
    for (const { s } of this.members.values()) s.still();
  }

  retexture(key: string) {
    for (const { s } of this.members.values()) {
      const art = FISH[s.species]?.art ?? '';
      if (key === textureKey(art)) s.img.setTexture(key);
      s.img.useFramesOf(art);
    }
  }

  /** The next goal of a fish: its place in the school, or where nobody is heading. */
  private leg(m: Member): Spot {
    const place = this.d.place();
    const w = place.water;
    const { s } = m;
    const lead = m.lead ? this.members.get(m.lead)?.s : undefined;
    m.legAt = this.scene.time.now;
    if (lead) {
      const slot = schoolSlot(m.slot, s.img.displayWidth / 2, s.img.displayHeight / 2);
      const way = lead.tx >= lead.m.x ? 1 : -1;
      const wander = () => (this.rng.next() - 0.5) * 50;
      return { x: Phaser.Math.Clamp(lead.tx + slot.x * way + wander(), w.left + 60, w.right - 60), y: Phaser.Math.Clamp(lead.ty + slot.y + wander() * 0.6, w.top + 26, w.bottom - 26) };
    }
    const taken = [...this.members.values()].filter((o) => o !== m).flatMap((o) => [{ x: o.s.tx, y: o.s.ty }, { x: o.s.m.x, y: o.s.m.y }]);
    const at = roomiest(this.rng, () => nextLeg(s.rng, s.m, w, s.mood, s.style.low), taken, shyOf(place));
    // Its school sets off after it, one by one.
    for (const o of this.members.values()) if (o !== m && o.lead && this.members.get(o.lead) === m) this.scene.time.delayedCall(120 + 190 * o.slot, () => this.follow(o));
    return at;
  }

  private follow(m: Member) {
    if (!m.s.img.obj.active || m.s.appetite > 0) return;
    const at = this.leg(m);
    m.s.tx = at.x;
    m.s.ty = at.y;
  }

  update(time: number, delta: number) {
    const place = this.d.place();
    const w = place.water;
    const list = [...this.members.entries()];
    const bodies: SchoolBody[] = list.map(([, { s, lane }]) => ({ x: s.m.x, y: s.m.y, rx: s.img.displayWidth / 2 || 40, ry: s.img.displayHeight / 2 || 26, lane }));
    const push = spread(bodies, shyOf(place));
    const { chaseFactor, eatPx } = AQUARIUM_VIEW.feed;
    const { fx } = this.d;
    list.forEach(([id, m], i) => {
      const { s } = m;
      s.nudge = push[i]!;
      if (time - m.legAt > LEG_MS) {
        m.legAt = time;
        s.tx = s.m.x;
        s.ty = s.m.y;
      }
      const hooks = { bubble: (x: number, y: number) => fx.bubble(x, y, w, 8, 40), leg: () => this.leg(m) };
      let food = s.appetite > 0 ? fx.claim(id, s.m.x, s.m.y) : null;
      if (s.appetite > 0 && !food) s.appetite = 0;
      if (food && fx.eat(id, s.m.x, s.m.y, eatPx + s.img.displayWidth * 0.25)) {
        s.appetite -= 1;
        s.gulp(time);
        hooks.bubble(s.m.x + s.facing * s.img.displayWidth * 0.4, s.m.y);
        food = null;
      }
      s.update(time, delta, w, food, chaseFactor, hooks);
      // A hungry fish at the surface nibbles at it.
      if (s.mood === 'hungry' && place.surface && s.m.y < w.top + 26 && time >= s.nibbleAt) {
        s.nibbleAt = time + AQUARIUM_VIEW.moments.nibbleMs;
        fx.ripple(s.m.x + s.facing * s.img.displayWidth * 0.4, w.top + 4, 44);
      }
    });
  }

  /** The lights the glowing kinds carry. */
  lights(): LivingLight[] {
    const out: LivingLight[] = [];
    for (const { s } of this.members.values()) {
      const g = GLOWING[s.species];
      if (g && out.length < 4) out.push({ x: s.m.x, y: s.m.y, r: g.r * (0.6 + 0.6 * s.base), color: g.color, strength: 0.85 });
    }
    return out;
  }
}
