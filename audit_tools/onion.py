from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

root = Path('audit_screenshots/creatures')


def onion(stem, indices):
    frames = [Image.open(root / f'{stem}_{i:02}.png').convert('RGBA') for i in indices]
    base = Image.new('RGBA', frames[0].size, '#dddddd')
    for image in frames:
        diff = ImageChops.difference(image.convert('RGB'), base_color(image.size))
        channels = diff.split()
        distance = ImageChops.lighter(ImageChops.lighter(channels[0], channels[1]), channels[2])
        image.putalpha(distance.point(lambda x: min(64, round(x * 6.4))))
        base.alpha_composite(image)
    base.save(root / f'{stem}_onion_01.png')


def base_color(size):
    return Image.new('RGB', size, '#dddddd')


onion('battle_pig_knight_attack_enemy_forest_wolf', range(2, 10))
onion('classic_so_walk', [2, 3, 4, 5, 7, 8, 10, 11])

for i in range(1, 13):
    with Image.open(root / f'farm_wander_{i:02}.png') as frame:
        for label, rect in {'un_xinh': (498, 380, 590, 512), 'nuong_in': (607, 272, 745, 426)}.items():
            frame.crop(rect).save(root / f'farm_{label}_walk_{i:02}.png')

stems = [
    'battle_pig_knight_attack_enemy_forest_wolf', 'battle_enemy_forest_wolf_attack_pig_knight',
    'battle_enemy_mossling_attack_pig_knight', 'battle_pig_knight_hurt_enemy_forest_wolf',
    'classic_so_walk', 'leader_walk', 'leader_reverse', 'leader_stop', 'farm_wander',
]
out = Image.new('RGB', (1500, 130 * len(stems)), 'white')
draw = ImageDraw.Draw(out)
for j, stem in enumerate(stems):
    frames = sorted(p for p in root.glob(f'{stem}_*.png') if p.stem.rsplit('_', 1)[0] == stem)
    for k, path in enumerate(frames):
        with Image.open(path) as im:
            im.thumbnail((124, 103))
            out.paste(im, (k*125, j*130))
    draw.text((3, j*130+105), stem, fill='black')
out.save('audit_tools/verify_contact.png')
