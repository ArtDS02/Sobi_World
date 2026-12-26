// Wave 0 (art standard §10): generates a placeholder file for every `placeholder` row of the
// manifest. Rows already promoted to production/final are never touched.
// Usage: npm run assets:placeholders
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { PIG_FEET_Y } from '../src/core/config/assetIds';
import { BREEDS } from '../src/areas/farm/logic/config/breeds';
import {
  MANIFEST_SECTIONS,
  parseManifest,
  type AssetManifest,
  type ManifestSection,
} from '../src/core/assets/manifestSchema';
import { drawCharacter } from './assets/drawCharacter';
import { colourFor, Raster, shade, type Rgba } from './assets/raster';
import { placeholderSize } from './assets/sizes';

export const ASSETS_DIR = 'public/assets';
const CLEAR: Rgba = [0, 0, 0, 0];

/** Species artwork keeps the species colour (breeds.ts) so the farm reads at a glance. */
const PIG_COLOURS: Record<string, Rgba> = Object.fromEntries(
  Object.values(BREEDS).map((b): [string, Rgba] => [
    b.artId,
    [(b.color >> 16) & 255, (b.color >> 8) & 255, b.color & 255, 255],
  ]),
);

/** Side view facing right; the lowest opaque row is the 82 % feet line (art standard §4.1). */
function drawPig(r: Raster, colour: Rgba, sleeping: boolean) {
  const feet = Math.round(r.height * PIG_FEET_Y); // first transparent row
  const dark = shade(colour, 0.75);
  if (sleeping) {
    r.roundRect(70, feet - 110, 360, 110, 50, colour); // lying down, belly on the ground
    r.ellipse(420, feet - 60, 60, 50, colour);
    r.ellipse(470, feet - 55, 22, 18, dark);
    return;
  }
  const legTop = feet - 70;
  for (const x of [120, 175, 300, 355]) r.roundRect(x, legTop, 36, 70, 10, dark);
  r.roundRect(90, feet - 230, 330, 180, 70, colour);
  r.ellipse(420, feet - 190, 72, 66, colour); // head on the right
  r.ellipse(478, feet - 180, 26, 22, dark); // snout
  r.ellipse(400, feet - 250, 22, 28, dark); // ear
}

function drawFx(r: Raster, colour: Rgba, frames: number) {
  const w = r.width / frames;
  for (let i = 0; i < frames; i++) {
    const rad = (w / 2) * (0.35 + (0.4 * (i + 1)) / frames);
    r.ellipse(w * i + w / 2, r.height / 2, rad, rad, colour);
  }
}

function drawStructure(r: Raster, colour: Rgba) {
  const ground: Rgba = [120, 176, 90, 255];
  r.ellipse(r.width / 2, r.height * 0.88, r.width * 0.48, r.height * 0.1, ground); // grass base
  r.roundRect(r.width * 0.12, r.height * 0.15, r.width * 0.76, r.height * 0.72, 16, colour);
}

function drawEnvironment(r: Raster, id: string) {
  if (id === 'env_sky') return r.gradient([168, 214, 240, 255], [255, 244, 222, 255]);
  if (id === 'env_ground_grass') return r.rect(0, 0, r.width, r.height, [132, 190, 96, 255]);
  if (id.startsWith('env_cloud')) {
    r.ellipse(
      r.width * 0.35,
      r.height * 0.6,
      r.width * 0.25,
      r.height * 0.32,
      [255, 255, 255, 230],
    );
    r.ellipse(r.width * 0.6, r.height * 0.5, r.width * 0.3, r.height * 0.4, [255, 255, 255, 230]);
    return;
  }
  const colour: Rgba = id === 'env_hills_far' ? [150, 190, 140, 255] : [80, 140, 80, 255];
  const bumps = id === 'env_hills_far' ? 4 : 14;
  const bw = r.width / bumps;
  for (let i = 0; i <= bumps; i++)
    r.ellipse(i * bw, r.height * 0.7, bw * 0.75, r.height * 0.6, colour);
  r.rect(0, r.height * 0.7, r.width, r.height * 0.3, colour); // transparent top, solid bottom
}

