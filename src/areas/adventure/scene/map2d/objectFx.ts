// What moves on the layered 2D map's objects, from the same state StateLayer shows: the portal's whirl (lit) or faint haze
// (unlit) with motes drawn into it; the energy of a gate that bars the way, by its element, gone once it opens (a false
// wall only shows dark cracks until the party is at it); a spring's rings and points of light until it is used; a puzzle stone's slow beat, or its light and rising motes
// once lit (both from the stone's own lit picture); a ring of worn marks on the ground round a shrine, lighting in turn. Each sits just over its object, so it is in front of
// and behind the party exactly as the object is.
import * as Phaser from 'phaser';
import type { AreaMap } from '../../logic/config/content';
import { riseAt, inwardAt, seedOf, rand } from '../../logic/map2d/fxMotion';
import { PORTAL_COLORS, zoneOf, type Rgb } from '../../logic/map2d/fxPresets';
import { ELEMENT_COLORS, gateStyle, portalSpot, puzzleSpot, SHRINE_BASE, SHRINE_CRYSTAL, SPRING_FALL, SPRING_SPOT, ELEMENTS, wakeAt, type FxElement, type Spot4 } from '../../logic/map2d/fxSpots';
import { objectKey } from '../../logic/map2d/bind';
import { depthOf } from '../../logic/map2d/layers';
import { objectLeft, objectSpent, objectState } from '../../logic/map2d/objectState';
import { textureKey, type Pack, type PackObject } from '../../logic/map2d/pack';
import type { AdventureSceneState } from '../sceneState';
import { FX_MODE, fxImage, type FxData, type FxImage } from './fxPipeline';
import { FX_KEYS } from './fxTextures';
import { growthSpots, hasCracks, litMarks, softPillar } from './fxBake';
import { wakeFrom, wakePortal } from './portalWake';
import { inView, Sprites, tintOf } from './sprites';
import { distanceToThing } from '../../logic/maps';

const KINDS = new Set(['portal', 'gate', 'puzzle', 'spring', 'shrine']);

/** How far a gate's energy may leave its picture, and how strongly an unlit stone answers. */
const GATE_PAD = 0.16;
const UNLIT = 0.6;
/** A lit stone's light leaves its picture by this share, and lies on the ground this many times as wide as the stone. */
const PUZZLE_PAD = 0.2;
const POOL_WIDE = 2.1;
/** Leaves that grow on a gate of vines. */
const LEAVES = 46;
const LEAF_TINTS = [0x6b8440, 0x4f7437, 0x7d8f48, 0x456a37] as const;
/** The shrine's ring lies on the ground, under everything that stands, seen at the map's slant. */
const RING_DEPTH = -14;
const FLAT = 0.5;
/** What drifts at a gate of each element: picture, how many, colour (none: the element's), whether it shines, size (px), up or down. */
const GATE_MOTES: Record<FxElement, readonly [string, number, Rgb | null, boolean, number, 1 | -1]> = {
  FIRE: [FX_KEYS.dot, 9, [255, 170, 70], true, 6, 1],
  WATER: [FX_KEYS.dot, 6, null, true, 5, -1],
  NATURE: [FX_KEYS.leaf, 6, [150, 205, 95], false, 14, 1],
  EARTH: [FX_KEYS.ash, 7, [190, 140, 84], false, 10, -1],
  DARK: [FX_KEYS.dot, 8, null, true, 6, 1],
  METAL: [FX_KEYS.dot, 4, null, true, 5, 1],
  LIGHTNING: [FX_KEYS.dot, 0, null, true, 5, 1],
  LIGHT: [FX_KEYS.dot, 9, null, true, 6, 1],
};

interface Fx {
  id: string;
  kind: string;
  states: Map<string, PackObject>;
  state: string;
  spent: boolean;
  quad: FxImage | null;
  glow: Phaser.GameObjects.Image | null;
  motes: Sprites | null;
  /** The light of a lit stone on the ground round it. */
  pool: Phaser.GameObjects.Image | null;
  leaves: { sprites: Sprites; at: { x: number; y: number; rim: boolean }[] } | null;
  ring: FxImage | null;
  color: Rgb;
  seed: number;
  wokeAt: number | null; // portalWake.ts
}

export class ObjectFx {
  private readonly items: Fx[] = [];
  private shown = true;

