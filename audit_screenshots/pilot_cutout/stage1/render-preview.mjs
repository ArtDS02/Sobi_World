import { readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { PNG } from 'pngjs';

const here = new URL('./', import.meta.url);
const repo = new URL('../../../', here);
const softOutline = process.argv.includes('--soft-outline');
const output = softOutline ? new URL('soft-outline/', here) : here;
const poseOptions = { font: { loadSystemFonts: false } };
const originalFile = 'public/assets/props/rig/pig_knight/rig_pig_knight_skin.png';
const farmFile = 'public/assets/pigs/base/pig_knight.png';

// Source-space coordinates match the rest reference. Divide by two for part-local design units.
const joints = {
  tail: { at: [108, 466], parent: 'body', limit: 20 },
  leg_back_far: { at: [241, 652], parent: 'body', limit: 30 },
  leg_front_far: { at: [521, 652], parent: 'body', limit: 30 },
  body: { at: [324, 604], parent: null, limit: 8 },
  leg_back_near: { at: [146, 650], parent: 'body', limit: 30 },
  head: { at: [405, 477], parent: 'body', limit: 12 },
  plume: { at: [350, 130], parent: 'head', limit: 20 },
  eyes_open: { at: [520, 386], parent: 'head', limit: 0 },
  eyes_closed: { at: [520, 386], parent: 'head', limit: 0 },
  mouth_closed: { at: [603, 478], parent: 'head', limit: 0 },
  mouth_open: { at: [603, 478], parent: 'head', limit: 0 },
  leg_front_near: { at: [390, 621], parent: 'body', limit: 30 },
  shield: { at: [612, 619], parent: 'body', limit: 18 },
};
const partOrder = [
  'leg_back_far', 'leg_front_far', 'tail', 'body', 'leg_back_near',
  'plume', 'head', 'eyes_open', 'mouth_closed', 'leg_front_near', 'shield',
];
const partIds = Object.keys(joints);
const parts = {};

function write(name, data) {
  writeFileSync(new URL(name, output), data);
}

function render(markup) {
  return Buffer.from(new Resvg(markup).render().asPng());
}

function canvas(width, height, content, viewBox = `0 0 ${width} ${height}`) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}">${content}</svg>`;
}

for (const id of partIds) {
  const document = readFileSync(new URL(`parts/${id}.svg`, output), 'utf8');
  const box = document.match(/viewBox="([^"]+)"/)[1];
  const [x, y, w, h] = box.split(' ').map(Number);
  const art = document.slice(document.indexOf('>') + 1, document.lastIndexOf('</svg>'));
  const bitmap = render(canvas(w, h, art, box));
  const decoded = PNG.sync.read(bitmap);
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      if (px !== 0 && py !== 0 && px !== w - 1 && py !== h - 1) continue;
      if (decoded.data[(py * w + px) * 4 + 3]) throw new Error(`Clipped SVG part ${id} at ${px},${py}`);
    }
  }
  parts[id] = { x, y, w, h, art, bitmap };
  write(`parts/${id}.png`, bitmap);
}

function transforms(id, angles) {
  const { at: [x, y], parent } = joints[id];
  const inherited = parent ? transforms(parent, angles) : '';
  return `${inherited} rotate(${angles[id] ?? 0} ${x} ${y})`;
}

function compose(angles = {}, expression = false, artwork = parts) {
  return partOrder.map((restId) => {
    const id = expression ? ({ eyes_open: 'eyes_closed', mouth_closed: 'mouth_open' }[restId] ?? restId) : restId;
    return `<g transform="${transforms(id, angles)}">${artwork[id].art}</g>`;
  }).join('');
}

const checkView = '-110 -130 1000 1100';
function inspectAlpha({ pixels: data, width, height }) {
  const state = new Uint8Array(width * height);
  let touchesEdge = false;
  for (let i = 0; i < state.length; i++) {
    if (data[i * 4 + 3] < 128) continue;
    state[i] = 1;
    const x = i % width;
    if (x === 0 || x === width - 1 || i < width || i >= state.length - width) touchesEdge = true;
  }
  const queue = new Int32Array(state.length);

  function flood(start, from) {
    let count = 1;
    queue[0] = start;
    state[start] = 2;
    for (let cursor = 0; cursor < count; cursor++) {
      const i = queue[cursor];
      const x = i % width;
      if (x > 0 && state[i - 1] === from) {
        state[i - 1] = 2;
        queue[count++] = i - 1;
      }
      if (x + 1 < width && state[i + 1] === from) {
        state[i + 1] = 2;
        queue[count++] = i + 1;
      }
      for (const n of [i - width, i + width]) {
        if (n < 0 || n >= state.length || state[n] !== from) continue;
        state[n] = 2;
        queue[count++] = n;
      }
    }
    return count;
  }

  flood(0, 0);
  const holes = [];
  let islands = 0;
  for (let i = 0; i < state.length; i++) {
    if (state[i] === 0) holes.push({ area: flood(i, 0), firstPixel: [i % width, Math.floor(i / width)] });
    else if (state[i] === 1) {
      flood(i, 1);
      islands++;
    }
  }
  return { holes, islands, touchesEdge };
}

