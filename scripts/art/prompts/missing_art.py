"""Prompts for the art the game still lacks (docs/ASSET_TODO.md sections 2 and 3), each complete in itself: the owner copies one,
pastes it into Gemini and saves the picture; nothing is attached. The list below is the only source; it writes, in asset/batches/:
  missing-01.json   the batch in the format of the image-to-asset skill (its `batch.mjs cut` and `deliver` read it)
  missing-01.md     the prompts as text
  missing-01.html   the page with a copy button per prompt; missing-01-ve-lai.html: only the sheets to draw again

  py scripts/art/prompts/missing_art.py
"""

import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "asset/batches"
ID = "missing-01"

STYLE = """ART STYLE (very important): hand-painted 2D art for a cosy cute farm game. Rounded, chunky, friendly shapes. A clean smooth outline of even weight in dark warm brown (#6B3A32), never pure black. Soft cel shading with one shadow tone and one highlight tone, light from the top-left. Warm pastel colours of medium saturation, a very subtle painted texture, low-to-medium detail. It must read clearly at small size."""
# Second round: the first pictures of these sheets came out dark, gritty or inked, away from the game's soft look.
REDO_STYLE = """ART STYLE (very important): soft hand-painted 2D art for a bright, cosy, cute farm game for all ages. Simplified toy-like shapes: rounded, plump and chunky, with few big details instead of many small ones. The outline is THIN and SOFT, drawn in a darker shade of each object's own colour (a brown roof has a dark brown line, a blue wall a dark blue line); never black, never thick, never inked. Smooth soft shading in light, clean, cheerful colours with a gentle highlight from the top-left. Wood is honey-coloured and smooth. Not gritty, not realistic, not weathered, not dark, no scratches, no hatching, no comic-book ink lines."""
NEVER = """DO NOT INCLUDE: text, letters, numbers, labels, captions, watermark, signature, logo. No glossy 3D render, no photo, no flat vector, no pixel art. No grid lines or dividing lines. Fully original designs, no resemblance to any existing game, film, cartoon or brand."""
GREY = """BACKGROUND: one plain, perfectly flat light-grey colour (#C8C8C8) everywhere, up to every edge. No gradient, no texture, no floor, no cast shadow on the background, no glow around the objects."""
COUNT = {1: "one", 2: "two", 3: "three", 4: "four", 6: "six"}
PLACE = {
    (1, 2): ["Left", "Right"],
    (1, 3): ["Left", "Middle", "Right"],
    (2, 2): ["Top left", "Top right", "Bottom left", "Bottom right"],
    (2, 3): ["Top left", "Top middle", "Top right", "Bottom left", "Bottom middle", "Bottom right"],
}
SHAPE = {(1, 2): "Square image (aspect ratio 1:1).", (2, 2): "Square image (aspect ratio 1:1).", (1, 3): "Wide landscape image (aspect ratio 16:9).", (2, 3): "Landscape image (aspect ratio 3:2)."}

TILE = "Every icon is a rounded-square tile, exactly the same size and corner radius on all six: a painted background colour with a slightly darker rim of the same colour and a thin dark outline, and one single bold symbol in the centre filling about 75% of the tile. Front view. The symbol stays completely inside its tile. No grass, no ground strip and nothing else outside the tiles."
MEDAL = "Every icon is a round medallion, exactly the same size on all six: a coloured disc with a darker rim of the same colour and a thin dark outline, and one single bold symbol in the centre filling about 65% of the disc. Front view. Nothing sticks out of the disc."
ITEM = "Every object is a stand-alone game icon seen from the front, centred, filling most of its place, all of similar visual size, readable at 48 pixels. No ground, no pedestal, no cloud, no button frame around it."
GRASS = "Three-quarter view from slightly above. Every object stands on its own small round patch of green grass with a soft contact shadow on that patch. No clouds."
TEAL = "a very dark teal, almost black tile (#12312F)"
MINT = "pale mint-cream (#DDF3E4)"

