import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { Resvg } from '@resvg/resvg-js';

const art = new URL('../../asset/rigs/cutout/', import.meta.url);
const clips = new URL('../../content/anim/cutout/', import.meta.url);
const texture = new URL('../../public/assets/props/rig/pig_boar/', import.meta.url);
const source = readFileSync(new URL('pig_boar.svg', art), 'utf8');
const defs = source.match(/<defs>[\s\S]*?<\/defs>/)[0];
const resolution = 2;
const padding = 2;
const width = 1024;
const baseline = [256, 492];
const eyes = [287, 207, 168, 102];
const mouth = [354, 318, 91, 48];

// Canvas boxes, rest pivots, hierarchy and display order. Foot contacts use
// positions in the source drawing so trimming the atlas never moves the sole.
const rest = {
  tail: { box: [20, 240, 89, 114], pivot: [92, 331], parent: 'body', z: 0, rotation: [-22, 24], spring: { stiff: 100, damp: 11, max: 17, gain: [0.0025, -0.003] } },
  leg_back_far: { box: [137, 367, 87, 110], pivot: [177, 392], parent: 'body', z: 1, rotation: [-30, 29], sole: [185, 469, 0] },
  leg_front_far: { box: [295, 374, 89, 112], pivot: [341, 400], parent: 'body', z: 2, rotation: [-28, 28], sole: [344, 478, .5] },
  body: { box: [67, 225, 350, 260], pivot: [232, 355], parent: null, z: 3, rotation: [-15, 15] },
  leg_back_near: { box: [81, 356, 96, 136], pivot: [127, 387], parent: 'body', z: 4, rotation: [-30, 28], sole: [132, 482, .5] },
  leg_front_near: { box: [204, 365, 114, 137], pivot: [265, 395], parent: 'body', z: 5, rotation: [-29, 28], sole: [270, 491, 0] },
  ear_far: { box: [343, 117, 141, 119], pivot: [402, 190], parent: 'head', z: 6, rotation: [-18, 17], spring: { stiff: 127, damp: 14, max: 9, gain: [-0.0014, 0.0012] } },
  mane: { box: [106, 78, 298, 298], pivot: [290, 236], parent: 'head', z: 7, rotation: [-14, 14], spring: { stiff: 106, damp: 13, max: 8, gain: [-0.0014, 0.0015] } },
  head: { box: [187, 101, 311, 301], pivot: [288, 291], parent: 'body', z: 8, rotation: [-21, 22] },
  ear_near: { box: [166, 162, 135, 133], pivot: [254, 208], parent: 'head', z: 9, rotation: [-23, 22], spring: { stiff: 115, damp: 12, max: 11, gain: [-0.0017, 0.0015] } },
  eyes: { box: eyes, pivot: [345, 258], parent: 'head', z: 10, rotation: [0, 0], file: 'eyes_open' },
  mouth: { box: mouth, pivot: [398, 340], parent: 'head', z: 11, rotation: [0, 0], file: 'mouth_closed' },
  tusks: { box: [322, 268, 175, 106], pivot: [408, 335], parent: 'head', z: 12, rotation: [0, 0] },
  snout: { box: [372, 247, 104, 98], pivot: [421, 294], parent: 'head', z: 13, rotation: [-5, 5] },
};