  constructor(private readonly scene: Phaser.Scene, private readonly pack: Pack, private readonly map: AreaMap) {
    const pieces = new Set(pack.pieces.map((p) => p.key));
    const byKey = new Map<string, Fx>();
    for (const o of pack.objects ?? []) {
      if (!KINDS.has(o.kind) || pieces.has(o.file)) continue;
      const key = objectKey(o.kind, o.id);
      let item = byKey.get(key);
      if (!item) byKey.set(key, (item = { id: o.id, kind: o.kind, states: new Map(), state: '', spent: false, quad: null, glow: null, motes: null, pool: null, leaves: null, ring: null, color: [255, 255, 255], seed: seedOf(o.id), wokeAt: null }));
      item.states.set(o.state, o);
    }
    this.items = [...byKey.values()];
  }

  /** (Re)makes the parts of an object for the state it is in now. */
  private build(item: Fx, o: PackObject, state: string, spent: boolean) {
    this.drop(item);
    const { scene, map } = this;
    const left = objectLeft(o, this.pack.width);
    const top = o.chan[1] - o.ay;
    const depth = depthOf({ layer: o.lop, y: o.chan[1] }) + 0.004;
    const quad = (fx: FxData, key = textureKey(o.file)) => {
      const pad = fx.pad ?? 0;
      item.quad = fxImage(scene, key, fx);
      item.quad?.setPosition(left - pad * o.w, top - pad * o.h).setDisplaySize(o.w * (1 + 2 * pad), o.h * (1 + 2 * pad)).setDepth(depth);
    };
    const glow = (spot: Spot4, color: Rgb, scale: number) => {
      item.glow = scene.add.image(left + spot.cx * o.w, top + spot.cy * o.h, FX_KEYS.soft).setBlendMode(Phaser.BlendModes.ADD).setTint(tintOf(color))
        .setDisplaySize(spot.rx * o.w * 2 * scale, spot.ry * o.h * 2 * scale).setDepth(depth + 0.001);
    };
    const motes = (count: number, color: Rgb, key: string = FX_KEYS.dot, shines = true) => (item.motes = new Sprites(scene, key, count, depth + 0.002, shines, tintOf(color)));
    const base = { colorB: [255, 255, 255] as Rgb, element: 0, time: 0 };
    if (item.kind === 'portal') {
      const [a, b] = PORTAL_COLORS[zoneOf(map.id)];
      const spot = portalSpot(o.w);
      item.color = b;
      quad({ ...base, mode: state === 'on' ? FX_MODE.portalOn : FX_MODE.portalOff, spot, colorA: a, colorB: b });
      if (state === 'on') {
        glow(spot, a, 1.9);
        motes(16, b);
        item.pool = scene.add.image(left + o.ax, top + o.ay - 8, FX_KEYS.soft).setBlendMode(Phaser.BlendModes.ADD).setTint(tintOf(a)).setDepth(RING_DEPTH);
      }
    } else if (item.kind === 'gate') {
      const def = map.gates.find((g) => g.id === item.id);
      const style = state === 'closed' ? gateStyle(item.id, def?.element, def?.look) : null;
      if (!style) return;
      item.color = style.color;
      const open = item.states.get('open');
      const pillar = style.pillar && open ? softPillar(scene, o, open, style) : undefined;
      quad({ ...base, mode: style.curtain ? FX_MODE.curtain : FX_MODE.veil, spot: style, colorA: style.color, element: style.element, pad: GATE_PAD, foot: o.ay / o.h, strength: style.pillar || style.crack ? 1 : 0, fall: { cx: style.crack && hasCracks(scene, textureKey(o.file)) ? 1 : 0, cy: 0, rx: 0, ry: 0 } }, pillar);
      if (ELEMENTS[style.element] === 'NATURE') this.grow(item, o, depth);
      const [key, count, color, shines] = GATE_MOTES[ELEMENTS[style.element]!];
      if (style.crack) motes(16, [222, 168, 106], FX_KEYS.grain, false).list.forEach((img, i) => i % 4 === 0 && img.setTexture(FX_KEYS.soft));
      else if (count) motes(count, color ?? style.color, key, shines);
    } else if (item.kind === 'spring') {
      if (spent) return;
      item.color = [190, 245, 255];
      quad({ ...base, mode: FX_MODE.pool, spot: SPRING_SPOT, fall: SPRING_FALL, colorA: item.color });
      motes(9, item.color);
    } else if (item.kind === 'puzzle') {
      const spot = puzzleSpot(item.id);
      const element = map.puzzles.find((p) => p.id === item.id)?.element as FxElement | undefined;
      item.color = element ? ELEMENT_COLORS[element] : [255, 215, 140];
      // Both states show the light of the lit picture: whole when lit, a faint coming and going while it waits.
      const files = [item.states.get('off') ?? o, item.states.get('on') ?? o].map((x) => textureKey(x.file)) as [string, string];
      quad({ ...base, mode: FX_MODE.emblem, spot, colorA: item.color, strength: state === 'on' ? 1 : UNLIT, pad: PUZZLE_PAD }, litMarks(scene, item.id, ...files, spot, item.color));
      if (state === 'on') {
        glow(spot, item.color, 1.7);
        motes(12, item.color);
        item.pool = scene.add.image(left + o.ax, top + o.ay - 6, FX_KEYS.soft).setBlendMode(Phaser.BlendModes.ADD).setTint(tintOf(item.color)).setDisplaySize(o.w * POOL_WIDE, o.w * POOL_WIDE * FLAT).setDepth(RING_DEPTH);
      }
    } else {
      if (spent) return;
      item.color = [120, 255, 205];
      quad({ ...base, mode: FX_MODE.shrine, spot: SHRINE_CRYSTAL, colorA: item.color, pad: 0.12 });
      motes(5, item.color);
      const wide = SHRINE_BASE.rx * o.w * 2;
      item.ring = fxImage(scene, FX_KEYS.ring, { ...base, mode: FX_MODE.ring, spot: { cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5 }, colorA: ELEMENT_COLORS[(map.shrine?.element ?? 'LIGHT') as FxElement], colorB: [255, 244, 214] });
      item.ring?.setPosition(left + SHRINE_BASE.cx * o.w - wide / 2, top + SHRINE_BASE.cy * o.h - (wide * FLAT) / 2).setDisplaySize(wide, wide * FLAT).setDepth(RING_DEPTH);
    }
  }

