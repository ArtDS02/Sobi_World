// The fold-away dock every field Area shares (ui-update-01): the tray stays out of the way until the player opens it. One round
// button sits at the bottom right (with a red dot when something waits, and an optional small badge); pressing it slides the
// dock up, a small tab on the dock's top edge slides it away again. The open state lives only in this closure, so every visit to
// an Area starts closed: nothing is stored or saved. The skeleton is drawn once, so the HUD redrawing every second
// swaps only the dock's content and never replays the slide or steals the focus. The slide is CSS only (_docktoggle.scss) and
// is switched off by "Giảm chuyển động".
import { vi } from '../../i18n/vi';
import { el, patch } from '../dom';
import { art } from './icon';

export interface DockToggleVm {
  /** Manifest id of the open button's picture. */
  art: string;
  /** The open button's name (tooltip and screen readers). */
  label: string;
  /** Something waits in the dock: a red dot on the button. */
  alert: boolean;
  /** A short text under the button's picture ("3/12"). */
  badge?: string;
  /** Opens the dock once, the first time this is true (a tutorial step points at it). */
  forceOpen?: boolean;
}

export interface DockToggleOpts {
  /** Called after every change of the open state. */
  onChange?: (open: boolean) => void;
}

export interface DockToggle {
  /** Draws the toggle around `dock` (null = nothing is shown). */
  render(dock: HTMLElement | null, s: DockToggleVm): void;
  isOpen(): boolean;
  /** `quiet` changes the state without the slide or the focus move (leaving an Area resets it so the next visit starts closed). */
  set(open: boolean, quiet?: boolean): void;
  toggle(): void;
  dispose(): void;
}

let seq = 0;

/** The slide animations of the toggle (the infinite pulse of the red dot is not one of them). */
const SLIDE = /^docktgl-/;

export function createDockToggle(host: HTMLElement, opts: DockToggleOpts = {}): DockToggle {
  const panelId = `docktgl-${(seq += 1)}`;
  let open = false;
  let forced = false;
  host.classList.add('c-docktgl-host');

  const slot = el('div', { class: 'a-docktgl__slot' });
  const openBtn = el('button', { class: 'a-docktgl__open', attrs: { type: 'button', 'aria-controls': panelId }, on: { click: () => set(true) } });
  const closeBtn = el('button', {
    class: 'a-docktgl__close',
    text: '⌄',
    attrs: { type: 'button', 'aria-controls': panelId, 'aria-label': vi.dock.close, title: vi.dock.close },
    on: { click: () => set(false) },
  });
  const frame = el('div', { class: 'a-docktgl__frame' }, slot, closeBtn);
  const panel = el('div', { class: 'a-docktgl__panel', attrs: { id: panelId, role: 'group' } }, frame);
  const root = el('div', { class: 'a-docktgl' }, openBtn, panel);
  // The slide's marker goes once every slide animation of the toggle has ended.
  const settle = () => {
    const running = root.getAnimations?.({ subtree: true }).filter((a) => a.playState !== 'finished' && SLIDE.test((a as CSSAnimation).animationName ?? '')) ?? [];
    if (running.length === 0) root.classList.remove('is-fresh');
  };
  root.addEventListener('animationend', settle);

  let buttonKey = '';
  function drawButton(s: DockToggleVm) {
    // Redrawn only when it changed, so the picture is not reloaded every second.
    const key = `${s.art}|${s.label}|${s.alert}|${s.badge ?? ''}`;
    if (key === buttonKey) return;
    buttonKey = key;
    openBtn.setAttribute('aria-label', s.label);
    openBtn.title = s.label;
    openBtn.replaceChildren();
    const pic = art(s.art, 'a-docktgl__icon');
    if (pic) openBtn.append(pic);
    if (s.alert) openBtn.append(el('span', { class: 'c-dot a-docktgl__dot', attrs: { 'aria-hidden': 'true' } }));
    if (s.badge) openBtn.append(el('span', { class: 'a-docktgl__badge', text: s.badge }));
  }

  function drawState() {
    root.classList.toggle('is-open', open);
    closeBtn.setAttribute('aria-expanded', String(open));
    panel.setAttribute('aria-hidden', String(!open));
    if (open) panel.removeAttribute('inert');
    else panel.setAttribute('inert', '');
    openBtn.setAttribute('aria-expanded', String(open));
  }

  function set(next: boolean, quiet = false) {
    if (open === next) return;
    open = next;
    root.classList.remove('is-fresh');
    if (!quiet) {
      void root.offsetWidth; // a quick second press restarts the slide
      root.classList.add('is-fresh');
      // With reduced motion no slide runs, so no animationend comes: drop the marker right after this task instead.
      setTimeout(settle, 0);
    }
    drawState();
    if (!quiet) (next ? closeBtn : openBtn).focus({ preventScroll: true }); // the panel may still sit below the frame: do not scroll the world to it
    opts.onChange?.(next);
  }

  function render(dock: HTMLElement | null, s: DockToggleVm) {
    if (!dock) {
      patch(host, null);
      return;
    }
    if (host.firstElementChild !== root) host.replaceChildren(root);
    if (s.forceOpen && !forced) {
      forced = true;
      set(true);
    }
    patch(slot, dock);
    drawButton(s);
    drawState();
  }

  drawState();
  return {
    render,
    isOpen: () => open,
    set: (next, quiet) => set(next, quiet),
    toggle: () => set(!open),
    dispose() {
      patch(host, null);
    },
  };
}