const variants = {
  eyes: Object.fromEntries(['open', 'closed', 'focus', 'wince', 'down', 'dizzy', 'happy'].map((key) => [key, 'eyes_' + key])),
  mouth: Object.fromEntries(['closed', 'tense', 'grit', 'open', 'breath'].map((key) => [key, 'mouth_' + key])),
};
// Fill beneath the approved contour where moving pieces overlap. Keep these
// shapes behind the original strokes, face, and highlights.
const seamBacking = {
  tail: '<path fill="#b5774e" d="M49 297C64 294 72 297 81 294Q93 289 107 285L106 340C85 348 65 343 54 331Q46 318 49 297Z"/>',
  body: [
    '<path fill="#c18862" d="M78 332C80 311 89 294 103 283 115 272 127 251 140 241 162 226 215 224 242 232L276 243 290 281 119 363 84 358Z"/>',
    '<path fill="#a96b4e" d="M279 430C292 423 323 423 345 430L345 451Q335 459 322 460Q314 471 308 469Q301 464 289 458Z"/>',
  ].join(''),
  ear_far: '<path fill="#9e694b" d="M349 150Q355 128 372 132 392 132 413 141L423 178 359 185Z"/>',
  mane: [
    '<path fill="#916044" d="M149 171Q176 151 211 147L215 130Q246 127 272 135L270 113Q302 111 331 131L339 113Q361 123 375 146L381 166 174 190Z"/>',
    '<path fill="#85563e" d="M132 221Q150 204 180 200L235 209 234 263 193 312 165 308Q164 294 173 286L146 282Q141 274 153 259L137 257Q137 242 156 232L137 233Z"/>',
    '<path fill="#916044" d="M193 134Q215 117 242 117L267 119Q291 113 314 126L345 135Q372 128 390 147L402 170 343 181 238 168 207 155Z"/>',
    '<path fill="#85563e" d="M124 226Q139 219 162 211L188 222 177 274 148 282 130 271 143 246 126 242Z"/>',
    '<path fill="#916044" d="M304 99Q321 104 335 102L346 113 354 146 312 151Z"/>',
    '<path fill="#85563e" d="M150 172Q161 175 169 171L183 194 148 204Z M124 227Q133 224 146 224L158 258 139 272Q130 264 125 254Z"/>',
    '<path fill="#86503b" d="M237 133Q252 123 262 109 274 111 288 122L304 145 280 159 249 148Z"/>',
  ].join(''),
};
const frames = {};
const rows = [];
let x = padding;
let y = padding;
let row = 0;
for (const [group, name] of source.matchAll(/^ {2}<g id="([^"]+)">(?:[^\n]*?<\/g>|[\s\S]*?^ {2}<\/g>)/gm)) {
  const box = rest[name]?.box ?? rest[name.split('_')[0]]?.box;
  if (!box) throw new Error('Unknown SVG part: ' + name);
  const [left, top, w, h] = box;
  // Shared torso and foreleg paint uses the original drawing's coordinate space.
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024" viewBox="0 0 512 512">' +
    defs + '<g stroke-linejoin="round" stroke-linecap="round">' + (seamBacking[name] ?? '') + group + '</g></svg>';
  const drawing = PNG.sync.read(new Resvg(svg).render().asPng());
  const layer = new PNG({ width: w * resolution, height: h * resolution });
  PNG.bitblt(drawing, layer, left * resolution, top * resolution, layer.width, layer.height, 0, 0);
  if (x + layer.width + padding > width) {
    x = padding;
    y += row + 2 * padding;
    row = 0;
  }
  frames[name] = { frame: { x, y, w: layer.width, h: layer.height } };
  rows.push({ layer, x, y });
  x += layer.width + 2 * padding;
  row = Math.max(row, layer.height);
}
const height = y + row + padding;
const bitmap = new PNG({ width, height });
for (const { layer, x, y } of rows) PNG.bitblt(layer, bitmap, 0, 0, layer.width, layer.height, x, y);

const difference = (a, b) => [a[0] - b[0], a[1] - b[1]];
const parts = {};
for (const [id, part] of Object.entries(rest)) {
  const { box, pivot, sole, ...data } = part;
  const file = data.file ?? id;
  for (const key of [file, ...Object.values(variants[id] ?? {})]) if (!frames[key]) throw new Error('Missing SVG part ' + key);
  parts[id] = { ...data, file, pivot: difference(pivot, box), at: difference(pivot, rest[data.parent]?.pivot ?? baseline) };
  if (sole) parts[id].foot = { offset: difference(sole, pivot), phase: sole[2] };
}

const knight = JSON.parse(readFileSync(new URL('pig_knight.json', clips), 'utf8'));
const actions = Object.fromEntries(Object.entries(knight.clips).filter(([id]) => !id.startsWith('farm_')));
const keys = (...values) => values.map(([t, value, ease = 'inOut']) => [t, value, ease]);
const face = (eyes, mouth = 'tense') => ({ eyes: [[0, eyes]], mouth: [[0, mouth]] });

// Keep the encounter's action and marker vocabulary. Rephrase its movement for
// a heavy boar that braces on its forelegs and drives with the muzzle.
for (const [name, clip] of Object.entries(actions)) {
  const { shield, plume, body, head } = clip.tracks;
  delete clip.tracks.shield;
  delete clip.tracks.plume;
  if (shield?.rot) clip.tracks.ear_near = { rot: shield.rot.map(([t, angle, ease]) => [t, angle * -.57, ease]) };
  if (plume) clip.tracks.mane = plume;
  if (body?.y) body.y = body.y.map(([t, y, ease]) => [t, y * .75, ease]);
  if (head?.x) head.x = head.x.map(([t, x, ease]) => [t, x * .64, ease]);
  if (name.startsWith('g_') || name === 'cast' || name === 'ultimate' || name === 'support') {
    if (clip.tracks.root?.y) clip.tracks.root.y = clip.tracks.root.y.map(([t, y, ease]) => [t, y * .65, ease]);
    if (name === 'g_breath' || name === 'g_roar' || name === 'cast') {
      clip.variants.mouth = [[0, 'tense'], [clip.marks.release - 95, 'breath'], [clip.marks.release + 155, 'tense']];
    }
  }
}

