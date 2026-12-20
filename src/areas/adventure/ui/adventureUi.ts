// The Adventure's DOM layer (spec §17): the controller of the camp, the exploration HUD over the map, the battle (Auto, x2) and the
// summary. It reads the world through the store and acts through the Adventure's actions; the map is the scene underneath, which reads
// `sceneState()` and reports what the walker does (`scene`). The roster and the way to hand a creature over come from the app (the
// Areas never reach each other). Mounted by the app into the shell's overlay.
import type { CreatureGift, GiftResult, RosterEntry } from '../../../core/area-registry/registry';
import { AUDIO_KEYS } from '../../../core/config/assetIds';
import type { WorldSave } from '../../../core/save/world';
import type { ControlInput } from '../../../ui/world/controlInput';
import type { ActionContext } from '../../../core/types';
import type { GameStore } from '../../../core/world/gameStore';
import type { PanelId } from '../../../ui/components/popup';
import { el, patch } from '../../../ui/dom';
import { battleAct } from '../logic/actions/battle';
import { engage, interact, moveTo, takeExit } from '../logic/actions/explore';
import { ZONE_LIST } from '../logic/config/content';
import { adventureOf, hasAdventure } from '../logic/save/lens';
import type { AdventureSceneState, SceneReport } from '../scene/sceneState';
import { renderHud } from './adventureHud';
import { createAdventureDialogs } from './adventureDialogs';
import type { BattleStageState } from '../scene/battle/BattleScene';
import { playingStep, stepRemaining } from './battleFxView';
import type { BattleSound, CueSound } from './battlePlan';
import { measureStage } from './battleStageVm';
import { choose } from './battleCommand';
import { renderBattle } from './battleView';
import { battleVm } from './battleVm';
import { renderCamp } from './campView';
import { createExploreHudFx } from './exploreHudFx';
import { createHudMenu } from './exploreHudMenu';
import { exploreScreen } from './exploreHudVm';
import { renderDone, renderExplore, renderRift } from './exploreView';
import { playBoard, renderReport } from './reportView';
import { ReviewMinimap } from './reviewMinimap';
import { reviewSceneReader, sceneVm } from './sceneVm';
import { trialMap } from '../logic/config/reviewScope';
import { dragScroll, keepScroll, slideTurns, type UiState, type ViewCtx } from './viewKit';
import type { AdventureRun } from './vmKit';

export interface AdventureUiDeps {
  world: Pick<GameStore, 'getSnapshot' | 'subscribe' | 'dispatch'>;
  now: () => number;
  /** The shell's overlay over the world (appended to `.app__world`). */
  host: HTMLElement;
  leave: () => void;
  openPanel: (panel: PanelId) => void;
  roster: (world: WorldSave) => RosterEntry[];
  give: (world: WorldSave, gift: CreatureGift, ctx: ActionContext) => GiftResult;
  /** Frame timer for the Auto mode (absent in DOM tests, which step by hand). */
  frame?: (fn: () => void, ms: number) => () => void;
  /** The label of the key bound to "interact" (Space by default). */
  interactKey?: () => string;
  /** The key label the player has bound to a control the Menu names (absent in tests: no key shown). */
  controlKey?: (control: 'inventory' | 'menu') => string | null;
  /** The player's key bindings: the control `dock` (H) hides and shows the exploration HUD (B5). Absent in DOM tests. */
  input?: Pick<ControlInput, 'onPress' | 'held'>;
  /** A panel or dialog of the shell covers the world (the hide key does nothing then). */
  modalOpen?: () => boolean;
  /** Something else owns the hide key now (the dev pilot): the HUD's own hide stands down so one press acts once. */
  hudKeyTaken?: () => boolean;
  /** Keyboard events (M for the map, digits in a battle); absent in tests. */
  keys?: Pick<EventTarget, 'addEventListener' | 'removeEventListener'>;
  /** A panel or dialog of the shell covers the world. */
  paused?: () => boolean;
  /** Plays a sound of the battle or the map (manifest audio id; silent when it has no file or sounds are off). */
  sound?: (key: AdventureSound) => void;
  /** The battle's fighters and effects are drawn by the Phaser battle stage (decision 042); the DOM keeps only their boxes. */
  stage?: boolean;
}

