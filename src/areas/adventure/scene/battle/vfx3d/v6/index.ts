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
import { refined } from './refined';
import { refinedFoes } from './refinedFoes';
import { refinedFoesLate } from './refinedFoesLate';
import { v6_043, v6_043_plus } from './r4/oceanStorm';
import { v6_126, v6_126_plus } from './r4/steelSlash';
import { v6_005, v6_005_plus } from './r4/fireCarpet';
import { v6_120, v6_120_plus, v6_120_tell } from './r4/crackedBell';
import { v6_001, v6_001_proc } from './r4/inkTwin';
import { v6_037, v6_037_plus } from './r4/dawnIsle';
import { v6_041, v6_041_plus } from './r4/silkBloom';
import { v6_038, v6_038_plus } from './r4/starDrift';
import { v6_039 } from './r4/rainBridge';
import { v6_040 } from './r4/crescentSeal';
import { v6_042 } from './r4/tideBall';
import { v6_044, v6_044_plus } from './r4/emberBed';
import { v6_047, v6_047_plus } from './r4/springCup';
import { v6_045 } from './r4/bronzeGate';
import { v6_045_proc } from './r4/bronzeGateProc';
import { v6_049, v6_049_plus } from './r4/guardTree';
import { v6_049_proc } from './r4/guardTreeProc';
import { v6_046, v6_046_plus } from './r4/twinEclipse';
import { v6_050, v6_050_plus } from './r4/cometOrbit';
import { v6_048 } from './r4/splitEmber';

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
/** The second drawings: they replace the first `cast` and bring their own strike, ward and size. */
const second: Record<number, Score> = { ...refined, ...refinedFoes, ...refinedFoesLate };
/** Motifs that already fill their side of the field keep their size; the smallest ones are drawn larger; the rest grow by a quarter. */
const FULL = new Set([5, 15, 16, 20, 21, 22, 32, 36, 66, 101, 109, 27, 65, 69, 70, 73, 75, 79, 82, 88, 97, 102, 107, 113, 117, 118, 119, 120, 121, 122, 124, 125, 133]);
/** Scores that leave the strike itself to the director: they get the shared one, a little smaller. */
const QUIET = new Set([31, 61, 64, 67, 68, 84, 89, 110]);
/** Blessings whose drawing stays beside the friend: a short ward shows who received it. */
const GUARDED = new Set([66, 101, 109]);
const SMALL = new Set([28, 31, 53, 55, 56, 59, 61, 63, 72, 84, 85, 89, 99, 110, 115, 127, 129]);
const growOf = (n: number) => (FULL.has(n) || (n >= 37 && n <= 50) ? 1 : SMALL.has(n) ? 1.5 : 1.25);

export const v6Effects = {} as Record<V6Id, Vfx3dFactory>;
for (const [key, track] of V6_TRACKS) {
  v6Effects[key] = (env) => {
    const redrawn = track.mode === 'cast' ? second[track.n] : undefined;
    const score = redrawn ?? (track.mode === 'proc' ? trigger : cast)[track.n]!;
    const drawing = { ...track, ...track.pose };
    const grow = redrawn ? 1.15 : growOf(track.n);
    const brush = new Paint({ ...env, tall: env.tall * grow }, drawing, grow);
    return {
      update(age) {
        const t = (age * track.end) / (env.durationMs || track.end);
        const entry = ease(t / (track.release * 0.61));
        const exit = ease((track.end - t) / ((track.end - track.settle) * 0.68));
        brush.start(poseTime(track, t), entry * exit);
        const cue = new Cue(brush, drawing);
        score(cue);
        if (!redrawn && track.mode === 'cast' && QUIET.has(track.n)) cue.hit(cue.b, cue.time, 0.8);
        if (!redrawn && track.mode === 'cast' && GUARDED.has(track.n)) cue.shield(cue.b, cue.time + 90, cue.c, 0.5);
        brush.finish();
      },
      dispose() {
        env.scene.remove(brush.root);
        disposeTree(brush.root);
      },
    };
  };
}
// R4 rebuilds (docs/agent-loop/v6-r4/design.md) replace the shared score for their keys.
Object.assign(v6Effects, { v6_043, v6_043_plus, v6_126, v6_126_plus, v6_005, v6_005_plus, v6_120_tell, v6_120, v6_120_plus, v6_001, v6_001_proc, v6_037, v6_037_plus, v6_038, v6_038_plus, v6_039, v6_041, v6_041_plus, v6_040, v6_042, v6_044, v6_044_plus, v6_047, v6_047_plus, v6_045, v6_045_proc, v6_049, v6_049_plus, v6_049_proc, v6_046, v6_046_plus, v6_050, v6_050_plus, v6_048 });
