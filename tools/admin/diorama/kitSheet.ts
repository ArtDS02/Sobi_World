// Admin "Diorama map" → kit sheet (`#/diorama-lab?kitsheet=1`, docs/agent-loop/forest-3d/design4.md §A4 command 1): every variant
// of a sheet's kinds on a flat neutral ground (#b4b98c, a 1 px line per tile to read the size) under an orthographic camera at the
// game's pitch, 64 px per tile, yaw 0; and the combination cells (kitSheetCombos.ts) built as the game builds them (geoBatch, the
// contact discs and contact shade of geo/overlap.ts, the game's sun). Besides the picture each shot has its passes for the measures
// (scripts/art/forest3d/junction.py, kit_compare.py): an object-id mask (one flat colour per object, shells and ground hidden), the
// contact disc alone (objects and grid hidden, no shadow), and for a combination the same view without the caster's shadow and the
// receiver alone (with and without its contact shade). `compose` lays the cells out with their labels and the picture crops the
// screenshot script passes in. Used by scripts/maps/kitSheet.ts. Tooling only.
import * as THREE from 'three';
import { PITCH } from '../../../src/areas/adventure/scene/diorama/followCam';
import { geoBatch, placement, type GeoItem } from '../../../src/areas/adventure/scene/diorama/geo/instances';
import { trianglesOf } from '../../../src/areas/adventure/scene/diorama/geo/kit/shape';
import { SPEC, kindGeo, seedOf, type Kind } from '../../../src/areas/adventure/scene/diorama/geo/kit/variants';
import { puffCutPatch } from '../../../src/areas/adventure/scene/diorama/geo/puffShader';
import { aoOf, contactDiscs, discDark, discRadius, reachOf, underOf } from '../../../src/areas/adventure/scene/diorama/geo/overlap';
import { gpuNameOf } from '../../../src/areas/adventure/scene/diorama/gpuProbe';
import type { TimeOfDay } from '../../../src/areas/adventure/scene/diorama/look';
import { SHEETS, type Combo } from './kitSheetCombos';
import { ground, lightFor, renderer, scene, sinkOf, size, u } from './turntableStage';

const NEUTRAL = 0xb4b98c;
const GRID = 0x9ca274;
/** The id mask's colours, by the object's index in its cell. */
export const ID_COLORS = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00] as const;

export interface Shot {
  png: string;
  w: number;
  h: number;
  /** Feet of the cell's objects, px of the shot. */
  feet: [number, number][];
}

export interface CellShot extends Shot {
  kind: Kind;
  v: number;
  /** Width (x extent at yaw 0) and height, tiles. */
  size: [number, number];
  tris: number;
  mask: string;
  disc: string;
  /** Disc radius (tiles), centre darkness, foot reach. */
  discR: number;
  discDark: number;
  footReach: number;
}

export interface ComboShot extends Shot {
  name: string;
  items: { kind: Kind; v: number; x: number; z: number; ao: number; under: number; tris: number }[];
  caster: number;
  receiver: number;
  /** Which item stands in front on screen (the larger z) and which behind. */
  front: number;
  back: number;
  id: string;
  nocast: string;
  alone: string;
  aloneNoAo: string;
}

const lines: number[] = [];
for (let i = -12; i <= 12; i += 1) lines.push(i, 0.003, -12, i, 0.003, 12, -12, 0.003, i, 12, 0.003, i);
const grid = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)), new THREE.LineBasicMaterial({ color: GRID }));

/** Narrowest cell, px. */
const MIN_W = 250;

const itemOf = (kind: Kind, v: number, x: number, z: number, i: number): GeoItem => ({ kind, v, x, y: -sinkOf(kind), z, seed: seedOf(kind, 200 + v + i * 7), yaw: 0, still: true, size: 1 });

/** The sheet camera's pitch (radians): the game's, or a flatter one for the comparison row against the lookdev pictures
 *  (design5 §A7: `--pitch 38`, comparison only). */
let pitchRad = PITCH;

