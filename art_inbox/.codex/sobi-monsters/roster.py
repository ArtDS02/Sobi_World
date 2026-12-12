# -*- coding: utf-8 -*-
# Monster roster for the full re-render. Edit here, then run: python build.py
# Row: (key, Vietnamese name, element, purified description, corrupted description)
# Ranks: N normal, E elite, B zone boss, C chimera, G final guard, F final boss, M mimic.
# `new` = no art in the game yet. Element codes follow the game.

def n(k, vi, el, pure, corr, rank="N", new=False, **x):
    return dict(key=k, vi=vi, el=el, pure=pure, corr=corr, rank=rank, new=new, **x)

PACKS = []

def pack(code, slug, title, mons):
    PACKS.append(dict(code=code, slug=slug, title=title, mons=mons))

# ---------------------------------------------------------------- Forest
pack("01", "rung", "Rừng Thì Thầm", [
 n("mossling","Rêu Con","NATURE","a small round ball of moss with a two-leaf sprout and tiny feet",
   "the moss has dried into matted dark clumps; a wide jagged mouth tears open across the whole body; one black stone shard splits the sprout into two hooked thorn stalks; root-like claws instead of feet"),
 n("thorn_sprout","Mầm Gai","NATURE","a green bulb creature with spiky leaves and stubby legs",
   "the bulb is swollen and split down one side showing a glowing seed core; leaves became long barbed blades; thorny vine whips for arms; lopsided snarling mouth"),
 n("gale_sparrow","Chim Sẻ Sấm","LIGHTNING","a plump yellow-grey sparrow with zigzag wing marks",
   "lean and ragged, feathers standing like needles, hooked cracked beak, wings spread with torn flight feathers, black stone spur on one wing arcing with yellow sparks"),
 n("ember_fox","Cáo Lửa","FIRE","an orange fox with a flame-shaped tail",
   "gaunt shoulders, bared fangs, ash-dark fur with ember cracks, tail flame split into three ragged tongues, black stone shards along one side of the spine"),
 n("dew_frog","Ếch Sương","WATER","a pale blue frog with a dew drop on its head",
   "bloated throat sac glowing with murky liquid, dew drop turned into a black crystal horn, oversized wide jaw, hunched to spring"),
 n("forest_wolf","Sói Đêm","DARK","an indigo wolf with a crescent mark on its forehead and a pale violet tail tip",
   "head low, hackles raised, lips drawn back over fangs, crescent mark cracked and glowing, black stone cluster bursting from one shoulder, smoky ragged tail"),
 n("bramble_boar","Heo Rừng Gai","EARTH","a brown boar with a bramble ridge on its back",
   "massive front quarters and small hindquarters, one tusk grown huge and curved, bramble ridge turned into a wall of black thorns and stone plates, pawing the ground", rank="E"),
 n("wolf_alpha","Sói Đầu Đàn","DARK","a large indigo wolf with a thick silver mane",
   "towering pack leader, mane stiffened into black stone spikes, one foreleg grossly enlarged with stone claws, deep cracks across the chest, mid-howl or snarl", rank="E"),
 n("mushroom_lurker","Nấm Rình Mồi","NATURE","a shy mushroom creature with a wide spotted cap and little legs",
   "the cap hangs low like a hood over a hidden toothy mouth, long thin grabbing roots, gill folds leaking violet spores", new=True, note="quái riêng cho khu phụ"),
 n("old_treant","Cổ Thụ Giận Dữ","NATURE","a calm ancient tree guardian with a broad leafy crown and pink blossoms, gentle deep-set eyes",
   "a colossal hunched dead tree: bare branches spread like a crown of antlers and thorns, NO blossoms; trunk split vertically exposing a black stone core pulsing violet; the face is jagged hollow cracks, not a carved cute face; roots spread like many hooked talons; one arm several times thicker, ending in splintered claws",
   rank="B", phase2="the trunk breaks wide open, the core is fully exposed, black roots erupt around it, branches ignite with violet veins, a second splintered arm tears out of the side"),
])

