# 093 · Animation kỹ năng V6 trong Xưởng trận

Chủ dự án yêu cầu triển khai phần animation V6. 122 mẫu mới và 11 phương án thay thế có khóa hiệu ứng riêng để có thể so sánh trực tiếp với bản hiện hành. Không gán cho sinh vật, sửa cân bằng hoặc thay 134 kịch bản đang chạy. Dùng lớp Three.js và đồng hồ của trận theo quyết định 059.

Hồ sơ trong `docs/animation/vfx3d/v6/` dùng số V6, từ 123 trở đi là phương án thay thế có ghi ID gốc. Các khóa này là ID của hiệu ứng. Chỉ đưa hồ sơ vào thư viện kịch bản gameplay khi có skill tương ứng được duyệt trong content. Trong Xưởng, các nhánh là tình huống mô phỏng riêng. Game sẽ cần truyền kết quả thật trước khi dùng các nhánh có điều kiện.
