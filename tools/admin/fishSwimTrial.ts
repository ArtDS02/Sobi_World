import * as Phaser from 'phaser';
import { FISH } from '../../src/areas/aquarium/logic/config/content';
import { AQUARIUM_VIEW, fishScale } from '../../src/areas/aquarium/scene/aquariumView';
import { FishBody } from '../../src/areas/aquarium/scene/fishBody';
import { SPECIES_SWIM, SWIM_STYLES, type SwimStyleId } from '../../src/areas/aquarium/scene/swimStyles';

const PRESETS = {
  fish: ['fish_goldfish', 'Đập đuôi đều', 'Đầu và bụng ổn định hơn, đuôi quét khi quay.'],
  darter: ['fish_guppy', 'Đập đuôi nhanh', 'Giữ nhịp đập nhanh và làm rõ chuyển động ở đuôi khi lao tới.'],
  graceful: ['fish_carp', 'Lướt dài', 'Đuôi quét dài, sóng uốn truyền dần về chóp đuôi.'],
  flat: ['fish_angelfish', 'Thân dẹt, vẫy đuôi ngắn', 'Giữ thân dẹt ổn định, chỉ nhấn vào chóp đuôi.'],
  eel: ['fish_loach', 'Luồn sát đáy', 'Đuôi quẫy cục bộ, phần thân giữa giữ đường cong khi cá luồn đi.'],
  bottom: ['fish_catfish', 'Rà sát đáy', 'Đuôi quẫy và vây đổi góc khi cá tiến từng đoạn sát đáy.'],
  hover: ['fish_boxfish', 'Lơ lửng rồi dịch ngang', 'Vây và đuôi rung theo nhịp ngắn khi thân gần như đứng yên.'],
  puffer: ['fish_pufferfish', 'Lơ lửng và phồng thân', 'Vây phe phẩy khi thân phồng, đuôi quẫy mạnh hơn lúc lao đi.'],
  jelly: ['fish_jellyfish', 'Đẩy lên rồi thả trôi', 'Các tua co theo nhịp đẩy rồi xòe dần khi sứa trôi.'],
  octopus: ['fish_octopus', 'Lấy đà rồi phóng', 'Xúc tu thu lại khi lấy đà rồi duỗi lệch nhịp lúc phóng.'],
  turtle: ['fish_sea_turtle', 'Hai nhịp chèo rồi lướt', 'Hai nhịp chèo bằng chân, sau đó giữ dáng khi lướt.'],
  ray: ['fish_manta', 'Vỗ vây và lượn theo cung', 'Hai vây quét lệch nhịp khi cá lượn, phần đầu giữ dáng.'],
  seahorse: ['fish_seahorse', 'Rung vây lưng khi đứng dọc', 'Vây lưng đập nhanh, phần chót đuôi cuộn nhẹ và thân giữ thẳng.'],
  dolphin: ['fish_dolphin', 'Đập đuôi khi trồi lặn', 'Đuôi đập lên xuống theo trục thân, vây mái chèo đổi góc nhẹ.'],
} as const satisfies Record<SwimStyleId, readonly [string, string, string]>;

export const REPRESENTATIVES = Object.entries(PRESETS).flatMap(([profile, [id, motion, note]]) => {
  const fish = FISH[id];
  if (!fish || SPECIES_SWIM[id] !== profile) return [];
  return [{ id, label: fish.nameVi, art: fish.art, profile: profile as SwimStyleId, motion, note }];
});

export const LAB_SEED = 42;
export const LAB_SCALE = fishScale(100);
const SWIM = AQUARIUM_VIEW.swim;
const blend = Phaser.Math.Linear;

type PointMotion = (phase: number, push: number, turn: number) => number;

/** Prepare one weighted wave per mesh point when the body is first drawn. */
function pointMotion(style: SwimStyleId, u: number): PointMotion {
  const tail = (length: number) => Math.max(0, 1 - u / length);
  const length = style === 'flat' ? 0.35 : style === 'graceful' ? 0.62 : 0.54;
  const weight = tail(length) ** 2;
  const lag = u * (style === 'graceful' ? 4.4 : 3.4);
  return (phase, push, turn) => weight * (0.76 + 0.48 * push) * blend(Math.sin(phase + lag), 1, turn * 0.55);
}

export class TrialBody extends FishBody {
  motionProfile: SwimStyleId = 'fish';
  private points?: readonly PointMotion[];

  override pose(...args: Parameters<FishBody['pose']>) {
    const [x, y, flip, rotation, sx, sy, phase, bend, , swim] = args;
    if (swim === false) {
      super.pose(...args);
      return;
    }

    const activeBend = bend / SWIM_STYLES[this.motionProfile].bendMul;
    const push = Phaser.Math.Clamp((activeBend - SWIM.bend[0]) / (SWIM.bend[1] - SWIM.bend[0]), 0, 1);
    const beat = Math.sin(phase * 2) * SWIM.squash;
    const narrow = Phaser.Math.Clamp(sx / (LAB_SCALE * (1 + beat)), 0, 1);
    const wag = -Math.sin(phase) * blend(...SWIM.wagRad, push);
    const direction = flip ? -1 : 1;
    super.pose(x, y, flip, rotation - direction * 0.8 * wag, sx / (1 + beat), sy / (1 - beat * 0.7), phase, 0, 'none');
    if (!(this.obj instanceof Phaser.GameObjects.Rope)) return;

    const rope = this.obj;
    const last = rope.points.length - 1;
    this.points ??= rope.points.map((_, index) => pointMotion(this.motionProfile, index / last));
    const amplitude = rope.frame.height * bend;
    for (let index = 0; index <= last; index += 1) {
      const offset = this.points[flip ? last - index : index]!(phase, push, 1 - narrow);
      rope.points[index]!.y = amplitude * offset;
    }
    rope.setDirty();
  }
}
