# 104 — Hiển thị thanh tẩy: quái thường chỉ có hiệu ứng, cảnh ngắn cho 8 trùm khu

> 2026-12-25: mục 2 (cảnh ngắn cho 8 trùm khu) thay bằng phim E01–E08, xem decision 108 và kế hoạch phát hành 1.0.

2026-12-24. Chủ dự án chốt. Chưa làm code. Cơ chế thanh tẩy vùng (decision 045) giữ nguyên.

1. **Quái thường, quái mạnh:** không hiển thị dạng thanh tẩy. Khi gục: vệt tím tan ra, ánh sáng nhẹ, mờ dần. Làm bằng code qua FeedbackDirector, không cần ảnh mới.
2. **8 trùm khu:** sau khi thắng có một cảnh ngắn, hiện ảnh thanh tẩy dáng đứng yên kèm một câu thoại (chuỗi ở `src/i18n/`). Ảnh đã có đủ ở
   `art_inbox/.codex/sobi-monsters/ket-qua/*/<key>/cat/<key>_pure_calm_idle.png`: `old_treant`, `magma_drake`, `abyss_kraken`, `ancient_guardian`,
   `rooted_colossus`, `blind_stormbird`, `sleepless_moth`, `lamp_eater`. Khi làm phải đưa vào manifest.
3. **Cả khu** sáng màu lại sau khi hạ trùm.
4. **Không vẽ 81 dáng thanh tẩy còn thiếu** (`joyful`, `resting`, `waking` của 27 con khu cũ). Dạng thanh tẩy chỉ bắt buộc `calm_idle`, thay yêu cầu 4 dáng ở
   `art_inbox/.codex/sobi-monsters/PROMPT.md` §3. Ảnh đã vẽ của 34 con khác giữ lại, không xóa.
5. Prompt `art_inbox/.codex/dieu-phoi-adventure/PROMPT-CODEX-THANH-TAY-81.txt` **tạm gác**. Chỉ chạy khi chủ dự án mở lại.
