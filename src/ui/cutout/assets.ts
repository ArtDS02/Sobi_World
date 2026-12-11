import type Phaser from 'phaser';
import atlas from '../../../asset/rigs/cutout/pig_knight.json';
import boarAtlas from '../../../asset/rigs/cutout/pig_boar.json';
import { cutoutRigFor } from '../../systems/cutout/motion';

export const KNIGHT_ATLAS = 'rig_pig_knight_cutout';
const BOAR_ATLAS = 'rig_pig_boar_cutout';
export const CUTOUT_HEIGHT = 409;
export const CUTOUT_WIDTH = 380;
export const CUTOUT_CANVAS = 512;

const enabled = !import.meta.env.DEV || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('cutout') !== '0');
export const activeCutout = (art: string) => cutoutRigFor(art, enabled && art === 'pig_knight');
export const combatCutout = (art: string) => art === 'pig_boar' ? cutoutRigFor(art, enabled) : activeCutout(art);
export const cutoutAtlasId = (art: string) => art === 'pig_boar' ? BOAR_ATLAS : KNIGHT_ATLAS;

const loading = new WeakMap<Phaser.Loader.LoaderPlugin, Set<string>>();
export function loadCutout(scene: Phaser.Scene, url: string | null, id = KNIGHT_ATLAS) {
  if (!url || !enabled || scene.textures.exists(id)) return;
  const pending = loading.get(scene.load) ?? new Set<string>();
  if (pending.has(id)) return;
  pending.add(id);
  loading.set(scene.load, pending);
  const finished = () => {
    pending.delete(id);
    scene.events.off('shutdown', finished);
    scene.load.off('complete', finished);
  };
  scene.events.once('shutdown', finished);
  scene.load.once('complete', finished);
  scene.load.atlas(id, url, id === BOAR_ATLAS ? boarAtlas : atlas);
  if (!scene.load.isLoading()) scene.load.start();
}

const bitmaps = new Map<string, Promise<HTMLImageElement>>();
export function cutoutBitmap(url: string) {
  let bitmap = bitmaps.get(url);
  if (!bitmap) {
    bitmap = new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => { bitmaps.delete(url); reject(new Error('Could not load cutout atlas')); };
      image.src = url;
    });
    bitmaps.set(url, bitmap);
  }
  return bitmap;
}

export const cutoutFrames = atlas.frames as Readonly<Record<string, { frame: { x: number; y: number; w: number; h: number } }>>;
export const cutoutFramesFor = (art: string): typeof cutoutFrames => art === 'pig_boar' ? boarAtlas.frames : cutoutFrames;
