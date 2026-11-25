# Prompt ChatGPT — ảnh mẫu "lookdev 3D" cho cây/bụi Rừng

Mục đích: có ảnh mẫu **3D đã dựng sẵn** (không phải tranh 2D) để làm đích nhìn cho kit cây code.
ChatGPT chỉ ra ẢNH, không ra mesh — ảnh này là đích nhìn + để tách kỹ thuật (số cụm, dải sáng tối, viền, bóng).

## Cách dùng
1. Mở 1 cuộc chat ChatGPT mới. Đính kèm 1–2 ảnh tranh Gemini làm mẫu phong cách
   (vd crop cây từ `art_inbox/.batch/adventure-16-forest-3q/M1_BG.png`). KHÔNG đính kèm ảnh game hiện tại (nó sẽ bắt chước lỗi).
2. Gửi **Prompt 0** trước (đặt luật chung), rồi lần lượt Prompt 1 → 6, mỗi lần 1 ảnh.
3. Ảnh nào lệch camera / bóng bóng nhựa / có lá chi tiết li ti → gửi câu sửa ở cuối file.
4. Lưu ảnh vào `art_inbox/agent-loop/forest-3d/lookdev/` tên `L1_oak.png`, `L2_oak_breakdown.png`, … rồi báo lại.
5. Không thêm tên game, studio, phim hay nhân vật nào vào prompt (decision 048).

---

## Prompt 0 — luật chung (gửi đầu tiên, kèm ảnh tranh mẫu)

```text
I am building a cozy, original forest map for a top-down adventure game rendered in real-time 3D (WebGL).
The attached painting is the STYLE TARGET (colours, mood, clump shapes). I need you to show me how these
trees would look as REAL-TIME 3D MODELS, so a programmer can rebuild them with procedural geometry.

Rules for every image in this chat:
- Render style: stylized 3D game asset, toon / cel shading with 3 soft tone bands (light, mid, shadow)
  plus a few warm yellow-green highlight spots on sun-facing tops. MATTE surfaces: no gloss, no specular
  shine, no wet, plastic, jelly or clay look.
- Thin dark-green outline around the silhouette and between overlapping masses (never black, never thick).
- No textures with painted details, no individual leaves, no tiny noise. The smallest readable shape is a
  leaf clump about 1/6 of the crown width. Geometry must look buildable from simple rounded lumps.
- Camera: the game camera. Looking down at about 52 degrees from the horizon, narrow telephoto lens
  (about 22 degree field of view), so almost no perspective distortion. Same camera for every object.
- Light: ONE warm sun from the upper-left, behind the camera's left shoulder. Soft cool-green ambient fill.
  Each object casts a clear shadow down-right onto the ground whose outline follows the crown's lumps,
  with a few small round sun spots inside the shadow.
- Ground: flat, plain olive-beige ground colour #b4b98c with a faint 1-tile grid (about 64 px per tile)
  so sizes can be read. No grass texture, no background scenery, no sky.
- Each object stands alone with empty ground around it unless I ask for a group.
- Original design only: do not imitate any existing game, studio or film.
Reply "ready" and wait for my first request.
```

## Prompt 1 — cây sồi tròn (oak), 4 biến thể

```text
Asset sheet: 4 variants of a round broadleaf tree, side by side in one row, same camera and sun.
- Size: crown about 3 tiles wide, whole tree about 4.5 tiles tall; trunk visible for the bottom ~1/4.
- Crown = ONE connected mass that reads like a cauliflower / broccoli head: 12 to 20 medium rounded
  leaf clumps on its surface. Each clump has its own lit top (light band + small yellow-green highlight)
  and darker underside, separated from neighbours by thin dark gaps. The crown edge is bumpy exactly
  where those clumps are. Lower and inner clumps are darker than top/outer ones.
- Overall light-to-dark gradient over the whole crown: brightest upper-left, darkest lower-right,
  but no single flat light or dark patch bigger than ~15 % of the crown.
- Trunk: warm brown, slightly bent, wider at the base with 3 to 5 short flared roots sinking into the
  ground (no step or ring at the ground line). Dark contact shadow where the trunk meets the ground.
- Variants differ in crown silhouette (round, slightly taller, slightly lopsided, two-lobed) and trunk
  bend, but keep the same style. Label each under it: oak v0, v1, v2, v3.
```

## Prompt 2 — bảng phân tích kỹ thuật (quan trọng nhất cho code)

