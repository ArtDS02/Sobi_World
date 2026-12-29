// The battle field (adventure-big-update-1 §1, §3, §9): a unit in its place (battleSpots.ts; ours left facing right, theirs right facing
// left) with its name plate (battlePlate.ts), its numbers and its target marker while an action is being aimed, the big marker over a
// whole side, and the turn bar at the very top.
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import type { Run } from '../logic/state';
import { floaterEl } from './battleFxView';
import type { FloaterVm } from './battleFloaters';
import { type BattleActionVm, type BattleVm, type UnitVm, effectOn } from './battleVm';
import { OrderTracker, slotMotions } from './turnBarMotion';
import { plate } from './battlePlate';
import { type Spot, sideSpots } from './battleSpots';
import { type ViewCtx, iconOf } from './viewKit';
import { raises } from './vmKit';
import { act } from './battleCommand';
import { frameAir } from './battleFrames';
import { battleLook, towers } from '../logic/foeSizes';
import { mirrored } from './motionProfiles';
import { fitFallbackShadow } from './battleFootprint';

export const portrait = (u: { art: string; name: string }, cls: string) =>
  art(u.art, cls, u.name) ?? el('span', { class: cls });

/** The units a marker can be put on for an action aimed at one unit (or at the actor itself). */
function aimable(u: UnitVm, action: BattleActionVm, actor: string | null): boolean {
  if (u.down !== raises(action.id)) return false;
  if (action.aim === 'enemy') return u.side === 'enemy';
  if (action.aim === 'ally') return u.side === 'ally';
  if (action.aim === 'self') return u.id === actor;
  return false;
}

// ANIM-002: keep target markers above other bodies and nameplates.
const AIM_Z_LIFT = 100;

/** The ring with an X that fires the action on what it marks. */
function marker(
  label: string,
  onClick: () => void,
  cls = '',
  extra: HTMLElement | null = null,
  style = '',
): HTMLElement {
  return el(
    'button',
    {
      class: `adv-reticle${cls}`,
      attrs: { type: 'button', 'aria-label': label, title: label, ...(style ? { style } : {}) },
      on: { click: (e) => (e.stopPropagation(), onClick()) },
    },
    el('span', { class: 'adv-reticle__ring', attrs: { 'aria-hidden': 'true' } }),
    el('span', { class: 'adv-reticle__x', attrs: { 'aria-hidden': 'true' } }),
    extra,
  );
}

export function unitOnField(
  u: UnitVm,
  spot: Spot,
  vm: BattleVm,
  ctx: ViewCtx,
  run: Run,
  floaters: readonly FloaterVm[],
  elapsed: number,
  falling: boolean,
  think: { delay: number; ms: number } | null = null,
): HTMLElement {
  const aim = ctx.state.aim;
  const can = !!aim && aimable(u, aim.action, vm.actor);
  const effect =
    can && aim && vm.actor && aim.action.aim !== 'self'
      ? effectOn(run.battle!, vm.actor, aim.action.element, aim.action.category, u.id)
      : null;
  const giant = towers(u.rank);
  const look = u.rank ? battleLook(u.art, u.rank) : null;
  // A unit knocked out in this step stands until its blow lands, then falls (the stage plays the fall).
  const down = u.down && !falling;
  const fieldUnit = el(
    'div',
    {
      class: `adventure-ui__unit adventure-ui__unit--${u.side}${u.active ? ' is-active' : ''}${down ? ' is-down' : ''}${can ? ' is-aimable' : ''}${u.boss ? ' is-boss' : ''}${u.elite ? ' is-elite' : ''}${giant ? ' is-giant' : ''}${u.corrupted ? ' is-corrupted' : ''}${mirrored(u.art, u.side) ? ' is-mirrored' : ''}`,
      attrs: {
        role: 'group',
        style: `left:${spot.x}%;top:${spot.y}%;z-index:${Math.round(spot.y) + (can ? AIM_Z_LIFT : 0)}${look ? `;--unit-scale:${look.scale.toFixed(3)};--unit-air:${frameAir(u.art, look).toFixed(3)};--spot-y:${spot.y}` : ''}`,
        'aria-label': `${u.name} ${u.hpText}`,
        title: u.intent ? `${u.name}: ${u.intent}` : u.name,
        'data-unit': u.id,
        'data-side': u.side,
        'data-art': u.art,
        'data-statuses': u.statuses.map((st) => st.id).join(','),
        'data-corruption': String(u.corruption),
        'data-low': !down && u.hpPercent < 25 ? '1' : '0',
        'data-boss': u.boss ? '1' : '0',
      },
    },
    plate(u, think),
    el(
      'span',
      { class: 'adventure-ui__body', attrs: { 'data-body': u.id } },
      el(
        'span',
        { class: 'adventure-ui__idle' },
        // The crying face of a hit (`<art>_hurt` in the manifest, adventure-big-update-1 §7) shows over the picture while the blow lands.
        el('span', { class: 'adventure-ui__face' }, portrait(u, 'adventure-ui__unit-art'), art(`${u.art}_hurt`, 'adventure-ui__unit-art adventure-ui__unit-hurt')),
      ),
      can && aim
        ? marker(
            `${aim.action.label} → ${u.name}`,
            () => act(aim.action, ctx, aim.action.aim === 'self' ? undefined : u.id),
            '',
            effect
              ? el('span', {
                  class: `adventure-ui__eff is-${effect.tone}`,
                  text: effect.reaction
                    ? `${effect.label} · ${t(vi.adventure.battle.reacts, { reaction: effect.reaction })}`
                    : effect.label,
                })
              : null,
          )
        : null,
      floaters.length > 0
        ? el('span', { class: 'adventure-ui__floats' }, ...floaters.map((f) => floaterEl(f, elapsed)))
        : null,
    ),
  );
  const body = fieldUnit.querySelector<HTMLElement>('[data-body]');
  const image = body?.querySelector('img.adventure-ui__unit-art');
  if (body && image instanceof HTMLImageElement) fitFallbackShadow(body, image, mirrored(u.art, u.side));
  return fieldUnit;
}

