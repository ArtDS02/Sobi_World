// The Garden's use of the environment kit (ui/world/env) and of its living backdrop (ui/world/livingBackdrop.ts): what is painted
// where on bg_garden, which lanterns and windows light up at dusk, and how the two night skins take the night. Spots are px of the
// backdrop picture (every skin repaints the same composition), so they follow the picture when the window makes it grow.
import type * as Phaser from 'phaser';
import { EnvKit, type LampKind, type LampSpec } from '../../../ui/world/env/envKit';
import type { EnvMotion, EnvState } from '../../../ui/world/env/envState';
import { moonRise, nightArtGrade, NIGHT_ART, OWN_MOON } from '../../../ui/world/paintedNight';
import { LivingBackdrop, type LivingSpec } from '../../../ui/world/livingBackdrop';
import { setSnowCap } from '../../../ui/world/snowCap';
import { BedSplash } from '../../../ui/world/bedSplash';
import { Flutter } from '../../../ui/world/flutter';
import { PLOTS_PER_ZONE } from '../logic/config/content';
import type { GardenField } from './gardenField';
import { GARDEN_VIEW, plotCentre } from './gardenView';

const LIVING: LivingSpec = {
  size: GARDEN_VIEW.backdrop,
  skyEnds: 170,
  seaBegins: 772,
  regions: [
    { kind: 'plant', x: 345, y: 175, rx: 62, ry: 58, amount: 7 },
    { kind: 'plant', x: 180, y: 195, rx: 90, ry: 68, amount: 7 },
    { kind: 'plant', x: 1532, y: 160, rx: 78, ry: 62, amount: 8 },
    { kind: 'plant', x: 255, y: 178, rx: 56, ry: 48, amount: 6 },
    { kind: 'plant', x: 640, y: 160, rx: 110, ry: 30, amount: 4 },
    { kind: 'plant', x: 1740, y: 620, rx: 110, ry: 95, amount: 5 },
    { kind: 'plant', x: 690, y: 705, rx: 70, ry: 42, amount: 6 },
    { kind: 'plant', x: 440, y: 710, rx: 70, ry: 40, amount: 6 },
    { kind: 'plant', x: 1290, y: 705, rx: 90, ry: 42, amount: 6 },
    { kind: 'plant', x: 1490, y: 705, rx: 60, ry: 36, amount: 5 },
    { kind: 'plant', x: 75, y: 490, rx: 70, ry: 42, amount: 5 },
    { kind: 'plant', x: 565, y: 650, rx: 48, ry: 26, amount: 4 },
    { kind: 'cloud', x: 80, y: 368, rx: 95, ry: 60, amount: 5 },
    { kind: 'cloud', x: 1770, y: 475, rx: 80, ry: 62, amount: 5 },
  ],
  falls: [[1716, 158, 1768, 268]],
  relief: [0.12, 0.6],
  mill: { x: 1215, y: 43.75, reach: 29 },
};

/** Painted lights: the two post lanterns and the windows of the far villages. */
const LIGHTS: readonly { x: number; y: number; r: number; strength: number; kind: LampKind; color?: number }[] = [
  { x: 77, y: 574, r: 250, strength: 0.95, kind: 'lamp' },
  { x: 1713, y: 564, r: 260, strength: 0.95, kind: 'lamp' },
  { x: 1216, y: 78, r: 46, strength: 0.42, kind: 'window' },
  { x: 1168, y: 113, r: 44, strength: 0.4, kind: 'window' },
  { x: 1266, y: 113, r: 40, strength: 0.4, kind: 'window' },
  { x: 262, y: 92, r: 48, strength: 0.36, kind: 'window' },
  { x: 418, y: 112, r: 44, strength: 0.34, kind: 'window' },
];
/** The mill's door and window, as shares of its picture. */
const MILL_LIGHTS = [{ u: 0.42, v: 0.62, r: 215, strength: 0.85 }, { u: 0.3, v: 0.36, r: 70, strength: 0.8 }] as const;
/** Moonlight pooled over the beds, so what grows stays readable at night (design px). */
const FIELD_POOLS = [{ x: 620, y: 400 }, { x: 1080, y: 400 }] as const;

const MOON = { x: 640, y: 48, r: 25 };
const ISLE = { x: 906, y: 455, rx: 880, ry: 318 };

interface Spot {
  at: { x: number; y: number; r: number };
  x: number;
  y: number;
  r: number;
}

export interface GardenEnvDeps {
  read: () => EnvState;
  motion: () => EnvMotion;
  backdrop: Phaser.GameObjects.Image;
  /** The skin of the zone on screen. */
  skin: () => string | null;
  mill: Phaser.GameObjects.Image;
  /** The workshops and the sprinkler: snow settles on them. */
  buildings: () => Phaser.GameObjects.Image[];
  field: GardenField;
  /** A zone change is playing. */
  busy: () => boolean;
}

