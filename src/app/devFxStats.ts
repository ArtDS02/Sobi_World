// Dev-only (imported by devFx.ts): counts the live particles on the scenes that are awake, grouped by texture and depth band.
import type * as Phaser from 'phaser';

export interface BandStats {
  far: number;
  mid: number;
  near: number;
  /** Mean display width (a turning petal counts narrow). */
  avgPx: number;
  /** Mean longest side per depth band (design px; 0 = none in that band): the far : near size scale. */
  px: { far: number; mid: number; near: number };
}
export interface FxStats {
  area: string;
  live: Record<string, BandStats>;
  total: number;
  fps: number;
}

/** Textures that are particles / ambient shapes (the shared fxt_ shapes, fx_ art, soft glow / dot, generated ambient ones). */
const PARTICLE = /^(fxt_|fx_env_|soft_(glow|dot)|.*(petal|leaf|flake|snow|rain|mote|dust|spark|bubble|firefl|ripple|ambient|star|crumb|coin|heart|smoke|pellet|pour|sweep|splash|spray|ring|petal|ray|secret|(^|_)drop(_|$)))/i;
/** Props, pig feedback and the backdrop are not ambient particles. */
const NOT_PARTICLE = /^prop_|contact|backdrop|fx_sick|fx_zzz/;
type Band = 'far' | 'mid' | 'near';
interface Sample {
  key: string;
  px: number;
  /** Longest display side. */
  size: number;
  band: Band | null;
}

function collect(list: readonly Phaser.GameObjects.GameObject[], out: Sample[]) {
  for (const o of list) {
    const any = o as unknown as {
      visible: boolean;
      type: string;
      alpha?: number;
      displayWidth?: number;
      displayHeight?: number;
      texture?: { key: string; getSourceImage?: () => { width: number } };
      list?: Phaser.GameObjects.GameObject[];
      alive?: { alpha: number; scaleX: number }[];
      text?: string;
    };
    if (!any.visible) continue;
    if (any.type === 'ParticleEmitter' && any.alive && any.texture) {
      const w = any.texture.getSourceImage?.().width ?? 4;
      for (const p of any.alive) if (p.alpha > 0.02) out.push({ key: `emit:${any.texture.key}`, px: w * Math.abs(p.scaleX), size: w * Math.abs(p.scaleX), band: null });
    } else if (any.type === 'Text' && /^\+\d/.test(any.text ?? '')) {
      out.push({ key: 'text:+n', px: Math.abs(any.displayWidth ?? 0), size: Math.abs(any.displayWidth ?? 0), band: null }); // a "+n" reward text
    } else if (any.texture && (any.alpha ?? 1) > 0.02 && PARTICLE.test(any.texture.key) && !NOT_PARTICLE.test(any.texture.key)) {
      const band = o.getData?.('fxBand') as Band | undefined;
      const px = Math.abs(any.displayWidth ?? 0);
      out.push({ key: any.texture.key, px, size: Math.max(px, Math.abs(any.displayHeight ?? 0)), band: band ?? null });
    }
    if (any.list) collect(any.list, out);
  }
}

export function fxStats(game: Phaser.Game): FxStats {
  const scenes = game.scene.getScenes(true).filter((s) => s.sys.settings.key !== 'boot' && s.sys.settings.key !== 'preload');
  const samples: Sample[] = [];
  for (const s of scenes) collect(s.children.list, samples);
  const by = new Map<string, Sample[]>();
  for (const s of samples) by.set(s.key, [...(by.get(s.key) ?? []), s]);
  const live: Record<string, BandStats> = {};
  for (const [key, group] of by) {
    const max = Math.max(...group.map((g) => g.px), 1);
    const b: BandStats = { far: 0, mid: 0, near: 0, avgPx: group.reduce((n, g) => n + g.px, 0) / group.length, px: { far: 0, mid: 0, near: 0 } };
    // A band set on the object (`setData('fxBand', ...)`) wins; else it is read from the size against the biggest of its kind.
    for (const g of group) {
      const band = g.band ?? (g.px <= max * 0.6 ? 'far' : g.px <= max * 0.85 ? 'mid' : 'near');
      b[band] += 1;
      b.px[band] += g.size;
    }
    for (const band of ['far', 'mid', 'near'] as const) b.px[band] = b[band] ? Math.round((b.px[band] / b[band]) * 10) / 10 : 0;
    b.avgPx = Math.round(b.avgPx * 10) / 10;
    live[key] = b;
  }
  return { area: scenes.map((s) => s.sys.settings.key).join('+'), live, total: samples.length, fps: Math.round(game.loop.actualFps * 10) / 10 };
}
