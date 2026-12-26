// The statuses of the fighters on the battle stage (decision 044 status_overlay): the badge (`st_…`) of a status that has just come pops
// by the head and is gone (the plate and the team panel keep the lasting badges, owner 1.1), the body coloured while a status says so, a frame of a strip laid over it (the ice of Freeze), and the little
// loop a status plays while it lasts (a spore rising from a poisoned unit…). With reduced motion a badge fades in place; nothing loops.
import type * as Phaser from 'phaser';
import type { StatusId } from '../../../../systems/combat/types';
import { BATTLE_FX } from '../../logic/config/content';
import { loopCues } from '../../ui/battleScript';
import { statusDelta } from '../../ui/statusDelta';
import type { ScriptCue } from '../../ui/battleScript';
import { AIR_DEPTH } from './fxBursts';
import { shapeKey } from './fxTextures';
import type { FxAnchor } from './fxPlayer';
import { stripStill } from './stripTiming';

/** At most so many badges at once, each for this long. */
const SHOWN = 3;
const POP_MS = 1700;

interface Held {
  badges: Phaser.GameObjects.Image[];
  /** The statuses that came lately and when. */
  fresh: { status: string; at: number }[];
  cover: Phaser.GameObjects.Image | null;
  /** When each status of the unit last played its loop. */
  looped: Map<string, number>;
  /** The statuses seen last frame (for the expire diff, ANIM-003). */
  seen: Set<string>;
  /** The things circling the unit, by status (ANIM-003 layers). */
  layers: Map<string, Phaser.GameObjects.Image[]>;
}

