// The sky over the world (GĐ12): the weather of the day drawn over the place the player is in (CSS: a tint and up to three repeating
// layers of tapered rain streaks, six-arm flakes or soft fog bands, far to near, by the effects level; a soft rainbow arc), and a small chip with the weather, a mark for a running festival and one for the merchant. Presentation only: the
// numbers of the weather run the same in every Area, seen or not. Re-rendered only when what it shows changes.
// A place whose scene draws its own weather (KIT_WEATHER_PLACES, ui/world/env) gets the chips only.
// An Area may narrow where the weather shows (setScope, fx-polish U2b): cut below a line (an aquarium's water surface) or none.
import { DAY_MS } from '../../core/clock';
import { FESTIVAL_RULES, MERCHANT_RULES } from '../../core/config/live';
import { canClaimGift, liveFestival } from '../../core/live/festival';
import { merchantVisits } from '../../core/live/visit';
import type { WorldSave } from '../../core/save/world';
import { vi } from '../../i18n/vi';
import { weatherNow } from '../../systems/weather/live';
import type { PanelId } from '../components/popup';
import { el } from '../dom';
import { localOffsetMs } from '../localDay';
import { art } from '../components/icon';
import { KIT_WEATHER_PLACES, skyClip, skyPlan, type SkyScope } from './skyLook';
import type { EffectsMode } from '../../systems/animation/rankAtmosphere';

export interface SkyDeps {
  save: () => WorldSave | null;
  now: () => number;
  open: (panel: PanelId) => void;
}

export interface SkyLayer {
  root: HTMLElement;
  /** Re-reads the world; `place` is the Area on screen (the Adventure has no weather of its own). */
  update: (place: string, reduceMotion: boolean, effects?: EffectsMode) => void;
  /**
   * Where Area `place` lets the weather show (px of this layer), null = everywhere. It applies only while that place is on
   * screen, so leaving the Area resets it and the order of a scene's wake and the place change does not matter.
   */
  setScope: (place: string, scope: SkyScope | null) => void;
}

export function createSkyLayer(d: SkyDeps): SkyLayer {
  const fx = el('div', { class: 'sky__fx', attrs: { 'aria-hidden': 'true' } });
  const chips = el('div', { class: 'sky__chips' });
  const root = el('div', { class: 'sky', data: { weather: 'sunny' } }, fx, chips);
  let shown = '';
  let current = '';
  const scopes = new Map<string, SkyScope>();
  let clipShown = '';
  // The scope of the place on screen: hide the overlay or cut it below a line (a CSS mask with a soft edge).
  const applyScope = () => {
    const clip = skyClip(KIT_WEATHER_PLACES.has(current) ? { suppressed: true } : scopes.get(current));
    const signature = `${clip.suppressed}|${clip.mask ?? ''}`;
    if (signature === clipShown) return;
    clipShown = signature;
    fx.hidden = clip.suppressed;
    fx.style.maskImage = clip.mask ?? '';
    fx.style.setProperty('-webkit-mask-image', clip.mask ?? '');
  };

  const chip = (picture: HTMLElement | string | null, label: string, panel: PanelId, kind: string) =>
    el(
      'button',
      { class: `sky__chip sky__chip--${kind}`, attrs: { type: 'button', title: label, 'aria-label': label }, on: { click: () => d.open(panel) } },
      typeof picture === 'string' ? el('span', { class: 'sky__glyph', text: picture, attrs: { 'aria-hidden': 'true' } }) : picture,
      el('span', { class: 'sky__text', text: label }),
    );

  return {
    root,
    setScope(place, scope) {
      if (scope) scopes.set(place, scope);
      else scopes.delete(place);
      if (place === current) applyScope();
    },
    update(place, reduceMotion, effects = 'full') {
      if (place !== current) {
        current = place;
        applyScope();
      }
      const save = d.save();
      const now = d.now();
      const hidden = save === null || place === 'adventure';
      const offset = localOffsetMs(now);
      const weather = save ? weatherNow(save, now, offset) : 'sunny';
      const day = Math.floor((now + offset) / DAY_MS);
      const festival = save ? liveFestival(day, save.live.dev.festival, FESTIVAL_RULES) : null;
      const merchant = save ? merchantVisits(day, MERCHANT_RULES, save.live.dev.merchant) : false;
      const gift = save !== null && festival !== null && canClaimGift(save, day, FESTIVAL_RULES);
      const signature = [place, hidden, weather, festival?.id ?? '', merchant, gift, reduceMotion, effects].join('|');
      if (signature === shown) return;
      shown = signature;
      root.hidden = hidden;
      root.dataset.weather = weather;
      root.dataset.place = place;
      root.classList.toggle('is-still', reduceMotion);
      root.dataset.effects = effects;
      const plan = skyPlan(effects, reduceMotion, weather);
      if (fx.dataset.bands !== plan.bands.join(' ')) {
        fx.dataset.bands = plan.bands.join(' ');
        fx.replaceChildren(...plan.bands.map((band) => el('div', { class: `sky__band sky__band--${band}` })));
      }
      chips.replaceChildren(
        chip(art(`ui_icon_weather_${weather}`, 'sky__picture'), vi.weather.names[weather], 'weather', 'weather'),
        ...(festival ? [chip(art(festival.artId, 'sky__picture'), gift ? `${festival.nameVi} · ${vi.festival.giftWaiting}` : festival.nameVi, 'festival', 'festival')] : []),
        ...(merchant ? [chip(art(MERCHANT_RULES.artId, 'sky__picture'), vi.weather.merchantBadge, 'merchant', 'merchant')] : []),
      );
    },
  };
}
