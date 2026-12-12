# K0 baseline - npm run check (branch ui-popup-standard)

KẾT QUẢ: ĐỎ (bước 5, test)

- Bước 1 typecheck, 2 lint, 3 guard, 4 assets:check: qua (chuỗi `check` đi tới bước test).
- Lỗi: tests/unit/simulation.test.ts:104 - "a 30-day catch-up finishes quickly (GAME_BALANCE §1: under 3 s)"
  AssertionError: expected 3029.39 to be less than 3000. Đo thời gian bằng performance.now(), vượt ngưỡng 3 s chỉ ~30 ms; có thể do tải máy lúc chạy 227 file song song (flaky), chưa kiểm chứng.
- Tổng test: 2830 passed / 1 failed / 2831 (Test Files 226 passed / 1 failed / 227).
- Không có lỗi nào nằm trong src/areas/aquarium/** hoặc tools/admin/**.
- Đỏ sẵn đã biết: docs/AGENT_LOOP.md ghi danh sách đỏ sẵn rỗng (2026-11-20); không có mục nào được liệt kê trong brief.
- Log đầy đủ: C:/Users/THINHN~1/AppData/Local/Temp/claude/s/162883968947/scratchpad/K0_check.log
- Exit code npm run check: 1.
