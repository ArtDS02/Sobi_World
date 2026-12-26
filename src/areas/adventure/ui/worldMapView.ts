// The large map of the portals, drawn: a card per region on its own landscape, the areas of the road joined by a dotted path, the side
// areas under them. A lit portal is a button with a glowing pin (mouse, Tab, or the arrow keys from pin to pin); the rest only shows.
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { art, icon } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { SHOTS, type WorldAreaVm, type WorldRegionVm, type worldMapVm } from './worldMapVm';

const T = () => vi.adventure.worldMap;

function picture(cell: number | null): HTMLElement {
  const img = cell === null ? null : art('ui_adv_world_areas', 'world-map__sheet');
  img?.setAttribute('style', `width:${SHOTS.cols * 100}%;height:${SHOTS.rows * 100}%;left:${-(cell! % SHOTS.cols) * 100}%;top:${-Math.floor(cell! / SHOTS.cols) * 100}%`);
  return el('span', { class: 'world-map__shot', ...(cell === null ? { text: '?' } : {}) }, img);
}

function areaCard(a: WorldAreaVm, go: (mapId: string) => void): HTMLElement {
  const open = a.portal === 'lit' && !a.here;
  const state = a.name === null ? 'is-hidden' : [a.here ? 'is-here' : '', `is-${a.portal}`].join(' ').trim();
  const parts = [
    picture(a.shot),
    el('span', { class: 'world-map__name', text: a.name ?? T().hidden }),
    a.portal === 'none' ? null : el('i', { class: 'world-map__pin', attrs: { title: a.portal === 'lit' ? T().lit : T().asleep } }),
    a.here ? el('b', { class: 'world-map__here', text: T().here }) : null,
  ];
  if (!open) return el('div', { class: `world-map__area ${state}`, data: { map: a.id } }, ...parts);
  return el('button', { class: `world-map__area ${state}`, data: { map: a.id }, attrs: { type: 'button', 'aria-label': t(T().go, { map: a.name! }) }, on: { click: () => go(a.id) } }, ...parts);
}

function regionCard(r: WorldRegionVm, go: (mapId: string) => void): HTMLElement {
  if (r.name === null) return el('section', { class: 'world-map__region is-hidden' }, el('h3', { text: T().regionHidden }));
  return el(
    'section',
    { class: 'world-map__region' },
    art(r.backdrop, 'world-map__land'),
    el('h3', { text: r.name }),
    el('div', { class: 'world-map__road' }, ...r.road.map((a) => areaCard(a, go))),
    r.sides.length > 0 ? el('div', { class: 'world-map__sides' }, ...r.sides.map((a) => areaCard(a, go))) : null,
  );
}

const STEP: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** The lit pin nearest to `from` in the direction of the key: what lies off to the side counts double. */
function nextPin(root: HTMLElement, from: Element | null, [dx, dy]: [number, number]): HTMLElement | null {
  const pins = [...root.querySelectorAll<HTMLElement>('button.world-map__area')];
  if (!from || !pins.includes(from as HTMLElement)) return pins[0] ?? null;
  const mid = (n: Element) => ((b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 }))(n.getBoundingClientRect());
  const at = mid(from);
  let best: { pin: HTMLElement; far: number } | null = null;
  for (const pin of pins) {
    const p = mid(pin);
    const [along, off] = dx ? [(p.x - at.x) * dx, Math.abs(p.y - at.y)] : [(p.y - at.y) * dy, Math.abs(p.x - at.x)];
    const far = along + off * 2;
    if (along > 4 && (!best || far < best.far)) best = { pin, far };
  }
  return best?.pin ?? null;
}

export function worldMapBody(v: ReturnType<typeof worldMapVm>, go: (to: string) => void): HTMLElement {
  const known = v.regions.filter((r) => r.name !== null);
  const root = el(
    'div',
    { class: 'world-map' },
    el('p', { class: 'world-map__hint', text: v.others > 0 ? T().hint : T().alone }),
    el('div', { class: 'world-map__regions' }, ...known.map((r) => regionCard(r, go)), ...v.regions.filter((r) => r.name === null).map((r) => regionCard(r, go))),
    el('button', { class: 'c-button c-button--ghost world-map__camp', attrs: { type: 'button' }, on: { click: () => go('camp') } }, icon('hub'), vi.adventure.explore.portalCamp),
  );
  root.addEventListener('keydown', (e) => {
    // The key that opened the map is still held: it must not choose at once.
    if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) return e.preventDefault();
    const step = STEP[e.code];
    if (!step) return;
    e.preventDefault();
    const pin = nextPin(root, root.ownerDocument.activeElement, step);
    pin?.focus();
    pin?.scrollIntoView({ block: 'nearest' });
  });
  return root;
}

/** The dialog has just opened: the party's own area in view, the first other lit portal ready for the keys. */
export function startWorldMap(body: HTMLElement) {
  body.querySelector('.is-here')?.closest('.world-map__region')?.scrollIntoView({ block: 'nearest' });
  body.querySelector<HTMLElement>('.world-map__region:has(.is-here) button.world-map__area, button.world-map__area')?.focus({ preventScroll: true });
}
