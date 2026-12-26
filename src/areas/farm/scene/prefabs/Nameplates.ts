// Pig name plates (U05, update 1.1): only the pig under the pointer and the selected one carry their name, above everything so a crowd
// never covers it. Texts are made once per plate and reused; layoutNameplates keeps the two apart.
import * as Phaser from 'phaser';
import { FARM_VIEW } from '../config/farmView';
import { layoutNameplates, type PlateRequest } from '../view/nameplateLayout';

/** Where a pig's plate hangs right now; null while it has no position or is leaving. */
export interface PlateAnchor {
  x: number;
  feetY: number;
  alpha: number;
}

const FADE_PER_MS = 1 / 140;

export class Nameplates {
  private names: ReadonlyMap<string, string> = new Map();
  private readonly shown = new Map<string, Phaser.GameObjects.Text>();
  private readonly spare: Phaser.GameObjects.Text[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  /** The pigs' current names. */
  sync(names: ReadonlyMap<string, string>) {
    this.names = names;
  }

  /** Every frame: `wanted` pigs show their name (fades in and out), each under its feet. */
  update(wanted: ReadonlySet<string>, anchorOf: (id: string) => PlateAnchor | null, dtMs: number) {
    const n = FARM_VIEW.NAMEPLATE;
    for (const id of wanted) if (this.names.has(id) && !this.shown.has(id)) this.shown.set(id, this.take());
    const requests: PlateRequest[] = [];
    for (const [id, text] of this.shown) {
      const at = anchorOf(id);
      const name = this.names.get(id);
      const on = wanted.has(id) && at !== null && name !== undefined;
      text.setAlpha(Math.max(0, Math.min(1, text.alpha + (on ? dtMs : -dtMs) * FADE_PER_MS)));
      if (!at || !name || text.alpha <= 0) {
        this.shown.delete(id);
        this.spare.push(text.setVisible(false).setAlpha(0));
        continue;
      }
      if (text.text !== name) text.setText(name);
      requests.push({ id, x: at.x, y: at.feetY + n.gapPx, w: text.width, h: text.height });
    }
    for (const [id, place] of layoutNameplates(requests, n.rowGapPx, n.maxShift)) this.shown.get(id)!.setPosition(place.x, place.y);
  }

  private take(): Phaser.GameObjects.Text {
    const n = FARM_VIEW.NAMEPLATE;
    return (this.spare.pop() ?? this.scene.add
      .text(0, 0, '', {
        color: n.color,
        stroke: n.stroke,
        strokeThickness: n.strokePx,
        fontSize: `${n.fontPx}px`,
        fontFamily: FARM_VIEW.LABEL.fontFamily,
        fontStyle: 'bold',
        padding: { x: n.padX, y: n.padY },
        shadow: { offsetX: n.shadow.x, offsetY: n.shadow.y, color: n.shadow.color, blur: n.shadow.blur, fill: true },
      })
      .setOrigin(0.5, 0)
      .setDepth(FARM_VIEW.OVERLAY_DEPTH - 2))
      .setVisible(true).setAlpha(0.01);
  }

  destroy() {
    for (const t of [...this.shown.values(), ...this.spare]) t.destroy();
    this.shown.clear();
    this.spare.length = 0;
  }
}
