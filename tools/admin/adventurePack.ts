// One painted area for the "Bản đồ › Adventure" stage: its pack and pictures (the game's own loader), drawn on a canvas in the game's
// order — ground, shadows, pieces by their feet, light — with the movable things where the draft has them.
import { ENEMIES, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { gridRows, type AreaGrid } from '../../src/areas/adventure/logic/ground';
import { objectKey, REQUIRED_STATES } from '../../src/areas/adventure/logic/map2d/bind';
import { speciesArt } from '../../src/areas/adventure/logic/map2d/foes';
import { depthOf } from '../../src/areas/adventure/logic/map2d/layers';
import { objectLeft } from '../../src/areas/adventure/logic/map2d/objectState';
import { packFiles, parsePack, pictureOf, textureKey, type Pack } from '../../src/areas/adventure/logic/map2d/pack';
import { footOf } from '../../src/areas/adventure/logic/map2d/placeObjects';
import { thingsOf } from '../../src/areas/adventure/logic/maps';
import { PackPictures } from '../../src/areas/adventure/scene/map2d/packPictures';
import type { Solid } from './adventureGround';
import { kindOf, splitKey, spotsOf, type Spots } from './adventureSpots';

/** What the stage draws; `walk` tints the ground the party cannot stand on. */
export interface StageLayers { pieces: boolean; covers: boolean; objects: boolean; foes: boolean; light: boolean; walk: boolean }

/** A drawn thing: its picture box from the point it stands on. */
export interface Look { dx: number; dy: number; w: number; h: number; picture: string; layer: number; order?: number }

interface Drawn { depth: number; picture: string; x: number; y: number; w: number; h: number; show: keyof StageLayers; key?: string }

/** A picture is solid where its alpha passes this (scripts/maps/walkPack.py). */
const SOLID = 128;
const COVER_LAYER = 3;

export class PaintedArea {
  private readonly solids = new Map<string, Uint8Array>();
  /** Pictures that did not load. */
  missing: string[] = [];
  readonly looks = new Map<string, Look>();
  private readonly still: Drawn[] = [];

  private constructor(readonly map: AreaMap, readonly pack: Pack, private readonly pictures: ReadonlyMap<string, ImageBitmap>) {
    this.lookAtThings();
    const things = new Set((pack.objects ?? []).map((o) => o.file));
    for (const p of pack.pieces) {
      if (p.monster || p.variantOf || p.onlyOpen) continue;
      this.still.push({ depth: depthOf(p), picture: pictureOf(p), x: p.x - p.ax, y: p.y - p.ay, w: p.w, h: p.h, show: things.has(p.key) ? 'objects' : p.layer >= COVER_LAYER ? 'covers' : 'pieces' });
    }
    // Gates, barriers and the portal stay where the pack has them.
    for (const o of pack.objects ?? []) {
      if (this.looks.has(spotKeyOf(map, o.kind, o.id) ?? '') || pack.pieces.some((p) => p.key === o.file) || o.state !== REQUIRED_STATES[o.kind][0]) continue;
      this.still.push({ depth: depthOf({ layer: o.lop, y: o.chan[1] }), picture: o.file, x: objectLeft(o, pack.width), y: o.chan[1] - o.ay, w: o.w, h: o.h, show: 'objects' });
    }
  }

  static async load(map: AreaMap): Promise<PaintedArea> {
    const base = `assets/maps2d/${map.id}`;
    const response = await fetch(`${base}/scene.json`);
    if (!response.ok) throw new Error('Không tải được tranh của map này.');
    const parsed = parsePack(await response.json());
    if (!parsed.ok) throw new Error(`Gói tranh hỏng: ${parsed.reason}`);
    const { pictures, missing } = await new PackPictures(packFiles(parsed.pack, base)).decodeAll();
    const area = new PaintedArea(map, parsed.pack, pictures);
    area.missing = missing;
    return area;
  }

  /** Gives the decoded pictures back (one area is open at a time). */
  close() {
    for (const b of this.pictures.values()) b.close();
  }

  private lookAtThings() {
    const { map, pack } = this;
    for (const key of Object.keys(spotsOf(map))) {
      const [list, id] = splitKey(key);
      if (list === 'groups') {
        const g = map.groups.find((x) => x.id === id)!;
        const m = pack.monsters.find((x) => x.id === id);
        const p = m && pack.pieces.find((x) => x.key === m.key);
        if (p) this.looks.set(key, { dx: -p.ax, dy: p.y - (g.y + 0.5) * map.tile - p.ay, w: p.w, h: p.h, picture: p.key, layer: 2 });
        continue;
      }
      const kind = kindOf(list) as 'chest';
      const o = pack.objects?.find((x) => x.kind === kind && x.id === id && x.state === REQUIRED_STATES[kind][0]);
      if (o) this.looks.set(key, { dx: -o.ax, dy: -o.ay, w: o.w, h: o.h, picture: o.file, layer: o.lop });
    }
  }

  /** The point a thing stands on: under its tiles, a creature in the middle of its tile. */
  standAt(key: string, [x, y]: readonly [number, number]): [number, number] {
    const [list] = splitKey(key);
    const t = this.map.tile;
    if (list === 'groups') return [(x + 0.5) * t, (y + 0.5) * t];
    const size = list === 'shrine' ? 2 : 1;
    return footOf(t, { x, y, w: size, h: size });
  }

  private bitmap(picture: string): ImageBitmap | undefined {
    return this.pictures.get(textureKey(picture));
  }

  /** Which px of a picture are solid, at the size it is drawn. */
  readonly solid: Solid = (picture, w, h) => {
    const id = `${picture}|${w}|${h}`;
    let out = this.solids.get(id);
    if (out) return out;
    out = new Uint8Array(w * h);
    const bitmap = this.bitmap(picture);
    if (bitmap) {
      const c = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true })!;
      c.drawImage(bitmap, 0, 0, w, h);
      const { data } = c.getImageData(0, 0, w, h);
      for (let i = 0; i < out.length; i += 1) out[i] = data[i * 4 + 3]! > SOLID ? 1 : 0;
    }
    this.solids.set(id, out);
    return out;
  };

  draw(canvas: HTMLCanvasElement, spots: Spots, layers: StageLayers, grid: AreaGrid | null) {
    const { pack } = this;
    if (canvas.width !== pack.width || canvas.height !== pack.height) Object.assign(canvas, { width: pack.width, height: pack.height });
    const c = canvas.getContext('2d')!;
    const full = (name: string) => { const b = this.bitmap(name); if (b) c.drawImage(b, 0, 0, pack.width, pack.height); };
    full('nen');
    full('bong-phong-an');
    full('tha-hoa');
    const list = this.still.filter((d) => layers[d.show]);
    for (const [key, look] of this.looks) {
      const at = spots[key];
      const foe = key.startsWith('groups:');
      if (!at || !layers[foe ? 'foes' : 'objects']) continue;
      const [x, y] = this.standAt(key, at);
      list.push({ depth: depthOf({ layer: look.layer, y }), picture: look.picture, x: x + look.dx, y: y + look.dy, w: look.w, h: look.h, show: 'objects', key });
      if (foe) this.shadow(c, key, x, y);
    }
    list.sort((a, b) => a.depth - b.depth);
    for (const d of list) {
      const b = this.bitmap(d.picture);
      if (b) c.drawImage(b, d.x, d.y, d.w, d.h);
    }
    if (layers.light) {
      c.globalCompositeOperation = 'screen';
      full('sang');
      c.globalCompositeOperation = 'source-over';
      full('toi-ria');
    }
    if (layers.walk && grid) {
      c.fillStyle = 'rgba(214, 48, 62, .42)';
      gridRows(grid.rows).forEach((row, y) => { for (const m of row.matchAll(/0+/g)) c.fillRect(m.index * pack.cell, y * pack.cell, m[0].length * pack.cell, pack.cell); });
    }
  }

  private shadow(c: CanvasRenderingContext2D, key: string, x: number, y: number) {
    const [, id] = splitKey(key);
    const g = this.map.groups.find((r) => r.id === id)!;
    const m = this.pack.monsters.find((r) => r.id === id);
    const b = m && this.bitmap(m.shadow);
    if (m && b) c.drawImage(b, m.sx + x - (g.x + 0.5) * this.map.tile, m.sy + y - (g.y + 0.5) * this.map.tile);
  }

  /** The picture of a thing as a small image for the list. */
  thumb(key: string, size = 60): string {
    const look = this.looks.get(key);
    const b = look && this.bitmap(look.picture);
    if (!look || !b) return '';
    const canvas = document.createElement('canvas');
    const k = size / Math.max(look.w, look.h);
    Object.assign(canvas, { width: Math.max(1, Math.round(look.w * k)), height: Math.max(1, Math.round(look.h * k)) });
    canvas.getContext('2d')!.drawImage(b, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL();
  }

  /** Creatures the game draws from its own art here (another species than the painted one): for a note. */
  mixed(id: string): boolean {
    const g = this.map.groups.find((r) => r.id === id);
    const m = this.pack.monsters.find((r) => r.id === id);
    return !!g && !!m && g.pool.some((p) => ENEMIES[p.enemies[0]!]!.art !== speciesArt(m.species ?? ''));
  }
}

const spotKeyOf = (map: AreaMap, kind: string, id: string): string | undefined =>
  Object.keys(spotsOf(map)).find((k) => objectKey(kindOf(splitKey(k)[0]) as 'chest', splitKey(k)[1]) === `${kind}:${id}`);

/** The things that stay: gates, ways out, the portal, covers, as boxes of tiles. */
export function fixedThings(map: AreaMap): { key: string; x: number; y: number; w: number; h: number }[] {
  const list: Record<string, string> = { gate: 'gates', exit: 'exits', portal: 'portal' };
  return [
    ...thingsOf(map).filter((t) => list[t.kind]).map((t) => ({ key: `${list[t.kind]}:${t.id}`, x: t.x, y: t.y, w: t.w, h: t.h })),
    ...map.covers.map((c) => ({ key: `covers:${c.id}`, x: c.x, y: c.y, w: c.w, h: c.h })),
  ];
}