# ---------------------------------------------------------------- Mountain
pack("02", "nui", "Núi Đá Vọng", [
 n("rock_beetle","Bọ Giáp Thép","METAL","a grey riveted steel-shelled beetle",
   "shell plates warped into overlapping blades, a forked ramming horn, shell split along one side with glow underneath, serrated legs"),
 n("cliff_hawk","Ưng Vách Đá","LIGHTNING","a brown hawk with amber-barred wings",
   "huge ragged wingspan, talons oversized, hooked beak open in a screech, stone shards along the leading edge of one wing with lightning between them"),
 n("lava_newt","Kỳ Nhông Dung Nham","FIRE","a red-orange newt with dark pebbled bumps",
   "long low predator shape, bumps grown into jagged obsidian spines, split lower jaw dripping molten light, whip tail with a stone club"),
 n("snow_goat","Dê Tuyết","WATER","a fluffy white mountain goat with pale blue curled horns",
   "matted grey wool with icicle spikes, one horn broken and regrown as a long jagged ice-and-black-stone blade, head lowered to charge, frost breath"),
 n("ore_golem","Người Đá Quặng","EARTH","a bulky rock golem with warm ore seams",
   "asymmetric boulder body, one fist the size of its torso, black ore crystals erupting from the back, tiny head sunk between the shoulders, seams glowing violet-magenta", rank="E"),
 n("thunder_ram","Cừu Sừng Sấm","LIGHTNING","a cream-wool ram with golden curled horns",
   "wool turned into a dark storm mass, golden horns cracked and doubled into a spiked battering crown, hooves splitting the ground, arcs between the horns", rank="E"),
 n("cinder_vulture","Kền Kền Tro","FIRE","a soft grey vulture-like bird with a warm ember ruff",
   "bare bony neck curved forward, ash-trailing tattered wings, ember ruff burning violet, hooked beak", new=True, note="quái riêng cho khu phụ"),
 n("magma_drake","Rồng Dung Nham","FIRE","an adult red mountain dragon, calm and dignified, same dark pebble scales and flame tail tip",
   "a fully grown dragon, NOT a hatchling: long thick neck, small head relative to the huge body, narrow burning eyes, jaws wide showing molten light deep in the throat, wings fully spread, one wing torn with black crystals growing through the membrane, a ridge of black stone blades down the spine, molten fissures on the chest around an exposed core",
   rank="B", phase2="chest plates blow apart around a white-hot core, the torn wing regrows as a jagged blade of black crystal and magma, horns lengthen, lava pours from the jaws"),
])

# ---------------------------------------------------------------- Coast
pack("03", "bien", "Bờ Biển Muối", [
 n("reef_crab","Cua Rạn","WATER","a teal crab with a small pink coral on its shell",
   "one claw enormous and serrated, coral turned into sharp black-violet spikes, barnacle-crusted cracked shell, eyes on long stalks"),
 n("salt_gull","Mòng Biển Muối","LIGHTNING","a white gull with grey wings and a yellow zigzag",
   "oily ragged plumage, salt crystal spikes on the back, long hooked beak with a torn edge, wings raised in a mobbing pose"),
 n("coral_eel","Lươn San Hô","WATER","a turquoise eel with coral-pink frills",
   "thicker coiled body ready to strike, frills turned into barbed fins, extending needle-toothed jaw, black coral growths along one side"),
 n("drift_jelly","Sứa Trôi","LIGHT","a softly glowing cream jellyfish",
   "bell torn and veined, a dark core inside it like a staring eye, tentacles long and barbed, some knotted into hooks"),
 n("brine_wraith","Hồn Nước Mặn","DARK","a calm deep-teal water spirit hooded in seaweed",
   "seaweed hood hanging like a drowned shroud, hollow face with two slit lights, long dripping claw arms, lower body a churning murky wave"),
 n("shell_knight","Hiệp Sĩ Vỏ Ốc","METAL","a hermit crab knight with a spiral shell, visor helmet and scallop shield",
   "spiral shell grown into a spiked siege tower, visor shut with only a glow inside, shield edge broken into teeth, one claw reforged as a cleaver", rank="E"),
 n("bell_angler","Cá Chuông Chìm","DARK","a round gentle deep-sea fish with a small lantern lure shaped like a bell",
   "huge underslung jaw with long uneven teeth, the lure turned into a cracked sunken bell on a bone-like stalk, ragged fins", new=True, note="khu phụ Thành Chìm"),
 n("abyss_kraken","Bạch Tuộc Vực Thẳm","WATER","a huge calm deep-blue octopus guardian of the cove, wise eyes, no hat",
   "NO hat. A towering kraken: tentacles reared high in an arc around its body, tapered tips with hooked suckers, mantle crowned with black stone spikes, narrow burning eyes, beak exposed and open, rusted anchor chain and shipwreck timbers wound into its flesh",
   rank="B", phase2="mantle splits into a glowing rift, two more tentacles tear out, the chains snap and whip, dark water boils around it"),
])