function drawUi(r: Raster, colour: Rgba) {
  r.roundRect(8, 8, r.width - 16, r.height - 16, 28, colour);
  r.ellipse(r.width / 2, r.height / 2, r.width * 0.22, r.height * 0.22, shade(colour, 0.7));
}

const CROP_COLOURS: Record<string, Rgba> = {
  grass: [96, 182, 78, 255],
  wheat: [232, 192, 84, 255],
  corn: [246, 212, 72, 255],
  potato: [196, 154, 104, 255],
  carrot: [242, 132, 52, 255],
};

/** A crop on its plot, feet at the bottom: a sprout, a growing plant, the ripe plant with its produce, a wilted one. */
function drawCrop(r: Raster, id: string) {
  const [, name, stage] = id.split('_') as [string, string, string];
  const leaf: Rgba = [84, 164, 70, 255];
  const feet = r.height - 10;
  const cx = r.width / 2;
  const produce = CROP_COLOURS[name] ?? [200, 200, 200, 255];
  if (stage === 'sprout') {
    r.ellipse(cx - 12, feet - 16, 12, 22, leaf);
    r.ellipse(cx + 12, feet - 20, 12, 24, shade(leaf, 0.9));
  } else if (stage === 'grow') {
    for (const dx of [-30, 0, 30]) r.roundRect(cx + dx - 6, feet - 70, 12, 70, 6, leaf);
    for (const dx of [-30, 30]) r.ellipse(cx + dx, feet - 74, 16, 12, shade(leaf, 0.85));
  } else if (stage === 'ripe') {
    for (const dx of [-32, 0, 32]) r.roundRect(cx + dx - 6, feet - 80, 12, 80, 6, leaf);
    for (const dx of [-32, 0, 32]) r.ellipse(cx + dx, feet - 84, 20, 20, produce);
  } else {
    const dry: Rgba = [150, 120, 70, 255];
    for (const dx of [-32, 0, 32]) r.roundRect(cx + dx - 6, feet - 44, 12, 44, 6, dry);
    for (const dx of [-32, 0, 32]) r.ellipse(cx + dx + 8, feet - 44, 16, 10, shade(dry, 0.8));
  }
}

/** A tilled plot: dry, watered (darker) or locked (grey, with a plus). */
function drawPlot(r: Raster, id: string) {
  const soil: Rgba = id === 'plot_soil_wet' ? [92, 62, 40, 255] : id === 'plot_locked' ? [150, 146, 140, 200] : [140, 100, 64, 255];
  r.roundRect(4, r.height * 0.18, r.width - 8, r.height * 0.74, 20, shade(soil, 0.78));
  r.roundRect(8, r.height * 0.14, r.width - 16, r.height * 0.7, 18, soil);
  if (id === 'plot_locked') {
    r.rect(r.width / 2 - 4, r.height * 0.3, 8, r.height * 0.4, [240, 236, 228, 255]);
    r.rect(r.width / 2 - r.height * 0.2, r.height * 0.5 - 4, r.height * 0.4, 8, [240, 236, 228, 255]);
  }
}

