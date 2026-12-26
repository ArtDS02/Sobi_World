// The notice over a cloud tier that is not open yet: what opens it. The tier's name and the arrows are the HUD's pill (ui/cloudUi.ts).
import * as Phaser from 'phaser';
import { formatInt, t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { CB, PLOTS_PER_TIER } from '../logic/config/content';
import { CLOUD_VIEW, plotCentre, plotIndex } from './cloudView';

export class CloudTierNote {
  private readonly note: Phaser.GameObjects.Text;

  /** `field` is the container of the plots: the notice moves with them. */
  constructor(scene: Phaser.Scene, field: Phaser.GameObjects.Container, paused: () => boolean, onClick: () => void) {
    const v = CLOUD_VIEW;
    const lt = v.lockedText;
    const centre = plotCentre(Math.floor(PLOTS_PER_TIER / 2));
    this.note = scene.add
      .text(centre.x, centre.y, '', { fontFamily: v.label.fontFamily, fontSize: `${lt.fontPx}px`, color: lt.color, backgroundColor: lt.background, padding: { x: 18, y: 8 }, align: 'center' })
      .setOrigin(0.5)
      .setVisible(false)
      .setInteractive({ useHandCursor: true });
    field.add(this.note);
    this.note.on(Phaser.Input.Events.POINTER_DOWN, () => !paused() && onClick());
  }

  /** Shown while `tier` (0-based) is beyond the `owned` plots. */
  draw(tier: number, owned: number) {
    const step = plotIndex(tier, 0) >= owned ? CB.plotExpansions.find((e) => e.plots === (tier + 1) * PLOTS_PER_TIER) : undefined;
    this.note.setVisible(Boolean(step));
    if (step) this.note.setText(t(vi.cloud.tierLocked, { n: tier + 1, level: step.level ?? 1, gold: `${formatInt(step.price)} ${vi.cloud.coins}` }));
  }
}