# ---------------------------------------------------------------- Ruins
pack("04", "tan_tich", "Tàn Tích Cổ", [
 n("stone_sentinel","Lính Gác Đá","EARTH","a mossy cream-stone guard with a shield and stone spear",
   "faceless slab head with one cracked slit of light, shield fused into the arm, spear grown into a jagged black halberd, pieces of masonry floating where joints broke"),
 n("rune_wisp","Hồn Rune","LIGHT","a cream flame spirit with a spiral rune on its brow",
   "the flame torn into sharp ribbons, rune broken apart and orbiting as shards, a vertical split opening like a mouth, cold harsh glow"),
 n("tide_wraith","Hồn Ma Thủy Triều","DARK","a pale teal hooded water spirit with frond-like weeds",
   "taller and gaunt, tattered frond hood, empty face with two slit lights, arms stretched into long grasping streams"),
 n("ember_idol","Tượng Lửa","FIRE","a rounded clay fire jar idol with painted swirls",
   "cracked jar with a ragged fire-filled maw, clay shards held apart by flame, stubby legs turned into clawed tripod, violet-red fire"),
 n("shadow_priest","Thầy Tế Bóng Tối","DARK","a tall slender owl-like keeper of the ruins in a plum hooded robe",
   "NOT a child and not human: tall hunched beast under a torn robe, long clawed hands, a cracked stone mask, black shards floating around it like a broken ritual circle", rank="E"),
 n("chain_censer","Lư Xích","METAL","a small round bronze incense burner creature with little legs and a soft glow",
   "swinging on thick broken chains used as flails, lid gaping like jaws, violet smoke forming claws", new=True, note="khu phụ Xưởng Tượng"),
 n("ancient_guardian","Hộ Pháp Cổ Đại","METAL","a majestic cream-and-gold ancient guardian with swirl engravings and a round shield, serene mask",
   "a towering war machine: tiny head, enormous shoulders, emotionless cracked mask with NO smile, black stone spears piercing through the armour, chest plate burst open around a violet core, shield broken into a jagged edge, one arm raised to smash",
   rank="B", phase2="armour sheds to reveal a black stone skeleton, the broken plates orbit it as blades, a second pair of stone arms forms, element shifts to earth with heavy rubble"),
])

