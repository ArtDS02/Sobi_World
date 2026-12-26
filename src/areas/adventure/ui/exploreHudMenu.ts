// The exploration HUD's Menu list (explore-hud-minimal design §B2): the open state is `UiState.hudMenu` (it survives a redraw); this
// file keeps the two ways out besides picking an entry — Esc and a press anywhere else — listening only while the list is open, on the
// capture phase, the way the guide's bell does (ui/goals/guideLayer.ts), so the press is seen before any other handler.
import type { PanelId } from '../../../ui/components/popup';
import { closesMenu, hudMenuTarget, type HudMenuId } from './exploreHudVm';

export interface HudMenuDeps {
  doc: Pick<Document, 'addEventListener' | 'removeEventListener'>;
  /** The open flag lives in the UI state. */
  /** `aim` and `menu` are the fight's: choosing a target, an open skill list. Esc takes one step back from them too. */
  state: { hudMenu: boolean; aim?: unknown; menu?: unknown };
  rerender(): void;
  leave(): void;
  openPanel(panel: PanelId): void;
}

export interface HudMenu {
  /** Called on every render: listens while the list is open. */
  sync(): void;
  toggle(): void;
  close(): void;
  pick(id: HudMenuId): void;
  dispose(): void;
}

export function createHudMenu(d: HudMenuDeps): HudMenu {
  let listening = false;
  const set = (open: boolean) => {
    if (d.state.hudMenu === open) return;
    d.state.hudMenu = open;
    d.rerender();
  };
  const onPress = (e: Event) => {
    const target = e.target as { closest?: (selector: string) => unknown } | null;
    const inside = !!target?.closest?.('.adventure-explore__menu, .adventure-explore__btn[aria-haspopup="menu"]');
    if (d.state.hudMenu && closesMenu({ type: 'press', inside })) set(false);
  };
  const choosing = () => !!(d.state.aim || d.state.menu);
  const onKey = (e: Event) => {
    if (!(d.state.hudMenu || choosing()) || !closesMenu({ type: 'key', code: (e as KeyboardEvent).code })) return;
    // The shell's own Esc (the menu panel) must not also fire: this press only closes the list.
    e.stopPropagation();
    if (d.state.hudMenu) return set(false);
    [d.state.aim, d.state.menu] = [null, null];
    d.rerender();
  };
  const listen = (on: boolean) => {
    if (on === listening) return;
    listening = on;
    const f = on ? 'addEventListener' : 'removeEventListener';
    d.doc[f]('pointerdown', onPress, true);
    d.doc[f]('keydown', onKey, true);
  };
  return {
    sync: () => listen(d.state.hudMenu || choosing()),
    toggle: () => set(!d.state.hudMenu),
    close: () => set(false),
    pick(id) {
      const to = hudMenuTarget(id);
      d.state.hudMenu = false;
      if (to === 'leave') d.leave();
      else d.openPanel(to.panel);
      d.rerender();
    },
    dispose: () => listen(false),
  };
}
