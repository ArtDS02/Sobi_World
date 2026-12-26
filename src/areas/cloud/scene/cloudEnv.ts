// The Cloud's use of the environment kit (ui/world/env) and of its living backdrop (ui/world/livingBackdrop.ts): what is painted where on
// bg_cloud, what shines at night (lanterns, the spring, the cauldron, the flowers), and the weather of a place above the clouds. Spots are
// px of the backdrop picture: every skin repaints the same composition, and the picture grows with the window.
import type * as Phaser from 'phaser';
import type { WorldRect } from '../../../systems/layout/camera';
import { EnvKit, type LampKind, type LampSpec } from '../../../ui/world/env/envKit';
import type { EnvMotion, EnvState } from '../../../ui/world/env/envState';
import { NIGHT_ART, OWN_MOON } from '../../../ui/world/paintedNight';
import { LivingBackdrop, type LivingSpec } from '../../../ui/world/livingBackdrop';
import { setSnowCap } from '../../../ui/world/snowCap';
import { CloudAir } from './cloudAir';
import { CloudGlow } from './cloudGlow';
import { cloudGrade } from './cloudGrade';
import type { SceneState } from '../logic/derived';
import type { PlotSprites } from './cloudFlowers';
import { CLOUD_VIEW } from './cloudView';

const LIVING: LivingSpec = {
  size: CLOUD_VIEW.backdrop,
  skyEnds: 215,
  seaBegins: 775,
  regions: [
    { kind: 'float', x: 165, y: 205, rx: 92, ry: 100, amount: 7 },
    { kind: 'float', x: 340, y: 150, rx: 78, ry: 85, amount: 4 },
    { kind: 'plant', x: 500, y: 180, rx: 95, ry: 62, amount: 4 },
    { kind: 'plant', x: 360, y: 515, rx: 135, ry: 48, amount: 6 },
    { kind: 'plant', x: 1585, y: 400, rx: 75, ry: 82, amount: 5 },
    { kind: 'plant', x: 765, y: 205, rx: 48, ry: 34, amount: 4 },
    { kind: 'plant', x: 1640, y: 775, rx: 115, ry: 92, amount: 7 },
    { kind: 'plant', x: 200, y: 790, rx: 135, ry: 72, amount: 7 },
    { kind: 'plant', x: 905, y: 725, rx: 125, ry: 42, amount: 5 },
    { kind: 'cloud', x: 700, y: 690, rx: 135, ry: 85, amount: 4 },
    { kind: 'cloud', x: 1120, y: 690, rx: 130, ry: 90, amount: 4 },
    { kind: 'cloud', x: 1300, y: 670, rx: 130, ry: 95, amount: 4 },
    { kind: 'cloud', x: 1470, y: 640, rx: 115, ry: 90, amount: 4 },
    { kind: 'cloud', x: 190, y: 560, rx: 70, ry: 80, amount: 4 },
  ],
  relief: [0.3, 1],
  falls: [[884, 833, 918, 905], [1766, 372, 1802, 600]],
};

const LIGHTS: readonly { x: number; y: number; r: number; strength: number; kind: LampKind; color?: number }[] = [
  { x: 513, y: 186, r: 185, strength: 0.72, kind: 'lamp' },
  { x: 1474, y: 184, r: 235, strength: 0.78, kind: 'lamp' },
  { x: 482, y: 580, r: 215, strength: 0.7, kind: 'lamp' },
  { x: 1748, y: 188, r: 66, strength: 0.45, kind: 'window' },
  { x: 166, y: 236, r: 80, strength: 0.45, kind: 'fire' },
];
/** Moonlight pooled on the field of cloud (design px). */
const FIELD_POOLS = [{ x: 680, y: 410 }, { x: 1060, y: 410 }] as const;
const MOON = { x: 1236, y: 76, r: 34 }; // beside the name pill, not under it

export interface CloudEnvDeps {
  read: () => EnvState;
  motion: () => EnvMotion;
  /** The cloud as last drawn. */
  state: () => SceneState | null;
  /** The skin of the tier on screen. */
  skin: () => string | null;
  images: { backdrop: Phaser.GameObjects.Image; spring: Phaser.GameObjects.Image; cauldron: Phaser.GameObjects.Image };
  flowers: () => readonly PlotSprites[];
}

export class CloudEnv {
  readonly kit: EnvKit;
  private readonly living: LivingBackdrop;
  private readonly air: CloudAir;
  private readonly glow: CloudGlow;
  private readonly spots: { at: Required<LampSpec>; x: number; y: number; r: number }[] = [];
  private readonly ground = { top: 215, bottom: 780 };
  private readonly isle = { x: 0, y: 0, rx: 1, ry: 1 };
  private readonly moon = { ...MOON };
  private readonly water: Required<LampSpec>;
  private readonly fire: Required<LampSpec>;
  private readonly brew: Required<LampSpec>;
  private capped = -1;

