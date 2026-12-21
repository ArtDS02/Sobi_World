// Where things stand on the canvas, for the DOM layer over the map (explore-hud-minimal B4): the bubble over the thing in reach, and the
// leader's frame (the HUD steps aside for it, B5). Pure: the renderers hand over their own point-to-canvas function, the clock is injected.
import type { AreaMap } from '../logic/config/content';
import { groupPosition, thingsOf } from '../logic/maps';
import type { AdventureSceneState, SceneGroup } from './sceneState';

export type CanvasOf = (px: { x: number; y: number }) => { x: number; y: number };

/** A rectangle in shares of the canvas (0..1 of its width and height). */
export interface MarkRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A foe's tag as the bubble shows it while that foe is in reach (the canvas tag steps aside then, foeMarks.ts). */
export interface FoeTag {
  kind: SceneGroup['kind'];
  elements: SceneGroup['elements'];
  count: number;
  corruption: number;
  /** The variant's or the class's name (the canvas tag's ribbon), and whether it sleeps. */
  ribbon: string | null;
  asleep: boolean;
}

/**
 * What the DOM layer is told: the leader's frame, and the top-centre of what the interact key would act on (a foe wins over a thing);
 * for a foe, its tag (null: a mimic, which shows none).
 */
export interface SceneMarks {
  leader: MarkRect | null;
  focus: { x: number; y: number; tag?: FoeTag | null } | null;
}

/** The camera as far as the point-to-canvas maths goes (a Phaser camera has all of these). */
export interface CameraLike {
  scrollX: number;
  scrollY: number;
  zoom: number;
  width: number;
  height: number;
}

/** Where a point of the area (design px) is on the canvas (canvas px) for a camera that zooms about the middle of its frame. */
export function cameraToCanvas(cam: CameraLike, px: { x: number; y: number }): { x: number; y: number } {
  return { x: (px.x - cam.scrollX - cam.width / 2) * cam.zoom + cam.width / 2, y: (px.y - cam.scrollY - cam.height / 2) * cam.zoom + cam.height / 2 };
}

/** The leader's picture (design px): about this wide and this tall, standing on its feet point. */
export const LEADER_BOX = { w: 64, h: 101 } as const;

/** Canvas px per design px at a point (the camera's zoom, or the diorama's view). */
export function scaleAt(canvasOf: CanvasOf, at: { x: number; y: number }): number {
  const a = canvasOf(at);
  const b = canvasOf({ x: at.x + 100, y: at.y });
  return Math.hypot(b.x - a.x, b.y - a.y) / 100;
}

export interface Size {
  w: number;
  h: number;
}

/** The marks for the state of this frame: `leaderAt` the feet, `focus` the foe group or thing the key would act on (null: none). */
export function marksOf(canvasOf: CanvasOf, size: Size, map: AreaMap, s: AdventureSceneState, leaderAt: { x: number; y: number }, foe: string | null, focus: string | null, targets?: ReturnType<typeof thingsOf>): SceneMarks {
  const k = scaleAt(canvasOf, leaderAt);
  const feet = canvasOf(leaderAt);
  const leader = { x: (feet.x - (LEADER_BOX.w * k) / 2) / size.w, y: (feet.y - LEADER_BOX.h * k) / size.h, w: (LEADER_BOX.w * k) / size.w, h: (LEADER_BOX.h * k) / size.h };
  // The top-centre of the target: its feet point lifted by its drawn height (a group's size, a thing's tiles).
  let base: { x: number; y: number } | null = null;
  let tiles = 1;
  let tag: FoeTag | null | undefined;
  const row = foe ? map.groups.find((g) => g.id === foe) : undefined;
  if (row) {
    base = groupPosition(map, row);
    const g = s.groups.find((x) => x.id === row.id);
    tiles = g?.size ?? 2;
    // The bubble stands on the foe's head and carries its tag (the canvas tag is hidden while the foe is in reach).
    tag = !g || g.disguised ? null : { kind: g.kind, elements: g.elements, count: g.count, corruption: g.corruption, ribbon: g.affix?.name ?? g.title, asleep: g.asleep };
  } else if (focus) {
    const th = (targets ?? thingsOf(map)).find((x) => x.id === focus);
    if (th) {
      base = { x: (th.x + th.w / 2) * map.tile, y: (th.y + th.h) * map.tile };
      tiles = th.kind === 'chest' ? 1.2 : th.h;
    }
  }
  if (!base) return { leader, focus: null };
  const at = canvasOf(base);
  const kk = scaleAt(canvasOf, base);
  const y = (at.y - tiles * map.tile * kk) / size.h;
  return { leader, focus: tag === undefined ? { x: at.x / size.w, y } : { x: at.x / size.w, y, tag } };
}