# ---------------------------------------------------------------- New zones
pack("05", "dao_mai_rua", "Đảo Mai Rùa (Đất)", [
 n("pebble_mole","Chuột Chũi Sỏi","EARTH","a round mole with a pebble helmet and broad digging paws","paws grown into stone pickaxes, blind face with a drill-like snout ridge, rock spikes along the back", new=True, vai="đánh nhanh, đào ngầm"),
 n("shale_lizard","Thằn Lằn Phiến","EARTH","a flat slate-scaled lizard","scales lifted into layered blades, frill of sharp shale, forked heavy tail", new=True, vai="gây chảy máu"),
 n("fossil_snail","Ốc Hóa Thạch","METAL","a slow snail with a fossil-spiral shell","shell fused with bone-like fossil ribs and ore spikes, long eye stalks, rasping maw", new=True, vai="đỡ đòn"),
 n("root_crawler","Rễ Bò","NATURE","a knot of young roots with two leaf ears","a many-legged tangle of black roots, strangling loops, a core seed glowing inside", new=True, vai="trói chân"),
 n("cairn_spirit","Hồn Đá Chồng","LIGHT","a stack of three smooth stones with a gentle glow between them","stones split apart and hovering in a tall jagged column, shard fingers, harsh light from the gaps", new=True, vai="hỗ trợ, dựng khiên"),
 n("cliff_rhino","Tê Giác Vách Đá","EARTH","a sturdy grey-brown rhino with a rounded stone horn","horn grown into a huge split black blade, armour of cliff slabs, front-heavy charging stance", rank="E", new=True),
 n("rooted_colossus","Cự Thạch Mọc Rễ","EARTH","a round four-legged stone beast wrapped in warm brown roots with small leaf buds, kind brown eyes (match story board D03, purified side)",
   "keep the four-legged rooted stone beast identity but make it hill-sized: low broad head with a heavy stone brow and small burning eyes, boulder back piled into a jagged ridge, thick black roots crushing it so the stone splits open around a violet core, front legs like pillars, horn-like curled roots turned into massive spikes",
   rank="B", new=True, phase2="the back ridge bursts open, roots lash out like extra limbs, slabs break off and hover, the core is fully exposed"),
])
pack("06", "dinh_giong", "Đỉnh Giông Trôi (Sấm)", [
 n("spark_squirrel","Sóc Tĩnh Điện","LIGHTNING","a pale squirrel with a puffy static tail","tail a bristling lightning whip twice its size, elongated claws and incisors", new=True, vai="đánh nhanh"),
 n("cloud_puffer","Mây Phồng","WATER","a small round raincloud creature","swollen dark thunderhead with a ragged mouth, hail teeth, rain falling like needles", new=True, vai="gây chậm"),
 n("kite_ray","Đuối Diều","LIGHTNING","a flat sky ray with kite-like wings","wing edges serrated and torn, long barbed double tail, stone studs conducting arcs", new=True, vai="đánh lan"),
 n("rod_crane","Hạc Cột Thu Lôi","METAL","an elegant slate crane with a thin copper crest","crest turned into a tall forked metal rod, blade-like wing feathers, spear beak", new=True, vai="hút đòn phép"),
 n("floating_mantis","Bọ Ngựa Đá Bay","EARTH","a mantis perched on a small floating rock","scythe arms of black stone, legs fused into the floating rock, triangular head tilted", new=True, vai="sát thương đơn mạnh"),
 n("storm_yak","Bò Rừng Giông","LIGHTNING","a shaggy blue-grey yak with curved horns","shaggy coat like a storm front, horns grown into a wide crackling arch, hunched mountain shoulders", rank="E", new=True),
 n("blind_stormbird","Chim Bão Mù","LIGHTNING","a great bird with soft white-blue storm-cloud plumage and clear brown eyes (match story board D04, purified side)",
   "keep the storm-cloud feather identity but make it a gigantic bird of prey: wingspan far wider than the whole party, a dense black cloud mass bound over the eyes with stone shards pinning it, long hooked beak open in a shriek, plumage ragged into blade feathers, huge talons forward, lightning leaking through torn wings",
   rank="B", new=True, phase2="the cloud blindfold cracks open into one burning eye of lightning, a second pair of storm wings unfolds, the body becomes half thunderhead"),
])
pack("07", "thung_khong_ngu", "Thung Lũng Không Ngủ (Bóng tối)", [
 n("insomnia_bat","Dơi Thức Đêm","DARK","a fluffy dusk bat with big sleepy ears","wide ragged wings, bloodshot-looking violet eyes held open, long needle fangs", new=True, vai="hút máu"),
 n("lantern_snail","Ốc Đèn Mơ","LIGHT","a snail carrying a soft dream lamp as its shell","shell cracked into a flickering cage, drooping stalks with staring eyes, hypnotic glow", new=True, vai="gây ngủ"),
 n("web_weaver","Nhện Dệt Mộng","DARK","a velvet round spider holding silver thread","long spindly uneven legs, torn dream-net strung between stone spikes, mandibles open", new=True, vai="gây chậm"),
 n("yawn_toad","Cóc Ngáp","WATER","a dozy plum toad","eyelids pinned open by thorns, gaping oversized mouth exhaling dark mist", new=True, vai="xóa hiệu ứng có lợi"),
 n("thistle_hedgehog","Nhím Mất Giấc","NATURE","a lavender hedgehog with thistle quills","quills long and black as lances, curled hunched back, irritable snarl", new=True, vai="phản đòn"),
 n("nightmare_stag","Hươu Ác Mộng","DARK","a calm dusk stag with crescent antlers","antlers a tangled thorn forest hung with torn net, long gaunt legs, mane of dark smoke, head lowered", rank="E", new=True),
 n("sleepless_moth","Bướm Đêm Mất Ngủ","DARK","a fluffy cream moth with feathery antennae and crescent wing patterns, restful half-closed eyes (match story board D05, purified side)",
   "keep the fluffy moth identity but make it enormous and menacing: huge tattered wings whose patterns read as many staring eyes that never close, small head with narrow burning eyes sunk in a bristling ruff, long hooked legs reaching forward, antennae like jagged black fronds, broken silver dream-threads trailing, black stone shards pinning the wings",
   rank="B", new=True, phase2="all wing eyes open and glow, a second pair of wings unfurls, the ruff splits around a violet core, dark powder pours off"),
])
pack("08", "thanh_den_tat", "Thành Đèn Tắt (Ánh sáng)", [
 n("wick_mouse","Chuột Bấc","FIRE","a cream mouse with a candle-wick tail tip","gaunt long-tailed rodent, wick burning cold violet, gnawing blade teeth", new=True, vai="đánh nhanh"),
 n("glass_moth","Ngài Kính","LIGHT","a small moth with stained-glass wings","wings cracked into sharp glass blades, needle proboscis", new=True, vai="phản phép"),
 n("lamp_post_stork","Cò Cột Đèn","LIGHT","a tall stork carrying a little lantern in its beak","stilt legs of bent iron, lantern shattered and fused to a long spear beak", new=True, vai="làm choáng"),
 n("soot_cat","Mèo Muội","DARK","a soft smoky cat with bright eyes","body of billowing soot, too many whip tails, wide grin of teeth, crouched to pounce", new=True, vai="ẩn mình, đánh lén"),
 n("bell_tortoise","Rùa Chuông","METAL","a gentle tortoise with a bronze bell shell","cracked war-bell shell with spikes and a clapper tongue, heavy armoured limbs", new=True, vai="đỡ đòn, khiêu khích"),
 n("dark_lamp_knight","Kỵ Sĩ Đèn Tắt","LIGHT","a hollow lantern knight with a warm flame heart","tall rusted lantern armour, cage chest with a choked violet flame, hooked lamp-pole glaive", rank="E", new=True),
 n("lamp_eater","Kẻ Nuốt Đèn","LIGHT","a big round olive toad with warm lamp lights glowing inside its pale belly (match story board D06, purified side)",
   "keep the lamp-swallowing toad identity but make it a mountain of a beast: enormous hinged jaws opening wider than its body with rows of uneven teeth, small slit eyes high on a low skull, translucent cracked belly where trapped lanterns flicker, broken lamp posts and chains stuck in its back like spears, black stone ridge, heavy clawed forelimbs",
   rank="B", new=True, phase2="the belly splits open into a ring of teeth around the stolen light, the throat sac swells, lantern chains whip out of the wound-like rift"),
])