/** An orthographic camera at the game's pitch framing the items (their reach and disc), `ppt` px per tile. */
function frame(items: readonly GeoItem[], ppt: number): { cam: THREE.OrthographicCamera; w: number; h: number; feet: [number, number][] } {
  const s = Math.sin(pitchRad);
  const c = Math.cos(pitchRad);
  let x0 = Infinity;
  let x1 = -Infinity;
  let top = -Infinity;
  let bottom = Infinity;
  for (const it of items) {
    const m = reachOf(it.kind, it.v);
    const r = Math.max(m.crown, discRadius(m.foot));
    x0 = Math.min(x0, it.x - r);
    x1 = Math.max(x1, it.x + r);
    top = Math.max(top, m.height * c - (it.z - r) * s);
    bottom = Math.min(bottom, -(it.z + r) * s);
  }
  // At least MIN_W wide, so a small thing's label fits under it.
  const w = Math.max(MIN_W, Math.ceil((x1 - x0) * ppt + 24));
  const h = Math.ceil((top - bottom) * ppt + 32);
  const cx = (x0 + x1) / 2;
  const cy = (top + bottom) / 2;
  const cam = new THREE.OrthographicCamera(-w / 2 / ppt, w / 2 / ppt, h / 2 / ppt, -h / 2 / ppt, 0.1, 400);
  const look = new THREE.Vector3(cx, cy / c, 0);
  cam.position.set(look.x, look.y + s * 80, look.z + c * 80);
  cam.lookAt(look);
  cam.updateMatrixWorld();
  const feet = items.map((it) => [Math.round((it.x - cx) * ppt + w / 2), Math.round(h / 2 - (-it.z * s - cy) * ppt)] as [number, number]);
  return { cam, w, h, feet };
}

