// The plaza on screen (spec §3.1, decision 025): a painted sky island with the five doors. No character walks here: a
// click on a door (its building or its name plank) goes in; hovering one lights its outline (DoorGlow);
// a closed one says shortly why. Draws only — the doors' state and the trip to an Area come from the app through WorldHost, so the
// scene never reaches the store or another Area. What moves by itself lives in PlazaAmbient and PlazaSea; light, weather and
// wind are the environment kit's (ui/world/env), the season's art PlazaSeason's.
import * as Phaser from 'phaser';
import type { PlazaLayout, PlazaPlacement } from '../../../../content/schemas/plaza/layout';
import type { AssetRegistry } from '../../../core/assets/registry';
import { followContactShadow } from '../../../ui/world/contactShadow';
import { EnvKit } from '../../../ui/world/env/envKit';
import type { WorldHost } from '../../../ui/world/host';
import { FALLBACK_PROP_KEY, textureKey } from '../../../ui/world/keys';
import { ensureSoftTextures } from '../../../ui/world/softTextures';
import { areaIconId } from '../logic/art';
import { stationDoorId, type PortalView } from '../logic/portals';
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { DoorGlow } from './DoorGlow';
import { paintGround } from './GroundPainter';
import { PlazaAmbient, type DrawnPlacement } from './PlazaAmbient';
import { plazaCamera } from './plazaCamera';
import { PlazaSea } from './PlazaSea';
import { PlazaSeason } from './PlazaSeason';
import { dressPlaza } from './plazaEnv';
import { PLAZA_VIEW } from './plazaView';

export const PLAZA_SCENE_KEY = 'plaza';
const LOCK_ICON = 'ui_icon_lock';

export interface PlazaDeps {
  layout: PlazaLayout;
  assets: AssetRegistry;
  host: WorldHost;
  /** The doors now (a new object when something about them changed). */
  portals: () => ReadonlyMap<string, PortalView>;
  /** The scene is drawn (every texture loaded): the HUD may lead into an Area from now on. */
  ready: () => void;
}

