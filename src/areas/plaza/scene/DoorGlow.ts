// A hovered door (update 1.1, S5): light runs along the building's own outline and lies softly behind it; no bubble, no words. The
// light swells in, breathes while the pointer stays, and fades out. A closed door gets a cool, thin line.
import * as Phaser from 'phaser';
import { SOFT_GLOW, ensureSoftTextures } from '../../../ui/world/softTextures';

const LOOK = { open: { color: 0xffd23f, halo: 0xffd873, rim: 9, haloAlpha: 0.22 }, closed: { color: 0xd7dcf2, halo: 0xb9c3ea, rim: 2, haloAlpha: 0.16 } } as const;
const IN_PER_MS = 1 / 200;
const OUT_PER_MS = 1 / 240;
const BREATH_MS = 1900;

interface Lit {
  img: Phaser.GameObjects.Image;
  rim: Phaser.FX.Glow | null;
  halo: Phaser.GameObjects.Image;
  look: (typeof LOOK)[keyof typeof LOOK];
  level: number;
  on: boolean;
  time: number;
}

export class DoorGlow {
  private readonly lit = new Map<string, Lit>();

  constructor(private readonly scene: Phaser.Scene) {
    ensureSoftTextures(scene);
  }

  /** Light this door only; null = none. */
  show(door: string | null, img?: Phaser.GameObjects.Image, open = true) {
    for (const [id, l] of this.lit) l.on = id === door;
    if (!door || !img || this.lit.has(door)) return;
    const look = open ? LOOK.open : LOOK.closed;
    img.preFX?.setPadding(28);
    const rim = img.preFX?.addGlow(look.color, 0, 0, false, 0.1, 20) ?? null;
    const b = img.getBounds();
    const halo = this.scene.add.image(b.centerX, b.centerY, SOFT_GLOW).setTint(look.halo).setBlendMode(Phaser.BlendModes.ADD)
      .setDisplaySize(b.width * 1.45, b.height * 1.5).setDepth(img.depth - 0.02).setAlpha(0);
    this.lit.set(door, { img, rim, halo, look, level: 0, on: true, time: 0 });
  }

  update(dtMs: number, calm: boolean) {
    for (const [id, l] of this.lit) {
      l.level = Math.max(0, Math.min(1, l.level + (l.on ? dtMs * IN_PER_MS : -dtMs * OUT_PER_MS)));
      if (l.level === 0 && !l.on) {
        this.drop(id, l);
        continue;
      }
      l.time += dtMs;
      const eased = l.level * l.level * (3 - 2 * l.level);
      const breath = calm ? 1 : 0.88 + 0.12 * Math.cos((l.time / BREATH_MS) * Math.PI * 2);
      if (l.rim) l.rim.outerStrength = l.look.rim * eased * breath;
      l.halo.setAlpha(l.look.haloAlpha * eased * breath);
    }
  }

  private drop(id: string, l: Lit) {
    l.img.preFX?.clear();
    l.halo.destroy();
    this.lit.delete(id);
  }

  destroy() {
    for (const [id, l] of this.lit) this.drop(id, l);
  }
}
