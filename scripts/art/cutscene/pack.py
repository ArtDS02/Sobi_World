"""Packs the story films' pictures and music for the game (decision 108): the kept originals in art_inbox -> public/assets/story/.

    python scripts/art/cutscene/pack.py

Pictures become WebP 90 no wider than they are ever drawn, music MP3 128 kbps. Rows of the manifest's `story` section are written too.
Add a film: add its new pictures and its music here. The originals are never touched.
"""
import json
import pathlib
import subprocess

from PIL import Image, ImageFilter, ImageOps

ROOT = pathlib.Path(__file__).resolve().parents[3]
SRC = ROOT / 'art_inbox/.codex/cutscene'
OUT = ROOT / 'public/assets/story'
MANIFEST = ROOT / 'public/assets/manifest/assets.json'

FULL = 1672  # a full 16:9 picture, as painted
PICTURES = {
    'story_space': ('intro-world-demo/01-khoang-khong.png', FULL),
    'story_lumina': ('intro-world-demo/02-lumina.png', FULL),
    'story_shoot': ('intro-world-demo/03-choi-non.png', FULL),
    'story_sprout': ('intro-world-demo/03-mam-song.png', FULL),
    'story_reef': ('intro-world-demo/04-dai-duong.png', FULL),
    'story_village': ('intro-world-demo/05-lang-nho.png', FULL),
    'story_farm_day': ('intro-world-demo/06-nong-trai.png', FULL),
    'story_cloud': ('intro-world-demo/may.png', 1200),
    'story_farm_edge': ('intro-adventure-demo/01-dong-co.png', FULL),
    'story_stump': ('intro-adventure-demo/02-goc-cay.png', FULL),
    'story_stump_violet': ('intro-adventure-demo/03-bien-sac.png', FULL),
    'story_hand_stone': ('intro-adventure-demo/04-manh-da.png', 1254),
    'story_deep_woods': ('intro-adventure-demo/05-rung-sau.png', FULL),
    'story_branch': ('intro-adventure-demo/tan-la-2.png', 1400),
    'story_leaf': ('intro-adventure-demo/la.png', 480),
    'story_dau': ('intro-adventure-demo/dau.png', 1000),
    'story_black_stone': ('intro-adventure-demo/da.png', 640),
    'story_bell': ('_xuong/art/bell.png', FULL),
    'story_sky': ('_xuong/art/sky.png', FULL),
    'story_bridge': ('_xuong/art/bridge.png', FULL),
    'story_creep': ('_xuong/sua2/art/creep.png', FULL),
    'story_hammer': ('_xuong/art/hammer.png', FULL),
    'story_shore': ('_xuong/art/shore.png', FULL),
    'story_emptyguard': ('_xuong/art/emptyguard.png', FULL),
    'story_bark': ('_xuong/sua2/art/bark.png', FULL),
    'story_ember': (ROOT / 'asset/story/ember.png', FULL),  # the dragon's tail without its flame (scripts/art/drakeTail.py)
    'story_stone_beast': ('_xuong/sua2/art/stone.png', FULL),
    'story_isle': ('_xuong/art/isle.png', FULL),
    'story_isle_rising': ('_xuong/sua2/art/reef.png', FULL),
    'story_chain': ('_xuong/art/chain.png', FULL),
    'story_timer': ('_xuong/art/timer.png', FULL),
    'story_night': ('_xuong/art/night.png', FULL),
    'story_clock': ('_xuong/art/clock.png', FULL),
    'story_lamp': ('_xuong/art/lamp.png', FULL),
    'story_chart': ('_xuong/art/chart.png', FULL),
    'story_gate': ('_xuong/art/gate.png', FULL),
    'story_hollow': ('_xuong/art/hollow.png', FULL),
    'story_burn': ('_xuong/art/burn.png', FULL),
    'story_stairs': ('_xuong/art/stairs.png', FULL),
    'story_break': ('_xuong/art/break.png', FULL),
    'story_table': ('_xuong/art/table.png', FULL),
    'story_parcel': ('_xuong/art/parcel.png', FULL),
    'story_core': ('_xuong/art/core.png', FULL),
    'story_forge': ('_xuong/art/forge.png', FULL),
    'story_tide': ('_xuong/sua2/art/tide.png', FULL),
    'story_harbor': ('_xuong/sua2/art/harbor.png', FULL),
}
MUSIC = {
    'story_music_a01': 'intro-world-demo/lumina.mp3',
    'story_music_b01': '_xuong/audio/B01.mp3',
    'story_music_c01': 'intro-adventure-demo/bon-not.mp3',
    **{f'story_music_{f.lower()}': f'_xuong/audio/{f}.mp3' for f in (
        'B02', 'B03', 'B04', *(f'D{n:02}' for n in range(1, 9)), *(f'{g}{n:02}' for g in 'EFG' for n in range(1, 9)), 'H01')},
}


def retouch(name: str, im: Image.Image) -> Image.Image:
    """The fountain of the clock square carries a relief too close to a known mouse's head: plain stone of the same wall covers it."""
    if name != 'story_clock':
        return im
    box = (422, 694, 570, 780)
    strip = im.crop((570, box[1], 632, box[3]))
    wall = Image.new('RGB', (box[2] - box[0], box[3] - box[1]))
    for i in range(3):
        wall.paste(strip if i % 2 else ImageOps.mirror(strip), (wall.width - (i + 1) * strip.width, 0))
    mask = Image.new('L', wall.size, 0)
    mask.paste(255, (6, 6, wall.width - 6, wall.height - 6))
    im.paste(wall, box[:2], mask.filter(ImageFilter.GaussianBlur(4)))
    return im


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    rows = []
    for name, (src, width) in PICTURES.items():
        im = Image.open(SRC / src)
        im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
        im = retouch(name, im)
        if im.width > width:
            im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.save(OUT / f'{name}.webp', 'WEBP', quality=90, method=6)
        rows.append({'id': name, 'status': 'production', 'asset': f'story/{name}.webp', 'kind': 'picture'})
    for name, src in MUSIC.items():
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(SRC / src), '-map', '0:a', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '128k', str(OUT / f'{name}.mp3')], check=True)
        rows.append({'id': name, 'status': 'production', 'asset': f'story/{name}.mp3', 'kind': 'music',
                     'credit': 'Sobi World — synthesised in code for the film', 'license': 'Original work, project-owned'})

    # Only the `story` block is replaced: the rest of the hand-formatted manifest keeps its text.
    text = MANIFEST.read_text('utf8')
    block = '  "story": [\n' + ',\n'.join('    ' + json.dumps(r, ensure_ascii=False) for r in rows) + '\n  ]\n}\n'
    at = text.find('  "story": [')
    head = text[:at] if at >= 0 else text.rstrip()[:-1].rstrip() + ',\n'
    MANIFEST.write_text(head + block, 'utf8', newline='\n')
    total = sum(f.stat().st_size for f in OUT.iterdir())
    print(f'{len(rows)} files, {total / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