export type AdventureSound = BattleSound | 'adv_teleport' | 'adv_victory' | 'adv_exp_fill' | 'level_up';

export interface AdventureUi {
  setActive(active: boolean): void;
  isModalOpen(): boolean;
  /** One step of the Auto mode (the timer calls it; tests too). */
  autoStep(): void;
  isExploring(): boolean; // the map is what shows: the shell makes the guide's NPC compact
  /** The guide NPC's shape: compact on the map (the HUD's hide key hides it by stylesheet: the guide redraws only when the store changes). */
  guideShape(): 'compact' | false;
  /** Hides or shows the exploration HUD (the control `dock`, and the dev pilot's own key); remembered for the session only. */
  toggleHud(): void;
  /** What the scene draws now. */
  sceneState(): AdventureSceneState | null;
  /** What the scene reports. */
  scene: SceneReport;
  /** What the battle stage draws now (null: the Adventure is not on screen). */
  battleStage(): BattleStageState | null;
  dispose(): void;
}

const AUTO_MS = 900;

export function createAdventureUi(d: AdventureUiDeps): AdventureUi {
  const [hud, main, dialogHost] = [el('div', { class: 'adventure-ui__hud a-hud' }), el('div', { class: 'adventure-ui__main' }), el('div', { class: 'app__dialogs' })];
  d.host.classList.add('adventure-ui');
  d.host.append(hud, main, dialogHost);
  // The passing pieces (the coin chip) live in a layer of their own, outside the trees `patch` redraws.
  const hudFx = createExploreHudFx(d.host, () => render(), d.now, () => active && !dialogs.isOpen() && !d.modalOpen?.() && !!d.input && [...d.input.held()].some((c) => c.startsWith('move')));
  let active = false, busy = false;
  const reduceNow = () => !!world()?.settings.reduceMotion || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  d.host.classList.toggle('has-stage', !!d.stage);
  let drawn = 0, battleOn = false, hudHidden = false; // hudHidden: the player hid the exploration HUD with the control `dock` (session only, never saved)
  const stageCache = { drawn: -1, size: '', at: 0, units: [] as BattleStageState['units'] };
  // A script may name any `adv_…` sound (decision 044); only the game's audio keys are played.
  const audioKeys = new Set<string>(AUDIO_KEYS);
  const stageSound = d.sound ? (key: CueSound) => audioKeys.has(key) && d.sound!(key as AdventureSound) : undefined;
  let lastPos: { x: number; y: number; facing: 'up' | 'down' | 'left' | 'right' } | null = null;
  const state: UiState = { zoneId: ZONE_LIST[0]!.id, startMap: null, selected: [], prep: [], auto: false, fast: false, menu: null, aim: null, focus: null, foe: null, showMap: false, hudMenu: false, filter: null, search: '', legend: false, log: false, quick: true };

  const hudMenu = createHudMenu({ doc: d.host.ownerDocument, state, rerender: () => render(), leave: d.leave, openPanel: d.openPanel });
  const world = (): WorldSave | null => ((s) => (s.status === 'ready' && s.save && hasAdventure(s.save) ? s.save : null))(d.world.getSnapshot());
  const dispatch = (run: AdventureRun): Promise<unknown> => {
    busy = true;
    return Promise.resolve(d.world.dispatch(run)).finally(() => {
      busy = false;
    });
  };
  const dialogs = createAdventureDialogs({ host: dialogHost, world, now: d.now, dispatch: (run) => void dispatch(run), roster: d.roster, position: () => lastPos });
  const ctxFor = (w: WorldSave): ViewCtx => ({
    world: w,
    now: d.now(),
    roster: d.roster(w),
    state,
    rerender: () => render(),
    dispatch: (run) => void dispatch(run),
    dispatchThen: (first, then) => void dispatch(first).then(() => dispatch(then)),
    give: d.give,
    openSheet: (key) => dialogs.openSheet(key),
    openPortal: () => dialogs.openPortal(),
    openWorkshop: () => dialogs.openWorkshop(),
    openSkillBook: () => dialogs.openSkillBook(),
    hudMenu,
    hudShow: (mapId, eventKey, team) => hudFx.show(active, mapId, eventKey, team),
    controlKey: (c) => d.controlKey?.(c) ?? null,
    hudPrompt: (p) => hudFx.prompt(active ? p : null),
    interactKey: () => d.interactKey?.() ?? 'Space',
    dayOffsetMs: -new Date(d.now()).getTimezoneOffset() * 60_000,
  });
  const mini = import.meta.env.DEV && trialMap() ? new ReviewMinimap() : null;
  function render() {
    const w = world();
    if (!w) {
      patch(hud, null);
      patch(main, null);
      return;
    }
    const top = main.scrollTop;
    const run = adventureOf(w).run;
    if (!run || run.phase !== 'battle') [state.aim, state.menu] = [null, null];
    if (state.hudMenu && !(run?.phase === 'explore' && !run.rift && !run.report)) state.hudMenu = false;
    hudMenu.sync();
    const report = run?.report ?? null;
    const rift = run?.phase === 'explore' && !!run.rift && !report;
    const exploring = run?.phase === 'explore' && !run.rift && !report;
    d.host.classList.toggle('is-exploring', exploring);
    d.host.classList.toggle('is-hud-hidden', hudHidden && exploring);
    d.host.classList.toggle('is-reduce', reduceNow());
    const inBattle = run?.phase === 'battle' || !!report?.battle;
    patch(hud, renderHud(w, inBattle, exploring, d));
    hudFx.coins(w.wallet.coins, active && !!run, exploring);
    const ctx = ctxFor(w);
    d.host.classList.toggle('is-battle', inBattle);
    d.host.classList.toggle('is-report', !!report);
    battleOn = active && (run?.phase === 'battle' || !!report?.battle);
    drawn += 1;
    d.host.classList.toggle('is-camp', run === null);
    d.host.classList.toggle('is-done', run?.phase === 'done' || rift);
    slideTurns(main, () => keepScroll(main, () => patch(main, run === null ? renderCamp(ctx) : report ? renderReport(ctx) : rift ? renderRift(ctx) : exploring ? renderExplore(ctx, !!mini) : run.phase === 'battle' ? renderBattle(ctx) : renderDone(ctx))), reduceNow());
    if (exploring && run) mini?.sync(main, w, run);
    if (report) playBoard(main, d.sound, reduceNow());
    main.scrollTop = top;
    dialogs.follow(w);
  }

  const off = d.world.subscribe(render); const offDrag = typeof window !== 'undefined' ? dragScroll(d.host) : () => {};
  render();

  /** Auto: when it is an ally's turn the AI chooses for it; the enemies already answered inside the action. */
  function autoStep() {
    if (!state.auto || !active || busy || dialogs.isOpen()) return;
    const w = world();
    const run = w ? adventureOf(w).run : null;
    if (!w || !run || run.phase !== 'battle' || !run.battle) return;
    void dispatch((ww, c) => battleAct(ww, { action: 'auto' }, c));
  }
  let tick = 0;
  // Auto waits for the step on screen to finish moving (bounded by STEP_MAX_MS), so every action can be read.
  const stop = d.frame?.(() => {
    tick += 100;
    if (tick >= (state.fast ? AUTO_MS / 2 : AUTO_MS) && stepRemaining() <= 0) {
      tick = 0;
      autoStep();
    }
  }, 100);

  const exploring = () => {
    const w = world();
    const run = w ? adventureOf(w).run : null;
    return w && run?.phase === 'explore' && !run.rift ? w : null;
  };
  const readScene = import.meta.env.DEV && trialMap() ? reviewSceneReader() : sceneVm;
  const scene: SceneReport = {
    move(pos) {
      lastPos = pos;
      if (exploring() && !busy) void dispatch((w, c) => moveTo(w, pos, c));
    },
    foe(groupId) {
      state.foe = groupId;
      if (active) render();
    },
    engage(groupId, pos) {
      lastPos = pos;
      if (exploring() && !busy && !dialogs.isOpen()) void dispatch((w, c) => engage(w, { ...pos, groupId, quick: state.quick }, c));
    },
    focus(thingId) {
      state.focus = thingId;
      if (active) render();
    },
    use(thingId, pos) {
      lastPos = pos;
      const w = exploring();
      if (!w || busy) return;
      const map = adventureOf(w).run!.mapId;
      if (thingId === map) {
        dialogs.openPortal();
        return;
      }
      void dispatch((ww, c) => interact(ww, { ...pos, id: thingId }, c));
    },
    warp() {
      d.sound?.('adv_teleport');
    },
    marks: (m) => hudFx.mark(m),
    exit(exitId, pos) {
      lastPos = pos;
      if (exploring()) void dispatch((w, c) => takeExit(w, { ...pos, exitId }, c));
    },
  };

  /** M toggles the small map; digits pick an action in a battle. */
  const onKey = (ev: Event) => {
    const e = ev as KeyboardEvent;
    if (active) hudFx.poke();
    if (!active || dialogs.isOpen() || e.ctrlKey || e.altKey || e.metaKey) return;
    const w = world();
    const run = w ? adventureOf(w).run : null;
    if (!w || !run) return;
    if (run.phase === 'explore' && e.code === 'KeyM') {
      state.showMap = !state.showMap;
      render();
    } else if (run.phase === 'battle' && /^Digit[1-9]$/.test(e.code) && !state.aim) {
      const vm = battleVm(w, run);
      const action = vm?.actions[Number(e.code.slice(5)) - 1];
      if (vm && action) choose(action, vm, ctxFor(w));
    }
  };
  d.keys?.addEventListener('keydown', onKey);
  const toggleHud = () => {
    const w = world();
    if (!active || !w || !exploreScreen(adventureOf(w).run)) return;
    hudHidden = !hudHidden;
    if (hudHidden) state.hudMenu = false;
    render();
  };
  const offHide = d.input?.onPress('dock', () => active && !dialogs.isOpen() && !d.modalOpen?.() && !d.hudKeyTaken?.() && toggleHud());

  return {
    setActive(next) {
      active = next;
      d.host.classList.toggle('is-active', next);
      if (!next) {
        dialogs.close();
        state.auto = false;
      }
      render();
    },
    isModalOpen: () => dialogs.isOpen(),
    isExploring: () => { const w = world(); return active && !!w && exploreScreen(adventureOf(w).run); },
    guideShape: () => { const w = world(); return active && !!w && exploreScreen(adventureOf(w).run) ? 'compact' : false; },
    toggleHud,
    autoStep,
    sceneState: () => (active ? readScene(world(), d.now(), dialogs.isOpen() || (d.paused?.() ?? false), state.zoneId) : null),
    scene,
    battleStage: () => {
      if (!active) return null;
      const units = battleOn ? measureStage(main, stageCache, drawn, d.host) : [];
      return { active: battleOn, units, step: playingStep(), reduce: reduceNow(), effects: world()?.settings.effects, sound: stageSound };
    },
    dispose: () => {
      off(); offDrag(); stop?.();
      hudFx.dispose();
      d.keys?.removeEventListener('keydown', onKey);
      offHide?.();
      hudMenu.dispose();
      dialogs.close();
    },
  };
}
