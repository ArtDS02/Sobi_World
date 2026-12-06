// The bubble over the thing in reach (explore-hud-minimal B4): the key and the words of what the interact key would do, standing on the
// thing itself so the player does not read them at the edge of the screen. Drawn by hand into the HUD's passing layer (not through
// `patch`); the scene says where the thing is (`SceneReport.marks`, shares of the canvas) and the UI says what it is (the prompt).
import { tagKey, type FoeTag, type MarkRect, type SceneMarks } from '../scene/sceneMarks';
import { vi } from '../../../i18n/vi';
import { el } from '../../../ui/dom';
import { foeBadgeArt } from './vmKit';
import { corruptionPips, elementIcon, iconOf } from './viewKit';

/** What the bubble says: the key cap, the label and, when the key would do nothing, why. */
export interface BubbleText {
  key: string;
  label: string;
  reason: string | null;
}

export interface Frame {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The gap between the bubble's bottom and the top of the thing (px at 900 px of frame height) and the room kept at the frame's edges. */
const GAP = 8;
const MARGIN = 6;
const PAD = 4;

/**
 * Where the bubble stands: centred on the thing, its bottom `GAP` over the thing's top, kept inside the frame. `at` is the share of the
 * frame; the result is the bubble's top-left in frame px, and the anchor in page px (what a script compares the bubble's centre with).
 */
export function bubbleSpot(at: { x: number; y: number }, frame: Frame, box: { w: number; h: number }, leader: MarkRect | null = null): { x: number; y: number; anchorX: number; anchorY: number } {
  const gap = (GAP * frame.height) / 900;
  const ax = at.x * frame.width;
  const ay = at.y * frame.height;
  const x = Math.min(Math.max(ax - box.w / 2, MARGIN), Math.max(MARGIN, frame.width - box.w - MARGIN));
  let top = ay - gap - box.h;
  // The leader's frame is never covered: a bubble that would touch it stands over its head instead (still over the thing, a little higher).
  if (leader) {
    const l = { x: leader.x * frame.width, y: leader.y * frame.height, w: leader.w * frame.width, h: leader.h * frame.height };
    const crosses = x < l.x + l.w + PAD && x + box.w > l.x - PAD && top < l.y + l.h && top + box.h > l.y - PAD;
    if (crosses) top = Math.min(top, l.y - PAD - box.h);
  }
  const y = Math.min(Math.max(top, MARGIN), Math.max(MARGIN, frame.height - box.h - MARGIN));
  return { x, y, anchorX: frame.left + ax, anchorY: frame.top + ay };
}

/** A foe's tag inside the bubble (the canvas tag is hidden while the foe is in reach): class badge, elements, count, corruption, ribbon. */
function tagParts(t: FoeTag): HTMLElement[] {
  const words = t.ribbon && t.asleep ? `${t.ribbon} · ${vi.adventure.foes.asleep}` : (t.ribbon ?? (t.asleep ? vi.adventure.foes.asleep : null));
  return [
    iconOf(foeBadgeArt(t.kind), t.ribbon ?? '', 'adv-icon--class'),
    ...t.elements.map((e) => elementIcon(e)),
    el('em', { text: `×${t.count}` }),
    corruptionPips(t.corruption),
    words ? el('i', { text: words }) : null,
  ].filter((x): x is HTMLElement => x !== null);
}

export interface ExploreBubble {
  /** What the interact key would do now (null: nothing in reach). It shows at once and goes at once. */
  prompt(p: BubbleText | null): void;
  /** Where the thing is (marks of the scene). */
  mark(m: SceneMarks): void;
  /** How many marks came in (for a script that measures how often the scene reports). */
  marks(): number;
  dispose(): void;
}

export function createExploreBubble(layer: HTMLElement, frame: () => Frame): ExploreBubble {
  const kbd = el('kbd');
  const label = el('b');
  const why = el('small');
  const tagBox = el('span', { class: 'adventure-ui__bubble-tag' });
  const node = el('div', { class: 'adventure-ui__bubble', attrs: { 'aria-hidden': 'true' } }, kbd, label, why, tagBox);
  layer.append(node);
  let text: BubbleText | null = null;
  let at: SceneMarks['focus'] = null;
  let leader: MarkRect | null = null;
  let count = 0;
  let tagShown = '';

  const place = () => {
    const on = !!text && !!at;
    node.classList.toggle('is-on', on);
    if (!on || !at) return;
    const f = frame();
    const s = bubbleSpot(at, f, { w: node.offsetWidth || 0, h: node.offsetHeight || 0 }, leader);
    node.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
    node.dataset.x = s.anchorX.toFixed(1);
    node.dataset.y = s.anchorY.toFixed(1);
  };

  return {
    prompt(p) {
      const same = !!p && !!text && p.key === text.key && p.label === text.label && p.reason === text.reason;
      text = p;
      if (p && !same) {
        kbd.textContent = p.key;
        label.textContent = p.label;
        why.textContent = p.reason ?? '';
        node.classList.toggle('is-off', !!p.reason);
      }
      place();
    },
    mark(m) {
      count += 1;
      at = m.focus;
      leader = m.leader;
      // The tag is drawn again only when it changed (a new foe, a member fallen).
      const key = tagKey(m.focus?.tag);
      if (key !== tagShown) {
        tagShown = key;
        tagBox.replaceChildren(...(m.focus?.tag ? tagParts(m.focus.tag) : []));
      }
      place();
    },
    marks: () => count,
    dispose: () => node.remove(),
  };
}
