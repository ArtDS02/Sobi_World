"""Side by side of the approved video and the game's frames, for scripts/capture/storyFrames.ts: compare.py <dir> <scene> <moment>..."""
import pathlib
import sys

from PIL import Image, ImageChops, ImageStat

folder, scene, *moments = sys.argv[1:]
folder = pathlib.Path(folder)
W, H = 480, 270
sheet = Image.new('RGB', (W * 2, H * len(moments)))
for i, moment in enumerate(moments):
    video, game = (Image.open(folder / f'{scene}-{i}-{kind}.png').convert('RGB').resize((W, H)) for kind in ('video', 'game'))
    diff = sum(ImageStat.Stat(ImageChops.difference(video, game)).mean) / 3
    print(f'{scene} {moment}: {diff:.1f}')
    sheet.paste(video, (0, i * H))
    sheet.paste(game, (W, i * H))
sheet.save(folder / f'{scene}.png')