/** The Garden's three structures, simple but readable: a mill with sails, a composting bin, a sprinkler on a post. */
function drawGardenBuilding(r: Raster, id: string) {
  const w = r.width;
  const h = r.height;
  const wood: Rgba = [168, 118, 70, 255];
  const roof: Rgba = [196, 84, 70, 255];
  const stone: Rgba = [214, 206, 190, 255];
  r.ellipse(w / 2, h * 0.93, w * 0.42, h * 0.06, [0, 0, 0, 60]); // shadow
  if (id === 'bld_feed_mill') {
    r.roundRect(w * 0.22, h * 0.34, w * 0.56, h * 0.58, 14, stone);
    for (let i = 0; i < 10; i += 1) r.rect(w * (0.16 + i * 0.012), h * (0.2 + i * 0.014), w * (0.68 - i * 0.024), h * 0.016, roof); // stepped roof
    r.roundRect(w * 0.43, h * 0.62, w * 0.14, h * 0.3, 8, wood); // door
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) r.ellipse(w * 0.5 + dx * w * 0.2, h * 0.3 + dy * h * 0.12, w * 0.1, h * 0.04, shade(wood, 1.15));
    r.ellipse(w * 0.5, h * 0.3, w * 0.04, w * 0.04, shade(wood, 0.6));
  } else if (id === 'bld_composter') {
    r.roundRect(w * 0.14, h * 0.32, w * 0.72, h * 0.6, 18, wood);
    for (const y of [0.45, 0.6, 0.75]) r.rect(w * 0.14, h * y, w * 0.72, h * 0.03, shade(wood, 0.7));
    r.roundRect(w * 0.1, h * 0.24, w * 0.8, h * 0.12, 10, shade(wood, 0.85));
    r.ellipse(w * 0.5, h * 0.22, w * 0.3, h * 0.07, [92, 70, 44, 255]); // the heap
  } else {
    r.roundRect(w * 0.44, h * 0.3, w * 0.12, h * 0.62, 6, [120, 130, 140, 255]); // post
    r.ellipse(w * 0.5, h * 0.26, w * 0.26, h * 0.1, [90, 170, 220, 255]); // head
    for (const dx of [-0.3, -0.15, 0, 0.15, 0.3]) r.ellipse(w * (0.5 + dx), h * (0.1 + Math.abs(dx) * 0.2), 5, 8, [150, 210, 245, 220]); // drops
  }
}

/** Body colours of the fish placeholders (one per species of content/aquarium/fish.json). */
const FISH_COLOURS: Record<string, Rgba> = {
  fish_goldfish: [244, 150, 60, 255],
  fish_perch: [120, 160, 96, 255],
  fish_carp: [200, 168, 120, 255],
  fish_clownfish: [248, 120, 40, 255],
  fish_pufferfish: [232, 210, 120, 255],
  fish_angelfish: [190, 200, 230, 255],
  fish_glowfish: [120, 230, 200, 255],
  fish_betta: [200, 70, 140, 255],
  fish_lanternfish: [70, 90, 160, 255],
  fish_seahorse: [240, 190, 90, 255],
  fish_dragon_koi: [236, 190, 50, 255],
  fish_moonfish: [226, 232, 244, 255],
};

/** A fish seen from the side, facing right: oval body, tail, fin, eye. Also the icon of the caught fish. */
function drawFish(r: Raster, id: string) {
  const colour = FISH_COLOURS[id] ?? [150, 190, 230, 255];
  const w = r.width;
  const h = r.height;
  const dark = shade(colour, 0.72);
  r.ellipse(w * 0.2, h * 0.5, w * 0.16, h * 0.3, dark); // tail
  r.ellipse(w * 0.5, h * 0.5, w * 0.34, h * 0.32, colour); // body
  r.ellipse(w * 0.5, h * 0.3, w * 0.12, h * 0.12, dark); // top fin
  r.ellipse(w * 0.72, h * 0.44, w * 0.04, h * 0.05, [255, 255, 255, 255]); // eye
  r.ellipse(w * 0.73, h * 0.44, w * 0.02, h * 0.025, [30, 30, 40, 255]);
}

/** The tank (glass box with water, sand and a plant), the dock (planks on posts) and the sea backdrop. */
function drawAquariumScenery(r: Raster, id: string) {
  const w = r.width;
  const h = r.height;
  if (id === 'bg_aquarium') {
    r.gradient([186, 226, 246, 255], [96, 170, 214, 255]);
    r.rect(0, h * 0.62, w, h * 0.38, [244, 226, 176, 255]); // the shore
    return;
  }
  if (id === 'bld_fish_tank') {
    r.roundRect(w * 0.04, h * 0.06, w * 0.92, h * 0.86, 28, [150, 160, 176, 255]); // frame
    r.roundRect(w * 0.07, h * 0.1, w * 0.86, h * 0.78, 22, [150, 214, 240, 255]); // water
    r.rect(w * 0.07, h * 0.76, w * 0.86, h * 0.12, [236, 214, 160, 255]); // sand
    for (const x of [0.2, 0.28, 0.76]) r.roundRect(w * x, h * 0.5, w * 0.02, h * 0.28, 6, [86, 170, 96, 255]); // plants
    return;
  }
  // The dock.
  const wood: Rgba = [176, 128, 84, 255];
  r.roundRect(w * 0.04, h * 0.3, w * 0.92, h * 0.16, 10, wood);
  for (const x of [0.08, 0.34, 0.6, 0.86]) r.roundRect(w * x, h * 0.44, w * 0.05, h * 0.5, 8, shade(wood, 0.7));
  r.roundRect(w * 0.7, h * 0.05, w * 0.012, h * 0.3, 4, [120, 90, 60, 255]); // the rod
}

