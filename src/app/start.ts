import { trialMap } from '../areas/adventure/logic/config/reviewScope';
import { FOE_FONT_FAMILY, GAME_FONT_FAMILY } from '../ui/gameFont';
import type { Clock } from '../core/clock';
import type { DayPhase } from '../core/config/dayNight';
import type { SeasonId } from '../core/config/seasons';
import { PLAZA_LAYOUT } from '../areas/plaza/logic/config/content';
import { plazaDoors, portalViews, stationViews, type PortalView } from '../areas/plaza/logic/portals';
import { PlazaScene, PLAZA_SCENE_KEY } from '../areas/plaza/scene/PlazaScene';
import { createGameAudio } from './gameAudio';
import { createFarmView, type FarmView } from '../areas/farm/scene/farmView';
import { noEffects } from '../areas/farm/scene/feedback/effects';
import { createFeedbackDirector, type FeedbackDirector } from '../areas/farm/scene/feedback/FeedbackDirector';
import { PLAZA_ID } from '../core/player/player';
import { createDisplay, mapLookOf, warmPaintedMaps } from './display';
import { createSettingsStore } from '../core/settings/settings';
import type { PanelId } from '../ui/components/popup';
import { createControlInput } from '../ui/world/controlInput';
import type { WorldHost } from '../ui/world/host';
import { createKeySettings } from '../ui/world/keySettings';
import { createPromptHost } from './promptHost';
import { createPlatform } from '../platform';
import { loadAssetRegistry } from '../platform/assetSource';
import { AREAS } from './areas';
import { createAreaFlow } from './areaFlow';
import { createGameStore } from './gameStore';
import { parseWorldSave } from './saveCodec';
import { AQUARIUM_SCENE_KEY } from '../areas/aquarium/scene/AquariumScene';
import { createAquariumScene } from './aquariumScene';
import { bindAquariumStage } from '../areas/aquarium/stage';
import { AdventureScene, ADVENTURE_SCENE_KEY, BattleScene, dioramaFellBack, manifestImages, registryArt } from '../areas/adventure/scene/AdventureScene';
import { bindAdventureStage } from '../areas/adventure/stage';
import { CloudScene, CLOUD_SCENE_KEY } from '../areas/cloud/scene/CloudScene';
import { bindCloudStage } from '../areas/cloud/stage';
import { farmStore } from '../areas/farm/store';
import { GardenScene, GARDEN_SCENE_KEY } from '../areas/garden/scene/GardenScene';
import { bindGardenStage } from '../areas/garden/stage';
import { createAreaOverlays } from './areaOverlays';
import { createWorldSky } from './worldSky'; import { createWorldEnv } from './worldEnv';
import { createStoryFlow, filmsWanted } from './storyFlow';
import { createSoundscape } from './soundscape';
import { vi } from '../i18n/vi';
import { t } from '../i18n/format';
import { goalsPresentation } from '../ui/goals/feedback';
import { GOALS } from './goals';
import { realClock } from './runtime';
import { mountApp, type AppOptions, type MountedApp } from '../areas/farm/ui/app';
import type { Place } from '../areas/farm/ui/appTypes';
import { renderManifestError } from '../areas/farm/ui/screens/statusScreen';
import type { WorldLoading } from '../ui/components/worldLoading';
import { createWorldLoadingFlow } from './worldLoadingFlow';
export async function start(root: HTMLElement, loading: WorldLoading, preview: import('./devLayoutPreview').LayoutPreview | null = null) {
  const assets = await loadAssetRegistry();
  if (!assets.ok) return loading.showError(renderManifestError(assets.message));
  loading.art(assets.registry.url('bg_loading_world'));
  // Phaser measures text as soon as it is created, so wait for the bundled face first.
  await Promise.all([
    document.fonts.load(`700 20px ${GAME_FONT_FAMILY}`, 'Ủn Ỉn Cấp vàng').catch(() => []),
    document.fonts.load(`20px ${FOE_FONT_FAMILY}`).catch(() => []),
  ]);
  let clock: Clock = realClock;
  const opts: AppOptions = {};
  let skip: ((ms: number) => void) | null = null;
  let showDevFps: (() => void) | null = null;
  let devPhase: DayPhase | null = null;
  let devSeason: SeasonId | null = null;
  // Dev-only time travel: `npm run dev` + ?dev=1. Dead code in production builds.
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('dev')) {
    const dev = await import('../areas/farm/ui/devTools');
    const offset = dev.devClockOffset();
    clock = { ...realClock, now: () => offset.now(realClock.now()) };
    const gallery = await import('../ui/devGallery');
    opts.devTools = dev.renderDevTools(
      (ms) => skip?.(ms),
      () => gallery.openAssetGallery(root, assets.registry),
      () => void store.dispatch(dev.devFillPigs),
      (phase) => farmView?.previewPhase(phase),
      (season) => farmView?.previewSeason(season),
    );
    devPhase = dev.devPhaseParam();
    devSeason = dev.devSeasonParam();
    const tools = opts.devTools;
    showDevFps = () => dev.showFps(tools, farmView?.fps() ?? null);
    skip = (ms) => {
      offset.add(ms);
      store.tick();
    };
  }
  const fxDev = import.meta.env.DEV && new URLSearchParams(location.search).has('dev') ? await import('./devFx') : null; const fxParams = fxDev?.readFxParams(location.search) ?? null; // dev-only hook, never saved (devFx.ts)
  const map2dDev = import.meta.env.DEV && new URLSearchParams(location.search).has('dev') && new URLSearchParams(location.search).has('map2d') ? await import('./devMap2d') : null; // layered 2D map pilot (F8), never saved
  const trial = import.meta.env.DEV && trialMap() ? await import('./devAdventureTrial') : null;
  const layoutTrial = import.meta.env.DEV && preview ? await (preview.map ? import('./devAdventureLayout') : import('./devMemoryPlatform')) : null;
  const platform = layoutTrial && preview ? layoutTrial.layoutPreviewPlatform(clock.now(), preview) : trial ? trial.trialPlatform(trialMap()!, clock.now()) : createPlatform(parseWorldSave);
  const realWorld = createGameStore({
    clock, storage: platform.storage,
    instanceGuard: platform.instanceGuard,
    backups: platform.backups,
    reportError: platform.logError,
  });
  const world = fxDev && fxParams ? fxDev.wrapStore(realWorld, fxParams) : realWorld; // The farm's screens and scene see the world through the farm facade (areas/farm/store.ts).
  const store = farmStore(world);
  platform.onFlushRequest(() => store.persistNow());
  // Player settings (keys, display, language) live in their own file, apart from the save (spec §4).
  const settings = createSettingsStore(platform.settings); await settings.init();
  const keys = () => settings.getSnapshot().settings.keys;
  const displayChoice = createDisplay(settings, () => store.persistNow(), () => location.reload(), dioramaFellBack);
  const input = createControlInput(document, keys);
  const loadingFlow = createWorldLoadingFlow(loading, input, store);
  const keySettings = createKeySettings(settings, input);
  const prompt = createPromptHost(settings);
  // The plaza's doors from the save; the same object while nothing about them changed.
  let doors: { signature: string; views: ReadonlyMap<string, PortalView> } = { signature: '', views: new Map() };
  const portals = (): ReadonlyMap<string, PortalView> => {
    const save = world.getSnapshot().save;
    if (!save) return doors.views;
    const views = new Map([...portalViews(AREAS.areas(save)), ...stationViews()]);
    const signature = JSON.stringify([...views.values()]);
    if (signature !== doors.signature) doors = { signature, views };
    return doors.views;
  };
  let app: MountedApp | null = null;
  // The dock leads into an Area only once the plaza is drawn (before that the game is still loading its art).
  let plazaUp = false; let launched = false; // launched: store.init() done, a later catch-up is the window returning
  // The sky of the day over the world, and the chips that open its panels (GĐ12).
  let place: Place = PLAZA_ID;
  const sky = createWorldSky({ save: () => world.getSnapshot().save, now: () => clock.now(), open: (panel) => app?.openPanel(panel), place: () => place });
  // The Areas' DOM layers live in one overlay the shell places over the world; each HUD shows only in its own Area.
  const overlays = createAreaOverlays({
    world,
    now: () => clock.now(),
    leave: () => void flow.go(PLAZA_ID),
    openPanel: (panel) => app?.openPanel(panel),
    roster: (save) => AREAS.roster(save),
    give: (save, gift, ctx) => AREAS.give(save, gift, ctx),
    input, modalOpen: () => app?.isModalOpen() ?? false,
    keys, hudKeyTaken: () => !!map2dDev && map2dDev.pilotIsOpen(), sound: (key) => audio.play(key), // the battle and the map cue their own sounds (audio is made below)
  });
  let director: FeedbackDirector | null = null; const vfxScenes: Pick<AdventureScene, 'playVfx'>[] = []; // each scene plays only its own effects
  const host: WorldHost = {
    setPrompt: prompt.set,
    go: (place) => (place.startsWith('panel:') ? app?.openPanel(place.slice(6) as PanelId) : void flow.go(place)),
    now: () => (fxDev && fxParams ? fxDev.shiftNow(clock.now(), fxParams) : clock.now()),
    reduceMotion: () => store.getSnapshot().save?.settings.reduceMotion ?? false, effects: () => store.getSnapshot().save?.settings.effects ?? 'full',
    paused: () => root.inert || (app?.isModalOpen() ?? false),
    denied: () => director?.denied(),
    weatherScope: sky.weatherScope, env: createWorldEnv({ save: () => world.getSnapshot().save, now: () => clock.now(), preview: () => farmView?.previews() ?? { phase: devPhase, season: devSeason } }),
  };
  const flow = createAreaFlow({
    plaza: {
      enter: (from) => farmView?.showScene(PLAZA_SCENE_KEY, { from }),
      exit: () => farmView?.sleepScene(PLAZA_SCENE_KEY),
    },
    area: (id) => AREAS.get(id),
    changed: (to) => {
      prompt.set(null);
      place = overlays.enter(to);
      app?.setPlace(place);
      sky.show();
      loadingFlow.travel(farmView, place, AREAS.get(to)?.manifest.name.vi ?? ''); story.arrived(to); soundscape();
    },
  });
  // §12: the desktop shell allows autoplay; the browser build waits for the first gesture.
  const { audio, controls: sound } = createGameAudio({ assets: assets.registry, store, settings, unlocked: platform.kind === 'desktop' });
  const soundscape = createSoundscape({ audio, world: () => world.getSnapshot().save, place: () => flow.current(), now: () => clock.now() });
  store.subscribe(() => {
    sky.show();
    soundscape(); audio.sync();
    showDevFps?.(); story.wake();
  });
  const story = createStoryFlow({
    game: root, world, now: () => clock.now(), place: () => flow.current(), assetUrl: (id, key) => assets.registry.url(id, key), logError: platform.logError,
    calm: () => launched && plazaUp && !host.paused() && !overlays.adventureUi.battleStage()?.active,
    sound: sound.film,
    quiet: () => { const resume = input.suspend(); audio.hush(true); return () => (resume(), audio.hush(false)); },
    enabled: !trial && !preview && filmsWanted(location.search, navigator.webdriver),
  });
  if (platform.kind !== 'desktop') {
    const unlock = () => (audio.unlock(), soundscape());
    document.addEventListener('pointerdown', unlock, { once: true, capture: true });
    document.addEventListener('keydown', unlock, { once: true, capture: true });
  }
  let farmView: FarmView | null = null;
  const mounted = mountApp(root, store, () => clock.now(), {
    ...opts,
    input,
    keySettings,
    gems: () => world.getSnapshot().save?.wallet.gems ?? null,
    world: {
      save: () => world.getSnapshot().save,
      act: (run) => void world.dispatch(run),
      goals: GOALS,
      codexKinds: () => GOALS.codexKinds(),
      suggest: (now, dayOffsetMs) => {
        const save = world.getSnapshot().save;
        return save ? AREAS.suggest(save, now, dayOffsetMs) : [];
      },
      nextLocked: () => {
        const save = world.getSnapshot().save;
        const gap = save && AREAS.areas(save).find((a) => !a.unlocked && a.gaps.some((g) => g.kind === 'worldLevel'));
        const need = gap && gap.gaps.find((g) => g.kind === 'worldLevel');
        return gap && need ? { name: gap.manifest.name.vi, level: need.need } : null;
      },
    },
    displayChoice, sound,
    leave: () => void flow.go(PLAZA_ID),
    goPlace: (place) => void flow.go(place), replayFilm: (id, onEnd) => story.replay(id, onEnd),
    plaza: { doors: () => (plazaUp ? plazaDoors(portals()) : []), denied: () => director?.denied() },
    overlay: overlays.root, sky: sky.root,
    overlayModal: overlays.isModalOpen,
    guideCompact: () => overlays.adventureUi.guideShape(),
    areaLines: (events) => overlays.summaryLines(events, world.getSnapshot().save),
    onPigTap: (pigId) => director?.pigTapped(pigId),
    dialogs: platform.dialogs,
    assets: assets.registry,
    saveFolder: platform.kind === 'desktop',
    version: platform.version,
    hasBackups: platform.backups !== null,
    farm: (stage, onPick) => {
      const plaza = new PlazaScene({
        layout: PLAZA_LAYOUT,
        assets: assets.registry,
        host,
        portals,
        // Drawn at once: a save from a clock that ran ahead changes nothing for a while, and the dock would stay away.
        ready: () => {
          plazaUp = true;
          app?.refresh();
          if (trial && farmView) void trial.enter(farmView.game(), flow);
          if (layoutTrial && preview && farmView) layoutTrial.enterPreview(farmView.game(), flow, preview.area);
        },
      });
      const garden = new GardenScene({
        read: () => overlays.gardenUi.sceneState(),
        onPick: (pick) => overlays.gardenUi.pick(pick),
        env: () => host.env(),
        reduceMotion: () => host.reduceMotion(), effects: () => host.effects(),
        paused: () => host.paused(),
      });
      const aquarium = createAquariumScene(overlays.aquariumUi, host);
      const adventure = new AdventureScene({ read: () => overlays.adventureUi.sceneState(), report: overlays.adventureUi.scene, input, reduceMotion: () => host.reduceMotion(), paused: () => host.paused(), image: manifestImages(assets.registry), art: registryArt(assets.registry), mapLook: mapLookOf(settings, () => host.effects()) });
      const cloud = new CloudScene({
        read: () => overlays.cloudUi.sceneState(),
        onPick: (pick) => overlays.cloudUi.pick(pick),
        env: () => host.env(),
        reduceMotion: () => host.reduceMotion(), effects: () => host.effects(), paused: () => host.paused(),
      });
      vfxScenes.push(adventure, cloud, garden);
      farmView = createFarmView(
        stage,
        {
          store, env: () => host.env(), deferPigFallbacks: !!trial,
          assets: assets.registry,
          now: () => clock.now(),
          onPick,
          firstScene: loadingFlow.firstScene, onLoadProgress: loadingFlow.onLoadProgress,
        },
        [plaza, garden, aquarium, cloud, adventure, new BattleScene({ read: () => overlays.adventureUi.battleStage(), image: manifestImages(assets.registry) })],
        trial?.reviewFps,
      );
      const view = warmPaintedMaps(settings, farmView);
      loadingFlow.watchPlaza(view);
      map2dDev?.attach(view.game(), { read: () => overlays.adventureUi.sceneState(), input, paused: () => host.paused(), reduceMotion: () => host.reduceMotion() });
      bindGardenStage({ enter: () => view.showScene(GARDEN_SCENE_KEY), exit: () => view.sleepScene(GARDEN_SCENE_KEY) });
      bindAquariumStage({ enter: () => view.showScene(AQUARIUM_SCENE_KEY), exit: () => view.sleepScene(AQUARIUM_SCENE_KEY) });
      bindAdventureStage({ enter: () => view.showScene(ADVENTURE_SCENE_KEY), exit: () => view.sleepScene(ADVENTURE_SCENE_KEY) });
      bindCloudStage({ enter: () => view.showScene(CLOUD_SCENE_KEY), exit: () => view.sleepScene(CLOUD_SCENE_KEY) });
      if (devPhase) view.previewPhase(devPhase);
      if (devSeason) view.previewSeason(devSeason);
      return view;
    },
  });
  app = mounted;
  mounted.setPlace('plaza'); root.append(prompt.root);
  // §11.3: every event and rejection becomes presentation here, and only here.
  director = createFeedbackDirector({
    store,
    effects: () => farmView?.effects() ?? noEffects,
    audio,
    toast: mounted.toast,
    away: (events, awayMs) => launched && mounted.showAway(events, awayMs), // silent on launch; shown when the window returns
    shake: () => settings.getSnapshot().settings.screenShake, areaVfx: (vfx, still) => vfxScenes.forEach((s) => s.playVfx(vfx, still)),
    other: (event, origin) => {
      if (story.present(event)) return null;
      if (event.type === 'AREA_UNLOCKED' && origin !== 'catchup') {
        const name = AREAS.get((event as unknown as { areaId: string }).areaId)?.manifest.name.vi ?? '';
        return { sound: 'level_up', toast: t(vi.plaza.opened, { name }) };
      }
      const nameOf = (kind: string, id: string) => GOALS.codexKinds().find((k) => k.id === kind)?.entries.find((e) => e.id === id)?.name ?? id;
      return goalsPresentation(event, origin, nameOf) ?? overlays.presentation(event, origin);
    },
  });
  // §12: ui_click for every DOM button, through one delegated listener. The rod's throw button casts the line instead.
  root.addEventListener('click', (e) => {
    const button = e.target instanceof Element ? e.target.closest('button:not(:disabled)') : null;
    if (button?.classList.contains('aquarium-rod__go') && button.textContent === vi.aquarium.fishing.throw) audio.play('sfx_cast');
    else if (button) director?.uiClick();
  });
  if (fxDev && fxParams && farmView) fxDev.attach(farmView, fxParams, () => store.getSnapshot().save?.pigs.map((p) => p.id) ?? [], (vfx, still) => vfxScenes.forEach((s) => s.playVfx(vfx, still)));
  launched = (await store.init(), true);
}
