// See docs/animation/vfx3d/v6/<fx>.md. No timers or access to the combat state.
import { V6_TRACKS, poseTime, type V6Id } from '../../../../../../../content/schemas/adventure/v6';
import { disposeTree, type Vfx3dFactory } from '../stage3d';
import { type Score, Cue } from './cue';
import { Paint, ease } from './paint';
import { elemental } from './elemental';
import { ultimates } from './ultimates';
import { heroes } from './heroes';
import { monsters } from './monsters';
import { blight } from './blight';
import { hollow } from './hollow';
import { eclipse } from './eclipse';
import { elementsSecond } from './elementsSecond';
import { duets } from './duets';
import { revisions } from './revisions';
import { voidAndHybrids } from './voidAndHybrids';
import { monsterTells } from './monsterTells';
import { corruptStorm } from './corruptStorm';
import { trigger } from './trigger';

const cast: Record<number, Score> = {
  ...elemental,
  ...elementsSecond,
  ...duets,
  ...revisions,
  ...heroes,
  ...ultimates,
  ...monsters,
  ...monsterTells,
  ...blight,
  ...corruptStorm,
  ...hollow,
  ...voidAndHybrids,
  ...eclipse,
};
export const v6Effects = {} as Record<V6Id, Vfx3dFactory>;
for (const [key, track] of V6_TRACKS) {
  v6Effects[key] = (env) => {
    const score = (track.mode === 'proc' ? trigger : cast)[track.n]!;
    const drawing = { ...track, ...track.pose };
    const brush = new Paint(env, drawing);
    return {
      update(age) {
        const t = (age * track.end) / (env.durationMs || track.end);
        const entry = ease(t / (track.release * 0.61));
        const exit = ease((track.end - t) / ((track.end - track.settle) * 0.68));
        brush.start(poseTime(track, t), entry * exit);
        score(new Cue(brush, drawing));
        brush.finish();
      },
      dispose() {
        env.scene.remove(brush.root);
        disposeTree(brush.root);
      },
    };
  };
}