/** Petal colours of the flower placeholders (one per flower of content/cloud/flowers.json). */
const FLOWER_COLOURS: Record<string, Rgba> = {
  cloud_daisy: [250, 250, 255, 255],
  dandelion: [250, 224, 96, 255],
  rainbow_rose: [236, 110, 170, 255],
  star_orchid: [170, 130, 240, 255],
  moon_lily: [200, 220, 255, 255],
  dream_bell: [120, 150, 230, 255],
};

/** A flower on its plot, feet at the bottom: a sprout, a growing stem, the bloom, a wilted one. Id: flower_<name>_<stage>. */
function drawFlower(r: Raster, id: string) {
  const parts = id.split('_');
  const stage = parts.pop()!;
  const petal = FLOWER_COLOURS[parts.slice(1).join('_')] ?? [230, 200, 240, 255];
  const stem: Rgba = [96, 176, 120, 255];
  const feet = r.height - 10;
  const cx = r.width / 2;
  if (stage === 'sprout') {
    r.ellipse(cx - 10, feet - 14, 10, 18, stem);
    r.ellipse(cx + 10, feet - 18, 10, 20, shade(stem, 0.9));
  } else if (stage === 'grow') {
    for (const dx of [-26, 0, 26]) r.roundRect(cx + dx - 5, feet - 62, 10, 62, 5, stem);
    for (const dx of [-26, 0, 26]) r.ellipse(cx + dx, feet - 66, 10, 10, shade(petal, 0.85));
  } else if (stage === 'ripe') {
    for (const dx of [-30, 0, 30]) {
      r.roundRect(cx + dx - 5, feet - 74, 10, 74, 5, stem);
      for (const [px, py] of [[-10, 0], [10, 0], [0, -10], [0, 10]] as const) r.ellipse(cx + dx + px, feet - 80 + py, 10, 10, petal);
      r.ellipse(cx + dx, feet - 80, 7, 7, [250, 214, 90, 255]);
    }
  } else {
    const dry: Rgba = [150, 124, 90, 255];
    for (const dx of [-30, 0, 30]) {
      r.roundRect(cx + dx - 5, feet - 40, 10, 40, 5, dry);
      r.ellipse(cx + dx + 6, feet - 42, 12, 8, shade(dry, 0.8));
    }
  }
}

/** The cloud plot (a puffy white bed), the spring (a basin with a fall of water), the cauldron and the sky backdrop. */
function drawCloudScenery(r: Raster, id: string) {
  const w = r.width;
  const h = r.height;
  if (id === 'bg_cloud') {
    r.gradient([196, 214, 248, 255], [255, 232, 240, 255]);
    for (const [x, y, s] of [[0.2, 0.7, 0.2], [0.5, 0.8, 0.28], [0.8, 0.68, 0.22]] as const) r.ellipse(w * x, h * y, w * s, h * 0.12, [255, 255, 255, 235]);
    return;
  }
  if (id === 'plot_cloud') {
    r.ellipse(w * 0.5, h * 0.58, w * 0.46, h * 0.34, [214, 220, 240, 255]);
    r.ellipse(w * 0.34, h * 0.5, w * 0.26, h * 0.3, [250, 250, 255, 255]);
    r.ellipse(w * 0.64, h * 0.48, w * 0.28, h * 0.3, [250, 250, 255, 255]);
    return;
  }
  r.ellipse(w / 2, h * 0.93, w * 0.4, h * 0.06, [0, 0, 0, 50]); // shadow
  if (id === 'bld_cloud_spring') {
    r.roundRect(w * 0.12, h * 0.56, w * 0.76, h * 0.34, 18, [214, 220, 240, 255]); // basin
    r.roundRect(w * 0.18, h * 0.6, w * 0.64, h * 0.2, 14, [140, 200, 245, 255]); // water
    r.roundRect(w * 0.44, h * 0.14, w * 0.12, h * 0.46, 8, [196, 204, 228, 255]); // spout
    for (const dy of [0.2, 0.32, 0.44]) r.ellipse(w * 0.5, h * dy, 6, 10, [170, 216, 250, 230]);
    return;
  }
  // The cauldron.
  r.ellipse(w * 0.5, h * 0.62, w * 0.36, h * 0.3, [90, 84, 110, 255]);
  r.ellipse(w * 0.5, h * 0.42, w * 0.3, h * 0.08, [150, 110, 220, 255]); // brew
  for (const dx of [-0.2, 0, 0.2]) r.ellipse(w * (0.5 + dx), h * 0.3 - Math.abs(dx) * h * 0.1, 8, 12, [220, 190, 250, 200]); // steam
  for (const dx of [-0.22, 0.22]) r.roundRect(w * (0.5 + dx) - 6, h * 0.82, 12, h * 0.1, 4, [70, 64, 88, 255]); // legs
}

