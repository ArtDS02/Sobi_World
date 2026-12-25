import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { scriptSchema, VFX3D_IDS } from '../../content/schemas/adventure/battleScript';
import { V6_CARDS, V6_TRACKS, poseTime } from '../../content/schemas/adventure/v6';
import { v6Effects } from '../../src/areas/adventure/scene/battle/vfx3d/v6';
import { BATTLE_FX, SKILLS } from '../../src/areas/adventure/logic/config/content';
import { previewMotion, v6ScriptInput } from '../../tools/admin/v6Lab';

// CPU tests run the real mesh builders and timeline without creating a renderer or a DOM canvas.
vi.mock('phaser', () => ({}));
vi.mock('../../src/areas/adventure/scene/battle/vfx3d/atlas', async (original) => ({
  ...(await original<typeof import('../../src/areas/adventure/scene/battle/vfx3d/atlas')>()),
  atlas: () => null,
}));

function snapshot(scene: THREE.Scene) {
  let values = 0,
    sum = 0;
  scene.traverseVisible((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const geo: THREE.BufferGeometry = obj.geometry;
    const count = geo instanceof THREE.InstancedBufferGeometry ? geo.instanceCount : undefined;
    for (const attr of Object.values(geo.attributes)) {
      const used = attr instanceof THREE.InstancedBufferAttribute ? count! : attr.count;
      if (used > attr.count) throw Error('Particle budget exceeded');
      const n = used * attr.itemSize;
      for (let j = 0; j < n; j++) sum += attr.array[j]! * (j + 1);
      values += n;
    }
    sum += obj.position.lengthSq() + obj.scale.lengthSq();
  });
  if (!Number.isFinite(sum)) throw Error('Non-finite geometry');
  return [values, sum];
}