SHEETS = [
    dict(name="K1", group=1, title="Icon kỹ năng Hư Không", grid=(2, 3), what="game skill icons of one 'void' magic family", view=TILE,
         note=f"All six tiles have {TEAL} and symbols in {MINT} with small turquoise accents, so they read as one family.",
         cells=[("ui_skill_hk_pure_impact", "Va Chạm Thuần", "a solid round orb hitting from the left with one crisp ring-shaped shock wave and four short impact wedges"),
                ("ui_skill_hk_void_veil", "Màn Hư Vô", "a hanging curtain of thin cloth with soft folds, its lower half dissolving into small round holes"),
                ("ui_skill_hk_phase_shift", "Lệch Pha", "a simple running rabbit silhouette with two paler shifted copies of itself behind it"),
                ("ui_skill_hk_void_vortex", "Xoáy Hư Không", "a spiral whirlpool with three thick arms turning around a small black hole"),
                ("ui_skill_hk_star_fall", "Sao Rơi Vô Định", "four small four-pointed stars falling diagonally with short tails"),
                ("ui_skill_hk_null_ward", "Kết Giới Trống", "a dome-shaped barrier made of one thick empty ring with a small hollow diamond at its centre")]),
    dict(name="K2", group=1, title="Icon kỹ năng Class và Nước", grid=(2, 3), what="game skill icons", view=TILE, note="Each tile has its own background colour as described.",
         cells=[("ui_skill_cl_rally", "Khích Lệ", "warm orange tile: a small triangular war banner on a pole with one bold upward arrow beside it"),
                ("ui_skill_cl_channel", "Truyền Năng", "soft blue tile: two simple paws reaching toward each other, passing a round glowing blue energy drop"),
                ("ui_skill_cl_undying", "Tinh Thần Bất Khuất", "golden yellow tile: a red heart with a stitched crack, rising up between two small cream wings"),
                ("ui_skill_cl_aura", "Hào Quang", "fresh green tile: a small cream shield with a leaf on it, surrounded by two thick golden rings"),
                ("ui_skill_nh_whirlpool", "Xoáy Nước Cổ", "deep blue tile: a round whirlpool seen from above with three foamy arms and an ancient spiral shell in its centre"),
                ("ui_skill_nh_rising_tide", "Triều Dâng", "sea-green tile: one gentle rising wave lifting a small pink heart on its crest")]),
    dict(name="K3", group=1, title="Icon kỹ năng Thép, Đá, Ánh Sáng", grid=(2, 3), what="game skill icons", view=TILE, note="Each tile has its own background colour as described.",
         cells=[("ui_skill_tg_spike_barrage", "Mưa Chông Thép", "steel-grey tile: four thick steel spikes flying side by side toward the lower right"),
                ("ui_skill_tg_iron_oath", "Lời Thề Sắt", "steel-blue tile: an armoured gauntlet fist held upright in front of a round iron shield"),
                ("ui_skill_qs_boulder_roll", "Lăn Tảng", "ochre yellow tile: a big round boulder rolling to the right, with two curved motion lines and small pebbles behind it"),
                ("ui_skill_qs_dust_cloud", "Mây Bụi", "sandy tan tile: a puffy brown dust cloud made of three round swirls with a few pebbles"),
                ("ui_skill_qt_prism", "Lăng Kính Tán Sắc", "cream tile: a triangular glass prism, one white ray entering on the left and a fan of seven pastel rainbow bands leaving on the right"),
                ("ui_skill_qt_dawn_spear", "Giáo Rạng Đông", "pale gold tile: three golden light spears side by side pointing up in front of a rising half sun")]),
    dict(name="K4", group=1, title="Icon kỹ năng quái: Ánh Sáng và Hư Không", grid=(2, 3), what="game skill icons used by enemies", view=TILE,
         note=f"The three top tiles are pale gold with bright cream symbols. The three bottom tiles have {TEAL} and symbols in {MINT}.",
         cells=[("ui_skill_e_glare", "Chói Lòa", "pale gold tile: one wide-open eye with a blinding eight-pointed flash in its pupil"),
                ("ui_skill_e_halo_burst", "Vầng Sáng Nổ", "pale gold tile: a thick golden halo ring bursting outward into short wedge-shaped rays"),
                ("ui_skill_e_prism_lance", "Giáo Lăng Kính", "pale gold tile: one long faceted crystal lance pointing diagonally to the upper right, with a thin pastel rainbow edge"),
                ("ui_skill_e_void_touch", "Chạm Hư Vô", "dark tile: a pale open paw whose fingertips touch a small star that is crumbling into dots"),
                ("ui_skill_e_rift_pulse", "Xung Khe Nứt", "dark tile: a jagged vertical crack in space with two thick curved pulse waves on each side"),
                ("ui_skill_e_null_gaze", "Ánh Nhìn Trống Rỗng", "dark tile: one half-closed eye with an empty hollow ring instead of a pupil")]),
    dict(name="K5", group=1, title="Icon kỹ năng quái: Nước, Thép, Đất", grid=(2, 3), what="game skill icons used by enemies", view=TILE, note="Each tile has its own background colour as described.",
         cells=[("ui_skill_e_tide_slap", "Quật Sóng", "sky-blue tile: a wave curled into the shape of a slapping flipper, with three water drops"),
                ("ui_skill_e_whirlpool", "Xoáy Nước", "deep blue tile: a tall funnel-shaped water spout seen from the side, wide at the top and narrow at the bottom"),
                ("ui_skill_e_shield_bash", "Húc Khiên", "steel-grey tile: a sturdy metal shield tilted and pushing to the right, with three impact wedges at its front edge"),
                ("ui_skill_e_spike_volley", "Mưa Chông", "steel-blue tile: five short steel spikes raining straight down at different heights"),
                ("ui_skill_e_boulder_toss", "Ném Tảng", "ochre yellow tile: a rough angular rock flying in a high arc, with one curved dotted arc line behind it"),
                ("ui_skill_e_sand_veil", "Màn Cát", "sandy tan tile: three wide wavy ribbons of blowing sand crossing the tile, one above the other")]),
    dict(name="N1", group=2, title="Chân dung 4 NPC", grid=(2, 2), what="full-body animal villagers for a cosy farm game", view="Each character is shown full body, standing calmly on both or all feet, body turned to the RIGHT, head turned three-quarters toward the viewer with both eyes visible, large dark-brown eyes with one white highlight, soft pink cheeks, warm friendly smile. All four have the same head-to-body proportions and similar height. No ground, no scenery.",
         note="The clothes stay simple: at most two clothing pieces and one small prop each.",
         cells=[("prop_npc_breeder", "Bà Ngan Lai", "a kind plump grandmother Muscovy duck: white and dark-brown feathers, a bumpy red face patch around the eyes, small round glasses, a knitted lilac shawl, holding a little straw basket with two speckled eggs"),
                ("prop_npc_fisher", "Cô Gà Mơ Màng", "a dreamy young cream-coloured hen with a small red comb and sleepy half-closed eyes, a wide straw hat with a blue ribbon, a small fishing rod resting on her shoulder"),
                ("prop_npc_knight", "Hiệp Sĩ Heo Dũng Cảm", "a brave chubby pink pig standing on four legs, a rounded silver breastplate, a short royal-blue cape, a simple open helmet with a small yellow feather, determined happy face, the whole face visible"),
                ("prop_npc_merchant", "Chú Lạc Đà Rong Ruổi (Thương nhân)", "a cheerful sandy-brown camel with one hump and long eyelashes, a patterned red and teal travel blanket on the back carrying two rolled carpets and a small copper kettle, a little purple cap")]),
    dict(name="G1", group=3, title="Cảnh Garden khu 5–10", grid=(2, 3), what="small garden scenery landmarks", view=GRASS, note="All six are drawn at the same scale, each compact, about as wide as it is tall.",
         cells=[("scn_garden_landmark_05", "Đồng Cải Hoa Vàng", "a little wooden beehive house on legs surrounded by blooming yellow mustard flowers"),
                ("scn_garden_landmark_06", "Ruộng Bậc Thang", "a tiny hill of three stacked rice terraces with water and green rice shoots, and a small bamboo water wheel at its side"),
                ("scn_garden_landmark_07", "Đồi Dâu Đỏ", "a small mound covered with strawberry plants full of red berries, with one woven basket of strawberries on top"),
                ("scn_garden_landmark_08", "Bãi Bí Ngô", "a pile of three big orange pumpkins with curly vines, leaning on a short wooden wheelbarrow"),
                ("scn_garden_landmark_09", "Vườn Gió Chiều", "a wooden post with a large pinwheel of four pastel cloth sails and a small wind chime, tall grass bending at its foot"),
                ("scn_garden_landmark_10", "Thảo Nguyên Mặt Trời", "a stone sundial on a round base with three tall sunflowers growing behind it")]),
    dict(name="S1", group=4, title="Vòi tưới cấp 6 và 7", grid=(1, 2), what="tall garden sprinkler towers, two upgrade levels of the same machine", view="Three-quarter view from slightly above. Both stand upright on one invisible ground line, slim and tall: about 1.7 times taller than wide. Each has a round pale stone foot. No grass, no water spraying, no puddle.",
         note="Both share the same materials: sky-blue painted metal pipes and warm honey-coloured brass fittings.",
         cells=[("bld_sprinkler_l6", "Vòi tưới cấp 6", "a lantern-shaped sprinkler tower: four blue pipes around a glass water tank, two rings of small brass nozzles, a domed brass roof with a tiny weather vane shaped like a leaf"),
                ("bld_sprinkler_l7", "Vòi tưới cấp 7", "the grandest one: a taller two-storey sprinkler tower with two glass tanks one above the other, three rings of small brass nozzles, blue enamel panels with a golden leaf ornament, a crown-shaped brass top holding a round aquamarine crystal")]),
    dict(name="ST", redo=True, group=15, title="Garden skin Tinh Tú: máy xay, thùng ủ, vòi tưới", grid=(1, 3), what="garden buildings in one starry-night theme", view="Three-quarter view from slightly above. Every object stands alone with only a very soft contact shadow directly under it. No clouds.",
         note="Theme of all three: ALL wood and metal is painted in bright royal indigo and violet-blue (#4B4FB5 to #7A6FD6), like a clear night sky in a children's book, with small golden stars painted on it and one golden crescent moon ornament each. No brown walls, no black, no lanterns.",
         cells=[("bld_feed_mill_starry", "Máy xay Tinh Tú", "a small chubby barn-like feed-mill hut (not a tower): the front wall with a closed plank door and a crescent-shaped window faces the lower left; a steep roof of big rounded violet shingles that continues on the right as a lower lean-to roof; under it a round silver grinding wheel pours golden grain down a short chute into an open sack; three plump cream sacks are stacked at the left corner"),
                ("bld_composter_starry", "Thùng ủ Tinh Tú", "a chubby square slatted compost box with its indigo lid open and tilted back, full of soft brown compost with a few green leaves, a small light-blue garden fork leaning on its right side"),
                ("bld_sprinkler_starry", "Vòi tưới Tinh Tú", "a slim, perfectly straight, upright indigo water pipe with two golden rings and a round flat sprinkler head on top, standing on a short wooden peg, no tap, no water spraying")]),
    dict(name="R1", redo=True, group=5, title="Nền trận Vết Nứt Umbraflux", grid=(1, 1), what="", view="", note="", backdrop=True,
         cells=[("bg_adventure_rift", "Nền Vết Nứt Umbraflux", "a battle arena inside a rift between worlds. Far back in the centre a tall jagged crack in the sky glows pale mint and turquoise; around it float broken pieces of forest, mountain and ancient stone ruins on small drifting islands. The sky is a dreamy painted dusk blending lilac, soft pink and light teal, with puffy clouds. Plants with small pastel flowers and curling vines grow at the far left and right edges. In front lies a wide, flat, open floor of pale cream stone slabs with two or three thin glowing turquoise cracks")]),
    dict(name="W1", group="6 + 12", title="Icon thời tiết và icon Cài đặt", grid=(2, 3), what="weather and menu icons", view=ITEM, note="Simple solid shapes with a closed outline.",
         cells=[("ui_icon_weather_sunny", "Nắng", "a round golden sun disc without a face, with eight short chunky rays"),
                ("ui_icon_weather_rainy", "Mưa", "a plump blue-grey rain cloud with three big blue raindrops attached right under it"),
                ("ui_icon_weather_foggy", "Sương", "a pale lavender-white cloud crossed by two thick rounded wavy fog bands"),
                ("ui_icon_weather_snowy", "Tuyết", "a plump pale-blue cloud with one large six-armed snowflake in front of its lower half"),
                ("ui_icon_weather_rainbow", "Cầu vồng", "a thick five-band pastel rainbow arch with a small white cloud at each end, the space under the arch filled with a soft light-blue half circle"),
                ("ui_hud_settings", "Cài đặt / Lưu", "a chunky golden-brown gear with eight rounded teeth and a solid cream hub in its centre (no hole)")]),
    dict(name="F1", group="7 + 11", title="Lễ hội, Vé Lễ Hội và chuông", grid=(2, 3), what="festival emblems and menu icons", view=ITEM, note="Each is one compact group of things that touch each other, with one closed outline around it.",
         cells=[("ui_fest_harvest", "Lễ hội thu hoạch", "a woven cornucopia basket overflowing with a pumpkin, a carrot, corn and a sheaf of wheat, tied with an orange ribbon"),
                ("ui_fest_fish", "Lễ hội cá", "a round paper lantern shaped like a chubby orange fish with fins of blue paper ribbons"),
                ("ui_fest_flower", "Lễ hội hoa", "a round wreath of pink, yellow and lilac flowers with green leaves, its centre filled with one large open pink blossom"),
                ("ui_fest_pig", "Lễ hội heo", "a happy pink pig face wearing a small striped party hat and a flower garland"),
                ("ui_icon_festival_ticket", "Vé Lễ Hội", "a cream and coral paper ticket with notched ends, a big golden star in its centre, tilted slightly"),
                ("ui_hud_bell", "Chuông", "a golden hand bell seen from the front, with a small coral bow on top and its clapper showing at the bottom")]),
    dict(name="H1", group=8, title="Huy hiệu 6 biến thể quái", grid=(2, 3), what="monster trait badges", view=MEDAL, note="The symbol is cream (#FFF3D6) unless described otherwise.",
         cells=[("ui_icon_affix_bloodlust", "Hăng Máu", "crimson red disc: an open fanged mouth with two big fangs"),
                ("ui_icon_affix_armored", "Bọc Giáp", "steel-blue disc: a chest armour plate with two rivets"),
                ("ui_icon_affix_swift", "Nhanh Nhẹn", "fresh green disc: a winged boot with two short speed lines"),
                ("ui_icon_affix_soaked", "Ướt Sũng", "bright blue disc: three water drops of different sizes over one small wave"),
                ("ui_icon_affix_corrupted", "Nhiễm Umbraflux", "dark violet disc: a jagged crystal shard with thin branching cracks, in light magenta"),
                ("ui_icon_affix_golden", "Vàng Óng", "shining gold disc: a paw print with a small crown above it")]),
    dict(name="D1", group=9, title="Nút tròn mở thanh chức năng", grid=(2, 2), what="round menu buttons", view="Every button is a perfect circle, the same size on all four: a cream centre (#FFF3D6) with a thick coloured rim and a thin dark outline, and one bold picture in the centre filling about 70% of the circle. Front view. The picture stays inside the circle.",
         note="Only the rim colour and the picture change.",
         cells=[("ui_dock_open_garden", "Garden", "leaf-green rim: a small watering can with a green sprout beside it"),
                ("ui_dock_open_cloud", "Cloud", "lilac rim: a fluffy white cloud with one pink flower growing on it"),
                ("ui_dock_open_aquarium", "Aquarium", "aqua-blue rim: a chubby orange fish facing right above one small wave"),
                ("ui_dock_open_farm", "Farm", "warm orange rim: a friendly pink pig head seen three-quarters, facing right")]),
    dict(name="A1", group="10 + 11", title="Aquarium: 2 drone, thức ăn cá và mũi tiêm", grid=(2, 2), what="game objects", view="Each object is seen from the front and slightly above, centred, with nothing around it. No water, no bubbles, no ground.",
         note="The two drones are the same model: a flat rounded body with a glass dome on top, four round propellers on short arms, and a cargo hanging directly under the body on two short thick ropes.",
         cells=[("prop_drone_aquarium", "Drone cho cá ăn", "a small friendly delivery drone, aqua-blue body with coral trim and a tiny fish emblem, carrying a round woven basket full of small brown fish-food pellets"),
                ("prop_drone_water", "Drone thay nước", "the same drone, deep-blue body with white trim and a water-drop emblem, carrying a round clear glass flask full of light-blue water"),
                ("fx_fish_pellet", "Viên thức ăn cá", "one single round fish-food pellet, warm brown with a lighter top and tiny green specks, drawn large"),
                ("fx_syringe", "Mũi tiêm", "a cute chunky toy-like syringe lying diagonally, needle pointing to the lower left, clear barrel filled with mint-green medicine, coral plunger, a small white heart on the barrel")]),
    dict(name="T1", group=13, title="Icon tính trạng (1/2)", grid=(2, 3), what="pet trait icons", view=MEDAL, note="The four first discs are soft green (#8CC06A), the two last discs are sky blue (#5FA8DC). The symbols keep natural colours with a cream highlight.",
         cells=[("ui_icon_trait_quick_grower", "Chóng lớn", "green disc: a small sprout with one bold upward arrow"),
                ("ui_icon_trait_sweet", "Ngọt ngào", "green disc: a pink heart with a drop of golden honey running down it"),
                ("ui_icon_trait_plump", "Mập mạp", "green disc: a round chubby pink pig body seen from behind with a curly tail"),
                ("ui_icon_trait_cheerful", "Hay vui", "green disc: a laughing round yellow face with closed happy eyes and one music note"),
                ("ui_icon_trait_golden_hoof", "Móng vàng", "blue disc: one shiny golden pig hoof with a small sparkle shape"),
                ("ui_icon_trait_swift_growth", "Lớn như thổi", "blue disc: a tall leafy plant bent by a curl of wind, with two upward arrows")]),
    dict(name="T2", group="13 + 11", title="Icon tính trạng (2/2) và con trỏ thu hoạch", grid=(2, 3), what="game icons", view="The first five are round medallions, exactly the same size: a coloured disc with a darker rim of the same colour and a thin dark outline, and one bold symbol in the centre filling about 65% of the disc. The sixth is a stand-alone object without any disc. Front view.",
         note="The symbols keep natural colours with a cream highlight.",
         cells=[("ui_icon_trait_lucky_star", "Sao may mắn", "sky-blue disc: a golden five-pointed star with a four-leaf clover in front of it"),
                ("ui_icon_trait_cuddly", "Quấn người", "sky-blue disc: two arms of soft pink fur hugging a red heart"),
                ("ui_icon_trait_ancient_blood", "Huyết thống cổ", "royal-purple disc: a red blood drop with a golden spiral fossil pattern inside"),
                ("ui_icon_trait_spirit_touch", "Linh tính", "royal-purple disc: a pale-blue spirit flame with two gentle closed eyes"),
                ("ui_icon_trait_star_born", "Sinh ra từ sao", "royal-purple disc: a cracked cream egg with a bright golden star rising out of it"),
                ("ui_cursor_harvest", "Con trỏ thu hoạch", "no disc: a small harvest sickle with a curved silver blade and a short wooden handle, the tip of the blade pointing to the upper left, very simple and bold")]),
    dict(name="C1", redo=True, group=14, title="Icon công nghệ", grid=(2, 2), what="technology icons for a village workshop", view=ITEM, note="All four are small compact buildings or machines drawn at the same scale, in three-quarter view.",
         cells=[("ui_icon_tech_workshop", "Xưởng Cải Tiến", "a small chubby honey-wood workbench with a solid front panel (no gaps under it), one big shiny golden gear and one toy-like hammer with a red handle on top"),
                ("ui_icon_tech_batch", "Lò Lớn", "a plump round coral-brick oven like a beehive, made of only a few big rounded bricks, a cheerful orange glow in its arched opening, a short chimney"),
                ("ui_icon_tech_kitchen", "Bếp Dã Chiến", "a round light blue-grey cooking pot with creamy orange stew and a wooden ladle, standing on three short honey-coloured logs with one small cute flame"),
                ("ui_icon_tech_camp", "Lều Trại", "a puffy orange and cream striped tent with its entrance open and a small yellow flag on top, no ropes, no pegs")]),
    dict(name="G0", redo=True, group="thêm", title="Vẽ lại cảnh Garden khu 1–4", optional=True, grid=(2, 2), what="small garden scenery landmarks", view=GRASS, note="All four are drawn at the same scale, each compact, about as wide as it is tall. The grass patch is a thick, plump, bright lime-green cushion with a softly scalloped edge.",
         cells=[("scn_garden_landmark_01", "Khu 1", "a cosy stone and wood garden shed with a red tiled roof and a watering can by the door"),
                ("scn_garden_landmark_02", "Khu 2", "a friendly scarecrow with a straw hat among three wheat sheaves"),
                ("scn_garden_landmark_03", "Khu 3", "a wooden crate full of corn cobs with a tiny windmill on top"),
                ("scn_garden_landmark_04", "Khu 4", "a wooden vegetable cart with a green and white striped awning, full of tomatoes and pumpkins")]),
]


