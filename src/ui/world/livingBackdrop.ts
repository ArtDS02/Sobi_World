// The Phaser side of livingBackdropGlsl.ts: gives an Area's backdrop Image to the pipeline and feeds it the wind, the clock and the
// season. WebGL only; on the canvas renderer the picture stays as painted. `toWorld` tells where a painted spot stands now (the picture
// grows with the window), so lamps and glows can follow it.
import * as Phaser from 'phaser';
import type { SeasonId } from '../../core/config/seasons';
import type { WindField } from './env/windField';
import { LIVING_FRAG, MAX_FALLS, MAX_REGIONS } from './livingBackdropGlsl';

const PIPELINE = 'LivingBackdrop';

/** An ellipse of the picture that moves (picture px). */
export interface LivingRegion {
  kind: 'plant' | 'cloud' | 'float';
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** How far: px for a plant's crown or a floating thing, % of its size for a cloud. */
  amount: number;
}

export interface LivingSpec {
  size: { width: number; height: number };
  /** y where the open sky ends, and where the sea of clouds under the land begins. */
  skyEnds: number;
  seaBegins: number;
  regions: readonly LivingRegion[];
  /** Waterfalls: x0, y0, x1, y1. */
  falls: readonly (readonly [number, number, number, number])[];
  /** How much deeper the painted folds of light and shade are drawn, by day and by night (0 = as painted). */
  relief?: readonly [number, number];
  mill?: { x: number; y: number; reach: number };
}

interface Numbers {
  spec: LivingSpec;
  regions: Float32Array;
  moves: Float32Array;
  falls: Float32Array;
  time: number;
  wind: number;
  drift: number;
  season: [number, number, number];
  mood: [number, number];
}

type Living = Phaser.GameObjects.Image & { living?: Numbers };

class LivingPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  constructor(game: Phaser.Game) {
    super({ game, fragShader: LIVING_FRAG } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onBind(gameObject?: Phaser.GameObjects.GameObject) {
    super.onBind(gameObject);
    const n = (gameObject as Living | undefined)?.living;
    if (!n) return; // the old picture fading out over the new one: same numbers
    this.flush();
    const { spec } = n;
    this.set2f('uSize', spec.size.width, spec.size.height);
    this.set1f('uTime', n.time);
    this.set1f('uWind', n.wind);
    this.set1f('uDrift', n.drift);
    this.set3f('uSeason', ...n.season);
    this.set3f('uBands', spec.skyEnds, spec.seaBegins, 0.3);
    this.set2f('uMood', ...n.mood);
    this.set4fv('uRegions', n.regions as unknown as number[]);
    this.set4fv('uMoves', n.moves as unknown as number[]);
    this.set4fv('uFalls', n.falls as unknown as number[]);
    this.set3f('uMill', spec.mill?.x ?? 0, spec.mill?.y ?? 0, spec.mill?.reach ?? 0);
  }
}

const KINDS = { plant: 0, cloud: 1, float: 2 } as const;

/** How much of each dressed season shows: spring, autumn, winter (summer is the picture as painted). */
export const seasonDress = (season: SeasonId): [number, number, number] => [season === 'spring' ? 1 : 0, season === 'autumn' ? 1 : 0, season === 'winter' ? 1 : 0];

export class LivingBackdrop {
  private readonly numbers: Numbers;
  private first = true;

  constructor(scene: Phaser.Scene, private readonly img: Phaser.GameObjects.Image, private readonly spec: LivingSpec) {
    const regions = new Float32Array(MAX_REGIONS * 4);
    const moves = new Float32Array(MAX_REGIONS * 4);
    spec.regions.slice(0, MAX_REGIONS).forEach((r, i) => {
      regions.set([r.x, r.y, r.rx, r.ry], i * 4);
      moves.set([KINDS[r.kind], r.amount, i * 2.399, 0], i * 4);
    });
    const falls = new Float32Array(MAX_FALLS * 4);
    spec.falls.slice(0, MAX_FALLS).forEach((f, i) => falls.set(f, i * 4));
    this.numbers = { spec, regions, moves, falls, time: 0, wind: 0, drift: 0, season: [0, 0, 0], mood: [0, 0] };
    const renderer = scene.game.renderer;
    if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;
    if (!renderer.pipelines.has(PIPELINE)) renderer.pipelines.add(PIPELINE, new LivingPipeline(scene.game));
    img.setPipeline(PIPELINE);
    (img as Living).living = this.numbers;
  }

  /** `night` 0..1 (0 for a picture that is a night itself). Once per frame, after the environment kit stepped its wind (whose clock stands still with reduced motion). */
  update(wind: WindField, season: SeasonId, dtMs: number, still: boolean, night: number) {
    const n = this.numbers;
    n.time = wind.time;
    n.wind = still ? 0 : wind.now;
    n.drift = wind.drift;
    const [day, dark] = this.spec.relief ?? [0, 0];
    n.mood = [day + (dark - day) * night, night];
    const want = seasonDress(season);
    const k = this.first || still ? 1 : Math.min(1, dtMs / 1600);
    this.first = false;
    for (let i = 0; i < 3; i++) n.season[i] = Math.abs(want[i]! - n.season[i]!) < 0.004 ? want[i]! : n.season[i]! + (want[i]! - n.season[i]!) * k;
  }

  /** Where the painted spot (x, y) of the picture stands now, and how big a picture px is. */
  toWorld(x: number, y: number): { x: number; y: number; scale: number } {
    const { width, height } = this.spec.size;
    const scale = this.img.displayWidth / width;
    return { x: this.img.x + (x - width / 2) * scale, y: this.img.y + (y - height / 2) * (this.img.displayHeight / height), scale };
  }
}
