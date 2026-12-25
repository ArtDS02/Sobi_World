# Brief: làm cây 3D cho Sobi World (gửi cho AI khác thử)

Chủ dự án chấm cây hiện tại 3/10 ("quá xấu, quá giả"). File này tả đủ bối cảnh để một AI khác làm thử từ đầu, không cần đọc lịch sử loop.

## 1. Game và cảnh
- Game desktop Electron + Vite + TypeScript. Bản đồ phiêu lưu vẽ bằng **Three.js r170 (WebGL2)**, nhân vật và quái vẫn là sprite 2D.
- Camera nhìn chéo từ trên xuống, kiểu diorama: pitch **52°**, FOV dọc **22°**, khoảng cách 49 đơn vị (`src/areas/adventure/scene/diorama/followCam.ts`). Một ô lưới = 1 đơn vị. Cây cao khoảng 2–5 ô.
- Phong cách mong muốn: tranh vẽ tay mềm, toon 3 mảng sáng tối, viền mảnh. Ảnh mẫu chính do chủ dự án tạo bằng ChatGPT: `art_inbox/agent-loop/forest-3d/lookdev/L1_oak.png`, `L2_oak_breakdown.png` (sồi: ảnh render, đất sét, sơ đồ cục, dải màu, bóng), `L3.png` (tán rộng và nhóm 4 cây), `L4.png` (thông), `L5.png` (cây non và bụi), `L6.png` (một góc map), `L7.png` (giờ vàng và đêm). Màu đo từ ảnh mẫu: `art_inbox/agent-loop/forest-3d/lookdev/measure/colors.txt`.
- Cây cần làm: sồi (oak), cụm sồi to (grove), tán rộng (canopy), thông (pine), cây non (sapling), bụi nhỏ (bush), bụi lớn (bushL). Mỗi loài 4 biến thể, dáng khác nhau rõ.

## 2. Ràng buộc cứng
- **Hiệu năng**: một khung nhìn đầy cây (khoảng 50 cây cùng bụi, đá, cỏ) ở chế độ Đẹp ≤ **700k tam giác**; chế độ Nhẹ ≤ **270k**. Đích 60 fps trên RTX 2060, 30 fps trên GPU tích hợp. Mỗi cây đều đã có LOD gần/xa.
- **Decision 065** (`docs/decisions/065*.md`): môi trường phải là khối 3D thật; cấm tải PNG và cấm tấm phẳng mang ảnh (billboard hay thẻ lá có texture). Nếu hướng tốt nhất cần thẻ lá có texture, hoặc model GLB làm sẵn, thì nói rõ: chủ dự án có thể nới luật này.
- **Bản quyền (decision 048)**: thiết kế phải gốc, không bắt chước tài sản của game hay thương hiệu khác.
- **Code**: `src/core/` thuần, tức là không DOM, không `Math.random()`, rng luôn inject. Cây phải tất định theo seed. Comment code tiếng Anh.

## 3. Cách hiện tại (đã thử 3 kiểu, đều trượt)
Tất cả đều dựng **thuần bằng code**: hình học thủ tục cộng shader toon tự viết, không có model do họa sĩ dựng, không texture.
1. U3c: tán là icosphere ghép vài thùy (smooth-max) cộng răng cưa; toon 3 bậc; viền bằng vỏ đảo mặt. Lỗi: tán như chùm bóng bay, nhìn như nhựa.
2. C1b v2: tán một khối, trên mặt có "ô lá" vẽ bằng nhiễu Worley 3D trong shader. Lỗi: đọc ra vảy hoặc đá cuội.
3. C1b-3a (hiện tại, commit `7e6aa6e0`): tán gồm 15–35 cục cầu nhỏ chồng nhau. Mỗi cục là một khung giữ khoảng 20 tam giác; mặt cầu tính lại trong fragment shader, mép gợn bằng discard, có vòng mực quanh từng cục, toon theo pháp tuyến cầu cộng nhiễu, đốm nắng. Thân là trụ cong, có 3–5 rễ loe. Lỗi theo chủ dự án: tán và thân "quá giả". Reviewer thấy cục đọc như đĩa phẳng viền đen xếp lệch, tán thưa, thân lộ cao, rễ như gai.

File chính (`geo/` = `src/areas/adventure/scene/diorama/geo/`):
- `geo/kit/puffs.ts`: đặt cục.
- `geo/kit/crown.ts`: dựng tán.
- `geo/kit/tree.ts`, `geo/kit/roots.ts`: thân và rễ.
- `geo/kit/young.ts`, `geo/kit/bush.ts`: cây non và bụi.
- `geo/kit/crownTones.ts`: bảng 5 tông.
- `geo/puffShader.ts`, `geo/puffDepth.ts`: shader cục.
- `geo/toon.ts`, `geo/outline.ts`: vật liệu toon và viền.
- `geo/instances.ts`: instancing và LOD.

## 4. Cách xem kết quả
- Mở lab: `npm run admin` (cổng 5175), trang diorama, tờ danh mục.
- Chụp tờ cây: `npx tsx scripts/maps/kitSheet.ts --base http://localhost:5175 --gpu --sheet C1 --times day --ppt 64 --palette edge --out <thư mục>`.
- So với ảnh mẫu: `python scripts/art/forest3d/kit_compare.py --sheet <thư mục>/sheet_C1.json --refs art_inbox/agent-loop/forest-3d/lookdev/crops --out compare.jpg`.
- Xem trong game: cờ `geo` của diorama, phím G ở bản dev bật lưới ô chặn.
- Ảnh kết quả hiện tại để tham khảo: `art_inbox/agent-loop/forest-3d/C1b/v3a3/compare_C1.jpg` (cây so mẫu) và `compare.jpg` (một góc map).

## 5. Câu hỏi muốn AI khác trả lời
1. Với camera và ngân sách trên, kỹ thuật nào cho cây giống ảnh mẫu L1/L2 nhất? Ví dụ:
   - mesh tán do họa sĩ hoặc AI 3D dựng, xuất GLB;
   - thẻ lá có texture alpha, pháp tuyến cầu (kỹ thuật cây stylized phổ biến, cần nới 065);
   - SDF hoặc raymarch;
   - sprite 2D vẽ tay đặt trong cảnh 3D, có bóng 3D.
2. Làm thử một cây sồi bằng kỹ thuật đó, chụp ở góc 52°, đặt cạnh L1_oak để so.