/** A skinned plot bed (decision 056): the plain plot's shape in the skin's own colour, so a skin reads at a glance until the art arrives. */
const SKIN_TINTS: Record<string, Rgba> = {
  verdant: [112, 176, 92, 255],
  pearl_sea: [120, 190, 210, 255],
  crystal: [190, 170, 232, 255],
  starry: [90, 90, 160, 255],
  blossom: [244, 170, 196, 255],
  dew: [170, 224, 214, 255],
  amber: [226, 170, 80, 255],
  moonlit: [120, 130, 190, 255],
  sunset: [246, 150, 96, 255],
};
function drawSkinPlot(r: Raster, id: string) {
  const [, name, kind] = /^skin_(.+?)_(cloud|soil_wet|soil)$/.exec(id) ?? [];
  const tint = SKIN_TINTS[name ?? ''] ?? [200, 200, 200, 255];
  const w = r.width;
  const h = r.height;
  if (kind === 'cloud') {
    r.ellipse(w * 0.5, h * 0.58, w * 0.46, h * 0.34, shade(tint, 0.85));
    r.ellipse(w * 0.34, h * 0.5, w * 0.26, h * 0.3, tint);
    r.ellipse(w * 0.64, h * 0.48, w * 0.28, h * 0.3, tint);
    return;
  }
  const soil: Rgba = kind === 'soil_wet' ? shade(tint, 0.55) : shade(tint, 0.75);
  r.roundRect(4, h * 0.18, w - 8, h * 0.74, 20, shade(soil, 0.78));
  r.roundRect(8, h * 0.14, w - 16, h * 0.7, 18, soil);
  r.ellipse(w * 0.5, h * 0.48, w * 0.16, h * 0.14, tint);
}

