// The exploration HUD's motion (explore-hud-minimal design §B5): the corners fade while the party walks on, and a cluster the leader's
// frame comes near steps aside. The fade is a class on the Adventure's host (no redraw); a cluster that steps aside is a class in its
// own markup (`is-dodged`), so the view draws it and a redraw never loses it. The numbers and the rules are in exploreHudVm.ts.
// Walking is a hand on the move keys (the camera keeps the leader still on the screen, so the leader's frame says nothing of it).
import type { SceneMarks } from '../scene/sceneMarks';
import { STANDING, dodgedClusters, leaderBox, teamHp, walkFaded, walkHurt, walkSample, type WalkState } from './exploreHudVm';

/** The clusters that can step aside, by the id the view knows them by, and where each is on the page. */
const CLUSTERS = { top: '.adventure-explore__top', where: '.adventure-explore__where' } as const;
export type ClusterId = keyof typeof CLUSTERS;

/** How often the move keys are looked at while a hand is on them (ms). */
const TICK_MS = 30;

export interface HudMotion {
  /** A key went down: look at the move keys now and until they are let go. */
  poke(): void;
  /** The scene's marks: where the leader's frame is decides which clusters step aside. */
  mark(m: SceneMarks): void;
  /** The party's health as the exploration view draws it (null: no map on screen). */
  team(hp: { hpPercent: number }[] | null): void;
  /** Which clusters are stepping aside now. */
  dodged(): Record<ClusterId, boolean>;
  dispose(): void;
}

export function createHudMotion(host: HTMLElement, now: () => number, onChange: () => void, moving: () => boolean): HudMotion {
  let walk: WalkState = STANDING;
  let faded = false;
  let hp: number | null = null;
  let aside: Record<ClusterId, boolean> = { top: false, where: false };
  let tick: ReturnType<typeof setInterval> | null = null;

  const look = () => {
    walk = walkSample(walk, moving(), now());
    const next = walkFaded(walk, now());
    if (next !== faded) {
      faded = next;
      host.classList.toggle('is-walking', next);
    }
    if (walk.since === null && tick !== null) {
      clearInterval(tick);
      tick = null;
    }
  };
  const poke = () => {
    look();
    if (walk.since !== null && tick === null) tick = setInterval(look, TICK_MS);
  };

  return {
    poke,
    mark(m) {
      const frame = host.getBoundingClientRect();
      const box = m.leader ? leaderBox(m.leader, frame) : null;
      const boxes = Object.fromEntries((Object.keys(CLUSTERS) as ClusterId[]).map((id) => {
        const r = host.querySelector(CLUSTERS[id])?.getBoundingClientRect();
        return [id, r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null];
      }));
      const hit = new Set(dodgedClusters(box, boxes));
      const next = { top: hit.has('top'), where: hit.has('where') };
      if (next.top === aside.top && next.where === aside.where) return;
      aside = next;
      onChange();
    },
    team(party) {
      const sum = party ? teamHp(party) : null;
      walk = walkHurt(walk, sum, hp);
      hp = sum;
      look();
    },
    dodged: () => aside,
    dispose() {
      if (tick !== null) clearInterval(tick);
      tick = null;
      host.classList.remove('is-walking');
    },
  };
}
