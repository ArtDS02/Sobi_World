# research — fx-polish (Explore sonnet, 2026-11-26; suy từ code, chưa xem ảnh)

## 1. Từng đơn vị
- **U1 Mùa Farm**: `src/areas/farm/scene/fx/SeasonFxLayer.ts` (146 dòng, pool sprite, `maybeSpawn` :101, `take` :121, 3 lớp `ground`/`air`/`glow` :31, rng `mulberry32` :44), `seasonFxRules.ts` (205, thuần `spawnParticle`/`particlePose`), `config/seasonFx.ts` (95, mô hình emitter), `seasonFxTable.ts` (250). Art `fx_env_*` là **art thật** (manifest `public/assets/manifest/assets.json` ~975–1130, `public/assets/fx/env/`): petals 27 khung, leaves 18, snowflakes 8, butterflies 6, fireflies 4, wind 4, sunbeams 3; `glow`, `haze` ảnh đơn. Admin chỉnh `content/farm/season-fx.json`. Yếu: cap 60, thưa; không lớp xa/gần, không thang cỡ theo độ sâu → phẳng; fade đồng nhất; chưa đọc mức `effects`.
- **U2 Ngày đêm + thời tiết**: `DayNightDirector.ts` (74), `prefabs/DayNightLayer.ts` (194): sao/trăng `Graphics fillCircle` (:41–60), gradient trời canvas (:160), glow (:183), `addLight` ADD (:70–81), tween look (:125), `SKY_ART` rỗng (:94). Yếu: sao chấm cứng không nhấp nháy, trăng hai vòng phẳng. Thời tiết Farm **không vẽ trong Phaser**; chỉ có CSS `.sky__fx` (`src/ui/live/skyLayer.ts:29`, `src/styles/features/_sky.scss:180`) phủ mọi Area: tông, vệt mưa, tuyết, cầu vồng — placeholder (ASSET_TODO :129). Aquarium vẽ thật: `aquariumAmbience.ts:79` mưa/tuyết gợn (:84–88), đom đóm + glint `SOFT_GLOW` ADD (:55–73); glint là ellipse ADD dẹt.
- **U3 Phản hồi Farm**: `SceneEffects.ts:88` `burst()` = `add.particles` + `explode`, 1 texture, scale→0, alpha 1→0, tham số cố định `FEEDBACK.PARTICLE`; tween `animate` :38–64, `float` :122–140; `FeedbackDirector.ts` (104), `feedbackTable.ts`. Art `fx_sparkle/heart/coin/bubble/crumb/smoke` là **production** (`public/assets/fx/*.png`). Yếu: mọi burst cùng cỡ/góc/tốc, không xoay, không biến thiên theo loại, không lóe/vòng, fade tuyến tính.
- **U4 Garden + Cloud**: `gardenFx.ts` (giọt vẽ code :13–52, `sprayBurst` :20–38, `mist` :44, `harvestFly` :110, `ripenSparkle` :125), `cloudFx.ts` (243; `ensureFxTextures` :86 giọt/bong bóng/sâu, `splash` :117, `bubbles` :136, `moveDrifts` :44), `src/ui/world/upgradeBurst.ts` (107: vòng canvas :28, `SOFT_GLOW` ADD :58, tia :75 hướng cố định −0.12, hạt :66), `ui/world/rankScenery.ts` (93), `systems/animation/upgradeFx.ts:55` `upgradePlan`, `rankAtmosphere.ts` (117). Yếu: hình học đơn, không biến thiên theo tuổi; upgradeBurst fade đồng loạt. `Math.random` ở gardenLife/cloudBird.
- **U5 Aquarium**: `aquariumFx.ts` (298 — sát trần 300!): canvas pellet/ripple/pour/sweep/bubble (:25–60), `bite` :94, `ripple` :118, `poke` :126, rng inject (:87). Yếu: ripple một ảnh scale+fade, không nhiều vòng đồng tâm; bubble một kiểu.
- **U6 Plaza**: `PlazaAmbient.ts` (247): `particles(DOT)` (:158, :201, :233), `SOFT_GLOW` ADD (:174–228), glow yoyo (:183, :228); `ambientConfig.ts` (105), `ambientLife.ts` (Butterflies :19, `idleAnimal` :91), `ambientSky.ts` (Clouds :11, Shore :44 Graphics bọt + DOT :94). Yếu: hạt `DOT` vuông 4×4 cứng; mây một tốc độ; Shore một độ sâu.
- **U7 Adventure**: `battleAmbient.ts` (184): texture code 16×16 (lá ellipse, bông tuyết circle :101–116), `update(style, delta, reduce, view)` :152. `mapVfx.ts` (29): một ảnh scale + xoay 40° + fade 1100 ms. Yếu: chấm tròn, không biến thiên hình; mapVfx tween đơn.