def prompt(s):
    grid, n = s["grid"], len(s["cells"])
    style = REDO_STYLE if s.get("redo") else STYLE
    if s.get("backdrop"):
        return "\n\n".join([
            "Generate one wide landscape image (aspect ratio 16:9): a background painting for a cosy cute fantasy game.",
            f"SCENE: {s['cells'][0][2]}.",
            "COMPOSITION: seen from the side at eye level. The lower 60% of the image is the calm, empty floor where characters will stand later: low contrast, only a few large slabs with faint joints, no objects, no holes. Interesting shapes stay in the upper 40% and at the far left and right edges. Mysterious but gentle, not scary. The painting fills the whole image up to every edge.",
            style, "DO NOT INCLUDE: characters, animals, people, text, letters, numbers, watermark, logo, frame or border. No glossy 3D render, no photo, no pixel art. Fully original design, no resemblance to any existing game, film or brand."])
    where = PLACE[grid]
    rows = f"{COUNT[grid[0]]} row{'s' if grid[0] > 1 else ''} of {COUNT[grid[1]]}"
    listing = "\n".join(f"{i + 1}. {where[i]}: {d}." for i, (_, _, d) in enumerate(s["cells"]))
    return "\n\n".join([
        f"Generate one image: a sheet with exactly {COUNT[n]} separate {s['what']}. {SHAPE[grid]}",
        f"LAYOUT: {rows}, evenly spaced, wide empty gaps between them and an empty margin at every edge. Nothing touches, overlaps or is cut off. Exactly {COUNT[n]} in total: each one below appears once, never repeated, no extra objects or variations.",
        listing, f"HOW THEY LOOK: {s['view']} {s['note']}", style, GREY, NEVER])


