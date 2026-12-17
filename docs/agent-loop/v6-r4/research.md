# v6-r4 — research (Explore sonnet, 2026-12-17)

Viết tắt: V6 = `src/areas/adventure/scene/battle/vfx3d/v6`, VX = `src/areas/adventure/scene/battle/vfx3d`, SC = `content/schemas/adventure`.

## 1. Sáu skill mẫu (hồ sơ `docs/animation/vfx3d/v6/v6_0xx.md`, hàm vẽ hiện tại)
Score `(s)=>…` gộp ở V6/index.ts:21-34; khóa → `V6_TRACKS` (SC/v6.ts:~173-203); _proc dùng `trigger` (index.ts:40).
- **v6_043 Bão Điện Đại Dương** (Nước+Sấm, row, T4, 0–900–1810–2320–3470): mây tụ trên hàng, cột nước rỗng có sét chạy trong, sét từng lõi cách 120 ms; _plus: ô đầu Ướt → vòng điện. Hàm V6/ultimates.ts:177-EOF. Nhịp ghim SC/v6.ts:~175.
- **v6_126 Chém Thép** (Kim, one, T2): nét thép trượt theo rãnh nứt; _plus đích Giảm thủ → rãnh tối + tia lửa hai mép. V6/revisions.ts:58-76. Bản thay `skill_tg_steel_slash`.
- **v6_005 Thảm Lửa Cuộn** (Lửa, row, T3): tàn lửa hút vào → lõi vàng vỏ cam → mép lửa lướt từng đích → cắt gốc, đuôi cuộn; _plus Bỏng kéo dài, than đỏ lại. V6/elemental.ts:67-93.
- **v6_120 Đại Hồng Chung Rạn Vỡ** (Kim+Sấm, row, quái, tell+cast+plus): chuông nứt sau hàng, 2 chốt (vuông vật lý, tròn phép); _tell: hiện chuông + chốt, điện hàn mép; xả: chuông rung 1 lần, vòng lực thép dày theo số chốt còn, chốt tuột. V6/eclipse.ts:119-147.
- **v6_001 Phân Thân Bóng Đêm** (Bóng tối, self, T2, proc): mực loang thành hai bóng, bản in nổi gần địch; _proc: bóng bị xuyên, mực vỡ kéo nét ngược về nguồn đòn. Cast V6/elemental.ts:7-26; proc V6/trigger.ts:7-13.
- **v6_037 Đảo Đón Bình Minh** (Đất, team, tuyệt kỹ T4, _plus): đường đồng mức xếp tầng, đảo đá nổi hậu cảnh, quầng bình minh, vòm đá ghép trên từng ô 220 ms; _plus ô có khiên cũ → nở cỏ + dấu cộng. V6/ultimates.ts:9-35.

## 2. Skill đã duyệt gần nhất (SCORES.md; sheet `docs/animation/vfx3d/<nhóm>/<id>_sheet.jpg`)
- 043 ↔ `skill_ult_trident` (tridentSea.ts:52, 8; sheet ở `pilot/`): letterbox, vignette 0,5, punch 1,08, cast_coil, cutin bars, tint 0,35, shake 8, targets lift y40 deg30 + knock x36 deg24, stop ultimate, flash 0,35. Sấm hàng: `skill_ld_call_thunder` (stormArea.ts:17, 7,5): tint #0c1030 0,5, flash, shake 5; `skill_ult_ld` (stormArea.ts thunderCommand, 8): shake 5/7/10, stop ultimate, targets shake x3 n16 + knock x44 stagger 120. Bộ phần: stormParts `stormCloud` (37), `strike` (70), `scorch` (90), `shock` (118), `stormRig` (184); waterParts `liquid`, `waveRing`, `pool`, `whirl`, `bubbleSkin`, `surge`.
- 126 ↔ `skill_tg_steel_slash` (steelFx.ts:21, 7,5): pose attack, squash, dash_through + trail, stop 140, flash 0,15/0,2, shake 5; KHÔNG có move cho mục tiêu. steelParts `metal`, `cut` (70), `clang` (93), `plates`.
- 005 ↔ `skill_hg_lava` (fireArea.ts:26, 7): cast_roar, tint #ff7a2a 0,1, targets hop, stop 60, shake 6, flash 0,15. Thêm `skill_e_magma_breath` (7), `skill_ult_hg` (fireUlts.ts, 7,5). flameParts `flame`, `hotIron`, `lava`, `fireBurst`, `smokeUp`.
- 120 ↔ chưa có Kim+Sấm; gần: `skill_ult_tg` steel_cavalry (steelUlt.ts, 7,5), `skill_ult_hk` sky_bell (riftUlts.ts, 7: ba tiếng ngân, vỡ ở tiếng 3; riftParts `skyBell` 116). Khuôn _tell: V6/monsterTells.ts.
- 001 ↔ `skill_dm_ink_veil` (boonTeam.ts:48, 7), `skill_hk_phase_shift` (boonUp.ts:63, 7), `skill_dm_night_net` (shadeArea.ts:26, 7). shadeParts `murk` (42), `eye`, `maw`, `net`, `blot` (169).
- 037 ↔ `skill_ult_qs` holy_mountain (supportUlts.ts:88, 7; SCORES:223): letterbox, cutin rise, tint #ff9a5a 0,2, shake 4/5/7, stop ultimate, punch 1,06. Cạnh: `skill_ult_qt` (supportUlts.ts:121, 7,5), `skill_qs_mountain_shell` (guardTeam.ts:33, 7,5). stoneParts `rock`, `boulder`, `spike`, `cracks`, `rubble`, `spikeClump`; boonParts `dome`, `pillar`, `sigil`, `signsUp`.

