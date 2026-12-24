"""Ground shadows, one recipe per shadow group (light from the top left), always built from the piece's real base.
The asset profile says which group an asset belongs to and gives the group's numbers (root share, wall offset). Pillow only.

Groups: tree, sapling (a tree whose crown is in the same picture), crown (cast under the trunk of its group), seal,
wall, rail (falls on the deck), arch (pieces of one nhom cast one shadow), mound (rocks, bushes), actor, none.
Only layer 2 pieces cast, except crowns (layer 3) and rails.
"""

from functools import lru_cache

from PIL import Image, ImageChops, ImageDraw, ImageFilter

R = Image.Resampling.LANCZOS
GROUPS = ("tree", "sapling", "crown", "seal", "wall", "rail", "arch", "mound", "stones", "actor", "none")


def stamp_max(mask, piece, xy):
    """Lighten-blend a small L mask into the full one (changed in place and returned), so overlapping shadows never double."""
    x, y = int(xy[0]), int(xy[1])
    box = (max(0, x), max(0, y), min(mask.width, x + piece.width), min(mask.height, y + piece.height))
    if box[0] < box[2] and box[1] < box[3]:  # only the piece's own area is blended: a full frame per piece is slow
        part = piece.crop((box[0] - x, box[1] - y, box[2] - x, box[3] - y))
        mask.paste(ImageChops.lighter(mask.crop(box), part), box)
    return mask


def ellipse_mask(mask, cx, cy, rx, ry, strength):
    piece = Image.new("L", (int(rx * 2) + 2, int(ry * 2) + 2), 0)
    ImageDraw.Draw(piece).ellipse([0, 0, rx * 2, ry * 2], fill=strength)
    return stamp_max(mask, piece, (cx - rx, cy - ry))


def bodies(alpha, parts):
    """The separate bodies of one picture (a ring of stones): one alpha per box of the asset profile's "parts"
    ({"size": the picture the boxes were read on, "boxes": [...]}), full picture size, in the order listed."""
    kx, ky = alpha.width / parts["size"][0], alpha.height / parts["size"][1]
    boxes = [(round(a * kx), round(b * ky), round(c * kx), round(d * ky)) for a, b, c, d in parts["boxes"]]
    return [ImageChops.multiply(alpha, owned) for owned in _owned(alpha.size, tuple(boxes))]


@lru_cache(maxsize=4)
def _owned(size, boxes):
    """One mask per box. Boxes of bodies that lean into each other overlap: a pixel belongs to the box whose oval it
    lies deepest in."""
    inside = [bytearray(size[0] * size[1]) for _ in boxes]
    for y in range(size[1]):
        for x in range(size[0]):
            best, who = None, None
            for n, (a, b, c, d) in enumerate(boxes):
                if a <= x < c and b <= y < d:
                    far = ((2 * x - a - c) / (c - a)) ** 2 + ((2 * y - b - d) / (d - b)) ** 2
                    if best is None or far < best:
                        best, who = far, n
            if who is not None:
                inside[who][y * size[0] + x] = 255
    return tuple(Image.frombytes("L", size, bytes(data)) for data in inside)


def footing(scene, e, share=0.2):
    """The piece's own base: bounding box of the lowest `share` of its visible pixels, and its visible height."""
    a = scene.sprite(e).getchannel("A").point(lambda v: 255 if v > 128 else 0)
    box = a.getbbox()
    height = box[3] - box[1]
    low = a.crop((0, box[3] - max(6, int(height * share)), a.width, box[3])).getbbox()
    x0 = e["chan"][0] - e["neo_px"][0]
    return x0 + low[0], x0 + low[2], e["chan"][1] - e["neo_px"][1] + box[3], height


def lower_part(scene, e, share):
    """Alpha of the lowest `share` of the visible piece, with its place on the map: (mask, x, y, height)."""
    a = scene.sprite(e).getchannel("A").point(lambda v: 255 if v > 110 else 0)
    box = a.getbbox()
    top = box[3] - max(8, int((box[3] - box[1]) * share))
    low = a.crop((0, top, a.width, box[3]))
    tight = low.getbbox()
    x = e["chan"][0] - e["neo_px"][0] + tight[0]
    y = e["chan"][1] - e["neo_px"][1] + top + tight[1]
    return low.crop(tight), x, y, tight[3] - tight[1]