const flat = ID_COLORS.map((col) => new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
/** The same for a stacked-puff crown: each ball cut to its drawn rim (puffShader.ts), not its holder's outline. */
const flatPuff = ID_COLORS.map((col) => {
  const m = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
  // Each ball's own depth too, as drawn (the masks of overlapping crowns part where the picture's do).
  m.onBeforeCompile = (sh) => puffCutPatch(sh, 0, false, true);
  m.customProgramCacheKey = () => 'kit-id-puffcut-depth';
  return m;
});

/** The id pass: each item its flat colour, no shell, no ground, black behind. */
function idPass(items: readonly GeoItem[], cam: THREE.Camera): string {
  const g = new THREE.Group();
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  items.forEach((it, i) => {
    const mesh = new THREE.Mesh(kindGeo(it.kind, it.v), (SPEC[it.kind].look ? flatPuff : flat)[i % flat.length]);
    placement(it, m, col);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(m);
    g.add(mesh);
  });
  const bg = scene.background;
  const hidden = scene.children.filter((o) => o.visible);
  hidden.forEach((o) => (o.visible = false));
  scene.background = new THREE.Color(0x000000);
  scene.add(g);
  renderer.render(scene, cam);
  const png = renderer.domElement.toDataURL('image/png');
  scene.remove(g);
  hidden.forEach((o) => (o.visible = true));
  scene.background = bg;
  return png;
}

/** Ground set to the neutral sheet colour while a sheet is drawn. */
function withNeutral<T>(fn: () => T): T {
  const mat = ground.material as THREE.MeshLambertMaterial;
  const was = mat.color.getHex();
  mat.color.set(NEUTRAL);
  scene.add(grid);
  try {
    return fn();
  } finally {
    mat.color.set(was);
    scene.remove(grid);
  }
}

const render = (cam: THREE.Camera) => {
  renderer.render(scene, cam);
  return renderer.domElement.toDataURL('image/png');
};

/** One kind's variant: the picture, its id mask and its contact disc alone. */
export function cell(kind: Kind, v: number, time: TimeOfDay, ppt: number): CellShot {
  return withNeutral(() => {
    const items = [itemOf(kind, v, 0, 0, 0)];
    const { cam, w, h, feet } = frame(items, ppt);
    const body = geoBatch(items, u);
    const disc = contactDiscs(items);
    scene.add(body, disc);
    size(w, h);
    const m = reachOf(kind, v);
    lightFor(time, m.crown * 2.2 + m.height + 2);
    u.uWind.value = 0;
    const png = render(cam);
    body.visible = false;
    grid.visible = false;
    const discPng = render(cam);
    grid.visible = true;
    body.visible = true;
    const mask = idPass(items, cam);
    scene.remove(body, disc);
    const g = kindGeo(kind, v);
    if (!g.boundingBox) g.computeBoundingBox();
    const bb = g.boundingBox!;
    return { kind, v, png, w, h, feet, size: [+(bb.max.x - bb.min.x).toFixed(2), +m.height.toFixed(2)], tris: trianglesOf(g), mask, disc: discPng, discR: +discRadius(m.foot).toFixed(3), discDark: +discDark(m.foot).toFixed(3), footReach: +m.foot.toFixed(3) };
  });
}

/** Shadows off for everything in `o`. */
const noCast = (o: THREE.Object3D) => o.traverse((c) => (c.castShadow = false));

/** A combination cell: the scene as the game builds it, and its measuring passes. */
export function combo(c: Combo, time: TimeOfDay, ppt: number): ComboShot {
  return withNeutral(() => {
    const mx = c.items.reduce((a, it) => a + it.x, 0) / c.items.length;
    const mz = c.items.reduce((a, it) => a + it.z, 0) / c.items.length;
    const items = c.items.map((it, i) => itemOf(it.kind, it.v, it.x - mx, it.z - mz, i));
    const ao = aoOf(items);
    const under = underOf(items);
    items.forEach((it, i) => {
      it.ao = ao[i];
      it.under = under[i];
    });
    const { cam, w, h, feet } = frame(items, ppt);
    size(w, h);
    const reach = Math.max(...items.map((it) => reachOf(it.kind, it.v).height)) * 1.6 + 6;
    lightFor(time, reach);
    u.uWind.value = 0;
    const batches = items.map((it) => geoBatch([it], u));
    const discs = contactDiscs(items);
    scene.add(...batches, discs);
    const png = render(cam);
    const id = idPass(items, cam);
    const caster = batches[c.caster]!;
    const casts = new Map<THREE.Object3D, boolean>();
    caster.traverse((o) => casts.set(o, o.castShadow));
    noCast(caster);
    const nocast = render(cam);
    casts.forEach((v, o) => (o.castShadow = v));
    scene.remove(...batches, discs);
    // The receiver alone: with the contact shade it takes in the pair, then in the open (no shade).
    const rItem = items[c.receiver]!;
    const alone = (shade: number, body: number) => {
      const it = { ...rItem, ao: shade, under: body };
      const b = geoBatch([it], u);
      const d = contactDiscs([it]);
      scene.add(b, d);
      const p = render(cam);
      scene.remove(b, d);
      return p;
    };
    const aloneAo = alone(rItem.ao ?? 0, rItem.under ?? 0);
    const aloneNoAo = alone(0, 0);
    // Front / back between the caster and the receiver (a third object, e.g. a fern, only dresses the scene).
    const front = items[c.caster]!.z >= items[c.receiver]!.z ? c.caster : c.receiver;
    return {
      name: c.name,
      png,
      w,
      h,
      feet,
      items: items.map((it, i) => ({ kind: it.kind, v: it.v, x: +it.x.toFixed(2), z: +it.z.toFixed(2), ao: ao[i]!, under: under[i]!, tris: trianglesOf(kindGeo(it.kind, it.v)) })),
      caster: c.caster,
      receiver: c.receiver,
      front,
      back: front === c.caster ? c.receiver : c.caster,
      id,
      nocast,
      alone: aloneAo,
      aloneNoAo,
    };
  });
}

export interface ComposeRow {
  /** Picture crops (data URLs) left of the row; empty: "—". */
  refs: { name: string; png: string }[];
  cells: { png: string; label: string }[];
}

const LABEL = 18;
const GAP = 8;

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = fail;
    im.src = src;
  });

/** Lays out the sheet: per row the picture crops, then the cells with their labels; the combinations as the last rows. Returns the
 *  PNG and each cell's box in the sheet [x, y, w, h] (row by row, cell by cell). */