describe('V6 animation library', () => {
  it('keeps all gameplay IDs separate and every act valid', () => {
    expect(V6_CARDS).toHaveLength(133);
    expect(new Set(V6_CARDS.map((x) => x.id)).size).toBe(133);
    expect(V6_CARDS.filter((x) => 'original' in x)).toHaveLength(11);
    expect(V6_CARDS.filter((x) => 'tell' in x)).toHaveLength(12);
    for (const [fx, t] of V6_TRACKS) {
      expect(VFX3D_IDS).toContain(fx);
      expect(SKILLS[fx]).toBeUndefined();
      if (t.card.original) expect(SKILLS[t.card.original]).toBeDefined();
      const motion = previewMotion(fx, ['a', 'b', 'c'], ['x', 'y', 'z'], true)!;
      const beat = motion.beats[0]!;
      expect(beat.impact).toBe(t.impact * motion.speed);
      expect(beat.end).toBe(t.end * motion.speed);
      const script = BATTLE_FX.skills[beat.skillId!]!.script!;
      expect(scriptSchema.safeParse(v6ScriptInput(fx, ['a', 'b', 'c'], ['x', 'y', 'z'])).success, fx).toBe(true);
      expect(script[0]).toMatchObject({ do: 'vfx3d', fx, dur: t.end });
    }
  });

  it('keeps four distinct phases, the terminal snap and the authored spacing between hits', () => {
    for (const [fx, t] of V6_TRACKS) {
      expect(t.release, fx).toBeGreaterThanOrEqual(t.mode === 'proc' ? 220 : 470);
      expect(t.impact - t.release, fx).toBeGreaterThanOrEqual(260);
      expect(t.settle, fx).toBeGreaterThan(t.hits[t.hits.length - 1]!);
      expect(t.end - t.settle, fx).toBeGreaterThanOrEqual(400);
      expect(t.end, fx).toBeLessThanOrEqual(3500);
      expect(poseTime(t, t.release)).toBe(t.pose.release);
      expect(poseTime(t, t.end)).toBe(t.pose.end);
      for (const hit of t.hits) {
        expect(poseTime(t, hit)).toBe(t.pose.impact + hit - t.impact);
        expect(poseTime(t, hit - 65)).toBe(poseTime(t, hit) - 65);
      }
      let prev = -1;
      for (let ms = 0; ms <= t.end; ms += 16) {
        const pose = poseTime(t, ms);
        if (!(pose > prev)) throw Error(fx + ' clock reversed at ' + ms);
        prev = pose;
      }
    }
  });

  it('forms weather over the target through the entire charge in either direction', () => {
    for (const fx of ['v6_003', 'v6_043', 'v6_043_plus', 'v6_054', 'v6_072', 'v6_087', 'v6_088', 'v6_090', 'v6_113', 'v6_125'] as const) {
      const t = V6_TRACKS.get(fx)!;
      for (const dir of [-1, 1]) {
        const scene = new THREE.Scene();
        const from = new THREE.Vector3(-2 * dir, 0, 0);
        const origin = new THREE.Vector3(2 * dir, 0, 0);
        const row = t.card.aim === 'row';
        const targets = row ? [origin, new THREE.Vector3(3 * dir, 0, -1), new THREE.Vector3(3 * dir, 0, 1)] : [origin];
        const handle = v6Effects[fx]({
          scene,
          from,
          tall: 1,
          unit: 1,
          origin,
          friends: [from, new THREE.Vector3(-3 * dir, 0, 1)],
          targets,
          struck: targets,
          durationMs: t.end,
          quality: 1,
          color: null,
          row,
        });
        for (const ms of [t.release * 0.48, t.release, t.impact - 90, t.impact + 30, t.release * 0.62]) {
          handle.update(ms);
          const clouds: THREE.Vector3[] = [];
          scene.traverseVisible((o) => {
            if (o instanceof THREE.Mesh && o.material.uniforms?.uGrow && o.material.uniforms?.uFlash) clouds.push(o.position);
          });
          expect(clouds.length, fx).toBeGreaterThan(0);
          const center = clouds[0]!;
          expect(center.x, fx).toBeCloseTo(row ? (dir * 8) / 3 : origin.x);
          expect(center.y, fx).toBeGreaterThan(1.15);
          for (const q of clouds) expect(q.x * dir, fx).toBeGreaterThan(1);
        }
        handle.update(t.end);
        expect(snapshot(scene)).toEqual([0, 0]);
        handle.dispose();
      }
    }
  });

  it('changes the visible meshes in every conditional preview at the same clock time', () => {
    const identical: string[] = [];
    for (const [fx, track] of V6_TRACKS) {
      if (track.mode !== 'plus') continue;
      const sample = (key: typeof fx) => {
        const scene = new THREE.Scene();
        const from = new THREE.Vector3(-2, 0, 0);
        const friends = [from, new THREE.Vector3(-3, 0, 1), new THREE.Vector3(-3, 0, -1)];
        const foes = [new THREE.Vector3(2, 0, 0), new THREE.Vector3(3, 0, -1), new THREE.Vector3(3, 0, 1)];
        const aim = key === 'v6_050_plus' ? 'ally' : track.card.aim;
        const targets = { self: [from], team: friends, ally: [friends[1]!], one: foes.slice(0, 1), pair: foes.slice(0, 2), row: foes, cycle: foes }[aim];
        const handle = v6Effects[key]({
          scene,
          from,
          tall: 1,
          unit: 1,
          origin: targets[0]!,
          friends,
          targets,
          struck: targets,
          durationMs: track.end,
          quality: 1,
          color: null,
          row: targets.length > 1,
        });
        try {
          return [track.release, track.impact - 96, track.impact + 36, track.impact + 268, track.end - 215].map((ms) => {
            handle.update(ms);
            return snapshot(scene);
          });
        } finally {
          handle.dispose();
        }
      };
      if (JSON.stringify(sample(fx)) === JSON.stringify(sample(V6_CARDS[track.n - 1]!.id))) identical.push(fx);
    }
    expect(identical).toEqual([]);
  });

  it('can replay every track in either direction, at full and reduced quality, without leaking meshes', () => {
    const scene = new THREE.Scene();
    for (const [fx, t] of V6_TRACKS) {
      for (const dir of [1, -1]) {
        const fast = dir === -1;
        const speed = fast ? 0.55 : 1;
        const from = new THREE.Vector3(-dir * 2, 0, 0);
        const targets = [new THREE.Vector3(dir * 2, 0, 0)];
        if (!fast) targets.push(new THREE.Vector3(dir * 3, 0, -1), new THREE.Vector3(dir * 3, 0, 1));
        const handle = v6Effects[fx]({
          scene,
          from,
          tall: 1,
          unit: 1,
          origin: targets[0]!,
          friends: [from],
          targets,
          struck: targets,
          durationMs: t.end * speed,
          quality: fast ? 0.3 : 1,
          color: null,
          row: !fast,
        });
        handle.update(t.impact * speed);
        const first = snapshot(scene);
        for (const ms of [0, t.release, t.impact + 150, t.end - 1, t.end]) {
          handle.update(ms * speed);
          snapshot(scene);
        }
        expect(snapshot(scene), fx).toEqual([0, 0]);
        handle.update(t.impact * speed);
        expect(snapshot(scene), fx).toEqual(first);
        handle.dispose();
        expect(scene.children).toHaveLength(0);
      }
    }
  });
});