  /** Leaves rooted on the vines themselves, most of them along the outline: they break its straight edges and stir. */
  private grow(item: Fx, o: PackObject, depth: number) {
    const at = growthSpots(this.scene, textureKey(o.file), LEAVES, item.seed, o.ay / o.h);
    const sprites = new Sprites(this.scene, FX_KEYS.leaf, at.length, depth + 0.001, false, LEAF_TINTS[0]);
    sprites.list.forEach((img, i) => img.setOrigin(0.02, 0.55).setTint(LEAF_TINTS[i % LEAF_TINTS.length]!));
    item.leaves = { sprites, at };
  }

  private drop(item: Fx) {
    item.pool?.destroy();
    item.leaves?.sprites.destroy();
    item.pool = item.leaves = null;
    item.quad?.destroy();
    item.glow?.destroy();
    item.motes?.destroy();
    item.ring?.destroy();
    item.quad = item.glow = item.ring = null;
    item.motes = null;
  }

  /** `time`: the clock of the effects (ms); it stands at 0 with reduced motion. */
  frame(s: AdventureSceneState, time: number, pos: { x: number; y: number }, solid: { see(key: string): number } | null = null) {
    const view = this.scene.cameras.main.worldView;
    for (const item of this.items) {
      const state = objectState(item.kind as PackObject['kind'], item.id, s);
      const spent = objectSpent(item.kind as PackObject['kind'], item.id, s);
      const o = item.states.get(state);
      if (!o) continue;
      if (state !== item.state || spent !== item.spent) {
        item.wokeAt = item.kind === 'portal' && item.state === 'off' && state === 'on' && time > 0 ? wakeFrom(time) : null;
        item.state = state;
        item.spent = spent;
        this.build(item, o, state, spent);
      }
      const left = objectLeft(o, this.pack.width);
      const top = o.chan[1] - o.ay;
      const on = this.shown && inView(view, left + o.w / 2, top + o.h / 2, Math.max(o.w, o.h));
      this.setOn(item, on);
      if (!on) continue;
      this.move(item, o, left, top, time, pos);
      this.dim(item, solid?.see(objectKey(o.kind, item.id)) ?? 1);
      if (item.kind === 'portal' && state === 'on') wakePortal(item, time, o.w * POOL_WIDE, FLAT);
    }
  }

  /** Its light thins with the object that opens round someone behind it. */
  private dim(item: Fx, see: number) {
    const k = Math.max(0, (see - 0.42) / 0.58);
    if (item.quad) item.quad.fx.shown = k;
    if (k === 1) return;
    item.glow?.setAlpha(item.glow.alpha * k);
    for (const img of item.motes?.list ?? []) img.setAlpha(img.alpha * k);
  }

  private setOn(item: Fx, on: boolean) {
    item.quad?.setVisible(on);
    item.glow?.setVisible(on);
    item.ring?.setVisible(on);
    item.pool?.setVisible(on);
    if (!on) {
      item.motes?.hide();
      item.leaves?.sprites.hide();
    }
  }