export class StatusBadges {
  private held = new Map<string, Held>();
  /** Units seen at least once (a first sight has no previous statuses to diff against). */
  private known = new Set<string>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly want: (id: string) => void,
  ) {}

  /** The colour a status gives the body of the unit now (the last one that has one), or null. */
  tintOf(statuses: readonly string[]): number | null {
    let tint: number | null = null;
    let best = -1;
    for (const s of statuses) {
      const def = BATTLE_FX.statuses[s as StatusId];
      // The highest priority wins; of equal ones the later (ANIM-003).
      if (def?.tint && (def.priority ?? 0) >= best) {
        tint = def.tint.color;
        best = def.priority ?? 0;
      }
    }
    return tint;
  }

  /** Whether a status makes the body sway like a dizzy one (Stun). */
  swaying(statuses: readonly string[]): boolean {
    return statuses.some((s) => BATTLE_FX.statuses[s as StatusId]?.sway === true);
  }

  /** Draws the circling layers of the statuses on a unit; a status that is gone takes its layers away. */
  private drawLayers(h: Held, u: { statuses: readonly string[]; down: boolean }, a: FxAnchor | undefined, now: number, reduce: boolean) {
    const live = new Set<string>();
    if (a && !u.down) {
      for (const s of u.statuses) {
        const layers = BATTLE_FX.statuses[s as StatusId]?.layers;
        if (!layers) continue;
        live.add(s);
        const pool = h.layers.get(s) ?? [];
        h.layers.set(s, pool);
        let at = 0;
        for (const l of layers) {
          const manifest = /^fx[sp]_/.test(l.img);
          if (manifest) this.want(l.img);
          const key = manifest && this.scene.textures.exists(l.img) ? l.img : shapeKey(manifest ? 'star' : (l.img as never));
          const anchor = l.spot === 'head' ? a.head : l.spot === 'chest' ? a.chest : a.feet;
          for (let i = 0; i < l.n; i += 1) {
            const img = (pool[at] ??= this.scene.add.image(0, 0, key));
            at += 1;
            if (img.texture.key !== key) img.setTexture(key);
            const ang = (l.phase ?? 0) + (reduce ? 0 : (now / 1000) * l.speed) + (i * Math.PI * 2) / l.n;
            const back = Math.sin(ang) < 0 && l.ry > 0;
            const beat = l.pulse ? 1 + Math.sin((now / 1000) * 1.2 * Math.PI * 2) * l.pulse : 1;
            const size = a.width * l.size * (back ? 0.8 : 1) * (reduce ? 1 : beat);
            img.setVisible(true).setPosition(anchor.x + Math.cos(ang) * l.rx * a.width, anchor.y + Math.sin(ang) * l.ry * a.width)
              .setDisplaySize(size, size)
              .setAlpha((l.alpha ?? 1) * (back ? 0.6 : 1))
              .setDepth(back ? 1000 + a.feet.y - 0.5 : AIR_DEPTH - 6);
            if (!manifest) img.setBlendMode(1);
            if (l.tint !== undefined) img.setTint(l.tint);
          }
        }
        for (let j = at; j < pool.length; j += 1) pool[j]!.setVisible(false);
      }
    }
    for (const [s, pool] of h.layers) {
      if (live.has(s)) continue;
      for (const img of pool) img.destroy();
      h.layers.delete(s);
    }
  }

  /** Whether a status holds the body perfectly still (Freeze): no breathing, no bobbing. */
  frozenBody(statuses: readonly string[]): boolean {
    return statuses.some((s) => BATTLE_FX.statuses[s as StatusId]?.freezeBody === true);
  }

  /** Draws the badges of every unit at `now`; returns the loops due now (played by the caller unless motion is reduced). */
  update(units: readonly { id: string; statuses: readonly string[]; down: boolean }[], anchors: ReadonlyMap<string, FxAnchor>, now: number, reduce: boolean): ScriptCue[] {
    const due: ScriptCue[] = [];
    const seen = new Set<string>();
    for (const u of units) {
      seen.add(u.id);
      const a = anchors.get(u.id);
      const h: Held = this.held.get(u.id) ?? { badges: [], fresh: [], cover: null, looped: new Map(), seen: new Set(), layers: new Map() };
      this.held.set(u.id, h);
      h.fresh = u.down ? [] : h.fresh.filter((f) => now - f.at < POP_MS);
      const shown = h.fresh.slice(-SHOWN).map((f) => ({ at: f.at, icon: BATTLE_FX.statuses[f.status as StatusId]?.icon ?? '' })).filter((x) => this.scene.textures.exists(x.icon));
      while (h.badges.length < shown.length) h.badges.push(this.scene.add.image(0, 0, shown[h.badges.length]!.icon).setDepth(AIR_DEPTH - 5));
      h.badges.forEach((b, i) => {
        const f = shown[i];
        if (!f || !a) return void b.setVisible(false);
        if (b.texture.key !== f.icon) b.setTexture(f.icon);
        const k = (now - f.at) / POP_MS;
        const size = Math.min(64, Math.max(26, a.width * 0.24)) * (reduce ? 1 : Math.min(1, 0.4 + k * 6));
        const dir = a.side === 'ally' ? 1 : -1;
        b.setVisible(true).setDisplaySize(size, size).setAlpha(Math.min(1, k * 8, (1 - k) * 3))
          .setPosition(a.head.x + dir * (a.width * 0.26 + i * size * 1.05), a.feet.y - a.height * 0.72 - (reduce ? 0 : k * 22));
      });
      this.drawLayers(h, u, a, now, reduce);
      // A strip frame laid over the body (Freeze).
      const cover = u.down ? null : u.statuses.map((s) => BATTLE_FX.statuses[s as StatusId]?.cover).find((c) => !!c) ?? null;
      if (cover && a) {
        this.want(cover.img);
        if (this.scene.textures.exists(cover.img)) {
          const frame = Math.min(stripStill(cover.frame, this.scene.anims.get(cover.img)?.frameRate), this.scene.textures.get(cover.img).frameTotal - 2);
          h.cover ??= this.scene.add.image(0, 0, cover.img, frame);
          h.cover.setTexture(cover.img, frame).setVisible(true).setDepth(1000 + a.feet.y + 0.5).setAlpha(cover.alpha).setPosition(a.chest.x, a.feet.y - a.height * 0.48).setDisplaySize(a.width * 1.15, a.height * 1.1);
        }
      } else h.cover?.setVisible(false);
      // A status that was on the unit last frame and is gone plays its expire script once (a unit seen for the first time, or one
      // knocked out, plays none: no false expiry on a reload).
      const known = this.known.has(u.id);
      const delta = statusDelta(known ? h.seen : null, u.statuses, u.down);
      this.known.add(u.id);
      h.seen = new Set(u.statuses);
      for (const status of delta.added) {
        const icon = BATTLE_FX.statuses[status as StatusId]?.icon;
        if (icon) this.want(icon);
        h.fresh.push({ status, at: now });
      }
      if (!reduce) {
        for (const s of delta.removed) {
          const expire = BATTLE_FX.statuses[s as StatusId]?.expire;
          if (expire && expire.length > 0) due.push(...loopCues(expire, u.id));
        }
      }
      if (reduce || u.down) continue;
      for (const s of u.statuses) {
        const loop = BATTLE_FX.statuses[s as StatusId]?.loop;
        if (!loop) continue;
        const last = h.looped.get(s);
        if (last === undefined) {
          // The first loop waits a little so it does not land on the status' own entrance.
          h.looped.set(s, now - loop.every * 0.4);
          continue;
        }
        if (now - last < loop.every) continue;
        h.looped.set(s, now);
        due.push(...loopCues(loop.script, u.id));
      }
      for (const s of h.looped.keys()) if (!u.statuses.includes(s)) h.looped.delete(s);
    }
    for (const [id, h] of this.held) {
      if (seen.has(id)) continue;
      for (const b of h.badges) b.destroy();
      for (const pool of h.layers.values()) for (const img of pool) img.destroy();
      h.cover?.destroy();
      this.held.delete(id);
      this.known.delete(id);
    }
    return due;
  }

  hideAll() {
    // A battle is over (or not shown): the next one starts with no memory of statuses, so none expires falsely.
    this.known.clear();
    for (const h of this.held.values()) {
      for (const b of h.badges) b.setVisible(false);
      h.cover?.setVisible(false);
      for (const pool of h.layers.values()) for (const img of pool) img.setVisible(false);
    }
  }
}