def halo(mask, part, x, y, grow, dx, dy, strength):
    """The piece's own shape, spread outward by about `grow` px and nudged away from the light."""
    pad = grow * 3
    wide = Image.new("L", (part.width + 2 * pad, part.height + 2 * pad), 0)
    wide.paste(part, (pad, pad))
    wide = wide.filter(ImageFilter.GaussianBlur(grow)).point(lambda v: strength if v > 26 else 0)
    return stamp_max(mask, wide, (x - pad + dx, y - pad + dy))


def hug(alpha, share=0.4, grow=8, strength=230):
    """(L mask, pad): shade that follows the lower outline of a shape, firm under its lowest edge and thinning out up both
    sides, so a base whose front edge climbs to one side is held along its whole length. The mask is `pad` px larger
    than `alpha` on every side."""
    solid = alpha.point(lambda v: 255 if v > 110 else 0)
    box = solid.getbbox()
    reach = max(10, round((box[3] - box[1]) * share))
    ramp = Image.new("L", alpha.size, 0)
    ramp.paste(Image.linear_gradient("L").resize((alpha.width, reach)).point(lambda v: min(255, round(v * 1.7))), (0, box[3] - reach))
    pad = grow * 3 + 4
    wide = Image.new("L", (alpha.width + 2 * pad, alpha.height + 2 * pad), 0)
    wide.paste(ImageChops.multiply(solid, ramp), (pad, pad))
    wide = wide.filter(ImageFilter.GaussianBlur(grow)).point(lambda v: min(strength, round(v * 3.2 * strength / 255)))
    return wide, pad