def batch():
    sheets = [dict(name=s["name"], title=s["title"], board="item", grid=list(s["grid"]), fit="backdrop" if s.get("backdrop") else "each", views=[],
                   cells=[dict(stem=i, desc=d) for i, _, d in s["cells"]]) for s in SHEETS]
    return dict(id=ID, area="world", title="Ảnh còn thiếu trong game (ASSET_TODO mục 2, 3)",
                decisions="Prompts stand alone, without a style board: the owner only copies text. Written by scripts/art/prompts/missing_art.py; do not run batch.mjs prep on it.", sheets=sheets)


CSS = """:root{--nen:#f6f1e7;--the:#fffdf8;--chu:#33291f;--phu:#75685a;--vien:#ddd0bc;--nhan:#8a4b2a;--xong:#3f7a4a}
@media(prefers-color-scheme:dark){:root{--nen:#201b17;--the:#2b2520;--chu:#f1e8dc;--phu:#b8a898;--vien:#4a4038;--nhan:#e2a37e;--xong:#8fc99a}}
*{box-sizing:border-box}body{margin:0;background:var(--nen);color:var(--chu);font:16px/1.55 "Segoe UI",system-ui,sans-serif}
main{max-width:860px;margin:0 auto;padding:28px 18px 80px}h1{font-size:26px;margin:0 0 8px;text-wrap:balance}h2{font-size:18px;margin:0}
ol.cach{margin:0 0 18px;padding-left:22px}#dem{position:sticky;top:0;background:var(--nen);padding:10px 0;font-weight:600;border-bottom:1px solid var(--vien);z-index:1}
article{background:var(--the);border:1px solid var(--vien);border-radius:12px;padding:16px;margin-top:14px}article.xong{opacity:.62}
.dau{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}.dau small{color:var(--phu)}
p{margin:8px 0;color:var(--phu)}button{font:inherit;font-weight:600;border:0;border-radius:8px;padding:10px 18px;min-height:44px;background:var(--nhan);color:var(--the);cursor:pointer}
button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--xong);outline-offset:2px}
label{display:inline-flex;gap:8px;align-items:center;min-height:44px;cursor:pointer}input{width:20px;height:20px;accent-color:var(--xong)}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.5 Consolas,monospace;border-top:1px solid var(--vien);padding-top:10px;margin:8px 0 0}summary{cursor:pointer;color:var(--phu);min-height:32px}"""
JS = """const luu='sobi-missing-01';let da={};try{da=JSON.parse(localStorage.getItem(luu)||'{}')}catch{}
const the=[...document.querySelectorAll('article')];
function ve(){for(const a of the){a.classList.toggle('xong',!!da[a.id]);a.querySelector('input').checked=!!da[a.id]}
document.getElementById('dem').textContent='Đã tạo '+the.filter(a=>da[a.id]).length+' / '+the.length+' ảnh'}
for(const a of the){const b=a.querySelector('button'),p=a.querySelector('pre');
b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(p.textContent)}catch{const t=document.createElement('textarea');t.value=p.textContent;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}
b.textContent=ok?'Đã chép':'Không chép được, mở prompt để chép tay';if(!ok)a.querySelector('details').open=true;setTimeout(()=>b.textContent='Chép prompt',1800)};
a.querySelector('input').onchange=e=>{da[a.id]=e.target.checked;try{localStorage.setItem(luu,JSON.stringify(da))}catch{}ve()}}ve();"""


