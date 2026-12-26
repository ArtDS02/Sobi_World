// The Adventure's dialogs: a companion's profile (tabs: stats with its level bar and the experience books it can be given, skills, the
// skill tree drawn as a graph of nodes joined by what each one needs — click a node to see, open, upgrade or carry it —, gear, the
// temple), the large map a lit portal opens, and the Shop & Forge (adventure-big-update-1 §16–§17). The body is rebuilt from the world while
// the dialog is open, so it stays true after each change. A button always says why it is off.
import type { RosterEntry } from '../../../core/area-registry/registry';
import { type UiIcon } from '../../../core/config/assetIds';
import type { WorldSave } from '../../../core/save/world';
import { vi } from '../../../i18n/vi';
import { openDialog, useCozyFrame } from '../../../ui/components/dialog';
import { patch } from '../../../ui/dom';
import { buyWorkshopItem } from '../logic/actions/workshop';
import { guardBuy } from '../../../ui/components/shopGrid';
import { sheetBody, type SheetTab } from './sheetView';
import { workshopBody } from './workshopView';
import { emptySkillBook, skillBookBody } from './skillBookView';
import { skillProgress } from './skillDiscovery';
import { adventureOf } from '../logic/save/lens';
import { startWorldMap, worldMapBody } from './worldMapView';
import { worldMapVm } from './worldMapVm';
import { sheetVm } from './fighterVm';
import { ACTION_ART, type AdventureRun } from './vmKit';

export interface AdventureDialogsDeps {
  /** Where dialogs open (one at a time). */
  host: HTMLElement;
  world: () => WorldSave | null;
  now: () => number;
  dispatch: (run: AdventureRun) => void;
  roster: (world: WorldSave) => RosterEntry[];
  /** Goes through the portal the party stands at (an area, or `camp`). */
  goThrough: (to: string) => void;
}

export function createAdventureDialogs(d: AdventureDialogsDeps) {
  /** The open dialog's body renderer; re-run on every world change. */
  let live: { body: HTMLElement; render: (w: WorldSave) => HTMLElement | null } | null = null;
  let tab: SheetTab = 'stats';
  /** The node picked in the tree tab, and the tab of the Shop & Forge. */
  let picked: string | null = null;
  let shopTab: 'shop' | 'forge' = 'shop';
  let skillBook = emptySkillBook();

  function openLive(title: string, render: (w: WorldSave) => HTMLElement | null, dress?: (body: HTMLElement) => void, iconName?: UiIcon) {
    const w = d.world();
    if (!w) return;
    const handle = openDialog(d.host, title, vi.adventure.close, iconName);
    dress?.(handle.body);
    live = { body: handle.body, render };
    patch(handle.body, render(w));
  }

  const rerender = () => {
    const w = d.world();
    if (w && live) patch(live.body, live.render(w));
  };

  /** The Adventure Shop (books, battle potions) and the Forge (recipes from every Area's materials). */
  function openWorkshop(first?: 'shop' | 'forge') {
    shopTab = first ?? shopTab;
    const buy = guardBuy((itemId, count) => d.dispatch((s, c) => buyWorkshopItem(s, { itemId, count }, c)));
    const dress = (body: HTMLElement) => {
      body.parentElement?.classList.add('c-dialog__panel--store');
      useCozyFrame(body, { closeOnly: true, size: 'l', picture: 'prop_animal_pig_a' });
    };
    openLive(vi.adventure.workshop.title, (w) => workshopBody(w, d.now(), shopTab, (x) => ((shopTab = x), rerender()), buy, d.dispatch), dress, 'shop');
  }

  /** The skill book: the skill trees, filtered by element, class and rank; a node shows its details. A new filter starts from the top. */
  function openSkillBook() {
    const set = (next: typeof skillBook, top = false) => ((skillBook = next), rerender(), top && d.host.querySelector('.skill-book__trees')?.scrollTo({ top: 0 }));
    const dress = (body: HTMLElement) => (body.parentElement?.classList.add('c-dialog__panel--skillbook'), useCozyFrame(body, { closeOnly: true, size: 'l', picture: ACTION_ART.skill }));
    openLive(vi.adventure.skillBook.title, (w) => skillBookBody(skillBook, set, skillProgress(w, d.roster(w))), dress, 'collection');
  }

  function openSheet(key: string, first: 'stats' | 'tree' = 'stats') {
    const w0 = d.world();
    if (!w0) return;
    const entry0 = d.roster(w0).find((r) => r.key === key);
    if (!entry0) return;
    [tab, picked] = [first, null];
    openLive(entry0.name, (w) => {
      const roster = d.roster(w);
      const entry = roster.find((r) => r.key === key);
      const v = entry ? sheetVm(w, entry, d.now(), roster) : null;
      const show = (next: SheetTab, node = picked) => (([tab, picked] = [next, node]), rerender());
      return v ? sheetBody({ v, w, roster, now: d.now(), tab, picked, show, dispatch: d.dispatch }) : null;
    }, (body) => (body.parentElement?.classList.add('c-dialog__panel--fighter'), useCozyFrame(body, { closeOnly: true, size: 'l', picture: entry0.artId })), 'collection');
  }

  function openPortal() {
    openLive(vi.adventure.worldMap.title, (w) => {
      const run = adventureOf(w).run;
      if (run?.phase !== 'explore') return null;
      return worldMapBody(worldMapVm(w, run), (to) => {
        close();
        d.goThrough(to);
      });
    }, (body) => useCozyFrame(body, { closeOnly: true, size: 'l' }), 'map');
    if (live) startWorldMap(live.body);
  }

  function close() {
    live = null;
    d.host.replaceChildren();
  }

  return {
    openSheet,
    openPortal,
    openWorkshop,
    openSkillBook,
    /** The world changed: the open dialog follows it (and is forgotten once the player closed it). */
    follow(w: WorldSave) {
      if (!live) return;
      if (d.host.childElementCount === 0) live = null;
      else patch(live.body, live.render(w));
    },
    close,
    isOpen: () => d.host.childElementCount > 0,
  };
}

export type AdventureDialogs = ReturnType<typeof createAdventureDialogs>;