type Pointed = (pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => void;

export class PlazaScene extends Phaser.Scene {
  private ambient!: PlazaAmbient;
  private env!: EnvKit;
  private season!: PlazaSeason;
  private sea: PlazaSea | null = null;
  private glow!: DoorGlow;
  private readonly drawnAll: DrawnPlacement[] = [];
  private readonly doorArt = new Map<string, Phaser.GameObjects.Image>();
  private readonly doorShadows = new Map<string, { image: Phaser.GameObjects.Image; reach: number }>();
  private readonly doorBadges = new Map<string, Phaser.GameObjects.Image>();
  private shownPortals: ReadonlyMap<string, PortalView> | null = null;
  /** The door under the pointer, or null. */
  private hovered: string | null = null;
  /** The painted backdrop is shown (decision 024) instead of the code-painted ground. */
  private painted = false;

  constructor(private readonly deps: PlazaDeps) {
    super(PLAZA_SCENE_KEY);
  }

  create() {
    const { layout } = this.deps;
    this.fit();
    ensureSoftTextures(this);
    this.season = new PlazaSeason(this, this.deps.assets);
    this.glow = new DoorGlow(this);
    this.painted = this.showBackdrop();
    if (!this.painted) paintGround(this, layout);
    layout.placements.forEach((p) => this.drawPlacement(p));
    this.ambient = new PlazaAmbient(
      this,
      {
        layout,
        nameOf: (portal) => this.deps.portals().get(portal)?.name,
        iconOf: (portal) => this.areaIcon(portal),
        painted: this.painted,
        calm: () => this.deps.host.reduceMotion(),
        effects: () => this.deps.host.effects(),
      },
      this.drawnAll,
    );
    this.env = dressPlaza(this, this.deps.host, this.drawnAll);
    this.season.set(this.deps.host.env().season);
    const over: Pointed = (_p, obj) => this.hover(this.doorOf(obj));
    const out: Pointed = (_p, obj) => {
      if (this.doorOf(obj) === this.hovered) this.hover(null);
    };
    const down: Pointed = (_p, obj) => {
      const door = this.doorOf(obj);
      if (door && !this.deps.host.paused()) this.useDoor(door);
    };
    this.input.on(Phaser.Input.Events.GAMEOBJECT_OVER, over);
    this.input.on(Phaser.Input.Events.GAMEOBJECT_OUT, out);
    this.input.on(Phaser.Input.Events.GAMEOBJECT_DOWN, down);
    this.events.on(Phaser.Scenes.Events.WAKE, () => this.syncDoors(true));
    this.events.on(Phaser.Scenes.Events.SLEEP, () => this.hover(null));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.hover(null);
      this.ambient.destroy();
      this.env.destroy();
      this.sea?.destroy();
      this.glow.destroy();
    });
    this.syncDoors(true);
    this.deps.ready();
  }

  override update(_time: number, delta: number) {
    this.syncDoors();
    const { host } = this.deps;
    const calm = host.reduceMotion();
    this.ambient.update(delta);
    const env = host.env();
    this.ambient.setButterflies(env.season !== 'winter' && env.weather !== 'rainy' && env.weather !== 'snowy');
    this.season.set(env.season);
    this.env.update(delta);
    this.sea?.update(calm || host.effects() === 'off' ? 0 : delta, calm || host.effects() !== 'full' ? 0 : 1);
    this.glow.update(delta, calm);
  }

  /** The painting fills the window, now and on every resize (plazaCamera.ts). */
  private fit() {
    const { backdrop, designSize } = this.deps.layout;
    const art = backdrop?.at ?? { x: 0, y: 0, width: designSize.width, height: designSize.height };
    const apply = () => {
      const { zoom, view } = plazaCamera(this.scale.width, this.scale.height, art);
      this.cameras.main.setZoom(zoom).centerOn(view.x + view.width / 2, view.y + view.height / 2);
    };
    apply();
    this.scale.on(Phaser.Scale.Events.RESIZE, apply);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, apply));
  }

  /** Final art of `id` is loaded (not a placeholder of the manifest). */
  private hasArt(id: string): boolean {
    const entry = this.deps.assets.resolve(id);
    return entry !== undefined && entry.status !== 'placeholder' && this.textures.exists(textureKey(id));
  }

  /** The owner's painted island; past its sheet (a window wider than 21:9) its mirror image on either side, then flat colours. */
  private showBackdrop(): boolean {
    const b = this.deps.layout.backdrop;
    if (!b || !this.hasArt(b.art)) return false;
    const { width, height } = this.deps.layout.designSize;
    const far = width * PLAZA_VIEW.bleed;
    const band = (x: number, y: number, w: number, h: number, color: number) =>
      this.add.rectangle(x, y, w, h, color).setOrigin(0, 0).setDepth(PLAZA_VIEW.skyDepth);
    band(-far, -far, width + far * 2, far, b.above);
    band(-far, height, width + far * 2, far, b.below);
    band(-far, 0, far, height, b.sides);
    band(width, 0, far, height, b.sides);
    const at = b.at ?? { x: 0, y: 0, width, height };
    const sheets = [-1, 0, 1].map((side) =>
      this.add.image(at.x + side * at.width, at.y, textureKey(b.art)).setOrigin(0, 0).setDisplaySize(at.width, at.height).setFlipX(side !== 0).setDepth(PLAZA_VIEW.groundDepth));
    this.sea = b.at ? new PlazaSea(this, at, PLAZA_VIEW.groundDepth + 0.5) : null;
    this.season.track(b.art, (key) => {
      for (const s of sheets) s.setTexture(key).setDisplaySize(at.width, at.height);
      this.sea?.setSheet(key);
    });
    return true;
  }

  /** The art a placement shows: its own, or its fallback while its own is a placeholder. */
  private artOf(p: PlazaPlacement): string {
    return p.fallback && !this.hasArt(p.id) ? p.fallback : p.id;
  }

  /** The area icon on a door's plank (`ui_area_<area>`), once that art exists. */
  private areaIcon(portal: string): string | null {
    const area = this.deps.portals().get(portal)?.areaId;
    const id = area ? areaIconId(area) : null;
    return id && this.hasArt(id) ? textureKey(id) : null;
  }

  private drawPlacement(p: PlazaPlacement) {
    if (p.visible === false || (p.paintedGround && this.painted)) return;
    const { layout } = this.deps;
    const { width, height } = layout.designSize;
    const art = this.artOf(p);
    const key = textureKey(art);
    const img = this.add
      .image(p.x * width, p.y * height, this.textures.exists(key) ? key : FALLBACK_PROP_KEY)
      .setOrigin(p.originX ?? 0.5, p.originY ?? 1);
    if (p.width || p.height) {
      const sy = p.height ? p.height / img.height : null;
      const sx = p.width ? p.width / img.width : (sy ?? 1);
      img.setScale(sx, sy ?? sx);
    }
    if (art !== p.id) img.setScale(img.scaleX * (PLAZA_VIEW.fallbackScale[art] ?? 1), img.scaleY * (PLAZA_VIEW.fallbackScale[art] ?? 1));
    // Seasonal files have the same canvas: size, hit area and shadow stay.
    this.season.track(art, (k) => void img.setTexture(this.textures.exists(k) ? k : FALLBACK_PROP_KEY));
    img.setFlipX(p.flipX ?? false).setAngle(p.rotation ?? 0);
    img.setDepth(p.y * height);
    if (p.sign) img.setDepth(Math.max(img.depth, (this.doorArt.get(p.sign)?.depth ?? 0) + 0.5)); // a plank is never cut by its building
    const reach = PLAZA_VIEW.contact.reach[art];
    if (reach !== undefined && this.hasArt(art)) {
      const shadow = this.add.image(img.x, img.y, FALLBACK_PROP_KEY).setDepth(img.depth - 0.01).setFlipX(img.flipX).setAngle(img.angle);
      followContactShadow(shadow, img, reach, PLAZA_VIEW.contact.tint);
      if (p.portal) this.doorShadows.set(p.portal, { image: shadow, reach });
    }
    const bounds = img.getBounds();
    this.drawnAll.push({ p, art, img, bounds });
    // A door's name plank leads in too.
    const door = p.portal ?? (p.station ? stationDoorId(p.station) : undefined) ?? p.sign;
    if (!door) return;
    img.setInteractive({ useHandCursor: true, pixelPerfect: true, alphaTolerance: PLAZA_VIEW.hitAlpha });
    img.setData(PLAZA_VIEW.doorData, door);
    if (p.sign) return;
    img.setData(PLAZA_VIEW.baseScaleData, { x: img.scaleX, y: img.scaleY });
    this.doorArt.set(door, img);
    const lockKey = this.textures.exists(LOCK_ICON) ? LOCK_ICON : FALLBACK_PROP_KEY;
    this.doorBadges.set(
      door,
      this.add
        .image(bounds.x + bounds.width / 2, bounds.y + bounds.height * PLAZA_VIEW.lock.at, lockKey)
        .setDisplaySize(PLAZA_VIEW.lock.size, PLAZA_VIEW.lock.size)
        .setDepth(img.depth + 1)
        .setVisible(false),
    );
  }

  /** Doors look as their Areas are: closed ones dimmed with a padlock, open ones bright. */
  private syncDoors(force = false) {
    const views = this.deps.portals();
    if (!force && views === this.shownPortals) return;
    this.shownPortals = views;
    for (const [portal, img] of this.doorArt) {
      const open = views.get(portal)?.status === 'open';
      img.setTint(open ? 0xffffff : PLAZA_VIEW.closedTint);
      this.doorBadges.get(portal)?.setVisible(!open);
    }
    if (this.hovered) this.showReason(this.hovered);
  }

  private doorOf(obj: Phaser.GameObjects.GameObject): string | null {
    const door: unknown = obj.getData(PLAZA_VIEW.doorData);
    return typeof door === 'string' ? door : null;
  }

  /** The pointer is over a door (or left it): the building's outline lights up, it swells a little, its plank bounces. */
  private hover(door: string | null) {
    if (door === this.hovered) return;
    this.swell(this.hovered, false);
    this.hovered = door;
    this.swell(door, !this.deps.host.reduceMotion());
    this.ambient?.setNear(door);
    this.glow.show(door, door ? this.doorArt.get(door) : undefined, door !== null && this.isOpen(door));
    this.showReason(door);
  }

  private swell(door: string | null, on: boolean) {
    const img = door ? this.doorArt.get(door) : undefined;
    if (!img) return;
    const base = img.getData(PLAZA_VIEW.baseScaleData) as { x: number; y: number };
    const k = on ? PLAZA_VIEW.hover.swell : 1;
    const shadow = door ? this.doorShadows.get(door) : undefined;
    this.tweens.killTweensOf(img);
    this.tweens.add({
      targets: img,
      scaleX: base.x * k,
      scaleY: base.y * k,
      duration: PLAZA_VIEW.hover.ms,
      ease: 'Sine.easeOut',
      onUpdate: () => {
        if (shadow) followContactShadow(shadow.image, img, shadow.reach, PLAZA_VIEW.contact.tint);
      },
    });
  }

  private isOpen(door: string): boolean {
    return this.deps.portals().get(door)?.status === 'open';
  }

  /** A closed door says in one line why; an open one says nothing (its glow is enough). */
  private showReason(door: string | null) {
    const view = door ? this.deps.portals().get(door) : undefined;
    const img = door ? this.doorArt.get(door) : undefined;
    if (!view || !img || view.status === 'open') return this.deps.host.setPrompt(null);
    const cam = this.cameras.main;
    const anchor = { x: (img.x - cam.worldView.x) * cam.zoom, y: (img.getBounds().y - cam.worldView.y) * cam.zoom };
    const title = view.status === 'soon' ? vi.plaza.soon : (view.conditions.join(' · ') || t(vi.plaza.locked, { name: view.name }));
    this.deps.host.setPrompt({ control: null, title, lines: [], disabled: true, anchor });
  }

  private useDoor(portal: string) {
    const view = this.deps.portals().get(portal);
    if (view?.status !== 'open') {
      this.showReason(portal);
      return this.deps.host.denied();
    }
    this.hover(null);
    this.deps.host.go(view.areaId);
  }
}
