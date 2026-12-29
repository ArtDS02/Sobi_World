// The marks drawn over a group on the map (decision 045): the Zzz of a sleeping one and the corruption of a strong one, art from batch
// adventure-15-coast-foes laid over the group's own picture; and its name seen up close.
import { FOE_FONT_FAMILY, GAME_FONT_FAMILY } from '../../../ui/gameFont';
import * as Phaser from 'phaser';
import { textureKey } from '../../../ui/world/keys';

/** The Zzz over a sleeping group: its art (`fx_sleep_zzz`) when the manifest has it, else drawn letters. */
export function sleepMark(scene: Phaser.Scene, t: number): Phaser.GameObjects.Image | Phaser.GameObjects.Text {
  const k = textureKey('fx_sleep_zzz');
  if (scene.textures.exists(k)) return scene.add.image(0, 0, k).setOrigin(0.5, 1).setDisplaySize(t * 0.9, t * 0.8);
  return scene.add.text(0, 0, 'z Z', { fontFamily: GAME_FONT_FAMILY, fontSize: '18px', fontStyle: 'bold', color: '#e8f0ff', stroke: '#3a4a7a', strokeThickness: 4 }).setOrigin(0.5, 1);
}

/** The glint over an unopened chest, shown at 0 alpha until the party is near (the map renderer sets its alpha). */
export const chestSparkle = (scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Text =>
  scene.add.text(x, y, '✦', { fontFamily: GAME_FONT_FAMILY, fontSize: '22px', color: '#fff6a0' }).setOrigin(0.5).setDepth(99999).setAlpha(0);

export interface CorruptionMarks {
  veins: Phaser.GameObjects.Image | null;
  spikes: Phaser.GameObjects.Image[];
}
/** The pale veins darkened so they read on light grass and sand. */
export const VEINS_TINT = 0x9a58d6;
export const NO_MARKS: CorruptionMarks = { veins: null, spikes: [] };

/**
 * A group's corruption marks over its own picture (decision 045 §8): from 3 the violet veins spread on the ground under it, from 4 a
 * crystal cluster grows behind it, at 5 a second one in front. Missing art = no marks (the tint and the dark glow still tell).
 */
export function corruptionMarks(scene: Phaser.Scene, corruption: number, height: number, ratio: number): CorruptionMarks {
  const veinsKey = textureKey('fx_corrupt_veins');
  const spikesKey = textureKey('fx_corrupt_spikes');
  const veins = corruption >= 3 && scene.textures.exists(veinsKey) ? scene.add.image(0, 0, veinsKey).setDisplaySize(height * ratio * 1.25, height * 0.42).setTint(VEINS_TINT).setAlpha(0.85) : null;
  const spikes: Phaser.GameObjects.Image[] = [];
  if (corruption >= 4 && scene.textures.exists(spikesKey)) {
    spikes.push(scene.add.image(0, 0, spikesKey).setOrigin(0.5, 1).setDisplaySize(height * 0.5, height * 0.5));
    if (corruption >= 5) spikes.push(scene.add.image(0, 0, spikesKey).setOrigin(0.5, 1).setDisplaySize(height * 0.32, height * 0.32).setFlipX(true));
  }
  return { veins, spikes };
}

/** Moves a group's marks with it: the veins pulse with its dark glow, the spikes stand behind its back, the second at its front foot (`face`: the way it looks). */
export function placeMarks(marks: CorruptionMarks, at: { x: number; y: number }, width: number, pulse: number, face: 'left' | 'right' = 'left') {
  const back = face === 'left' ? 1 : -1;
  const { veins, spikes } = marks;
  veins?.setPosition(at.x, at.y + 4).setAlpha(0.7 + 0.15 * pulse);
  spikes[0]?.setPosition(at.x + back * width * 0.36, at.y + 2);
  spikes[1]?.setPosition(at.x - back * width * 0.32, at.y + 8);
  if (veins && veins.depth !== at.y - 1.5) veins.setDepth(at.y - 1.5);
  if (spikes[0] && spikes[0].depth !== at.y - 0.5) spikes[0].setDepth(at.y - 0.5);
  if (spikes[1] && spikes[1].depth !== at.y + 0.5) spikes[1].setDepth(at.y + 0.5);
}

/** The exploration HUD's dark glass (token A of explore-hud-minimal, `--xhud-glass-strong` / `--xhud-rim` / `--xhud-ink`). */
const GLASS = { fill: 0x1c1624, alpha: 0.78, rim: 0xffecc8, rimAlpha: 0.22, ink: '#fff3dc' } as const;

// The review pack owns the optional cached glass textures and removes them on leave.
// Padding keeps the thin rim inside the texture. Text and badges stay at native resolution.
function glass(scene: Phaser.Scene, x: number, y: number, w: number, h: number, r: number, keyOf?: (name: string) => string) {
  const key = keyOf?.(`label-glass-${w}-${h}-${r}`);
  if (!key || !scene.textures.exists(key)) {
    const g = scene.make.graphics({}, false).fillStyle(GLASS.fill, GLASS.alpha).lineStyle(1, GLASS.rim, GLASS.rimAlpha);
    if (!key) return scene.add.existing(g.fillRoundedRect(x, y, w, h, r).strokeRoundedRect(x, y, w, h, r));
    g.fillRoundedRect(1, 1, w, h, r).strokeRoundedRect(1, 1, w, h, r);
    g.setScale(2).generateTexture(key, 2 * (w + 2), 2 * (h + 2));
    g.destroy();
  }
  return scene.add.image(x - 1, y - 1, key).setOrigin(0).setScale(0.5);
}

/** The name of a group seen up close, on the HUD's dark glass (origin at the bottom centre). Clear until the party comes near: `fadeLabel`. */
export function foeLabel(scene: Phaser.Scene, name: string, keyOf?: (name: string) => string): Phaser.GameObjects.Container {
  // Measure a tall Vietnamese accent and a long descender so the canvas keeps room for both.
  const text = scene.add.text(0, -15, name, { fontFamily: FOE_FONT_FAMILY, fontSize: '17px', testString: '\u1eaeg', padding: { x: 3, y: 1 }, color: GLASS.ink }).setOrigin(0.5, 0.5);
  const w = Math.ceil(text.width) + 22;
  const h = Math.max(26, Math.ceil(text.height) + 4);
  return scene.add.container(0, 0, [glass(scene, -w / 2, -15 - h / 2, w, h, 12, keyOf), text]).setDepth(99998).setAlpha(0).setVisible(false);
}

/** Time constant (ms) of a name fading in and out. */
const NAME_FADE_MS = 160;

/** One frame of a name: it fades in while `on` and out after, and is not drawn once clear. */
export function fadeLabel(label: { alpha: number; setAlpha(a: number): unknown; visible: boolean; setVisible(on: boolean): unknown }, on: boolean, dtMs: number, still: boolean) {
  const to = on ? 1 : 0;
  const k = still ? 1 : 1 - Math.exp(-Math.min(dtMs, 100) / NAME_FADE_MS);
  const a = Math.abs(to - label.alpha) < 0.02 ? to : label.alpha + (to - label.alpha) * k;
  if (a !== label.alpha) label.setAlpha(a);
  if (label.visible !== a > 0) label.setVisible(a > 0);
}
