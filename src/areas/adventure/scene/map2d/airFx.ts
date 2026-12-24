// The air of a layered 2D map (logic/map2d/fxPresets.ts): sparse things by zone (leaves, fireflies, cloud shade, drifting mist on the
// ground), the pack's named lights breathing, embers off the lava and violet motes round a corrupted group. Only what is in
// the camera's view is shown.
import * as Phaser from 'phaser';
import type { AreaMap } from '../../logic/config/content';
import { driftAt, glowAt, rand, riseAt } from '../../logic/map2d/fxMotion';
import { AIR, CORRUPT_MOTE, waterKind, zoneOf, type AirSpec, type ParticleShape } from '../../logic/map2d/fxPresets';
import { DEPTH } from '../../logic/map2d/layers';
import type { Pack } from '../../logic/map2d/pack';
import { waterCells, type WaterCell } from '../../logic/map2d/water';
import { groupPosition } from '../../logic/maps';
import type { AdventureSceneState } from '../sceneState';
import { FX_KEYS } from './fxTextures';
import { MistFx } from './mistFx';
import { inView, Sprites, tintOf } from './sprites';
import { StormFx } from './stormFx';

/** Mist lies on the ground, over the water and under everything that stands. */
const MIST_DEPTH = -15;
const EMBERS = 46;
const SHAPE_KEY = { dot: FX_KEYS.firefly, leaf: FX_KEYS.leaf, shade: FX_KEYS.soft, ash: FX_KEYS.ash, bubble: FX_KEYS.bubble } as const;

/** Height of a shape for its width; a leaf and a flake turn over as they fall, so they thin and widen. */
function tallOf(shape: ParticleShape, time: number, i: number): number {
  if (shape === 'shade') return 0.62;
  if (shape !== 'leaf' && shape !== 'ash') return 1;
  return 0.7 * (0.3 + 0.7 * Math.abs(Math.sin(time / (520 + 300 * rand(i, 9)) + i)));
}

/** A leaf and a flake rock round their own heading, the rest are round. */
function spin(spec: AirSpec, rock: number, time: number, i: number): number {
  if (spec.shape === 'leaf' || spec.shape === 'ash') return rock + rand(i, 10) * Math.PI * 2 + time / 2600;
  return 0;
}

/** A cloud's shade comes and goes at the map's edges instead of jumping to the other side. */
function rimFade(spec: AirSpec, x: number, y: number, size: number, width: number, height: number): number {
  if (spec.shape !== 'shade') return 1;
  const rim = Math.min(x, width - x, y, height - y) / (size * 0.4);
  return Math.min(1, Math.max(0, rim));
}

export class AirFx {
  private readonly layers: { spec: AirSpec; sprites: Sprites; salt: number }[];
  private readonly lights: Phaser.GameObjects.Image[];
  private mist: MistFx | null = null;
  private embers: Sprites | null = null;
  private storm: StormFx | null = null;
  private cells: WaterCell[] = [];
  private readonly corrupt: { id: string; x: number; y: number; reach: number; motes: Sprites }[] = [];
  private shown = true;

  constructor(private readonly scene: Phaser.Scene, private readonly pack: Pack, map: AreaMap) {
    const mega = (pack.width * pack.height) / 1_000_000;
    const air = AIR[zoneOf(map.id)];
    const fog = air.find((a) => a.shape === 'mist');
    if (fog) this.mist = new MistFx(scene, fog, MIST_DEPTH);
    this.layers = air.filter((a) => a.shape !== 'mist').map((spec, i) => ({
      spec,
      salt: (i + 1) * 1000,
      sprites: new Sprites(scene, SHAPE_KEY[spec.shape as keyof typeof SHAPE_KEY], Math.round(spec.perMega * mega), DEPTH.motes + i, spec.glow, tintOf(spec.color)),
    }));
    this.lights = (pack.glows ?? []).map((g) => scene.add.image(g.x, g.y, FX_KEYS.soft).setBlendMode(Phaser.BlendModes.ADD).setTint(tintOf(g.rgb)).setDisplaySize(g.r * 2, g.r * 2).setDepth(DEPTH.motes - 1));
    if (pack.water && zoneOf(map.id) === 'storm') this.storm = new StormFx(scene, waterCells(pack.water));
    if (pack.water && waterKind(map.id, pack.water.cells.length) === 'lava') {
      this.cells = waterCells(pack.water);
      this.embers = new Sprites(scene, FX_KEYS.dot, EMBERS, DEPTH.motes + 20, true, tintOf([255, 150, 55]));
    }
    for (const group of map.groups) {
      if ((group.corruption ?? 0) < 3 || group.disguise) continue;
      const at = groupPosition(map, group);
      this.corrupt.push({ id: group.id, x: at.x, y: at.y, reach: 50, motes: new Sprites(scene, FX_KEYS.dot, 7, at.y + 0.6, true, tintOf(CORRUPT_MOTE)) });
    }
  }

