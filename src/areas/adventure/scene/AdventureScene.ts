// The Adventure on screen (spec §3): at the camp and in a battle, the zone's picture behind the DOM screens; on a trip, the area itself —
// its ground, props, decorations and things dressed with depth (mapDepth.ts), the enemy groups standing and breathing, the ways
// out (open, or barred by the guardian; walking into an open one leads to the next area), and the party walking with the keys, the camera
// easing after them (decision 045, 046, 047). The scene reads a plain state from the UI and reports what the walker does (stops, touches
// a thing or a group in reach and presses the interact key, walks into an exit); it never reaches the store.
import * as Phaser from 'phaser';
import type { AreaVfx } from '../../../core/events';
import { inputVector, type Walkable } from '../../../systems/character';
import type { ControlInput } from '../../../ui/world/controlInput';
import { FALLBACK_PROP_KEY, textureKey } from '../../../ui/world/keys';
import { isLateArt } from '../../../ui/world/lateArt';
import { showArt, warmArena } from './arenaArt';
import { AB, MAPS, type AreaMap } from '../logic/config/content';
import { standingBodies } from '../logic/foeBody';
import { exitAt } from '../logic/ground';
import { distanceToThing, thingsOf, walkableOf } from '../logic/maps';
import { BATTLE_SCENE_KEY } from './battle/BattleScene';

export { BattleScene, manifestImages } from './battle/BattleScene';
export { registryArt } from './diorama/artKit';
export { dioramaFellBack } from './diorama/quality';
import { ADVENTURE_DESIGN, fitZoom } from './mapCamera';
import { coverUnder } from './coverUnder';
import { foeInReach } from './foeTouch';
import type { ArtFn } from './diorama/artKit';
import type { MapLook } from './mapLook';
import { RendererSwitch } from './rendererSwitch';
import { playMapVfx } from './mapVfx';
import { MarkSender } from './sceneMarks';
import type { AdventureSceneState, SceneReport } from './sceneState';
import { Walker } from './walker';
import { BattleAmbient, styleOfBackdrop } from './battleAmbient';

export const ADVENTURE_SCENE_KEY = 'adventure';
export { ADVENTURE_DESIGN };

export interface AdventureSceneDeps {
  read(): AdventureSceneState | null;
  report: SceneReport;
  input: Pick<ControlInput, 'held' | 'onPress'>;
  reduceMotion(): boolean;
  /** A panel of the shell covers the world (the walker stands still). */
  paused(): boolean;
  /** The url of a manifest image, for the art loaded only when needed (a painted area's background). */
  image?(id: string): { url: string } | null;
  /** The map's style and quality from the player's settings (absent: the classic 2D drawing always). */
  mapLook?(): MapLook;
  /** Pictures by id and state for the diorama (absent: the classic 2D drawing always). */
  art?: ArtFn;
}

const MOVE_EVERY_MS = 3000;
const REST_SAVE_MS = 600;
/** Frames an area has been drawn whole before the scene says so. */
const SETTLED_FRAMES = 3;

export class AdventureScene extends Phaser.Scene {
  private backdrop!: Phaser.GameObjects.Image;
  private backdropId = '';
  private ambient!: BattleAmbient;
  private walker!: Walker;
  private map: AreaMap | null = null;
  private mapRenderer!: RendererSwitch;
  private placeKey = '';
  private walk: { gates: string; ground: Walkable } | null = null;
  private focus: string | null = null;
  private targets: ReturnType<typeof thingsOf> = [];
  private readonly markSender = new MarkSender();
  private saved = { x: 0, y: 0 };
  private sinceSave = 0;
  private restMs = 0;
  /** The enemy group right against the party: the interact key starts its battle. */
  private foe: string | null = null;
  private exitLock = false;
  private texturesChanged = false;
  /** Frames in a row the area has been drawn whole. */
  private whole = 0;
  /** The cover the party stands under (decision 045). */
  private coverIn: string | null = null;
  private builtCorruption = -1;
  private offs: (() => void)[] = [];

  constructor(private readonly deps: AdventureSceneDeps) {
    super(ADVENTURE_SCENE_KEY);
  }