# ---------------------------------------------------------------- Chimeras
def chim(k, vi, el, parts, corr):
    return n(k, vi, el, "", corr, rank="C", new=True, parts=parts)

pack("09", "chimera", "Chimera bị tha hóa", [
 chim("chimera_thornfang","Nanh Gai","NATURE",["forest_wolf","bramble_boar","old_treant"],
   "wolf body and head, one giant boar tusk and a boar shoulder hump, a dead-branch arm replacing one foreleg, bramble ridge"),
 chim("chimera_forgewing","Cánh Lò","FIRE",["cliff_hawk","lava_newt","ore_golem"],
   "long newt body, hawk wings (one feathered, one membrane of molten slag), one golem boulder fist, hooked beak over a split newt jaw"),
 chim("chimera_wreckmaw","Hàm Tàu Đắm","WATER",["reef_crab","coral_eel","salt_gull"],
   "crab body and one huge claw, an eel growing as a second striking neck, a single ragged gull wing"),
 chim("chimera_idol_warden","Tượng Ba Mặt","METAL",["stone_sentinel","ember_idol","rune_wisp"],
   "sentinel torso and spear, idol jar maw burning in the belly, wisp flames as two extra masked heads"),
 chim("chimera_quakeback","Lưng Địa Chấn","EARTH",["cliff_rhino","fossil_snail","root_crawler"],
   "rhino front, fossil shell fortress on the back, root legs replacing the hind legs"),
 chim("chimera_tempest","Quái Thú Giông","LIGHTNING",["storm_yak","kite_ray","rod_crane"],
   "yak body and arched horns, ray wings along the flanks, crane neck rising from the shoulders with a spear beak"),
 chim("chimera_nightterror","Cơn Mộng Dữ","DARK",["nightmare_stag","web_weaver","insomnia_bat"],
   "stag head and thorn antlers on a spider lower body, bat wings, torn net hanging between them"),
 chim("chimera_blackout","Bóng Tắt Đèn","LIGHT",["soot_cat","bell_tortoise","glass_moth"],
   "soot cat forequarters, cracked bell shell on the back, cracked glass wings, many whip tails"),
 chim("chimera_hollow_pack","Bầy Hợp Thể","VOID",["wolf_alpha","thunder_ram","shadow_priest"],
   "the alpha wolf body carrying a second ram head with cracked horns at one shoulder, priest clawed hands and stone mask growing from the back"),
 chim("chimera_first_wound","Vết Nứt Đầu Tiên","VOID",["old_treant","magma_drake","abyss_kraken"],
   "the largest chimera: drake neck and one wing, treant antler branches and root talons, kraken tentacles as a lower body, all stitched together by thick black-violet veins around one giant core"),
])

