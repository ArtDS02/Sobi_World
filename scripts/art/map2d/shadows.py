"""Ground shadows, one recipe per shadow group (light from the top left), always built from the piece's real base.
The asset profile says which group an asset belongs to and gives the group's numbers (root share, wall offset). Pillow only.

Groups: tree, sapling (a tree whose crown is in the same picture), crown (cast under the trunk of its group), seal,
wall, rail (falls on the deck), arch (pieces of one nhom cast one shadow), mound (rocks, bushes), actor, none.
Only layer 2 pieces cast, except crowns (layer 3) and rails.
"""

from PIL import Image, ImageChops, ImageDraw, ImageFilter

R = Image.Resampling.LANCZOS
GROUPS = ("tree", "sapling", "crown", "seal", "wall", "rail", "arch", "mound", "actor", "none")


def stamp_max(mask, piece, xy):
    """Lighten-blend a small L mask into the full one, so overlapping shadows never double."""
    layer = Image.new("L", mask.size, 0)
    layer.paste(piece, (int(xy[0]), int(xy[1])))
    return ImageChops.lighter(mask, layer)


def ellipse_mask(mask, cx, cy, rx, ry, strength):
    piece = Image.new("L", (int(rx * 2) + 2, int(ry * 2) + 2), 0)
    ImageDraw.Draw(piece).ellipse([0, 0, rx * 2, ry * 2], fill=strength)
    return stamp_max(mask, piece, (cx - rx, cy - ry))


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
    """The whole ground-shadow mask, and the tree-crown part of it (for the sun dapples)."""
    def full():
        return Image.new("L", scene.size, 0)

    contact, soft, crown, thrown = full(), full(), full(), full()
    arch = full()
    trunks = {e["nhom"]: e for e in entries if e["lop"] == 2 and e.get("nhom")}
    arches = {}
    for e in entries:
        x, y = e["chan"]
        recipe = scene.shadow_of(e["file"])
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
            contact = halo(contact, part, px, py, 5, 3, 5, 138)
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
            for dx in (-recipe["posts"], recipe["posts"]):
                soft = ellipse_mask(soft, x + dx + 8, y - 8, 54, 24, 125)
                contact = ellipse_mask(contact, x + dx + 2, y - 7, 40, 14, 160)
            continue
        if group == "wall":  # a band along the wall's side away from the light
            dx, dy = recipe["offset"]
            alpha = scene.sprite(e).getchannel("A").point(lambda v: v * 125 // 255)
            soft = stamp_max(soft, alpha, (x - e["neo_px"][0] + dx, y - e["neo_px"][1] + dy))
            part, px, py, _ = lower_part(scene, e, 0.12)
            contact = halo(contact, part, px, py, 5, 5, 7, 115)
            continue
        left, right, ground, height = footing(scene, e)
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
                contact, soft = pool(contact, soft, a, b, g + 3, h, 165)
    # the rails lay their own shadow on the deck
    on_deck, rails = full(), full()
    if scene.deck():
        deck, (dx, dy) = scene.deck()
        on_deck.paste(deck.getchannel("A"), (dx, dy))
    for e in entries:
        if scene.shadow_of(e["file"])["group"] == "rail":
            piece, spot = project(scene.sprite(e).getchannel("A"), e["chan"][0] - e["neo_px"][0], e["chan"][1] - 4, 140, 0.45, 0.34)
            rails = stamp_max(rails, piece, spot)
    out = ImageChops.lighter(soft.filter(ImageFilter.GaussianBlur(11)), crown.filter(ImageFilter.GaussianBlur(20)))
    out = ImageChops.lighter(out, thrown.filter(ImageFilter.GaussianBlur(4)))
    out = ImageChops.lighter(out, arch.filter(ImageFilter.GaussianBlur(13)))
    out = ImageChops.lighter(out, ImageChops.multiply(rails.filter(ImageFilter.GaussianBlur(3)), on_deck))
    return ImageChops.lighter(out, contact.filter(ImageFilter.GaussianBlur(5))), crown