  /** `party`: the middle of the party on the ground; the mist parts round it. */
  frame(s: AdventureSceneState, time: number, party: { x: number; y: number }) {
    if (!this.shown) return;
    const view = this.scene.cameras.main.worldView;
    this.mist?.frame(view, party, time);
    this.storm?.frame(view, party, time);
    const { width, height } = this.pack;
    for (const { spec, sprites, salt } of this.layers) {
      const [from, to] = spec.size;
      sprites.list.forEach((img, i) => {
        const p = driftAt(salt + i, spec, time, width, height);
        const size = from + (to - from) * rand(salt + i, 8);
        if (!inView(view, p.x, p.y, size)) {
          img.setVisible(false);
          return;
        }
        sprites.put(i, p.x, p.y, size, spec.alpha * p.light * rimFade(spec, p.x, p.y, size, width, height), spin(spec, p.rotation, time, salt + i), size * tallOf(spec.shape, time, salt + i));
      });
    }
    (this.pack.glows ?? []).forEach((g, i) => {
      const img = this.lights[i]!;
      if (!inView(view, g.x, g.y, g.r * 1.3)) {
        img.setVisible(false);
        return;
      }
      const k = glowAt(i, g.kind, time);
      img.setVisible(true).setDisplaySize(g.r * 2 * (0.94 + 0.06 * k), g.r * 2 * (0.94 + 0.06 * k)).setAlpha(Math.max(0, 0.16 * k + (k - 1) * 0.2));
    });
    this.emberFrame(view, time);
    for (const c of this.corrupt) {
      const gone = s.groups.find((g) => g.id === c.id)?.defeated ?? true;
      if (gone || !inView(view, c.x, c.y, 120)) {
        c.motes.hide();
        continue;
      }
      c.motes.list.forEach((_, i) => {
        const p = riseAt(i + c.x, time, 2800);
        c.motes.put(i, c.x + p.dx * c.reach, c.y - p.up * 70, 7 - 3 * p.up, p.alpha * 0.8);
      });
    }
  }

  private emberFrame(view: Phaser.Geom.Rectangle, time: number) {
    const { embers, cells } = this;
    if (!embers || cells.length === 0) return;
    embers.list.forEach((img, i) => {
      const p = riseAt(i, time, 2600);
      const cell = cells[Math.floor(rand(i, p.turn) * cells.length)]!;
      const x = cell.x + rand(p.turn, i) * cell.w + Math.sin(p.up * 6 + i) * 7;
      const y = cell.y + rand(i + 40, p.turn) * cell.h - p.up * 74;
      if (!inView(view, x, y, 10)) img.setVisible(false);
      else embers.put(i, x, y, 6 - 3 * p.up, p.alpha);
    });
  }

  setVisible(on: boolean) {
    this.shown = on;
    if (on) return;
    for (const l of this.layers) l.sprites.hide();
    for (const l of this.lights) l.setVisible(false);
    this.mist?.hide();
    this.storm?.hide();
    this.embers?.hide();
    for (const c of this.corrupt) c.motes.hide();
  }

  dispose() {
    for (const l of this.layers) l.sprites.destroy();
    for (const l of this.lights) l.destroy();
    this.mist?.destroy();
    this.storm?.destroy();
    this.embers?.destroy();
    for (const c of this.corrupt) c.motes.destroy();
    this.layers.length = this.lights.length = this.corrupt.length = 0;
  }
}