export class GardenEnv {
  readonly kit: EnvKit;
  private readonly living: LivingBackdrop;
  private readonly spots: Spot[] = [];
  private readonly ground = { top: 170, bottom: 780 };
  private readonly isle = { x: 0, y: 0, rx: 1, ry: 1 };
  private readonly moon = { ...MOON };
  private readonly millLamps: Required<LampSpec>[];
  private readonly flutter: Flutter;
  private readonly splash: BedSplash;
  private capped = -1;

  constructor(
    scene: Phaser.Scene,
    private readonly d: GardenEnvDeps,
  ) {
    this.living = new LivingBackdrop(scene, d.backdrop, LIVING);
    this.follow();
    this.kit = new EnvKit(scene, {
      read: d.read,
      motion: d.motion,
      ground: this.ground,
      island: this.isle,
      groundDepth: GARDEN_VIEW.depth.ground + 100,
      litterDepth: 3300,
      moon: this.moon,
      rainbow: { x: 800, y: 560, r: 540 },
      tuneGrade: (g) => (NIGHT_ART.has(d.skin() ?? '') ? nightArtGrade(g) : { ...g, moon: g.moon * moonRise(g.lamps) }),
      // Winter is dressed on the picture itself; the kit adds the drifts.
      tunePieces: (p) => ({ ...p, frost: p.frost * 0.8, fog: p.fog * 0.8 }),
    });
    for (const l of LIGHTS) this.spots.push({ at: this.kit.lamp({ ...l }), x: l.x, y: l.y, r: l.r });
    for (const p of FIELD_POOLS) this.kit.lamp({ ...p, r: 420, strength: 0.2, color: 0xcfe0ff, kind: 'steady' });
    this.follow();
    this.millLamps = MILL_LIGHTS.map((l) => this.kit.lamp({ x: 0, y: 0, r: l.r, strength: l.strength, kind: 'window' }));
    const crops = Array.from({ length: PLOTS_PER_ZONE }, (_, slot) => plotCentre(slot)).map((c) => ({ x: c.x, y: c.y - 46 }));
    this.flutter = new Flutter(scene, GARDEN_VIEW.depth.drone - 5, () => [...crops, ...GARDEN_VIEW.life.flowers]);
    this.splash = new BedSplash(scene, GARDEN_VIEW.depth.building - 5, { count: 26, spreadX: 74, spreadY: 26, tint: 0xeaf6ff });
  }

  /** Everything painted keeps its place on the picture, whatever the window. */
  private follow(top = -Infinity) {
    const put = (p: { x: number; y: number }, x: number, y: number) => {
      const w = this.living.toWorld(x, y);
      p.x = w.x;
      p.y = w.y;
      return w.scale;
    };
    for (const s of this.spots) s.at.r = s.r * put(s.at, s.x, s.y);
    // Skins that paint their own moon or sun keep it alone in the sky.
    this.moon.r = OWN_MOON.has(this.d.skin() ?? '') ? 0 : MOON.r * put(this.moon, MOON.x, MOON.y);
    // A wide window cuts the top of the picture off: the moon comes down with the edge.
    this.moon.y = Math.max(this.moon.y, top + this.moon.r * 1.5);
    const k = put(this.isle, ISLE.x, ISLE.y);
    this.isle.rx = ISLE.rx * k;
    this.isle.ry = ISLE.ry * k;
    this.ground.top = this.living.toWorld(0, LIVING.skyEnds).y;
    this.ground.bottom = this.living.toWorld(0, 790).y;
  }

  update(dtMs: number, view: { y: number }) {
    const { still, mode } = this.d.motion();
    const env = this.d.read();
    this.follow(view.y);
    const mill = this.d.mill;
    MILL_LIGHTS.forEach((l, i) => Object.assign(this.millLamps[i]!, { x: mill.x + mill.displayWidth * (l.u - mill.originX), y: mill.y + mill.displayHeight * (l.v - mill.originY) }));
    this.kit.update(dtMs);
    this.living.update(this.kit.wind, env.season, dtMs, still, NIGHT_ART.has(this.d.skin() ?? '') ? 0 : this.kit.lampLevel);
    const snow = env.weather === 'snowy' ? 1 : env.season === 'winter' ? 0.75 : 0;
    if (this.capped < 0 || still) this.capped = snow;
    else this.capped += Math.sign(snow - this.capped) * Math.min(Math.abs(snow - this.capped), dtMs / 2500);
    const beds = this.d.field.beds();
    for (const img of [...this.d.buildings(), ...beds]) setSnowCap(img, this.capped);
    const share = still || mode === 'off' ? 0 : mode === 'light' ? 0.5 : 1;
    const fair = (env.weather === 'sunny' || env.weather === 'rainbow') && env.season !== 'winter' && this.kit.lampLevel < 0.3;
    this.flutter.frame(fair ? share : 0, this.kit.wind, still);
    this.splash.frame(env.weather === 'rainy' && !this.d.busy() ? share : 0, this.kit.wind, (slot) => this.d.field.centre(slot), beds.length);
  }

  destroy() {
    this.kit.destroy();
  }
}