/** Rank scenery (decision 056): a rough silhouette per kind so the layers read in the scene until the art arrives. */
function drawScenery(r: Raster, id: string) {
  const w = r.width;
  const h = r.height;
  const garden = id.startsWith('scn_garden');
  const ground: Rgba = garden ? [150, 110, 70, 255] : [226, 230, 248, 255];
  const green: Rgba = [96, 170, 84, 255];
  const raw = id.replace(/^scn_(cloud|garden)_/, '');
  // Rank variants (`border_r3`), per-group ids (`landmark_02_b`, `critter_03`) and the big accents read as their base kind.
  const kind = raw.replace(/_r\d$/, '').replace(/_\d+(_b)?$/, '').replace(/^accent$/, 'landmark');
  if (kind === 'border' || kind === 'fence') {
    const n = 12;
    for (let i = 0; i < n; i += 1) {
      const x = ((i + 0.5) * w) / n;
      if (kind === 'fence') r.roundRect(x - 8, h * 0.2, 16, h * 0.7, 5, ground);
      else {
        r.ellipse(x, h * 0.6, 22, 14, green);
        r.ellipse(x, h * 0.4, 12, 12, i % 2 ? [244, 150, 180, 255] : [250, 214, 110, 255]);
      }
    }
    if (kind === 'fence') r.rect(0, h * 0.42, w, 14, shade(ground, 0.85));
  } else if (kind === 'path') {
    for (const [x, y] of [[0.2, 0.3], [0.45, 0.5], [0.7, 0.35], [0.55, 0.78], [0.25, 0.72]] as const) r.ellipse(w * x, h * y, w * 0.11, h * 0.14, [214, 206, 190, 255]);
  } else if (kind === 'petal' || kind === 'leaf' || kind === 'firefly') {
    r.ellipse(w / 2, h / 2, w * 0.3, h * 0.2, kind === 'firefly' ? [255, 240, 150, 255] : kind === 'leaf' ? [120, 180, 90, 255] : [250, 190, 210, 255]);
  } else if (kind === 'landmark') {
    const hue = (Number(raw.replace(/\D/g, '').slice(0, 2)) * 37) % 200;
    const body: Rgba = [120 + (hue % 90), 140 + ((hue * 3) % 80), 190 - (hue % 70), 255];
    r.ellipse(w / 2, h * 0.94, w * 0.36, h * 0.04, [0, 0, 0, 50]);
    r.roundRect(w * 0.3, h * 0.36, w * 0.4, h * 0.56, 16, body);
    r.ellipse(w / 2, h * 0.3, w * 0.3, h * 0.2, shade(body, 0.8));
  } else if (kind === 'lanterns') {
    for (const x of [0.04, 0.96]) {
      r.rect(w * x - 5, h * 0.3, 10, h * 0.66, [110, 84, 60, 255]);
      r.ellipse(w * x, h * 0.26, 18, 22, [255, 214, 120, 255]);
    }
  } else if (kind === 'critter') {
    r.ellipse(w / 2, h * 0.58, w * 0.32, h * 0.3, [250, 232, 200, 255]);
    for (const dx of [-0.1, 0.1]) r.ellipse(w * (0.5 + dx), h * 0.52, 6, 8, [60, 50, 40, 255]);
  } else if (kind === 'waterfall') {
    r.roundRect(w * 0.15, h * 0.04, w * 0.7, h * 0.92, 18, [150, 200, 245, 230]);
    for (const x of [0.3, 0.5, 0.7]) r.rect(w * x - 5, h * 0.08, 10, h * 0.84, [235, 246, 255, 230]);
  } else if (kind === 'halo') {
    r.ellipse(w / 2, h / 2, w * 0.48, h * 0.46, [255, 244, 200, 40]);
    r.ellipse(w / 2, h / 2, w * 0.34, h * 0.32, [255, 244, 200, 50]);
  } else if (kind === 'oldtree') {
    r.roundRect(w * 0.4, h * 0.45, w * 0.2, h * 0.5, 14, [110, 80, 54, 255]);
    r.ellipse(w / 2, h * 0.32, w * 0.42, h * 0.28, green);
  } else if (kind === 'market') {
    r.roundRect(w * 0.12, h * 0.4, w * 0.76, h * 0.5, 12, ground);
    r.roundRect(w * 0.06, h * 0.22, w * 0.88, h * 0.22, 12, [200, 90, 80, 255]);
  } else drawStructure(r, ground);
}

/** Body colours of the enemy placeholders by element (one blob with eyes per enemy of content/adventure/enemies.json). */
const ENEMY_COLOURS: Record<string, Rgba> = {
  enemy_mossling: [96, 150, 84, 255],
  enemy_thorn_sprout: [110, 170, 80, 255],
  enemy_gale_sparrow: [150, 200, 220, 255],
  enemy_ember_fox: [236, 120, 60, 255],
  enemy_dew_frog: [90, 170, 210, 255],
  enemy_forest_wolf: [130, 120, 110, 255],
  enemy_bramble_boar: [140, 100, 70, 255],
  enemy_old_treant: [100, 84, 60, 255],
  enemy_rock_beetle: [120, 112, 104, 255],
  enemy_cliff_hawk: [170, 190, 210, 255],
  enemy_lava_newt: [220, 90, 50, 255],
  enemy_snow_goat: [200, 220, 235, 255],
  enemy_ore_golem: [110, 100, 120, 255],
  enemy_magma_drake: [200, 60, 40, 255],
  enemy_stone_sentinel: [150, 150, 140, 255],
  enemy_rune_wisp: [150, 200, 240, 255],
  enemy_tide_wraith: [70, 120, 190, 255],
  enemy_ember_idol: [210, 110, 60, 255],
  enemy_ancient_guardian: [130, 120, 90, 255],
};