  private move(item: Fx, o: PackObject, left: number, top: number, time: number, pos: { x: number; y: number }) {
    const t = time / 1000;
    const { kind, motes, glow, seed } = item;
    for (const q of [item.quad, item.ring]) if (q) q.fx.time = (t + rand(seed, 30) * 20) % 600;
    const at = (s: Spot4) => ({ x: left + s.cx * o.w, y: top + s.cy * o.h, rx: s.rx * o.w, ry: s.ry * o.h });
    if (kind === 'portal') {
      const c = at(portalSpot(o.w));
      glow?.setAlpha(0.2 + 0.07 * Math.sin(t * 2.1));
      motes?.list.forEach((_, i) => {
        const p = inwardAt(i + seed, time);
        motes.put(i, c.x + p.dx * c.rx, c.y + p.dy * c.ry, 9 * p.size + 2, p.alpha * 0.95);
      });
    } else if (kind === 'gate') {
      const def = this.map.gates.find((g) => g.id === item.id);
      const style = gateStyle(item.id, def?.element, def?.look);
      if (!style) return;
      const c = at(style);
      item.leaves?.at.forEach((p, i) => {
        const long = 11 + 7 * rand(i, 41);
        const heading = -Math.PI / 2 + (rand(i, 42) - 0.5) * (p.rim ? 3.4 : 4.6) + (p.x - style.cx) * 1.6;
        const gust = Math.sin(t * 1.5 + p.x * 5) * 0.6 + Math.sin(t * (2.3 + rand(i, 43)) + i) * 0.4;
        item.leaves!.sprites.put(i, left + p.x * o.w, top + p.y * o.h, long, p.rim ? 1 : 0.88, heading + gust * 0.24, long * (0.62 + 0.1 * gust));
      });
      const wake = style.crack ? wakeAt(distanceToThing(this.map, pos, def!)) : 1;
      if (style.crack) {
        if (item.quad) item.quad.fx.strength = 1 + wake;
        // Crumbs and dust shaken out of the cracks while the light is in them.
        motes?.list.forEach((_, i) => {
          const p = riseAt(i + seed, time, 1500);
          const dust = i % 4 === 0;
          const size = dust ? 17 + 12 * p.up : 2.4 + 2.6 * rand(i, 31);
          motes.put(i, c.x + p.dx * c.rx * 0.82, c.y + c.ry * (dust ? 0.75 - 0.25 * p.up : -0.55 + 1.55 * p.up * p.up), size, p.alpha * wake * (dust ? 0.2 : 0.95), 0, size * (dust ? 0.6 : 0.8));
        });
        return;
      }
      const [, , , , size, way] = GATE_MOTES[ELEMENTS[style.element]!];
      motes?.list.forEach((_, i) => {
        const p = riseAt(i + seed, time, 2600);
        const k = 0.7 + 0.6 * rand(i, 31);
        motes.put(i, c.x + p.dx * c.rx, c.y + c.ry * (0.7 - 1.5 * (way > 0 ? p.up : 1 - p.up)), size * k, p.alpha * 0.9, size > 9 ? p.up * 5 + i : 0, size > 9 ? size * k * 0.55 : size * k);
      });
    } else if (kind === 'spring') {
      const c = at(SPRING_SPOT);
      motes?.list.forEach((_, i) => {
        const p = riseAt(i + seed, time, 1800);
        const x = c.x + (rand(i, p.turn) * 2 - 1) * c.rx * 0.75;
        const y = c.y + c.ry * (0.15 + 0.6 * rand(p.turn, i)) - p.up * 16;
        motes.put(i, x, y, 4 + 5 * rand(i, 32), p.alpha);
      });
    } else if (kind === 'puzzle') {
      const spot = puzzleSpot(item.id);
      const c = at(spot);
      glow?.setAlpha(0.24 + 0.06 * Math.sin(t * 2.6 + seed));
      item.pool?.setAlpha(0.3 + 0.05 * Math.sin(t * 2.6 + seed));
      motes?.list.forEach((_, i) => {
        const p = riseAt(i + seed, time, 2200);
        motes.put(i, c.x + p.dx * c.rx * 0.9, c.y - p.up * 62, 6 - 3 * p.up, p.alpha);
      });
    } else {
      const crystal = at(SHRINE_CRYSTAL);
      motes?.list.forEach((_, i) => {
        const p = riseAt(i + seed, time, 2600);
        motes.put(i, crystal.x + p.dx * crystal.rx * 1.6, crystal.y + 14 - p.up * 40, 6, p.alpha * 0.9);
      });
    }
  }

  setVisible(on: boolean) {
    this.shown = on;
    if (!on) for (const item of this.items) this.setOn(item, false);
  }

  dispose() {
    for (const item of this.items) this.drop(item);
    this.items.length = 0;
  }
}
