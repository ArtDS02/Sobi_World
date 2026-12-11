"""Package Stage 2 review from the transparent captures exported by cutoutCapture."""
from collections import Counter
from pathlib import Path
import json
import math
import re

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ACTIONS = ('idle', 'walk', 'run', 'attack', 'hurt', 'victory')
TITLES = dict(idle='Đứng nghỉ', walk='Đi bộ', run='Chạy', attack='Đòn cận chiến', hurt='Trúng đòn', victory='Mừng thắng')
AFTER = dict(walk=2, run=2, attack=2, hurt=2, victory=2, idle=4)
INK = '#3b2d26'
PANEL = '#fbf3e7'
GROUND = 410


def font(size):
    try:
        return ImageFont.truetype('C:/Windows/Fonts/arial.ttf', size)
    except OSError:
        return ImageFont.load_default()


def check_motion():
    report = {}
    for path in sorted(HERE.glob('*_samples.json')):
        frames = json.loads(path.read_text())
        name = path.stem.removesuffix('_samples')
        bad = [dict(frame=n, t=round(f['t'], 2), **f['alpha']) for n, f in enumerate(frames)
               if f['alpha']['holes'] or f['alpha']['islands'] != 1 or f['alpha']['clipped']]
        opacity = [dict(frame=n, t=round(f['t'], 2), **f['halfAlpha']) for n, f in enumerate(frames)
                   if f['halfAlpha']['holes'] or f['halfAlpha']['islands'] != 1 or f['halfAlpha']['clipped']]
        report[name] = dict(frames=len(frames), silhouetteIssues=bad, halfAlphaIssues=opacity)
        if name == 'idle':
            blink_frames = [round(f['t'], 2) for f in frames if f['eyes'] == 'eyes_closed']
            report[name]['firstBlinkMs'] = blink_frames[0] if blink_frames else None
            report[name]['blinkFrames'] = len(blink_frames)
        if name in ('walk', 'run'):
            worst = 0
            contacts = Counter()
            supports = {}
            for frame in frames:
                next_supports = {}
                for part in frame['planted']:
                    foot = frame['feet'][part]
                    start = supports.get(part)
                    if start is None:
                        contacts[part] += 1
                        start = foot
                    shift = math.hypot(foot['x'] - start['x'], foot['y'] - start['y'])
                    worst = max(worst, shift)
                    next_supports[part] = start
                supports = next_supports
            report[name]['maxPlantedDriftScreenPx'] = round(worst, 6)
            report[name]['stancesByFoot'] = contacts
        if name == 'attack':
            report[name]['observedMarkersMs'] = {mark: round(f['t'], 2) for f in frames for mark in f['events']}
    (HERE / 'motion_checks.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return report


def load_frames(name):
    return [(int(p.stem), Image.open(p).convert('RGBA')) for p in sorted((HERE / 'frames' / name).glob('*.png'))
            if re.fullmatch('[0-9]{4}', p.stem)]


def background():
    canvas = Image.new('RGBA', (760, 510), '#efe3cb')
    d = ImageDraw.Draw(canvas)
    d.rectangle((0, GROUND, 760, 510), fill='#d8c8a8')
    d.line((0, GROUND, 760, GROUND), fill='#958575', width=1)
    for x in range(0, 760, 50):
        d.line((x, GROUND + 4, x, GROUND + 9), fill='#958575', width=1)
    return canvas


def bounds(sequence):
    all_boxes = [im.getchannel('A').getbbox() for _, im in sequence]
    return [min(b[0] for b in all_boxes), min(b[1] for b in all_boxes),
            max(b[2] for b in all_boxes), max(b[3] for b in all_boxes)]


def panel(im, box, canvas):
    frame = canvas.copy()
    frame.alpha_composite(im)
    return frame.crop(box).convert('RGB')


def make_gif(name, sequence, bg):
    left, top, right, bottom = bounds(sequence)
    box = (max(0, left - 28), max(0, top - 22), min(760, right + 28), min(510, max(455, bottom + 20)))
    images = [panel(im, box, bg) for _, im in sequence]
    derived = [round((i+1)*AFTER[name]*100/60)*10 - round(i*AFTER[name]*100/60)*10 for i in range(len(images))]
    if name != 'idle':
        derived[-1] += 330
    images[0].save(HERE / (name + '.gif'), save_all=True, append_images=images[1:],
                   duration=derived, loop=0, disposal=2, optimize=True)


def onion(sequences, bg):
    moments = dict(idle=[0, 1000, 3000, 6500, 9700], walk=[0, 150, 310, 470, 640], run=[0, 100, 210, 320, 450],
                   attack=[0, 222, 360, 470, 835], hurt=[0, 70, 135, 240, 470], victory=[0, 150, 340, 535, 810])
    blink = next((f['t'] for f in json.loads((HERE / 'idle_samples.json').read_text())
                  if f['eyes'] == 'eyes_closed'), None)
    if blink is not None:
        moments['idle'][2] = blink + 40
    rows = [(name, [min(sequences[name],key=lambda pair:abs(pair[0]*1000/60-t)) for t in moments[name]]) for name in ACTIONS]
    sheet = Image.new('RGB', (1400, 1690), PANEL)
    d = ImageDraw.Draw(sheet)
    d.text((26,24), 'Heo Hiệp Sĩ · Nhịp chuyển động', font=font(30), fill=INK)
    d.text((26,68), 'Dải tư thế theo mili giây. Hai hình mờ bên phải cho thấy vị trí ngay trước và sau khung giữa.', font=font(17), fill=INK)
    for row,(name, selected) in enumerate(rows):
        y=106+row*258
        d.text((26,y),TITLES[name],font=font(21),fill=INK)
        for col, (index, im) in enumerate(selected):
            x=26+col*218
            # Each column centers the visible cutout. The onion panel preserves actual screen displacement.
            left,top,right,bottom=bounds([(index, im)])
            cropped=panel(im,(left-10,top-6,right+10,bottom+10),bg)
            cropped.thumbnail((199,177), Image.Resampling.LANCZOS)
            sheet.paste(cropped,(x+(200-cropped.width)//2,y+38+(177-cropped.height)//2))
            d.text((x+6,y+222),f'{round(index*1000/60)} ms',font=font(15),fill=INK)
        idx,current=selected[2]
        pivot=next(i for i,(n,_) in enumerate(sequences[name]) if n==idx)
        previous=sequences[name][max(0,pivot-2)][1]
        following=sequences[name][min(len(sequences[name])-1,pivot+2)][1]
        composite=bg.copy()
        for item,c in ((previous,'#8c6e9d'),(following,'#488a87')):
            tinted=Image.new('RGBA',item.size,c)
            tinted.putalpha(item.getchannel('A').point(lambda a: int(a*.32)))
            composite.alpha_composite(tinted)
        composite.alpha_composite(current)
        x0,y0,x1,y1=bounds([(0,previous),(1,current),(2,following)])
        ghosts=composite.crop((x0-12,y0-8,x1+12,y1+12)).convert('RGB')
        ghosts.thumbnail((249,177),Image.Resampling.LANCZOS)
        sheet.paste(ghosts,(1116+(249-ghosts.width)//2,y+38+(177-ghosts.height)//2))
        d.text((1116,y+222),'Khung liền kề',font=font(15),fill=INK)
    sheet.save(HERE/'onion_sheet.png')


if __name__ == '__main__':
    results = check_motion()
    print([(name, info['frames'], len(info['silhouetteIssues']), info.get('maxPlantedDriftScreenPx'))
           for name, info in results.items()])
    sequence = {name: load_frames(name) for name in ACTIONS}
    bg = background()
    for name, frames in sequence.items():
        make_gif(name, frames, bg)
    onion(sequence, bg)