## 3. Đường phát / chụp
- Mọi khóa V6 đi qua `previewMotion` (tools/admin/v6Lab.ts:76-139), gọi từ tools/admin/battleLab.ts:152. Script dựng ở v6Lab.ts:112-125 (vfx3d + sound); `reactions: []`. Thêm act vào script này **lên ảnh** (shots.ts nạp `v6: id` → `__animLab.configure`).
- Chụp: `npx tsx scripts/animation/shots.ts <id> --gpu --out <dir>`; mặc định `--at -500,-250,-100,0,150,400,900,1400` quanh impact; `--abs ms,…`; kết quả `<id>_00xxx.png`. reviewGrid.py / reviewSheet.py nhận khóa v6.
- v6Shots.ts ghi cố định `art_inbox/.codex/v6-review/r3/` (mốc R3 — không ghi đè).

## 4. Thực thi act
- `run()` src/areas/adventure/ui/battleScript.ts:86-124; `who` 87-107; `at = start + raw.at*k + i*gap`, gap = stagger (act hoặc skill). Cue 2D: VX/../fxActs.ts `play` ~97-218 (tint, punch, stop → hitStop, letterbox, shake dir, flash, cutin).
- Move: src/areas/adventure/ui/battleMoves.ts (knock 169-175, shake 220-222, lift 163-167, hop, squash, puff_up, wiggle).
- Move hợp lệ: SC/battleScript.ts:~28-33; pose: idle, attack, cast, hurt, ko, victory (SC/battlePoses.ts:2). Act ≤ 60.

## 5. Đăng ký
- `v6Effects` V6/index.ts:36-57; `VFX3D` VX/effects.ts:44 trải `...v6Effects` trước; `VFX3D_IDS` có `...V6_TRACKS.keys()`.
- Thay một khóa: sau vòng for ở V6/index.ts, `Object.assign(v6Effects, { v6_126: factoryMới })`.
- `Vfx3dEnv` (VX/stage3d.ts:18-43): durationMs, scene, origin, from, color, row, unit, quality, targets, friends, struck, tall. Hướng từ `from`→`origin`.

## 6. tests/unit/v6Animation.test.ts — phải giữ
- 37-54: mỗi track ∈ VFX3D_IDS; previewMotion beat.impact/end đúng; `scriptSchema` hợp lệ; **script[0] = {do:'vfx3d', fx, dur:end}**.
- 56-76: bốn pha (release ≥ 470 / proc ≥ 220, impact−release ≥ 260, settle > hit cuối, end−settle ≥ 400, end ≤ 3500).
- 78-118: 10 khóa thời tiết gồm v6_043(+_plus): mesh mây có uniform `uGrow` && `uFlash`, x ≈ dir·8/3, y > 1,15, x·dir > 1 từ release·0,48 tới impact+30 (mây tại chỗ trên đầu hàng địch).
- 120-157: mỗi _plus khác cast ở cùng mốc.
- 159-194: tua lại cho snapshot giống, sau end rỗng, dispose sạch (2 hướng, quality 1 / 0,3).

## 7. Bậc lực (docs/animation/library/STANDARDS.md:37-45; HIT_STOP_MS screenFx.ts:13)
| Bậc | stop | shake | flash | punch | tint |
|---|---|---|---|---|---|
| T0 hỗ trợ | — | 0 | ≤ 0,15 ấm | — | ≤ 0,1 |
| T1 | light 50 | 0–2 | — | — | — |
| T2 | medium 80 | 3–4 | ≤ 0,25 | — | — |
| T3 | medium 80 (+heavy 120 crit/ult) | 5–6 | ≤ 0,35 | 1,04 | ≤ 0,2 |
| T4 | ultimate 220 | 7–12 | ≤ 0,5, ≤ 2 chớp mạnh/s | 1,04–1,08 | ≤ 0,5 |
Mục tiêu phản ứng theo bậc (§6): T1 shake, T2 knock 10–18, T3 lift+knock, T4 bật mạnh + nảy + pose hurt; stagger 60–120 ms. Không chớp trắng toàn màn > 100 ms; không che mục tiêu > 200 ms. Số lớp tối thiểu: T3 4, tuyệt kỹ 5.