actions.attack.variants = {
  eyes: [[0, 'focus'], [464, 'wince'], [550, 'focus']],
  mouth: [[0, 'tense'], [276, 'grit'], [600, 'tense']],
};
actions.attack.tracks.head = {
  rot: keys([0, 0], [230, 12, 'hold'], [280, 12, 'in'], [460, -12, 'outBack'], [540, 8], [680, 2], [1080, 0]),
  x: keys([0, 0], [230, -8, 'hold'], [280, -8, 'in'], [458, 14, 'out'], [590, 4], [915, 0]),
};
actions.guard.variants = face('focus', 'grit');
actions.guard.tracks.head = { rot: keys([0, 0], [145, 14, 'hold'], [563, 14], [770, 0]) };
actions.guard.tracks.body = {
  y: keys([0, 0], [145, 13, 'hold'], [563, 13], [770, 0]),
  sy: keys([0, 1], [145, .88, 'hold'], [563, .88], [770, 1]),
  rot: keys([0, 0], [145, 6, 'hold'], [563, 6], [770, 0]),
};
actions.guard.tracks.leg_front_near = { rot: keys([0, 0], [145, -19, 'hold'], [563, -19], [770, 0]) };
actions.guard.tracks.leg_front_far = { rot: keys([0, 0], [145, -14, 'hold'], [563, -14], [770, 0]) };
actions.dodge.tracks.root.x = keys([0, 0], [55, 1], [171, -57, 'out'], [278, -55], [480, 0]);
actions.dodge.tracks.root.y = keys([0, 0], [67, 4], [174, -9], [312, 3], [480, 0]);
actions.dodge.variants = { eyes: [[0, 'focus']], mouth: [[0, 'grit'], [281, 'tense']] };
for (const [n, recoil] of [['hurt', 10], ['hurt_heavy', 15], ['hurt_crit', 19]]) {
  const hit = actions[n];
  hit.tracks.head.rot = keys([0, 0], [110, -recoil, 'outBack'], [280, 7], [hit.len, 0]);
  hit.tracks.ear_far = { rot: keys([0, 0], [103, -14, 'out'], [250, 5], [hit.len, 0]) };
}
actions.ko.tracks.head.rot = keys([0, 0], [122, -9], [362, 20, 'out'], [640, 17]);
actions.ko.tracks.body.y = keys([0, 0], [115, 3], [335, 48, 'in'], [405, 53, 'out'], [640, 49]);
actions.revive.tracks.body.y = keys([0, 49], [155, 49], [425, -4, 'out'], [650, 0]);
actions.victory.tracks.root.y = keys([0, 0], [176, 0], [356, -50], [540, 0], [733, 0], [852, -23], [982, 0], [1120, 0]);
actions.victory.variants = { eyes: [[0, 'open'], [165, 'happy'], [980, 'open']], mouth: [[0, 'closed'], [156, 'open'], [1030, 'closed']] };
actions.stunned.variants = { eyes: [[0, 'wince'], [140, 'dizzy'], [488, 'wince']], mouth: [[0, 'tense']] };
actions.frozen.variants = face('wince', 'grit');
actions.heal.variants = { eyes: [[0, 'down'], [360, 'happy'], [560, 'open']], mouth: [[0, 'tense'], [380, 'closed']] };
actions.enter.variants = face('focus');
actions.charge_up.tracks.head = { rot: keys([0, 0], [185, 14], [394, 14, 'hold'], [470, 0]), y: keys([0, 0], [220, 8], [410, 8, 'hold'], [470, 0]) };
actions.charge_up.variants = face('focus', 'breath');
actions.g_brace.tracks.body.rot = keys([0, 0], [300, 5], [445, 12, 'out'], [900, 0]);
actions.g_summon_ground.tracks.leg_front_near.rot = keys([0, 0], [272, -8], [345, -23, 'out'], [439, 10, 'in'], [900, 0]);

const rig = {
  version: 1, id: 'pig_boar', resolution, torso: 'body', head: 'head', tail: 'tail',
  parts, variants,
  feel: {
    ...knight.feel, weight: 1.19, bounciness: .47, blend: 145,
    idle: { period: 2450, sx: .015, sy: .027, nod: 1.9, tail: 10, tailPeriod: 1790 },
    walk: { ...knight.feel.walk, stride: 85, duty: .66, lift: 20, bounce: 11 },
    run: { ...knight.feel.run, stride: 124, duty: .43, lift: 27, lean: 5.5, bounce: 17 },
  },
  clips: actions,
};
const json = JSON.stringify(rig, (_key, value) => typeof value === 'number' ? Number(value.toFixed(4)) : value, 2);
mkdirSync(texture, { recursive: true });
writeFileSync(new URL('rig_pig_boar_cutout.png', texture), PNG.sync.write(bitmap));
writeFileSync(new URL('pig_boar.json', art), JSON.stringify({ frames, meta: { size: { w: width, h: height } } }, null, 2) + '\n');
writeFileSync(new URL('pig_boar.json', clips), json.replace(/\[\n +(-?[\d.]+),\n +(-?[\d.]+),\n +("[a-zA-Z]+")\n +\]/g, '[$1, $2, $3]') + '\n');
