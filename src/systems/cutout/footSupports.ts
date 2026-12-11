import type { CutoutRig } from '../../../content/schemas/anim/cutout';
import type { LocalPose } from '../animation/clip';
import { matrices, project, unproject, type Point } from './rigMath';

/** Pin each support at its first actual floor contact, in the scene's coordinates. */
export class FootSupports {
  private supports = new Map<string, Point>();
  private mirrored = false;

  constructor(private readonly rig: CutoutRig) {}

  lock(pose: LocalPose, planted: Set<string>, ground: (Point & { scale: number }) | undefined, mirrored: boolean) {
    if (mirrored !== this.mirrored) this.supports.clear();
    this.mirrored = mirrored;
    if (!ground || !planted.size) { this.supports.clear(); return; }
    const facing = mirrored ? -1 : 1;
    const world = matrices(this.rig, pose);
    const held = new Map<string, Point>();
    for (const id of planted) {
      const part = this.rig.parts[id]!;
      const posePart = pose.get(id)!;
      const foot = project(world.get(id)!, ...part.foot!.offset);
      const sole = { x: ground.x + facing * foot.x * ground.scale, y: ground.y + foot.y * ground.scale };
      const anchor = this.supports.get(id) ?? sole;
      const parent = world.get(part.parent ?? 'root')!;
      const actual = unproject(parent, foot.x, foot.y);
      const desired = unproject(parent, (anchor.x - ground.x) / (facing * ground.scale), (anchor.y - ground.y) / ground.scale);
      const dx = desired.x - actual.x;
      const dy = desired.y - actual.y;
      // A discontinuous move (or a stance carried too far on a turn) cannot drag the
      // whole leg away from its socket. Release it and let the gait plant it again.
      if (Math.hypot(dx, dy) > Math.hypot(...part.foot!.offset) * 0.45) {
        planted.delete(id);
        continue;
      }
      held.set(id, anchor);
      posePart.x += dx;
      posePart.y += dy;
    }
    this.supports = held;
  }
}