export async function compose(title: string, rows: ComposeRow[]): Promise<{ png: string; boxes: [number, number, number, number][][] }> {
  const imgs = await Promise.all(rows.map(async (r) => ({ refs: await Promise.all(r.refs.map((x) => load(x.png))), cells: await Promise.all(r.cells.map((x) => load(x.png))) })));
  const refW = Math.max(120, ...imgs.map((r) => r.refs.reduce((a, im) => a + im.width + GAP, 0)));
  const rowH = imgs.map((r) => Math.max(60, ...r.refs.map((im) => im.height), ...r.cells.map((im) => im.height)) + LABEL);
  const width = Math.max(...imgs.map((r) => refW + GAP + r.cells.reduce((a, im) => a + im.width + GAP, 0)));
  const height = 28 + rowH.reduce((a, b) => a + b + GAP, 0);
  const cv = document.createElement('canvas');
  cv.width = width;
  cv.height = height;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#202020';
  ctx.fillRect(0, 0, width, height);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(title, 6, 18);
  const boxes: [number, number, number, number][][] = [];
  let y = 28;
  imgs.forEach((r, ri) => {
    const row = rows[ri]!;
    let x = 0;
    if (!r.refs.length) {
      ctx.fillStyle = '#888';
      ctx.font = '28px sans-serif';
      ctx.fillText('—', refW / 2 - 10, y + rowH[ri]! / 2);
    }
    r.refs.forEach((im, i) => {
      ctx.drawImage(im, x, y);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#ddd';
      ctx.fillText(`tranh ${row.refs[i]!.name}`, x + 2, y + im.height + 13);
      x += im.width + GAP;
    });
    x = refW + GAP;
    const bx: [number, number, number, number][] = [];
    r.cells.forEach((im, i) => {
      ctx.drawImage(im, x, y);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(row.cells[i]!.label, x + 2, y + im.height + 13);
      bx.push([x, y, im.width, im.height]);
      x += im.width + GAP;
    });
    boxes.push(bx);
    y += rowH[ri]! + GAP;
  });
  return { png: cv.toDataURL('image/png'), boxes };
}

export interface KitSheetHandle {
  readonly ready: boolean;
  sheets(): string[];
  kinds(sheet: string): string[];
  combos(sheet: string): string[];
  cell(kind: string, v: number, time: string, ppt: number): CellShot;
  combo(sheet: string, name: string, time: string, ppt: number): ComboShot;
  compose(title: string, rows: ComposeRow[]): Promise<{ png: string; boxes: [number, number, number, number][][] }>;
  gpu(): string;
  /** The camera's pitch, degrees (a ground circle reads as an ellipse sin(pitch) as tall as wide). */
  pitch(): number;
  /** Sets the camera's pitch, degrees (0 or less: back to the game's). */
  setPitch(deg: number): void;
}

export function renderKitSheet(content: HTMLElement) {
  content.innerHTML = `<section class="dio"><header class="dio__bar"><strong>🏞️ Tờ danh mục vật</strong></header><div data-ks></div></section>`;
  content.querySelector<HTMLElement>('[data-ks]')!.appendChild(renderer.domElement);
  const handle: KitSheetHandle = {
    ready: true,
    sheets: () => Object.keys(SHEETS),
    kinds: (s) => [...SHEETS[s]!.kinds],
    combos: (s) => SHEETS[s]!.combos.map((c) => c.name),
    cell: (kind, v, time, ppt) => cell(kind as Kind, v, time as TimeOfDay, ppt),
    combo: (s, name, time, ppt) => combo(SHEETS[s]!.combos.find((c) => c.name === name)!, time as TimeOfDay, ppt),
    compose,
    gpu: () => gpuNameOf(renderer),
    pitch: () => (pitchRad * 180) / Math.PI,
    setPitch: (deg) => {
      pitchRad = deg > 0 ? (deg * Math.PI) / 180 : PITCH;
    },
  };
  (window as unknown as { geoKitSheet?: KitSheetHandle }).geoKitSheet = handle;
}
