// Talking to a guide of the world (the NPC button of each Area, the Breeding House): the face, what they say in a bubble, and the
// things to ask as buttons with a picture each.
import { vi } from '../../i18n/vi';
import { el } from '../dom';
import { art } from './icon';
import { group } from './group';

export interface TalkNpc {
  nameVi: string;
  artId: string;
  greetingVi: string;
  topics: readonly { id: string; titleVi: string; textVi: string }[];
}

/** Pictures of the topics (content/shared/npcs.json); one that has none shows the guide's book. */
const TOPIC_ART: Record<string, string> = {
  feed: 'ui_btn_feed', care: 'ui_icon_happiness', sick: 'ui_btn_heal', purpose: 'ui_area_farm', orders: 'ui_icon_order', market: 'ui_icon_gold', decor: 'ui_hud_hub',
  plant: 'ui_area_garden', ripe: 'ui_item_carrot', fertilizer: 'ui_item_fertilizer', mill: 'ui_item_food_premium', loop: 'ui_icon_adv_auto',
  traits: 'ui_icon_trait_lucky_star', hidden: 'ui_icon_lock', luck: 'ui_icon_trait_golden_hoof', pedigree: 'ui_btn_breed', codex: 'ui_hud_collection',
  fishing: 'ui_aqua_fish', tank: 'ui_icon_water', release: 'ui_item_fish_goldfish', scales: 'ui_item_pearl', breed: 'ui_btn_breed',
  water: 'ui_item_pure_water', flowers: 'ui_aqua_flower', night: 'ui_item_flower_moon_lily', potions: 'ui_item_potion_healing', mutation: 'ui_item_flower_rainbow_rose',
  start: 'ui_icon_adv_map', team: 'ui_icon_adv_formation', battle: 'ui_icon_adv_attack', gear: 'ui_item_equip_iron_sword', lose: 'ui_icon_health', bond: 'ui_btn_breed',
};

/** `between`: what the place adds between the bubble and the questions. */
export function npcTalk(npc: TalkNpc, ...between: (HTMLElement | null)[]): HTMLElement {
  const answer = el('p', { class: 'npc__answer', text: npc.greetingVi, attrs: { 'aria-live': 'polite' } });
  const buttons = npc.topics.map((topic) =>
    el(
      'button',
      {
        class: 'npc__topic',
        attrs: { type: 'button', 'aria-pressed': 'false' },
        on: {
          click: (e) => {
            answer.textContent = topic.textVi;
            for (const b of buttons) b.setAttribute('aria-pressed', String(b === e.currentTarget));
          },
        },
      },
      art(TOPIC_ART[topic.id] ?? 'ui_hud_collection', 'npc__topic-art'),
      el('span', { text: topic.titleVi }),
    ),
  );
  return el(
    'div',
    { class: 'npc' },
    el('div', { class: 'npc__head' }, art(npc.artId, 'npc__art', npc.nameVi), el('div', { class: 'npc__bubble' }, el('b', { class: 'npc__name', text: npc.nameVi }), answer)),
    ...between,
    buttons.length > 0 ? group(vi.breeder.topics, {}, el('div', { class: 'npc__topics' }, ...buttons)) : null,
  );
}