/** One big marker over a whole side (a skill that hits every enemy, or every ally). */
export function sideMarker(
  side: 'ally' | 'enemy',
  units: readonly UnitVm[],
  action: BattleActionVm,
  ctx: ViewCtx,
): HTMLElement | null {
  const spots = sideSpots(side, units);
  const standing = units.map((u, i) => ({ u, s: spots[i]! })).filter((x) => !x.u.down);
  if (standing.length === 0) return null;
  const xs = standing.map((x) => x.s.x);
  const ys = standing.map((x) => x.s.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2 - 12;
  const w = Math.max(...xs) - Math.min(...xs) + 22;
  const h = Math.max(...ys) - Math.min(...ys) + 34;
  const label = `${action.label} → ${vi.adventure.battle.aimAll}`;
  return marker(
    label,
    () => act(action, ctx),
    ` adv-reticle--side is-${side}`,
    el('span', { class: 'adv-reticle__label', text: vi.adventure.battle.aimAll }),
    `left:${cx}%;top:${cy}%;width:${w}%;height:${h}%`,
  );
}

const orders = new OrderTracker();
/** Width of one slot of the turn bar with its gap (rem). */
const SLOT_REM = 2.9;

/** The turn bar: the round, the one acting in the lit slot at the head, then the ones after it (the next round past the arrow). */
export function turnBar(vm: BattleVm): HTMLElement {
  const nowCount = vm.order.filter((o) => !o.next).length;
  const [head, ...rest] = vm.order;
  const keys = vm.order.map((o) => `${o.id}:${o.next ? 'n' : 'c'}`);
  const motions = slotMotions(orders.before(keys), keys);
  return el(
    'div',
    { class: 'adventure-ui__turnbar', attrs: { 'aria-label': vi.adventure.battle.order } },
    el(
      'span',
      { class: 'adventure-ui__pills' },
      vm.riftFloor !== null
        ? el('span', {
            class: 'adventure-ui__round-pill is-rift',
            text: t(vi.adventure.engage.rift.floor, { floor: vm.riftFloor }),
          })
        : null,
      el('span', {
        class: 'adventure-ui__round-pill',
        text: t(vi.adventure.battle.round, { round: vm.round }),
      }),
      vm.affix
        ? el(
            'span',
            { class: 'adventure-ui__round-pill is-affix', attrs: { title: vm.affix.name } },
            iconOf(vm.affix.art, vm.affix.name),
            el('span', { text: vm.affix.name }),
          )
        : null,
      vm.escapeIn !== null
        ? el('span', {
            class: 'adventure-ui__round-pill is-escape',
            text: t(vi.adventure.engage.escapeIn, { rounds: vm.escapeIn }),
          })
        : null,
    ),
    el(
      'div',
      { class: 'adventure-ui__turns' },
      el('span', { class: 'adventure-ui__turn-slot', attrs: { 'aria-hidden': 'true' } }),
      ...[head, ...rest].flatMap((o, i) =>
        o
          ? [
              i === nowCount && i > 0
                ? el('span', { class: 'adventure-ui__turn-sep', attrs: { 'aria-hidden': 'true' } })
                : null,
              el(
                'span',
                {
                  class: `adventure-ui__turn is-${o.side}${o.next ? ' is-next' : ''}${i === 0 ? ' is-now' : ''}${motions[i]?.shift ? ' is-shift' : ''}${motions[i]?.fresh ? ' is-new' : ''}`,
                  attrs: { title: o.name, 'data-turn': keys[i]!, ...(motions[i]?.shift ? { style: `--turn-shift:${motions[i]!.shift * SLOT_REM}rem` } : {}) },
                },
                portrait(o, 'adventure-ui__turn-art'),
              ),
            ]
          : [],
      ),
    ),
  );
}