  constructor(scene: Phaser.Scene, private readonly d: CloudEnvDeps) {
    this.living = new LivingBackdrop(scene, d.images.backdrop, LIVING);
    this.follow();
    this.kit = new EnvKit(scene, {
      read: d.read,
      motion: d.motion,
      ground: this.ground,
      island: this.isle,
      groundDepth: CLOUD_VIEW.depth.drift + 90,
      litterDepth: 3300,
      moon: this.moon,
      rainbow: { x: 830, y: 620, r: 560 },
      tuneGrade: (g, env) => cloudGrade(g, env, NIGHT_ART.has(d.skin() ?? '')),
      // The place's own shower and stardust fall instead (cloudAir.ts); the kit keeps a thin veil of each for depth.
      tunePieces: (p) => ({ ...p, rain: p.rain * 0.22, wet: p.wet * 0.3, snow: p.snow * 0.45, frost: p.frost * 0.55, fog: p.fog * 0.75, shafts: p.shafts * 0.45, rainbow: p.rainbow * 0.8 }),
    });
    for (const l of LIGHTS) this.spots.push({ at: this.kit.lamp({ ...l }), x: l.x, y: l.y, r: l.r });
    for (const p of FIELD_POOLS) this.kit.lamp({ ...p, r: 400, strength: 0.28, color: 0xc6d8ff, kind: 'steady' });
    this.water = this.kit.lamp({ x: 0, y: 0, r: 165, strength: 0.7, color: 0x9beaff, kind: 'steady' });
    this.fire = this.kit.lamp({ x: 0, y: 0, r: 130, strength: 0.7, color: 0xffa050, kind: 'fire' });
    this.brew = this.kit.lamp({ x: 0, y: 0, r: 120, strength: 0.75, color: 0xd9a4ff, kind: 'steady' });
    this.air = new CloudAir(scene, 3290);
    this.glow = new CloudGlow(scene, {
      spring: d.images.spring,
      cauldron: d.images.cauldron,
      flowers: d.flowers,
      brewing: () => d.state()?.cauldron.busy ?? false,
      built: () => d.state()?.cauldron.built ?? false,
    });
    this.follow();
  }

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
    const k = put(this.isle, 960, 440);
    this.isle.rx = 660 * k;
    this.isle.ry = 262 * k;
    this.ground.top = this.living.toWorld(0, LIVING.skyEnds).y;
    this.ground.bottom = this.living.toWorld(0, 780).y;
  }

  update(dtMs: number, view: WorldRect) {
    const { still, mode } = this.d.motion();
    const env = this.d.read();
    this.follow(view.y);
    const [s, c] = [this.d.images.spring, this.d.images.cauldron];
    Object.assign(this.water, { x: s.x, y: s.y - s.displayHeight * 0.45 });
    Object.assign(this.fire, { x: c.x, y: c.y - c.displayHeight * 0.06 });
    Object.assign(this.brew, { x: c.x, y: c.y - c.displayHeight * 0.72 });
    const pot = this.d.state()?.cauldron;
    this.fire.strength = pot?.built ? (pot.busy ? 0.85 : 0.4) : 0;
    this.brew.strength = pot?.built ? 0.75 : 0;
    this.kit.update(dtMs);
    const { wind, lampLevel } = this.kit;
    this.living.update(wind, env.season, dtMs, still, NIGHT_ART.has(this.d.skin() ?? '') ? 0 : lampLevel);
    const share = still || mode === 'off' ? 0 : mode === 'light' ? 0.5 : 1;
    const wet = env.weather === 'rainy';
    const white = env.weather === 'snowy';
    this.air.frame({ motes: wet || white ? share * 0.3 : share, shower: wet ? share : 0, dust: white ? share : lampLevel > 0.6 ? share * 0.22 : 0 }, wind, view, dtMs, still);
    this.glow.frame(lampLevel, share, wind.time);
    const snow = white ? 0.9 : env.season === 'winter' ? 0.7 : 0;
    if (this.capped < 0 || still) this.capped = snow;
    else this.capped += Math.sign(snow - this.capped) * Math.min(Math.abs(snow - this.capped), dtMs / 2500);
    setSnowCap(s, this.capped);
    setSnowCap(c, this.capped);
  }

  destroy() {
    this.kit.destroy();
  }
}