# ---------------------------------------------------------------- Finale
pack("10", "hoi_cuoi", "Hồi cuối", [
 n("void_mite","Ký Sinh Hư Không","VOID","","a small many-legged black stone tick with one violet eye and hooked mouthparts", rank="N", new=True, nopure=True, vai="quái Hư Không"),
 n("void_stalker","Kẻ Rình Hư Không","VOID","","a thin tall shadow predator with stone blade forearms and no face except a vertical glowing rift", rank="E", new=True, nopure=True, vai="quái Hư Không"),
 n("guard_hollow_armor","Giáp Rỗng","VOID","","an empty suit of stone and bronze armour held together by thick corruption cords (match story board D07): towering, asymmetric, empty dark helmet, cords bursting out as extra limbs, colossal gauntlets", rank="G", new=True, nopure=True),
 n("guard_one_voice","Đàn Một Giọng","VOID","","a swarm of identical small shadow creatures linked by magenta threads (match story board D08), massing together into the shape of one huge predator head with many tiny eyes", rank="G", new=True, nopure=True),
 n("guard_crooked_mirror","Gương Méo","VOID","","a hunched dark stone creature wielding a huge cracked stone mirror (match story board D09): long crooked arms, the mirror rim bristling like a jaw, only vague warped shapes in the glass", rank="G", new=True, nopure=True),
 n("umbra_vessel","Vỏ Chứa Của Umbra","VOID","","a colossal violet-black beast whose silhouette is a grotesquely distorted giant piglet (match story board D02): faint leaf spot on the brow and a torn green scarf scrap remain; jagged stone spine, many-jointed limbs of living shadow, a sealed glowing chrysalis in the chest. Terrifying yet sorrowful",
   rank="F", new=True, nopure=True,
   phase2="the shell grows extra limbs and shifts between elements: patches of all element colours burn through the black surface",
   phase3="the shell is breaking apart: wide cracks, the chest chrysalis exposed with warm peach light inside, shadow flailing desperately"),
])

# ---------------------------------------------------------------- Mimics
pack("11", "ruong_gia", "Rương Giả", [
 n("mimic_forest","Rương Giả (Rừng)","EARTH","","a mossy wooden chest torn into a jaw: splintered plank teeth, long barbed tongue, root legs", rank="M", nopure=True),
 n("mimic_mountain","Rương Giả (Núi)","EARTH","","an iron-banded ore chest with rock-shard teeth, chain tongue, stone claw legs", rank="M", nopure=True),
 n("mimic_ruins","Rương Giả (Tàn Tích)","EARTH","","a carved stone reliquary chest with slab teeth, a violet rune tongue, jointed masonry legs", rank="M", nopure=True),
 n("mimic_coast","Rương Giả (Biển)","WATER","","a barnacled sunken chest with hooked fishbone teeth, kelp tongue, crab-like legs", rank="M", nopure=True),
])