## 2. Hạ tầng dùng chung
- `src/ui/world/softTextures.ts`: chỉ `SOFT_SHADOW`, `SOFT_GLOW` (radial 128), `DOT` (4×4 vuông). **Thiếu** puff mềm, sparkle 4 cánh, ring, ray, streak, flake dùng chung.
- Mức hiệu ứng: `settings.effects` ('off'|'light'|'full') đọc ở `src/app/start.ts:154` (`host.effects()`, `host.reduceMotion()`); bảng thuần `EffectsScale`/`effectsScale`/`effectsWith` ở `src/systems/animation/rankAtmosphere.ts:70–97` (decision 057 B8: particles 0/0.5/1, light, twinkle, breathe, upgrade, crossfade). SeasonFxLayer chưa nối.
- RNG: `src/core/rng.ts` `mulberry32`, `hashSeed`. Còn ~29 chỗ `Math.random`/`Phaser.Math.Between` trong fx presentation.

## 3. Chụp ảnh
- `scripts/capture/adventureShots.ts`, `adventureMaps.ts`: Electron + Vite sandbox (`http://localhost:5190`, launch `sandbox-anim`), `npx tsx scripts/capture/adventureShots.ts [--save --url --out --tag]`. Chỉ Adventure.
- `npm run dev:sandbox` (Vite 5181, data `%TEMP%/sobiworld-sandbox`); save mẫu `dev:rich-save`, `dev:full-save`, `dev:max-save`.
- E2E helper `tests/e2e/world.ts` (`openFromMenu`, `clickPlaza`, `enterFarm`).
- Hook dev (`import.meta.env.DEV` + `?dev=1`, `src/app/start.ts:64–80`, `devTools.ts`): `?season=winter` (:127), `?phase=night` (:134), time skip (:16). Chỉ Farm (`farmView.ts:55–57`, :137–142).
- Thời tiết ép: `save.live.dev.weather` (`core/live/state.ts:34,47`), `liveWeather(day, forced, rules)` (`weather.ts:54`). Chưa có URL hook.

## 4. Ràng buộc
- Guard `maxFileLines: 300`. `npm run check` = typecheck + lint + guard + assets:check + test.
- Decision 057 (B8 mức hiệu ứng, nhấp nháy ≤ 3/giây → twinkle chỉ ở full; presentation only), 056 (cảnh theo bậc), 034 (Aquarium mưa/tuyết/đêm), 063 (không khí trận), 045 (AreaVfx qua FeedbackDirector; reduceMotion chỉ hiện rồi mờ), 023 (Cloud).
- Farm MU-2: không đổi layout / collision / camera; reduceMotion tắt FX Farm.

## 5. Khoảng trống
1. Không có công cụ chụp ambient Farm/Garden/Cloud/Aquarium/Plaza.
2. Không có URL hook ép thời tiết / giờ ngoài Farm.
3. Không có bộ texture hạt mềm dùng chung.
4. Thời tiết Farm chỉ là CSS.
5. SeasonFxLayer không đọc mức `effects`; nhiều `Math.random` → ảnh chụp không lặp lại.
6. `SKY_ART` rỗng.