/** At most this many marks in any second, forced ones included. */
export const MARKS_PER_S = 30;
/** Of the 30, this many are kept for forced sends (what is in reach changed), so such a change still goes out on its own frame. */
export const MARKS_FORCED_RESERVE = 2;

/**
 * Sends marks to the DOM layer: never more than 30 in any 1 s window (forced sends counted too); plain sends not closer than 1/30 s,
 * only when something moved by more than a pixel, and only while the window has more than the forced reserve left. A forced send
 * goes out on its frame while the window has room; else it waits for the first frame that has room.
 */
export class MarkSender {
  private last: SceneMarks | null = null;
  private at = -Infinity;
  private key = '';
  /** When the sends of the last second went out, oldest first. */
  private readonly times: number[] = [];
  /** A forced send waiting for room in the window. */
  private pending = false;

  /** Forgets what was sent (a map entered again): the next marks go out. */
  reset() {
    this.last = null;
    this.key = '';
  }

  /** One frame: the marks of this state, sent at once when what is in reach changed. */
  frame(canvasOf: CanvasOf, size: Size, map: AreaMap, s: AdventureSceneState, leaderAt: { x: number; y: number }, foe: string | null, focus: string | null, now: number, out: (m: SceneMarks) => void, targets?: ReturnType<typeof thingsOf>) {
    const key = `${foe ?? ''}|${focus ?? ''}`;
    // Skip projection when a normal update cannot be sent. A new focus
    // or a pending forced update must still get this frame's coordinates.
    const force = key !== this.key;
    if (!force && !this.pending && this.last && now - this.at < 1000 / MARKS_PER_S) return;
    this.send(marksOf(canvasOf, size, map, s, leaderAt, foe, focus, targets), size, now, force, out);
    this.key = key;
  }

  send(m: SceneMarks, size: Size, now: number, force: boolean, out: (m: SceneMarks) => void) {
    while (this.times.length > 0 && now - this.times[0]! >= 1000) this.times.shift();
    if (force || this.pending || !this.last) {
      if (this.times.length >= MARKS_PER_S) {
        this.pending = true;
        return;
      }
    } else if (now - this.at < 1000 / MARKS_PER_S || this.times.length >= MARKS_PER_S - MARKS_FORCED_RESERVE || !marksMoved(this.last, m, size)) return;
    this.pending = false;
    this.last = m;
    this.at = now;
    this.times.push(now);
    out(m);
  }
}

const away = (a: number, b: number, px: number) => Math.abs(a - b) * px > 1;
/** What the bubble draws of a tag (it changes when a member falls or the group wakes). */
export const tagKey = (t: FoeTag | null | undefined): string => (t ? `${t.kind}|${t.elements.join(',')}|${t.count}|${t.corruption}|${t.ribbon ?? ''}|${t.asleep}` : '');

/** Whether `b` differs from `a` by more than a canvas pixel anywhere. */
export function marksMoved(a: SceneMarks, b: SceneMarks, size: Size): boolean {
  if ((a.focus === null) !== (b.focus === null) || (a.leader === null) !== (b.leader === null)) return true;
  if (tagKey(a.focus?.tag) !== tagKey(b.focus?.tag)) return true;
  if (a.focus && b.focus && (away(a.focus.x, b.focus.x, size.w) || away(a.focus.y, b.focus.y, size.h))) return true;
  if (a.leader && b.leader) return away(a.leader.x, b.leader.x, size.w) || away(a.leader.y, b.leader.y, size.h) || away(a.leader.w, b.leader.w, size.w) || away(a.leader.h, b.leader.h, size.h);
  return false;
}