const extremePoses = [
  { name: 'Sải chân tới', angles: { body: 8, head: -12, plume: -20, tail: 20, leg_back_far: -30, leg_front_far: 30, leg_back_near: 30, leg_front_near: -30, shield: -18 } },
  { name: 'Sải chân lui', angles: { body: -8, head: 12, plume: 20, tail: -20, leg_back_far: 30, leg_front_far: -30, leg_back_near: -30, leg_front_near: 30, shield: 18 }, expression: true },
  { name: 'Hai chân thu vào', angles: { body: 8, head: 12, plume: -20, tail: -20, leg_back_far: -30, leg_front_far: 30, leg_back_near: -30, leg_front_near: 30, shield: 18 } },
  { name: 'Hai chân mở ra', angles: { body: -8, head: -12, plume: 20, tail: 20, leg_back_far: 30, leg_front_far: -30, leg_back_near: 30, leg_front_near: -30, shield: -18 }, expression: true },
];

const checker = '<defs><pattern id="checker" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#f4eee6"/><path d="M0 0h12v12H0zM12 12h12v12H12z" fill="#e6ddd2"/></pattern></defs>';
const background = '<rect width="100%" height="100%" fill="#faf6f0"/>';
const title = (x, y, value, size = 27) => `<text x="${x}" y="${y}" font-family="Arial" font-size="${size}" font-weight="700" fill="#322a27">${value}</text>`;
const note = (x, y, value) => `<text x="${x}" y="${y}" font-family="Arial" font-size="17" fill="#5d514a">${value}</text>`;
const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="url(#checker)"/>`;
const picture = (buffer, x, y, w, h) => `<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/png;base64,${buffer.toString('base64')}"/>`;

const original = readFileSync(new URL(originalFile, repo));
const farmOriginal = readFileSync(new URL(farmFile, repo));
const preview = render(canvas(766, 826, compose(), '0 0 766 826'));
write('compare_original.png', render(canvas(1260, 794, [
  checker, background, title(32, 45, 'Heo Hiệp Sĩ ở tư thế nghỉ', 32),
  note(32, 76, 'Cùng tỷ lệ, cùng hướng nhìn, cùng đường đặt chân'),
  title(32, 124, 'Ảnh gốc của rig', 23), title(646, 124, 'Bản lắp từ SVG', 23),
  card(32, 146, 582, 618), card(646, 146, 582, 618),
  picture(original, 52, 158, 542, 584), picture(preview, 666, 158, 542, 584),
].join(''))));

const small = [checker, background, title(28, 45, 'So sánh ở kích thước chơi', 29),
  title(290, 91, 'Ảnh đang dùng', 19), title(570, 91, 'Bản lắp SVG', 19)];
for (const row of [
  { name: 'Farm', details: 'Heo trưởng thành, giữa sân', y: 112, height: 119, file: farmOriginal, sourceSize: [512, 512], bbox: [97, 92, 415, 420] },
  { name: 'Combat', details: 'Đồng đội, cỡ chữ 16 px', y: 284, height: 128, file: original, sourceSize: [766, 826], bbox: [3, 2, 763, 824] },
]) {
  const [left, top, right, bottom] = row.bbox;
  const k = row.height / (bottom - top);
  const baseline = row.y + 138;
  const vectorK = row.height / 822;
  small.push(title(28, row.y + 61, row.name, 24), note(28, row.y + 85, row.details),
    note(28, row.y + 112, `Cao ${row.height} px`),
    card(265, row.y, 248, 154), card(545, row.y, 248, 154),
    picture(row.file, 389 - (left + right) / 2 * k, baseline - bottom * k, row.sourceSize[0] * k, row.sourceSize[1] * k),
    picture(preview, 669 - 383 * vectorK, baseline - 824 * vectorK, 766 * vectorK, 826 * vectorK));
}
write('compare_small.png', render(canvas(822, 465, small.join(''))));

