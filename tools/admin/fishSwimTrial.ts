import { FISH } from '../../src/areas/aquarium/logic/config/content';
import { fishScale } from '../../src/areas/aquarium/scene/aquariumView';
import { SPECIES_SWIM, type SwimStyleId } from '../../src/areas/aquarium/scene/swimStyles';

const PRESETS = {
  fish: ['fish_goldfish', 'Đập đuôi đều', 'Đầu và bụng ổn định hơn, đuôi quét khi quay.'],
  darter: ['fish_guppy', 'Đập đuôi nhanh', 'Giữ nhịp đập nhanh và làm rõ chuyển động ở đuôi khi lao tới.'],
  graceful: ['fish_carp', 'Lướt dài', 'Đuôi quét dài, sóng uốn truyền dần về chóp đuôi.'],
  flat: ['fish_angelfish', 'Thân dẹt, vẫy đuôi ngắn', 'Giữ thân dẹt ổn định, chỉ nhấn vào chóp đuôi.'],
  eel: ['fish_loach', 'Luồn sát đáy', 'Đuôi quẫy cục bộ, phần thân giữa giữ đường cong khi cá luồn đi.'],
  bottom: ['fish_catfish', 'Rà sát đáy', 'Đuôi quẫy và vây đổi góc khi cá tiến từng đoạn sát đáy.'],
  hover: ['fish_boxfish', 'Lơ lửng rồi dịch ngang', 'Vây và đuôi rung theo nhịp ngắn khi thân gần như đứng yên.'],
  puffer: ['fish_pufferfish', 'Lơ lửng và phồng thân', 'Vây phe phẩy khi thân phồng, đuôi quẫy mạnh hơn lúc lao đi.'],
  jelly: ['fish_jellyfish', 'Co chuông rồi thả trôi', 'Mép chuông co để đẩy lên. Các tua theo sau rồi xòe dần khi sứa trôi.'],
  octopus: ['fish_octopus', 'Thu xúc tu rồi phụt nước', 'Xúc tu thu khi lấy đà, duỗi lệch nhịp khi phụt nước rồi thả lỏng lúc lướt.'],
  turtle: ['fish_sea_turtle', 'Hai nhịp chèo rồi lướt', 'Hai nhịp chèo bằng chân, sau đó giữ dáng khi lướt.'],
  ray: ['fish_manta', 'Quạt vây rồi lướt', 'Hai vây quạt lệch nhịp nhẹ. Quãng lướt dài hơn và cá nghiêng qua hướng mới khi quay.'],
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
