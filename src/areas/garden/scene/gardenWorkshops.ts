// The mill, the composter and the sprinkler of the Garden: their pictures (by skin and level), counters, name bubbles and contact shadows.
// They stand on spots painted for them, so when the window is not 16:9 and the backdrop grows, they move with it (`place`).
// Draws and reports clicks; GardenScene decides what they do.
import * as Phaser from 'phaser';
import type { WorldRect } from '../../../systems/layout/camera';
import { skinBuildingArt } from '../../../core/config/plotSkins';
import { vi } from '../../../i18n/vi';
import { FALLBACK_PROP_KEY, textureKey } from '../../../ui/world/keys';
import type { Plate } from '../../../ui/world/env/envKit';
import { CountPill } from '../../../ui/world/countPill';
import { NameTip } from '../../../ui/world/nameTip';
import { SPRINKLER_ART } from '../logic/art';
import { GB, type BuildingId } from '../logic/config/content';
import type { SceneState, WorkshopView } from '../logic/derived';
import { gardenBuildingTint, shadeBuildings, themeBuildings } from './gardenSkin';
import { GARDEN_DESIGN, GARDEN_VIEW } from './gardenView';

type Img = Phaser.GameObjects.Image;
export type Place = BuildingId | 'sprinkler';

export interface WorkshopDeps {
  /** An image of fixed art (re-pointed by the scene when its texture arrives late). */
  fixed: (x: number, y: number, id: string) => Img;
  paused: () => boolean;
  reduceMotion: () => boolean;
  onPick: (place: Place) => void;
}

interface Workshop {
  img: Img;
  badge: CountPill;
  scale: number;
  /** Its foot in a 16:9 window (design px). */
  home: { x: number; y: number };
}

export class GardenWorkshops {
  private readonly list = new Map<Place, Workshop>();
  /** The plain art of each building, to theme by skin (decision 056). */
  private readonly plain = new Map<Place, string>([['mill', GB.buildings.mill.art], ['composter', GB.buildings.composter.art]]);
  private readonly tip: NameTip;

  constructor(private readonly scene: Phaser.Scene, private readonly d: WorkshopDeps) {
    const v = GARDEN_VIEW;
    this.tip = new NameTip(scene, v.depth.badge - 1);
    // No shop stall: it opens from the right-hand menu (decision 057).
    this.make('mill', GB.buildings.mill.art, v.mill, vi.garden.mill);
    this.make('composter', GB.buildings.composter.art, v.composter, vi.garden.composter);
    this.make('sprinkler', SPRINKLER_ART, v.sprinkler, vi.garden.sprinkler);
  }

  image(id: Place): Img {
    return this.list.get(id)!.img;
  }

  /** The counters and the name bubble as they stand now: the night does not dim them. */
  plates(): (() => Plate | null)[] {
    return [this.tip.plate, ...[...this.list.values()].map((w) => w.badge.plate)];
  }

  images(): Img[] {
    return [...this.list.values()].map((w) => w.img);
  }

  private make(id: Place, art: string, at: { x: number; y: number; scale: number }, name: string) {
    const v = GARDEN_VIEW;
    const img = this.d.fixed(at.x, at.y, art).setOrigin(0.5, 1).setScale(at.scale).setDepth(v.depth.building + at.y * 0.01);
    img.setInteractive({ useHandCursor: true, pixelPerfect: true, alphaTolerance: 20 });
    img.on(Phaser.Input.Events.POINTER_DOWN, () => !this.d.paused() && this.d.onPick(id));
    const swell = (on: boolean) => {
      this.scene.tweens.killTweensOf(img);
      const base = this.list.get(id)?.scale ?? at.scale;
      const scale = on ? base * v.hover.swell : base;
      if (this.d.reduceMotion()) img.setScale(scale);
      else this.scene.tweens.add({ targets: img, scale, duration: v.hover.ms, ease: 'Quad.easeOut' });
    };
    img.on(Phaser.Input.Events.POINTER_OVER, () => {
      if (this.d.paused()) return;
      swell(true);
      this.tip.show(name, img.x, img.y - img.displayHeight);
    });
    img.on(Phaser.Input.Events.POINTER_OUT, () => {
      swell(false);
      this.tip.hide();
    });
    const badge = new CountPill(this.scene, v.depth.badge, v.badge);
    this.list.set(id, { img, badge, scale: at.scale, home: { x: at.x, y: at.y } });
  }

  /** The pictures for the zone's skin and the levels, and the counters. */
  draw(state: SceneState, skin: string | null) {
    themeBuildings(this.scene.textures, this.list, this.plain, skin);
    this.drawSprinkler(state.sprinkler, skin);
    this.setWorkshop('mill', state.mill);
    this.setWorkshop('composter', state.composter);
  }

  /** Stands everything on the lawn painted for it: the backdrop grows round the middle of the frame. Never out of the window. */
  place(backdrop: Img, view: WorldRect) {
    const k = backdrop.displayHeight / GARDEN_DESIGN.height;
    const { width, height } = GARDEN_DESIGN;
    for (const { img, badge, home } of this.list.values()) {
      const half = (img.width * img.scaleX) / 2.4;
      const x = width / 2 + (home.x - width / 2) * k;
      img.setPosition(Math.min(view.x + view.width - half, Math.max(view.x + half, x)), height / 2 + (home.y - height / 2) * k);
      badge.moveTo(img.x + img.displayWidth * 0.36, img.y - img.displayHeight * 0.86);
    }
    shadeBuildings(this.list.values());
  }

  /** The sprinkler's look for its level: its own art when painted, else the base art a little bigger per level. */
  private drawSprinkler(level: number, skin: string | null) {
    const s = this.list.get('sprinkler')!;
    const v = GARDEN_VIEW;
    const key = (id: string) => (this.scene.textures.exists(textureKey(id)) ? textureKey(id) : FALLBACK_PROP_KEY);
    const own = `${SPRINKLER_ART}_l${level}`;
    const themed = skinBuildingArt(SPRINKLER_ART, skin, 'garden');
    const painted = themed === SPRINKLER_ART && level >= 2 && this.scene.textures.exists(textureKey(own));
    s.img.setTexture(key(painted ? own : themed)).setTint(gardenBuildingTint(level > 0));
    s.home.x = v.sprinkler.x - (painted || themed !== SPRINKLER_ART ? v.sprinklerTierInset : 0);
    s.home.y = v.sprinkler.y + (themed !== SPRINKLER_ART ? v.sprinklerSkinDrop : 0);
    s.scale = v.sprinkler.scale * (painted ? 1 : 1 + Math.max(0, level - 1) * v.sprinklerGrow);
    if (!this.scene.tweens.isTweening(s.img)) s.img.setScale(s.scale);
  }

  private setWorkshop(id: BuildingId, view: WorkshopView) {
    const w = this.list.get(id)!;
    w.img.setTint(gardenBuildingTint(view.built));
    const text = view.ready > 0 ? `✓ ${view.ready}` : view.busy ? '…' : '';
    w.badge.draw(text, view.ready > 0 ? GARDEN_VIEW.badge.readyBackground : GARDEN_VIEW.badge.background);
  }
}