  create() {
    this.backdrop = this.add.image(ADVENTURE_DESIGN.width / 2, ADVENTURE_DESIGN.height / 2, FALLBACK_PROP_KEY).setDepth(-1000);
    this.walker = new Walker(this);
    this.ambient = new BattleAmbient(this, () => this.deps.mapLook?.().effects ?? 'full');
    // The one place that picks how the map is drawn: the diorama of a Forest area when the settings say so, else the classic 2D drawing.
    this.mapRenderer = new RendererSwitch(this, this.walker, this.deps);
    const onTexture = (key: string) => (this.texturesChanged ||= !isLateArt(key) || key === textureKey(this.backdropId));
    this.textures.on(Phaser.Textures.Events.ADD, onTexture);
    const use = () => this.useFocus();
    this.offs.push(this.deps.input.onPress('interact', use));
    this.input.keyboard?.on('keydown-SPACE', use);
    // The battle stage (decision 042) is drawn over this scene and sleeps and wakes with it.
    const stage = () => this.scene.get(BATTLE_SCENE_KEY);
    const runStage = () => {
      if (stage()) {
        this.scene.run(BATTLE_SCENE_KEY);
        this.scene.bringToTop(BATTLE_SCENE_KEY);
      }
    };
    const sleepStage = () => {
      if (stage() && this.scene.isActive(BATTLE_SCENE_KEY)) this.scene.sleep(BATTLE_SCENE_KEY);
      // Asleep (the Adventure is left): a diorama gives its GPU share back and is built again on waking.
      if (this.mapRenderer.suspend()) this.map = null;
    };
    // A window of another size: the painting behind the camp or a fight is fitted again (it left a bare strip at the side).
    const refit = () => (this.backdropId = '\0');
    this.scale.on(Phaser.Scale.Events.RESIZE, refit);
    this.offs.push(() => this.scale.off(Phaser.Scale.Events.RESIZE, refit));
    runStage();
    this.events.on(Phaser.Scenes.Events.WAKE, runStage);
    this.events.on(Phaser.Scenes.Events.SLEEP, sleepStage);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.WAKE, runStage);
      this.events.off(Phaser.Scenes.Events.SLEEP, sleepStage);
      this.textures.off(Phaser.Textures.Events.ADD, onTexture);
      this.ambient.destroy();
      this.mapRenderer.dispose();
      this.input.keyboard?.off('keydown-SPACE', use);
      for (const off of this.offs) off();
    });
  }

  /** A one-shot picture of the FeedbackDirector (decision 045), see mapVfx.ts. */
  playVfx(vfx: AreaVfx, still: boolean) {
    if (this.map && this.mapRenderer.ready() && this.sys.isActive()) playMapVfx(this, this.map, this.walker.position, vfx, still, this.overlay());
  }

  /** Where one-shot effects stand when the map is drawn fixed on the screen (a diorama); undefined for the 2D map's own world. */
  private overlay() {
    const k = this.mapRenderer.overlayScale();
    return k === null ? undefined : { screenOf: (p: { x: number; y: number }) => this.mapRenderer.screenOf(p), k };
  }

  private useFocus() {
    const s = this.deps.read();
    if (!s || s.mode !== 'explore' || s.paused || this.deps.paused() || !this.sys.isActive()) return;
    // A group comes before a thing: the party only reaches one when right against it.
    if (this.foe) this.deps.report.engage(this.foe, this.walker.position);
    else if (this.focus) this.deps.report.use(this.focus, this.walker.position);
  }

  private showBackdrop(s: AdventureSceneState | null) {
    this.mapRenderer.hide();
    this.map = null;
    this.whole = 0;
    const cam = this.cameras.main;
    cam.removeBounds();
    cam.setBackgroundColor('rgba(0,0,0,0)');
    const zoom = fitZoom(this.scale);
    cam.setZoom(zoom).centerOn(ADVENTURE_DESIGN.width / 2, ADVENTURE_DESIGN.height / 2);
    this.backdropId = s?.backdrop ?? '';
    showArt(this, this.backdrop, this.backdropId);
    // The camera's worldView is only refreshed on its next render (it may still be the map's), so size from the zoom itself.
    const viewW = this.scale.width / zoom;
    const viewH = this.scale.height / zoom;
    const ratio = this.backdrop.width / Math.max(1, this.backdrop.height);
    const w = Math.max(viewW, viewH * ratio, ADVENTURE_DESIGN.width);
    this.backdrop.setDisplaySize(w, w / ratio).setPosition(ADVENTURE_DESIGN.width / 2, ADVENTURE_DESIGN.height / 2);
  }

  private enterMap(s: AdventureSceneState, map: AreaMap) {
    this.targets = thingsOf(map);
    this.mapRenderer.enter(map, s);
    this.map = map;
    this.builtCorruption = s.corruption;
    this.markSender.reset();
    this.walk = null;
    this.backdrop.setVisible(false);
    warmArena(this, map);
  }

  private ground(s: AdventureSceneState, map: AreaMap): Walkable {
    const shut = map.exits.filter((e) => !s.exits.find((x) => x.id === e.id)?.open);
    const foes = standingBodies(map, s.groups, this.walker.position);
    const gates = `${s.openedGates.join(',')}|${shut.map((e) => e.id).join(',')}|${[...foes].map(([id, r]) => `${id}.${r.length}`).join(',')}`;
    if (!this.walk || this.walk.gates !== gates) this.walk = { gates, ground: walkableOf(map, new Set(s.openedGates), shut, [...foes.values()].flat()) };
    return this.walk.ground;
  }

  override update(time: number, delta: number) {
    const s = this.deps.read();
    const map = s?.mapId ? MAPS[s.mapId] : undefined;
    if (!s || s.mode !== 'explore' || !map) {
      if (this.map || !this.backdrop.visible || this.texturesChanged || (s?.backdrop ?? '') !== this.backdropId) this.showBackdrop(s);
      this.texturesChanged = false;
      // The air over the painting while a battle is on (decision 063).
      const zoom = fitZoom(this.scale);
      const w = this.scale.width / zoom;
      const h = this.scale.height / zoom;
      this.ambient.update(s?.mode === 'battle' ? styleOfBackdrop(s.backdrop) : null, delta, this.deps.reduceMotion(), { w, h, x: ADVENTURE_DESIGN.width / 2 - w / 2, y: ADVENTURE_DESIGN.height / 2 - h / 2 });
      return;
    }
    this.ambient.update(null, delta, true, { x: 0, y: 0, w: 0, h: 0 });
    // The area is built again when its corruption changes (its zone just purified).
    if (this.map?.id !== map.id || this.texturesChanged || s.corruption !== this.builtCorruption) this.enterMap(s, map);
    this.texturesChanged = false;
    if (s.placeKey !== this.placeKey) {
      this.placeKey = s.placeKey;
      this.mapRenderer.snapCamera();
      this.walker.place(s.pos);
      this.saved = { x: s.pos.x, y: s.pos.y };
      this.exitLock = true;
      this.whole = 0;
    }
    this.walker.setFollowers(s.followers);
    const still = s.paused || this.deps.paused() || !this.mapRenderer.ready();
    const dir = still ? { x: 0, y: 0 } : inputVector(this.deps.input.held());
    this.walker.update(dir, delta, this.ground(s, map), s.leader === 'bi' ? 'chr_bi' : 'chr_so', !this.deps.reduceMotion());
    const pos = this.walker.position;
    // Under a cover not found yet: save the spot now, so the hidden place counts at once.
    const under = coverUnder(map, pos);
    if (under && under !== this.coverIn && !s.foundSecrets.includes(under) && !s.paused) this.deps.report.move(pos);
    this.coverIn = under;
    this.mapRenderer.frame(s, this.walker, time, delta);
    this.whole = this.mapRenderer.settled() ? this.whole + 1 : 0;
    if (this.whole === SETTLED_FRAMES) this.deps.report.settled?.(map.id);
    this.updateFoe(s, map);
    this.updateFocus(s, map);
    // The DOM layer over the map learns where the leader and the thing in reach are (B4).
    if (this.deps.report.marks && this.mapRenderer.ready()) this.markSender.frame((p) => this.mapRenderer.canvasOf(p), { w: this.scale.width, h: this.scale.height }, map, s, this.walker.position, this.foe, this.focus, time, this.deps.report.marks, this.targets);
    this.updateExit(s, map);
    this.saveNow(s, delta);
  }

  private updateFoe(s: AdventureSceneState, map: AreaMap) {
    const id = foeInReach(s, map, this.walker.position);
    if (id === this.foe) return;
    this.foe = id;
    this.deps.report.foe(id);
  }

  private updateFocus(s: AdventureSceneState, map: AreaMap) {
    const pos = this.walker.position;
    let best: { id: string; d: number } | null = null;
    for (const t of this.targets) {
      if (t.kind === 'exit' || (t.kind === 'gate' && s.openedGates.includes(t.id))) continue;
      const d = distanceToThing(map, pos, t);
      if (d <= AB.explore.reach && (!best || d < best.d)) best = { id: t.id, d };
      if (t.kind === 'chest') {
        const near = !s.openedChests.includes(t.id) && d < AB.explore.chestHint * map.tile;
        this.mapRenderer.chestHint(t.id, near ? 0.5 + 0.5 * Math.sin(this.time.now / 180) : 0);
      }
    }
    const id = best?.id ?? null;
    if (id !== this.focus) {
      this.focus = id;
      this.deps.report.focus(id);
    }
  }

  private updateExit(s: AdventureSceneState, map: AreaMap) {
    const pos = this.walker.position;
    const exit = exitAt(map, pos);
    if (!exit || !s.exits.find((x) => x.id === exit.id)?.open) {
      this.exitLock = false;
      return;
    }
    if (this.exitLock || s.paused) return;
    this.exitLock = true;
    // The sheet between the areas (ui/mapCurtain.ts) comes in from that side; the party moves on behind it.
    this.deps.report.exit(exit.id, pos);
  }

  private saveNow(s: AdventureSceneState, delta: number) {
    const pos = this.walker.position;
    const immediate = this.mapRenderer.reportOnStop();
    const away = Math.hypot(pos.x - this.saved.x, pos.y - this.saved.y) > (immediate ? 1 : 2);
    this.sinceSave += delta;
    this.restMs = this.walker.isMoving ? 0 : this.restMs + delta;
    if (s.paused || !away) return;
    if (this.walker.isMoving ? this.sinceSave >= MOVE_EVERY_MS : immediate || this.restMs >= REST_SAVE_MS) {
      this.sinceSave = 0;
      this.saved = { x: pos.x, y: pos.y };
      this.deps.report.move(pos);
    }
  }
}