/** An enemy: a round body with two eyes and a frown; the treant is taller with a leafy crown. */
function drawEnemy(r: Raster, id: string) {
  const colour = ENEMY_COLOURS[id] ?? [150, 150, 150, 255];
  const w = r.width;
  const h = r.height;
  r.ellipse(w / 2, h * 0.94, w * 0.34, h * 0.04, [0, 0, 0, 60]);
  if (id === 'enemy_old_treant' || id === 'enemy_magma_drake' || id === 'enemy_ancient_guardian') {
    r.roundRect(w * 0.3, h * 0.3, w * 0.4, h * 0.62, 24, colour);
    r.ellipse(w * 0.5, h * 0.2, w * 0.36, h * 0.16, [84, 150, 84, 255]);
  } else r.ellipse(w / 2, h * 0.58, w * 0.32, h * 0.32, colour);
  for (const dx of [-0.1, 0.1]) {
    r.ellipse(w * (0.5 + dx), h * 0.5, w * 0.05, w * 0.05, [255, 255, 255, 255]);
    r.ellipse(w * (0.5 + dx), h * 0.5, w * 0.022, w * 0.022, [30, 30, 40, 255]);
  }
  r.rect(w * 0.44, h * 0.62, w * 0.12, h * 0.014, [40, 30, 30, 255]);
}

/** The forest backdrop: sky, far hills, a trail. */
function drawForestBackdrop(r: Raster, top: Rgba = [170, 214, 200, 255], hill: Rgba = [60, 120, 70, 255]) {
  const w = r.width;
  const h = r.height;
  r.gradient(top, [88, 150, 96, 255]);
  for (let i = 0; i < 9; i += 1) r.ellipse(w * (0.06 + i * 0.12), h * 0.56, w * 0.07, h * 0.2, hill);
  r.rect(0, h * 0.7, w, h * 0.3, [96, 140, 76, 255]);
  r.rect(0, h * 0.82, w, h * 0.06, [196, 170, 120, 255]);
}

/** A padlock: the plaza marks an Area that is not open yet with it. */
function drawLock(r: Raster) {
  const iron: Rgba = [96, 96, 112, 255];
  r.roundRect(r.width * 0.3, r.height * 0.12, r.width * 0.4, r.height * 0.5, 22, iron);
  r.roundRect(r.width * 0.4, r.height * 0.22, r.width * 0.2, r.height * 0.4, 10, CLEAR);
  r.roundRect(r.width * 0.2, r.height * 0.45, r.width * 0.6, r.height * 0.42, 14, [244, 196, 80, 255]);
  r.ellipse(r.width / 2, r.height * 0.62, 8, 8, iron);
}

/** Silent MPEG-1 Layer III, mono 44.1 kHz 128 kbps: zeroed side info decodes as silence. */
export function silentMp3(frames = 10): Buffer {
  const frame = Buffer.alloc(417);
  frame.set([0xff, 0xfb, 0x90, 0xc0]);
  return Buffer.concat(Array.from({ length: frames }, () => frame));
}