if (softOutline) {
  const baselineParts = Object.fromEntries(partIds.map((id) => {
    const doc = readFileSync(new URL(`parts/${id}.svg`, here), 'utf8');
    return [id, { art: doc.slice(doc.indexOf('>') + 1, doc.lastIndexOf('</svg>')) }];
  }));
  const baseline = render(canvas(766, 826, compose({}, false, baselineParts)));
  const panels = [background, title(24, 41, 'Heo Hiệp Sĩ · Thử viền mảnh theo vật liệu', 28),
    title(172, 79, 'Viền trước', 19), title(455, 79, 'Viền mảnh', 19)];
  for (const row of [
    { name: 'Farm', height: 119, y: 93, file: 'audit_screenshots/creatures/farm_panorama_01.png', left: 950, top: 423, w: 1280, h: 720 },
    { name: 'Combat', height: 128, y: 263, file: 'public/assets/environment/bg_battle_forest.png', left: 340, top: 385, w: 1600, h: 900 },
  ]) {
    const scene = readFileSync(new URL(row.file, repo));
    const scale = row.height / 822;
    panels.push(title(24, row.y + 67, row.name, 20), note(24, row.y + 95, `Cao ${row.height} px`));
    for (const [x, sprite] of [[172, baseline], [455, preview]]) {
      panels.push(`<svg x="${x}" y="${row.y}" width="260" height="154" viewBox="${row.left} ${row.top} 260 154">${picture(scene, 0, 0, row.w, row.h)}</svg>`,
        picture(sprite, x + 130 - 383 * scale, row.y + 137 - 824 * scale, 766 * scale, 826 * scale));
    }
  }
  panels.push(note(24, 448, 'Bản dựng tĩnh trên trích đoạn nền game.'));
  write('compare_outline.png', render(canvas(739, 470, panels.join(''))));
}


const sheet = [checker, background, title(28, 46, '13 mảnh SVG và điểm xoay', 32), note(28, 77, 'Tâm xoay màu lam, ảnh thu vừa từng ô')];
for (const [i, id] of partIds.entries()) {
  const cellX = 28 + (i % 4) * 260;
  const cellY = 98 + Math.floor(i / 4) * 220;
  const p = parts[id];
  const { at: [x, y] } = joints[id];
  const k = Math.min(216 / p.w, 166 / p.h, 0.92);
  const px = cellX + (240 - p.w * k) / 2;
  const py = cellY + (183 - p.h * k) / 2;
  const cx = px + (x - p.x) * k;
  const cy = py + (y - p.y) * k;
  sheet.push(card(cellX, cellY, 240, 183), picture(p.bitmap, px, py, p.w * k, p.h * k),
    `<circle cx="${cx}" cy="${cy}" r="7" fill="#f2fafb" stroke="#15738e" stroke-width="2"/>`,
    `<path d="M${cx - 4} ${cy}h8m-4 -4v8" stroke="#15738e" stroke-width="1.4"/>`,
    title(cellX, cellY + 205, id, 16));
}
write('parts_sheet.png', render(canvas(1076, 990, sheet.join(''))));

const extremes = [checker, background, title(32, 53, 'Kiểm tra các tư thế xoay cực đại', 34),
  note(32, 82, 'Hiển thị 2× kích thước thiết kế của mảnh')];
const results = [];
function check(name, angles, expression, frame) {
  const result = inspectAlpha(frame ?? new Resvg(canvas(500, 550, compose(angles, expression), checkView), poseOptions).render());
  if (result.holes.length || result.islands !== 1 || result.touchesEdge) results.push({ name, angles, ...result });
}
for (const [i, pose] of extremePoses.entries()) {
  const x = 32 + i % 2 * 1020;
  const y = 110 + Math.floor(i / 2) * 1160;
  const frame = new Resvg(canvas(1000, 1100, compose(pose.angles, pose.expression), checkView), poseOptions).render();
  extremes.push(title(x, y + 25, pose.name, 26), card(x, y + 40, 1000, 1100),
    picture(Buffer.from(frame.asPng()), x, y + 40, 1000, 1100));
  check(pose.name, pose.angles, pose.expression, frame);
}
write('extremes.png', render(canvas(2084, 2440, extremes.join(''))));

for (const expression of [false, true]) check(`rest / expression ${expression}`, {}, expression);
const moving = partIds.filter((id) => joints[id].limit > 0);
for (const id of moving) {
  for (const sign of [-1, 1]) check(`${id} ${sign}`, { [id]: joints[id].limit * sign });
}
for (let mask = 0; mask < 2 ** moving.length; mask++) {
  const angles = Object.fromEntries(moving.map((id, i) => [id, joints[id].limit * (mask & (1 << i) ? 1 : -1)]));
  check(`combined ${mask}`, angles);
}
const checked = extremePoses.length + 2 + 2 * moving.length + 2 ** moving.length;
write('extreme_check.json', JSON.stringify({ alphaThreshold: 128, checked, failed: results.length, results }, null, 2) + '\n');
console.log(`Checked ${checked} poses. ${results.length} have holes, disconnected pieces or clipping.`);
if (results.length) process.exitCode = 1;