```text
Technical lookdev breakdown of ONE tree (oak v0 from before), 5 panels in a row, identical camera and pose:
1. Final render (toon shading + outline + shadow), as before.
2. Clay view: the same geometry in plain light grey, simple diffuse light, no outline, so the 3D lumps
   and their sizes are clearly visible.
3. Shape map: each leaf clump flat-filled with a different pastel colour so I can count them; write the
   clump count under the panel.
4. Tone bands only: flat colours, exactly the 3 toon bands + highlight spots, no outline, no gradients.
5. Shadow only: the tree hidden, only its ground shadow and contact shadow on the grid ground.
Under the sheet, write in short bullet points: number of clumps, clump size relative to crown width,
the 4 colours used (hex: highlight, light, mid, shadow) for leaves, and the trunk colours.
```

## Prompt 3 — cây tán rộng (canopy) + nhóm cây chồng nhau (grove)

```text
Two panels, same camera and sun.
Left: a wide, low-spreading canopy tree: crown about 5 tiles wide and 2.5 tiles tall, made of 15 to 30
medium clumps, a short thick trunk partly visible under it, a big dark shadow pool under the crown with
round sun spots.
Right: a group of 4 broadleaf trees of different sizes whose crowns overlap (the focal point of a map).
Make the overlap readable: the tree behind is clearly darker (at least 15 % darker) where it meets the
tree in front, the front crown has a thin light rim along that edge, and the front tree casts a soft
shadow onto the crown behind it. Each trunk is still visible at the base. Ground shadows merge into one
shape with sun spots.
```

## Prompt 4 — cây thông (pine), 4 biến thể

```text
Asset sheet: 4 variants of a stylized pine tree, one row, same camera and sun.
- Size: about 2 tiles wide at the base, about 6.5 tiles tall. Short dark trunk visible at the bottom.
- Body made of 5 to 7 stacked skirt tiers; each tier edge has 6 to 10 soft rounded scallops (not sharp
  spikes). Each tier is lighter on top and darker underneath where the tier above shades it.
- Colour: deep blue-green, cooler and darker than the broadleaf trees, light tips yellow-green on the
  sun side. Same thin dark-green outline and matte toon shading.
- Variants differ in tilt, tier count and width. Label pine v0..v3.
```

## Prompt 5 — cây non + bụi

```text
Asset sheet, same camera and sun, two rows.
Row 1: 4 young trees (saplings): crown about 2 tiles wide, about 2.5 tiles tall, thin trunk,
6 to 12 clumps, slightly lighter and fresher green than the oak. Label sapling v0..v3.
Row 2: 4 low bushes: 1 to 1.8 tiles wide, about 0.6 tile tall, 4 to 8 clumps, sitting directly on the
ground (no trunk), darker underside touching the ground, soft contact shadow. Plus 2 taller bushes about
1.1 tile tall. Label bush v0..v3, bushL v0..v1.
```

## Prompt 6 — một góc map (bố cục thoáng, đúng camera game)

```text
One scene image, 16:9, the game camera (looking down ~52 degrees, narrow lens), sun from upper-left.
A sunny forest-edge corner built ONLY from the assets above plus simple rounded rocks, a few
mushrooms, ferns, small flowers, a fallen log and a tree stump, on a soft grass ground (plain grass
colour with gentle light/dark patches, no grass blades texture, no painted details).
Layout: about 60 % of the frame is open walkable grass and dirt path; 5 separate trees with visible
trunks spread around; one group of 4 overlapping trees as the focal point; bushes and rocks at the
feet of trees; small props used sparingly. Nothing blocks the open path in the middle.
Keep every object in the same toon style, same outline, same lighting and shadow rules.
```

## Tuỳ chọn — giờ vàng và đêm (cùng cảnh Prompt 6)

```text
Same scene and camera as the last image, two versions: (a) golden hour, low warm orange sun from the
left, long shadows; (b) night, cool blue moonlight from the upper-right, crowns still read as at least
3 tones, outlines slightly darker than the shadow tone, no pitch-black areas.
```

---

## Câu sửa nhanh (dán khi ảnh lệch)

- Bóng nhựa / ướt: `Too glossy. Make all surfaces fully matte, no specular highlights, flat toon bands.`
- Lá li ti: `Too detailed. Remove individual leaves and noise; only medium rounded clumps, about 1/6 of crown width.`
- Thành "bóng bay" 3–4 khối to: `Too few, too big lumps. Use 12–20 medium clumps, each with its own lit top and dark underside.`
- Thành vảy / đá cuội đều nhau: `Clumps look like scales or pebbles. Vary clump sizes, soften the light-to-dark transition inside each clump, keep dark gaps only on the shadow side and thin.`
- Sai camera: `Wrong camera. Look down at 52 degrees from the horizon with a narrow ~22 degree lens, same as the previous sheet.`
- Có nền / bầu trời: `Remove the background. Only the flat #b4b98c ground with a faint tile grid.`
