# src/ui/world — thế giới đi bộ dùng chung

- `controlInput.ts` — phím đang giữ / vừa bấm theo bảng phím của người chơi.
- `keySettings.ts` + `components/keySettingsView.ts` — màn đổi phím (bấm ô, nhấn phím mới).
- `host.ts` — `WorldHost`: những gì một scene cần từ app (phím, gợi ý, đổi chỗ, lưu vị trí).
- `fitCamera.ts`, `keys.ts` — camera vừa khung và key texture dùng chung các scene.
- `syringe.ts` — mũi tiêm chích vào sinh vật vừa khỏi bệnh (Farm, Aquarium); ảnh `fx_syringe` khi có, không thì hình vẽ bằng code.
- `bentPlant.ts` — cây uốn theo thân trong gió (Rope dọc chép ảnh hoa; toán ở `systems/animation/plantBend.ts`), dùng cho mọi hoa Sobi Cloud và cây Sobi Garden.
- `rankScenery.ts` + `tierUpgradeVm.ts` — cảnh theo bậc nâng cấp của một tầng mây / khu đất (decision 056): lớp hình theo bậc (`systems/animation/rankScenery.ts`) và dữ liệu hộp thoại Trước / Sau của việc nâng bậc (dùng chung Cloud, Garden). Chuyển động chạy trong vòng lặp khung, đứng yên khi giảm chuyển động.

fx-polish: `fxTextures.ts` (9 hình hạt dùng chung, trắng để tint: FX_PUFF, FX_SPARK4, FX_RING, FX_STREAK, FX_FLAKE, FX_DROP, FX_LEAF, FX_BUBBLE, FX_MOTE; `ensureFxTextures(scene)`) và `fxLevel.ts` (`fxScale` / `fxCount` theo mức hiệu ứng, `fxRng` seed được).
