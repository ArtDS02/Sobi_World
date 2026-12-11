import type Phaser from 'phaser';
import { CutoutCanvas } from '../ui/cutout/canvas';
import type { CutoutView } from '../ui/cutout/view';

type Walker = { pos: { x: number; y: number } | null; walkTo(p: { x: number; y: number }, speed: number): void; stop(): void };
type FarmScene = Phaser.Scene & { pigs: Map<string, { body(): Walker | null }> };

/** Test fixtures drive the real mover. They do not write to the save or touch AI state. */
export function cutoutFarmWalk(game: Phaser.Game, slot: number, length: number, start?: { x: number; y: number }) {
  const farm = game.scene.getScene('farm') as FarmScene;
  const entry = Array.from(farm.pigs.entries())[slot];
  const mover = entry?.[1].body();
  if (!entry || !mover?.pos) return null;
  if (start) Object.assign(mover.pos, start);
  mover.stop();
  const { x, y } = mover.pos;
  mover.walkTo({ x: x + length, y }, 1.3);
  return { id: entry[0], x, y };
}

const surfaces = new WeakMap<CutoutView, { scale: number; draw: CutoutCanvas }>();
const includePose = typeof location !== 'undefined' && new URLSearchParams(location.search).has('cutoutPose');

/** Screen coordinates from the live Phaser joints, with the same atlas/pose isolated for alpha checking. */
export function cutoutSamples(game: Phaser.Game, masks: boolean, only?: string) {
  return game.scene.getScenes(true).flatMap((scene) => scene.children.list.flatMap((node) => {
    const view = node.getData('cutoutProbe') as CutoutView | undefined;
    if (!view?.root.visible || !view.lastFrame) return [];
    const id = (node.getData('pigId') ?? node.getData('cutoutId') ?? 'follower') as string;
    if (only && id !== only) return [];
    const frame = view.lastFrame;
    const zoom = scene.cameras.main.zoom;
    const feet = Object.fromEntries(Object.entries(view.rig.parts).flatMap(([id, p]) => {
      if (!p.foot) return [];
      const at = view.point(id, { x: p.foot.offset[0], y: p.foot.offset[1] });
      return [[id, { x: at.x * zoom, y: at.y * zoom }]];
    }));
    let mask: string | undefined;
    const isolated = masks ? scene.textures.get(view.atlas).getSourceImage() : null;
    if (isolated instanceof HTMLImageElement) {
      // Match the live projected size (one output pixel per screen pixel).
      const scale = Math.max(1, Math.round(view.root.scaleY * zoom * 512)) / 512;
      let surface = surfaces.get(view);
      if (!surface || surface.scale !== scale) {
        surface = { scale, draw: new CutoutCanvas(view.rig, isolated, scale, 64) };
        surfaces.set(view, surface);
      }
      surface.draw.draw(frame, false);
      mask = surface.draw.canvas.toDataURL();
    }
    const clip = node.getData('cutoutClip') as string | undefined;
    const center = view.point('body');
    const pose = includePose ? Object.fromEntries(frame.pose) : undefined;
    return [{ scene: scene.sys.settings.key, id, rig: view.rig.id, feet, center, clip, files: Object.fromEntries(frame.files), ground: [...frame.planted], clipMs: frame.time, events: frame.events, mask, pose }];
  }));
}

/** Observe the cold battle entry without driving the clock or requesting any textures. */
export function cutoutLoadProbe(game: Phaser.Game, art: string, timeout = 20_000) {
  const from = performance.now();
  const textureTimes: Record<string, number> = {};
  const modes: Record<string, number> = {};
  let firstBattle: number | null = null;
  const frame = () => {
    const scene = game.scene.getScene('adventure-battle');
    if (!scene?.data?.get('cutoutBattle')) return;
    const t = performance.now() - from;
    firstBattle ??= t;
    for (const key of game.textures.getTextureKeys()) {
      if (key.startsWith('rig_' + art + '_')) textureTimes[key] ??= t;
    }
    for (const node of scene.children.list) {
      if (!('visible' in node) || !node.visible) continue;
      if (node.getData('puppetRigId') === art) modes.legacy ??= t;
      const view = node.getData('cutoutProbe') as CutoutView | undefined;
      if (view?.rig.id === art && view.lastFrame) modes.cutout ??= t;
    }
  };
  game.events.on('postrender', frame);
  const stop = () => game.events.off('postrender', frame);
  const timer = setTimeout(stop, timeout);
  return () => {
    clearTimeout(timer);
    stop();
    return { from, firstBattle, textureTimes, modes, textures: game.textures.getTextureKeys().filter((k) => k.startsWith('rig_' + art + '_')) };
  };
}

export async function cutoutFps(game: Phaser.Game, ms: number, raw = false) {
  const times: number[] = [];
  const count = () => times.push(performance.now());
  game.events.on('postrender', count);
  await new Promise<void>((resolve) => setTimeout(resolve, ms));
  game.events.off('postrender', count);
  const span = times.length > 1 ? times.at(-1)! - times[0]! : 0;
  const deltas = times.slice(1).map((t, i) => t - times[i]!).sort((a, b) => a-b);
  return { fps: span ? (times.length-1) * 1000/span : 0, frames: times.length, ms: span, p95FrameMs: deltas[Math.floor(deltas.length*0.95)], renderer: game.renderer.type, deltas: raw ? deltas : undefined };
}