function render(
  section: ManifestSection,
  id: string,
  key: string,
  size: { width: number; height: number },
  frames: number,
): Buffer {
  const r = new Raster(size.width, size.height);
  r.rect(0, 0, r.width, r.height, CLEAR);
  const colour = PIG_COLOURS[id] ?? colourFor(id);
  if (id.startsWith('chr_')) drawCharacter(r, key);
  else if (id === 'ui_icon_lock') drawLock(r);
  else if (id.startsWith('scn_')) drawScenery(r, id);
  else if (id.startsWith('skin_')) drawSkinPlot(r, id);
  else if (id.startsWith('crop_')) drawCrop(r, id);
  else if (id.startsWith('enemy_')) drawEnemy(r, id);
  else if (id === 'bg_adventure_forest') drawForestBackdrop(r);
  else if (id === 'bg_adventure_mountain') drawForestBackdrop(r, [196, 180, 170, 255], [120, 110, 120, 255]);
  else if (id === 'bg_adventure_ruins') drawForestBackdrop(r, [180, 170, 200, 255], [110, 120, 110, 255]);
  else if (id.startsWith('flower_')) drawFlower(r, id);
  else if (id === 'plot_cloud' || id === 'bg_cloud' || id === 'bld_cloud_spring' || id === 'bld_cauldron') drawCloudScenery(r, id);
  else if (id.startsWith('plot_')) drawPlot(r, id);
  else if (id.startsWith('fish_') || id.startsWith('ui_item_fish_')) drawFish(r, id.replace('ui_item_fish_', 'fish_'));
  else if (id === 'bg_aquarium' || id.startsWith('bld_fish_')) drawAquariumScenery(r, id);
  else if (id.startsWith('bld_')) drawGardenBuilding(r, id);
  else if (section === 'pigs') drawPig(r, colour, key === 'sleep');
  else if (section === 'fx') drawFx(r, colour, frames);
  else if (section === 'environment') drawEnvironment(r, id);
  else if (section === 'ui') drawUi(r, colour);
  else if (key === 'shadow')
    r.ellipse(r.width / 2, r.height * 0.9, r.width * 0.45, r.height * 0.08, [0, 0, 0, 80]);
  else
    drawStructure(
      r,
      section === 'props' && key !== 'asset'
        ? shade(colour, { empty: 0.6, half: 0.8 }[key] ?? 1)
        : colour,
    );
  return r.toPng();
}

export function makePlaceholders(manifest: AssetManifest, root = ASSETS_DIR): string[] {
  const written: string[] = [];
  for (const section of MANIFEST_SECTIONS) {
    for (const row of manifest[section]) {
      if (row.status !== 'placeholder') continue;
      const r = row as Record<string, unknown>;
      const files: [string, string][] = [];
      if (typeof r.asset === 'string') files.push(['asset', r.asset]);
      if (typeof r.sleepAsset === 'string') files.push(['sleep', r.sleepAsset]);
      if (typeof r.wakeAsset === 'string') files.push(['wake', r.wakeAsset]);
      if (typeof r.shadow === 'string') files.push(['shadow', r.shadow]);
      if (typeof r.assetFlip === 'string') files.push(['flip', r.assetFlip]);
      if (r.states && typeof r.states === 'object')
        files.push(...(Object.entries(r.states) as [string, string][]));
      // A backdrop's seasonal pictures (the lobby's island); props and buildings get theirs from the art scripts only.
      if (section === 'environment' && r.seasons && typeof r.seasons === 'object')
        files.push(...(Object.entries(r.seasons) as [string, string][]));
      for (const [key, path] of files) {
        const out = join(root, path);
        mkdirSync(dirname(out), { recursive: true });
        if (path.endsWith('.mp3')) {
          writeFileSync(out, silentMp3());
        } else if (path.endsWith('.png')) {
          const frames =
            section === 'fx' ? ((row as AssetManifest['fx'][number]).frames?.count ?? 1) : 1;
          // A backdrop's seasonal pictures have the canvas of the picture they stand in for.
          const size = section === 'environment' ? placeholderSize(section, row, 'asset', row.asset as string) : placeholderSize(section, row, key, path);
          writeFileSync(
            out,
            render(section, row.id, key, size, frames),
          );
        } else {
          continue; // .ogg/.json placeholders are not generated; assets:check reports them
        }
        written.push(path);
      }
    }
  }
  return written;
}

const isMain = process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/make-placeholders.ts');
if (isMain) {
  const parsed = parseManifest(
    JSON.parse(readFileSync(join(ASSETS_DIR, 'manifest/assets.json'), 'utf8')),
  );
  if (!parsed.ok) {
    console.error(parsed.message);
    process.exit(1);
  }
  console.log(`${makePlaceholders(parsed.manifest).length} placeholder files written`);
}