def page(redo=False):
    e = html.escape
    cards = ""
    for k, s in enumerate(SHEETS, 1):
        if redo and not s.get("redo"):
            continue
        names = ", ".join(n for _, n, _ in s["cells"])
        cards += (f'<article id="{s["name"]}"><div class="dau"><div><h2>{k}. {e(s["title"])}</h2><small>Nhóm {e(str(s["group"]))} · {len(s["cells"])} hình trong 1 ảnh'
                  f'{" · không bắt buộc" if s.get("optional") else ""}</small></div><button type="button">Chép prompt</button></div><p>{e(names)}</p>'
                  f'<label><input type="checkbox"> Đã tạo xong</label><details><summary>Xem prompt</summary><pre>{e(prompt(s))}</pre></details></article>\n')
    return f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prompt ảnh còn thiếu</title><style>{CSS}</style></head><body><main>
<h1>{"Prompt vẽ lại" if redo else "Prompt Gemini cho ảnh còn thiếu"}</h1>
<ol class="cach"><li>Bấm <b>Chép prompt</b>, mở một cuộc trò chuyện mới trong Gemini, dán vào rồi gửi. Không cần đính kèm gì.</li>
<li>Tải ảnh về, bỏ vào thư mục <b>art_inbox/gemini-con-thieu</b> của dự án{", đặt tên theo số của ảnh thêm <b>-2</b>, ví dụ <b>9-2.png</b>" if redo else ". Không cần đổi tên"}.</li>
<li>Đánh dấu <b>Đã tạo xong</b>. Trang nhớ dấu này trên máy đang dùng.</li></ol><div id="dem" role="status"></div>
{cards}</main><script>{JS.replace("sobi-missing-01", "sobi-missing-01-redo") if redo else JS}</script></body></html>
"""


def main():
    save = lambda name, text: (OUT / name).write_text(text, encoding="utf-8", newline="\n")
    stems = [i for s in SHEETS for i, _, _ in s["cells"]]
    assert len(stems) == len(set(stems)), "an id is listed twice"
    for s in SHEETS:
        assert s.get("backdrop") or s["grid"][0] * s["grid"][1] == len(s["cells"]), s["name"]
    save(f"{ID}.json", json.dumps(batch(), ensure_ascii=False, indent=2) + "\n")
    save(f"{ID}.md", "# Prompt ảnh còn thiếu\n\nViết bởi `scripts/art/prompts/missing_art.py`, không sửa tay. Trang có nút chép: `missing-01.html`.\n\n" + "\n".join(
        f"## {s['name']} — {s['title']}\n\n{', '.join(f'`{i}`' for i, _, _ in s['cells'])}\n\n```text\n{prompt(s)}\n```\n" for s in SHEETS))
    save(f"{ID}.html", page())
    save(f"{ID}-ve-lai.html", page(redo=True))
    main_ones = [s for s in SHEETS if not s.get("optional")]
    print(len(main_ones), "sheets,", sum(len(s["cells"]) for s in main_ones), "pictures; optional:", len(stems) - sum(len(s["cells"]) for s in main_ones))


if __name__ == "__main__":
    main()
