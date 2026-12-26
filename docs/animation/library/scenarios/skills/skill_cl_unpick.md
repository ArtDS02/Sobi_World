# Rút Chỉ Phép · `skill_cl_unpick` (V6 card v6_033)

```json scenario
{"id":"skill_cl_unpick","kind":"skill","name":"Rút Chỉ Phép","element":"SUPPORT","tier":0,"durationMs":1780,"status":"draft","refs":[],"bibles":["actions/cast"],"assets":[],"engine":[]}
```

## 1. Ý tưởng
Rút sợi ánh sáng thừa từ các tăng ích, cuộn thành MP. Huy hiệu gốc ở nguyên chỗ để thấy rõ địch vẫn giữ lợi thế.

## 2. Hiện tại
Mẫu dùng chung. Hệ người dùng. Đánh một địch ×0,90 phép. Mỗi tăng ích chỉ số đang có trên địch khi trúng giúp bản thân hồi 6 MP, tối đa 18 MP. Không gỡ tăng ích.

## 3. Kịch bản theo nhịp
- Tụ lực · 0 ms — Một cuộn chỉ sáng hiện ở ô nguồn, đầu chỉ tìm về phía các huy hiệu tăng chỉ số.
- Thi triển · 480 ms — Sợi chỉ mắc một vòng lớn tại mép ô địch.
- Bùng nổ · 880 ms — Vòng siết một nhịp sát thương, sau đó tách tối đa ba sợi mảnh lướt qua các dấu hợp lệ.
- Giảm dần · 1080 ms — Mỗi sợi trở về cuộn thành một giọt lam, tối đa ba tiếng tí tách và một số hồi MP tổng.

## 4. Bóc lớp
Không có tăng chỉ số thì chỉ đứt ngay sau nhịp đánh. Không có giọt hồi, không gỡ dấu và không phát sinh sát thương từ các sợi phụ.

## 5. Asset
Hình khối, nét sơn và hạt trên atlas Three.js của trận. Định vị theo ô, độc lập với rig.

## 6. Các bước dựng
Chạy `v6_033` trong Xưởng animation trận. Thử hai hướng và đội hình một, ba ô.

## 7. Nghiệm thu
- PHẢI THẤY đủ bốn mốc mục 3. Hình chủ đạo — Rút sợi ánh sáng thừa từ các tăng ích, cuộn thành MP. Huy hiệu gốc ở nguyên chỗ để thấy rõ địch vẫn giữ lợi thế.
- KHÔNG ĐƯỢC tự sinh trạng thái, số hoặc che mục tiêu quá 200 ms.
- NHỊP release 480 · impact 880 · settle 1080 · end 1780 ms.
- KIỂM trên sân 1600 × 900 và ở 600 px, tua ngược, giảm chuyển động, FPS ≥ 50 trên RTX 3050.
