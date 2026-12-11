import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { Resvg } from '@resvg/resvg-js';

const approved = new URL('../../audit_screenshots/pilot_cutout/stage1/soft-outline/parts/', import.meta.url);
const faces = new URL('../../asset/rigs/cutout/pig_knight_faces/', import.meta.url);
const output = new URL('../../asset/rigs/cutout/', import.meta.url);
const width = 1024;
const gutter = 2;
const sources = [
  ...readdirSync(approved).filter((name) => name.endsWith('.png')).sort().map((name) => ({ name, dir: approved })),
  ...readdirSync(faces).filter((name) => name.endsWith('.svg')).sort().map((name) => ({ name, dir: faces })),
];
// Add backing beneath the approved strokes at the moving attachment points.
const backing = {
  shield: {
    group: '<g stroke-linejoin="round" stroke-linecap="round">',
    path: '<path fill="#758295" d="M620 616C592 619 570 638 570 664 569 696 582 726 618 749 638 725 645 703 648 684L650 641Z"/>',
  },
  tail: {
    group: '<g stroke-linecap="round" stroke-linejoin="round">',
    path: '<path fill="#E6A291" d="M88 411C102 402 122 403 134 417 144 428 141 450 134 459L96 464Z"/>',
  },
  plume: {
    group: '<g stroke-linejoin="round" stroke-linecap="round">',
    path: '<path fill="#AA3437" d="M192 177C208 190 237 197 270 197L277 214C253 227 216 228 201 211Z"/>',
  },
};
const frames = {};
const rows = [];
let x = gutter;
let y = gutter;
let rowHeight = 0;
for (const { name, dir } of sources) {
  let data = readFileSync(new URL(name, dir));
  if (dir === faces) data = new Resvg(data, { fitTo: { mode: 'zoom', value: 2 }, font: { loadSystemFonts: false } }).render().asPng();
  if (name === 'body.png') {
    // Extend the chest plate under the chin, where the shield and jaw overlap in motion.
    const svg = readFileSync(new URL('body.svg', approved), 'utf8');
    const group = '<g stroke-linejoin="round" stroke-linecap="round">';
    const art = svg.replace('width="308" height="209"', 'width="332" height="226"')
      .replace('36 346 616 418', '36 346 664 452')
      .replace('539 455 617 494 634 549 655 612', '539 455 683 486 677 547 684 612')
      .replace(group, group + '<path fill="#777F91" d="M387 694C461 677 544 675 609 671 614 698 594 728 559 752 528 773 467 787 429 782 397 762 392 726 387 694Z"/>');
    if (art === svg) throw new Error('The approved chest plate has changed. Check the neck overlap.');
    data = new Resvg(art, { fitTo: { mode: 'zoom', value: 2 }, font: { loadSystemFonts: false } }).render().asPng();
  }
  const id = name.slice(0, -4);
  const joint = backing[id];
  if (joint) {
    const svg = readFileSync(new URL(id + '.svg', approved), 'utf8');
    if (!svg.includes(joint.group)) throw new Error('The approved ' + id + ' group has changed.');
    const art = svg.replace(joint.group, joint.group + joint.path);
    data = new Resvg(art, { fitTo: { mode: 'zoom', value: 2 }, font: { loadSystemFonts: false } }).render().asPng();
  }
  const png = PNG.sync.read(data);
  if (png.width + gutter * 2 > width) throw new Error(name + ' exceeds atlas width');
  if (x + png.width + gutter > width) {
    x = gutter;
    y += rowHeight + gutter * 2;
    rowHeight = 0;
  }
  frames[id] = { frame: { x, y, w: png.width, h: png.height } };
  rows.push({ png, x, y });
  x += png.width + gutter * 2;
  rowHeight = Math.max(rowHeight, png.height);
}
const height = y + rowHeight + gutter;
const atlas = new PNG({ width, height });
for (const entry of rows) {
  PNG.bitblt(entry.png, atlas, 0, 0, entry.png.width, entry.png.height, entry.x, entry.y);
}
const bitmap = PNG.sync.write(atlas);
writeFileSync(new URL('../../public/assets/props/rig/pig_knight/rig_pig_knight_cutout.png', import.meta.url), bitmap);
writeFileSync(new URL('pig_knight.json', output), JSON.stringify({ frames, meta: { size: { w: width, h: height } } }, null, 2) + '\n');
