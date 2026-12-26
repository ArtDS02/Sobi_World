// The water of the Aquarium: the living backdrop behind the fish, the murk, plankton and light in front of them, and the kit's light
// and weather over all (ui/world/env). The scene tells it the place, the sky and how dirty the water is; a water change asks it to
// sweep the dirt away. Everything is numbers for three shaders, so nothing here makes a sprite per speck.
import type * as Phaser from 'phaser';
import type { WorldRect } from '../../../../systems/layout/camera';
import { EnvKit, type LampSpec } from '../../../../ui/world/env/envKit';
import { gradeOf } from '../../../../ui/world/env/envRules';
import type { EnvMotion, EnvState } from '../../../../ui/world/env/envState';
import { SOFT_GLOW, ensureSoftTextures } from '../../../../ui/world/softTextures';
import { AQUARIUM_VIEW } from '../aquariumView';
import { MAX_LIGHTS } from './waterCommonGlsl';
import { airLight, passGrade, swayNumbers, waterLook, type Four, type WaterLook } from './waterLook';
import { wearWater, type WaterNumbers } from './waterPipes';
import { waterPlace, type WaterPlace } from './waterPlaces';

/** A light that moves with something (a glowing fish), world px. */
export interface LivingLight {
  x: number;
  y: number;
  r: number;
  color: number;
  strength: number;
}