def skirt(contact, scene, e, share, grow=9, strength=230):
    """A rim of contact shade all round the foot of a piece (both sides and the front), before anything is cast."""
    alpha = scene.sprite(e).getchannel("A")
    grow = max(4, min(grow, alpha.width // 14))  # a tuft gets a thin line, a tower a broad one
    mask, pad = hug(alpha, max(share, 0.34), grow, strength)
    return stamp_max(contact, mask, (e["chan"][0] - e["neo_px"][0] - pad, e["chan"][1] - e["neo_px"][1] - pad + 3))


def firm(e):
    """How dark a foot's rim is: walls, rocks, posts and big things sit heavy, tufts and flowers light."""
    if e["lop"] != 2:
        return 0
    big = e["co_px"][0] * e["co_px"][1] > 160 * 160
    return 165 if e["file"].startswith(("foliage__", "accent__")) and not big else 200 if e.get("them") else 238


def project(alpha, left, ground, strength, kx=0.40, ky=0.24):
    """A fence-like silhouette (flat foot on `ground`) laid on the ground away from the light: (piece, position)."""
    alpha = alpha.crop((0, 0, alpha.width, alpha.getbbox()[3]))
    rise = alpha.height
    out_size = (int(alpha.width + rise * kx) + 4, int(rise * ky) + 4)
    piece = alpha.transform(out_size, Image.AFFINE, (1, -kx / ky, 0, 0, -1 / ky, rise), Image.BILINEAR)
    return piece.point(lambda v: v * strength // 255), (left, ground - 5)


def pool(contact, soft, left, right, ground, height, strength):
    """A tight dark patch under the base and a softer one leaning down-right. Both overlap the base, so neither floats."""
    half, mid = (right - left) / 2, (left + right) / 2
    ry = max(8, min(34, half * 0.26))
    contact = ellipse_mask(contact, mid + 3, ground - ry * 0.34, half * 1.04, ry, strength)
    lean = min(70, height * 0.13)
    soft = ellipse_mask(soft, mid + lean, ground - ry * 0.12, half + lean, ry * 1.3, strength * 70 // 100)
    return contact, soft


def arch_group(scene, parts):
    """Pillars and vault together, so their shadow on the ground is one arch."""
    ground = max(e["chan"][1] for e in parts) - 2
    left = min(e["chan"][0] - e["neo_px"][0] for e in parts)
    right = max(e["chan"][0] - e["neo_px"][0] + e["co_px"][0] for e in parts)
    top = min(e["chan"][1] - e["neo_px"][1] for e in parts)
    whole = Image.new("L", (right - left, ground - top), 0)
    for e in parts:
        layer = Image.new("L", whole.size, 0)
        layer.paste(scene.sprite(e).getchannel("A"), (e["chan"][0] - e["neo_px"][0] - left, e["chan"][1] - e["neo_px"][1] - top))
        whole = ImageChops.lighter(whole, layer)
    return whole, left, ground


def shadows(scene, entries):
    """The whole ground-shadow mask, and the tree-crown part of it (for the sun dapples). The region's light (lights.py)
    says how hard the shadows are: its "soft" widens every blur, its "strength" scales the mask."""
    def full():
        return Image.new("L", scene.size, 0)

    contact, soft, crown, thrown = full(), full(), full(), full()
    arch = full()
    trunks = {e["nhom"]: e for e in entries if e["lop"] == 2 and e.get("nhom")}
    arches = {}
    for e in entries:
        x, y = e["chan"]
        recipe = e.get("bong") or scene.shadow_of(e["file"])  # a placed piece may state its own recipe
        group = recipe["group"]
        if group == "arch":
            arches.setdefault(e.get("nhom"), []).append(e)
            continue
        if e["lop"] == 3 and e.get("nhom") in trunks and group == "crown":
            tx, ty = trunks[e["nhom"]]["chan"]
            a = scene.sprite(e).getchannel("A")
            a = a.resize((int(a.width * 1.04), int(a.height * 0.46)), R).point(lambda v: v * 128 // 255)
            crown = stamp_max(crown, a, (tx - a.width / 2 + 66, ty - a.height * 0.54))
            continue
        if e["lop"] != 2 or group in ("crown", "rail", "none"):
            continue
        if group in ("tree", "sapling"):
            # the whole root plate sits in its own shade: a pool around it plus a rim that follows the roots
            part, px, py, ph = lower_part(scene, e, recipe["roots"])
            wide, tall, deep = recipe["pool"]
            soft = ellipse_mask(soft, px + part.width / 2 + 6, py + ph * 0.58, part.width * wide, ph * tall, deep)
            soft = halo(soft, part, px, py, 15, 6, 8, 158)
            contact = halo(contact, part, px, py, 6, 1, 3, 150)
            if group == "sapling":  # a young tree's crown is part of the same picture
                box = scene.sprite(e).getbbox()
                span = box[2] - box[0]
                crown = ellipse_mask(crown, x + 30, y - 4, span * 0.48, span * 0.19, 140)
                soft = ellipse_mask(soft, px + part.width / 2 + 22, py + ph * 0.74, max(96, part.width * 1.2), max(38, part.width * 0.44), 178)
                contact = ellipse_mask(contact, px + part.width / 2 + 6, py + ph * 0.80, max(44, part.width * 0.62), max(16, part.width * 0.19), 158)
            continue
        if group == "seal":  # the vines throw their own shape; the two posts get a firm foot
            piece, spot = project(scene.sprite(e).getchannel("A"), x - e["neo_px"][0], y - 1, 150)
            thrown = stamp_max(thrown, piece, spot)
            contact = skirt(contact, scene, e, 0.08)
            for dx in (-recipe["posts"], recipe["posts"]):
                soft = ellipse_mask(soft, x + dx + 8, y - 8, 54, 24, 125)
                contact = ellipse_mask(contact, x + dx + 2, y - 7, 40, 14, 160)
            continue
        if group == "stones":  # every standing stone of the picture gets its own foot shade and its own cast shadow
            picture = scene.sprite(e).getchannel("A")
            for body in bodies(picture, scene.rule(e["file"])["parts"]):
                left, top, right, bottom = body.point(lambda v: 255 if v > 128 else 0).getbbox()
                x0, y0 = x - e["neo_px"][0] + left, y - e["neo_px"][1]
                half, base = (right - left) / 2, y0 + bottom
                contact = ellipse_mask(contact, x0 + half + 5, base - 7, half * 1.02, max(9, half * 0.30), recipe["contact"])
                piece, spot = project(body.crop((left, top, right, bottom)), x0 + 3, base - 6, recipe["cast"], 0.55, 0.30)
                thrown = stamp_max(thrown, piece, spot)
            continue
        if group == "wall":  # a band along the wall's side away from the light
            dx, dy = recipe["offset"]
            strength = recipe.get("strength", 125)
            source = scene.sprite(e).getchannel("A")
            # "sweep" fills the gap between the wall and the far end of its shadow, so the band starts at the foot;
            # "fade" (optional, 0-1) lets it thin out toward the far end, darkest along the wall
            for step in range(1, recipe.get("sweep", 1) + 1):
                t = step / recipe.get("sweep", 1)
                s = round(strength * (1 - recipe.get("fade", 0) * t))
                alpha = source.point(lambda v, s=s: v * s // 255)
                soft = stamp_max(soft, alpha, (x - e["neo_px"][0] + round(dx * t), y - e["neo_px"][1] + round(dy * t)))
            if recipe.get("cast"):  # a wall facing the viewer also lays its own top outline on the ground below it
                c = recipe["cast"]
                piece, spot = project(source, x - e["neo_px"][0] + c.get("dx", 0), y - 2, c["strength"], c["kx"], c["ky"])
                thrown = stamp_max(thrown, piece, spot)
            part, px, py, _ = lower_part(scene, e, 0.12)
            contact = halo(contact, part, px, py, 7, 1, 3, 140)
            continue
        left, right, ground, height = footing(scene, e)
        contact = skirt(contact, scene, e, 0.16, strength=firm(e))
        if group == "actor":
            contact, soft = pool(contact, soft, left, right, ground, height, 176)
            continue
        # mound (rocks, bushes, ferns, reeds): the lower body's own outline plus a pool under it
        part, px, py, _ = lower_part(scene, e, 0.44)
        soft = halo(soft, part, px, py, 8, 14, 9, 122)
        contact, soft = pool(contact, soft, left, right, ground + 3, height, 150)
    for parts in arches.values():
        whole, left, ground = arch_group(scene, parts)
        piece, spot = project(whole, left, ground, 92)
        arch = stamp_max(arch, piece, spot)
        for e in parts:
            if e["lop"] == 2:
                a, b, g, h = footing(scene, e)
                contact = skirt(contact, scene, e, 0.1)
                contact, soft = pool(contact, soft, a, b, g + 3, h, 165)
    # the rails lay their own shadow on the deck
    on_deck, rails = full(), full()
    for deck, (dx, dy), _ in scene.decks():
        on_deck = stamp_max(on_deck, deck.getchannel("A"), (dx, dy))
    for e in entries:
        if scene.shadow_of(e["file"])["group"] == "rail":
            piece, spot = project(scene.sprite(e).getchannel("A"), e["chan"][0] - e["neo_px"][0], e["chan"][1] - 4, 140, 0.45, 0.34)
            rails = stamp_max(rails, piece, spot)
    look = scene.cfg["shadow"]

    def blurred(mask, radius):
        return mask.filter(ImageFilter.GaussianBlur(radius * look["soft"]))

    out = ImageChops.lighter(blurred(soft, 11), crown.filter(ImageFilter.GaussianBlur(20)))
    out = ImageChops.lighter(out, blurred(thrown, 4))
    out = ImageChops.lighter(out, blurred(arch, 13))
    out = ImageChops.lighter(out, ImageChops.multiply(blurred(rails, 3), on_deck))
    out = ImageChops.lighter(out, blurred(contact, 3.5))
    return out.point(lambda v: min(255, round(v * look["strength"]))), crown