const { width: ART_W, height: ART_H } = AQUARIUM_VIEW.backdrop;
const rgb = (n: number): [number, number, number] => [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
/** The open sky (and the sea under it) while the sun is low: lilac above, peach at the horizon. */
const DUSK_TOP: [number, number, number] = [0.79, 0.68, 1.0];
const DUSK_LOW: [number, number, number] = [1.15, 0.84, 0.68];
/** How much of a painted light the kit's own glow adds over the picture; the backdrop shader does the rest. */
const LAMP_AIR = 0.3;
const four = (): Four => [0, 0, 0, 0];

export interface WaterDeps {
  env: () => EnvState;
  motion: () => EnvMotion;
}

export class AquariumWater {
  readonly kit: EnvKit;
  private readonly front: Phaser.GameObjects.Image;
  private readonly light: Phaser.GameObjects.Image;
  private readonly living: Required<LampSpec>[] = [];
  private lamps: Required<LampSpec>[] = [];
  private place: WaterPlace = waterPlace(1);
  private time = 0;
  /** Backdrop px → world px. */
  private at = { x: 0, y: 0, scale: 1 };
  private look: WaterLook | null = null;
  private readonly ground = { top: 0, bottom: 900 };
  private readonly moon = { x: 0, y: 0, r: 0 };
  /** The dry boards of the pier: rain wets them and snow lies on them, nowhere else. */
  private readonly boards = { x: 0, y: 0, rx: 0, ry: 0 };
  private readonly n = {
    uTime: 0, uSurf: four(), uGlass: four(), uLight: four(), uHour: four(), uSeason: four(), uDirt: [0, 0, -9999, 0] as Four, uFx: four(),
    uAirSky: [1, 1, 1] as [number, number, number], uAirLand: [1, 1, 1] as [number, number, number], uDuskTop: [1, 1, 1] as [number, number, number], uDuskLow: [1, 1, 1] as [number, number, number],
    uSway: [] as number[], uSwayHow: [] as number[], uLamps: new Float32Array(MAX_LIGHTS * 4), uLampTints: new Float32Array(MAX_LIGHTS * 4),
  };

  constructor(scene: Phaser.Scene, backdrop: Phaser.GameObjects.Image, private readonly d: WaterDeps) {
    ensureSoftTextures(scene);
    const v = AQUARIUM_VIEW.depth;
    const numbers = this.n as unknown as WaterNumbers;
    const quad = (depth: number, layer: 'front' | 'light') => {
      const img = scene.add.image(0, 0, SOFT_GLOW).setDepth(depth);
      return img.setVisible(wearWater(scene, img, layer, numbers));
    };
    wearWater(scene, backdrop, 'back', numbers);
    this.light = quad(v.murk - 1, 'light');
    this.front = quad(v.murk, 'front');
    this.kit = new EnvKit(scene, {
      read: d.env,
      motion: d.motion,
      ground: this.ground,
      island: this.boards,
      groundDepth: v.ground + 1,
      litterDepth: null,
      moon: this.moon,
      ownSky: true,
      weatherBottom: () => this.weatherBottom(),
      fireflyBottom: () => this.weatherBottom(),
      tuneGrade: (g, env) => passGrade(g, waterLook(env, d.motion()).dark),
      tunePieces: (p) => {
        const deep = this.place.surface === null;
        const dry = this.place.dryGround !== null;
        return { ...p, rainbow: 0, wet: dry ? p.wet : 0, frost: dry ? p.frost : 0, fog: deep ? 0 : p.fog, shafts: deep ? 0 : p.shafts * 0.6, shade: 0, fireflies: deep ? 0 : p.fireflies };
      },
      seed: 83,
    });
  }

  /** World y no weather passes: the painted water line, nothing at all in the deep sea, everywhere round the glass on the pier. */
  private weatherBottom(): number | null {
    const { surface, glass } = this.place;
    if (surface === null) return -1e5;
    return glass ? null : this.worldY(surface);
  }

  worldX = (x: number) => this.at.x + x * this.at.scale;
  worldY = (y: number) => this.at.y + y * this.at.scale;

  /** The place of a tank level, and where its backdrop lies. */
  enter(level: number, rect: WorldRect) {
    this.place = waterPlace(level);
    this.at = { x: rect.x, y: rect.y, scale: rect.width / ART_W };
    for (const img of [this.front, this.light]) img.setPosition(rect.x + rect.width / 2, rect.y + rect.height / 2).setDisplaySize(rect.width, rect.height);
    const p = this.place;
    const { n } = this;
    n.uSurf = [p.surface ?? 0, p.horizon, p.floor, p.surface === null ? 1 : 0];
    n.uGlass = p.glass ? [p.glass.x, p.glass.y, p.glass.hx, p.glass.hy] : four();
    const sway = swayNumbers(p);
    n.uSway = sway.rects;
    n.uSwayHow = sway.how;
    this.ground.top = this.worldY(p.horizon);
    this.ground.bottom = this.worldY(ART_H);
    const { scale } = this.at;
    Object.assign(this.boards, p.dryGround === null ? { rx: 0, ry: 0 } : { x: this.worldX(ART_W / 2), y: this.worldY(ART_H + 20), rx: 1500 * scale, ry: (ART_H + 20 - p.dryGround) * scale });
    const m = p.moon;
    Object.assign(this.moon, m ? { x: this.worldX(m.x), y: this.worldY(m.y), r: m.r * this.at.scale } : { x: 0, y: 0, r: 0 });
    for (const l of this.lamps) this.kit.removeLamp(l);
    this.lamps = p.lights.map((l) => this.kit.lamp({ x: this.worldX(l.x), y: this.worldY(l.y), r: l.r * this.at.scale, color: l.color, strength: l.strength * LAMP_AIR, kind: l.color === 0xffc777 ? 'lamp' : 'steady' }));
  }

  /** How dirty the water is, everywhere (0 clear .. 1). */
  setDirt(dirt: number) {
    this.n.uDirt = [dirt, dirt, -9999, 0];
  }

  get dirt(): number {
    return this.n.uDirt[0];
  }

  /** The cleaning wave at `u` (0..1) of its way across: `from` ahead of it, `to` behind. */
  sweep(from: number, to: number, u: number) {
    if (u >= 1) return this.setDirt(to);
    const x = -160 + (ART_W + 480) * u;
    this.n.uDirt = [from, to, x, Math.min(1, u * 8) * Math.min(1, (1 - u) * 5)];
  }

  /** World x of the wave's front at `u`. */
  frontX = (u: number) => this.worldX(-160 + (ART_W + 480) * u);

  /** Fish that glow by themselves after dark, at most four. */
  glow(lights: readonly LivingLight[]) {
    while (this.living.length < Math.min(4, lights.length)) this.living.push(this.kit.lamp({ x: 0, y: 0, r: 1, kind: 'steady' }));
    this.living.forEach((lamp, i) => {
      const l = lights[i];
      if (l) Object.assign(lamp, l, { strength: l.strength * LAMP_AIR });
      else lamp.strength = 0;
    });
  }

  get dark(): number {
    return this.look?.dark ?? 0;
  }

  update(deltaMs: number) {
    const env = this.d.env();
    const motion = this.d.motion();
    if (!motion.still && motion.mode !== 'off') this.time += Math.min(deltaMs, 100) / 1000;
    const look = waterLook(env, motion);
    // Glide from one hour to the next.
    const k = this.look && deltaMs > 0 && !motion.still ? Math.min(1, deltaMs / 1200) : 1;
    const now = (this.look = this.look ? ease(this.look, look, k) : look);
    this.kit.update(deltaMs);
    const { n, place } = this;
    const grade = gradeOf(env);
    const air = airLight(grade, now.dark);
    n.uTime = this.time;
    n.uAirSky = air.sky;
    n.uAirLand = air.land;
    n.uDuskTop = DUSK_TOP;
    n.uDuskLow = DUSK_LOW;
    const sunX = now.dark > 0.5 && place.moon ? place.moon.x : place.light.x;
    n.uLight = [sunX, place.light.painted?.y ?? 0, place.light.painted?.r ?? 0, now.moon];
    n.uHour = [now.dark, now.gold, now.rain, now.clear];
    n.uSeason = [now.autumn, now.winter, now.spring, now.rainbow];
    n.uFx = [now.amount, now.sway, this.kit.wind.now, now.flecks];
    this.fillLamps(now.dark);
    // The net of light on the animals is for the full effects level: it is one more pass over the screen.
    this.light.setVisible(this.front.visible && now.amount > 0.8);
  }

  private fillLamps(level: number) {
    const { uLamps, uLampTints } = this.n;
    uLamps.fill(0);
    const { scale, x, y } = this.at;
    [...this.lamps, ...this.living].slice(0, MAX_LIGHTS).forEach((l, i) => {
      uLamps.set([(l.x - x) / scale, (l.y - y) / scale, Math.max(1, l.r / scale), Math.min(1, (l.strength / LAMP_AIR) * 1.15 * level)], i * 4);
      uLampTints.set([...rgb(l.color), 1], i * 4);
    });
  }

  destroy() {
    this.kit.destroy();
    this.front.destroy();
    this.light.destroy();
  }
}

function ease(from: WaterLook, to: WaterLook, k: number): WaterLook {
  const out = { ...to };
  for (const key of Object.keys(to) as (keyof WaterLook)[]) out[key] = Math.abs(to[key] - from[key]) < 0.002 ? to[key] : from[key] + (to[key] - from[key]) * k;
  return out;
}
