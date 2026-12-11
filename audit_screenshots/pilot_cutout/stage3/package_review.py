"""Build the Stage 3 review from the isolated Electron capture runs."""
from collections import deque
from pathlib import Path
import json
import math
import re
import sys

from PIL import Image, ImageDraw, ImageFont

OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent
OUT.mkdir(parents=True, exist_ok=True)
SOURCE = Path(sys.argv[1])
STILL_FONT = 'C:/Windows/Fonts/arial.ttf'


def read(mode, version='after'):
    folder = SOURCE / f'{mode}-{version}'
    return folder, json.loads((folder / 'capture.json').read_text(encoding='utf-8'))


def shots(folder):
    return sorted(p for p in folder.glob('*.png') if re.fullmatch(r'\d{4}', p.stem))


def info(report, name):
    return next(row for row in report['records'] if row['name'] == name)


def game_view(img):
    # Strip the 52 CSS px development toolbar while keeping the game HUD.
    return img.crop((0, round(52 * img.width / 1280), img.width, img.height))


def animated(folder, record, output, width=880, crop=None):
    pictures = shots(folder)[:record['frames']]
    assert pictures, str(folder)
    selected = list(range(len(pictures)))
    times = record.get('times', [])
    if len(times) == len(pictures) and times[0] and times[-1]:
        selected = [0]
        for i in range(1, len(times)):
            if times[i] - times[selected[-1]] >= 0.045:
                selected.append(i)
        durations = [min(160, max(20, int(round((times[b]-times[a])*1000/10)*10)))
                     for a, b in zip(selected, selected[1:])] + [350]
    else:
        durations = [record.get('cadenceMs', 50)] * len(pictures)
        durations[-1] += 300
    frames = []
    for i in selected:
        with Image.open(pictures[i]) as source:
            img = source.convert('RGB')
            img = img.crop(crop) if crop else game_view(img)
            if img.width > width:
                img = img.resize((width, round(img.height * width / img.width)), Image.Resampling.LANCZOS)
            frames.append(img.quantize(colors=224, method=Image.Quantize.FASTOCTREE))
    frames[0].save(OUT / output, append_images=frames[1:], duration=durations, save_all=True, loop=0, optimize=True)
    return len(frames)


def enclosed(alpha):
    box = alpha.getbbox()
    if not box:
        return {'empty': True, 'holes': 0, 'holePixels': 0, 'islands': 0, 'clipped': False}
    # Keep a transparent margin. Background connectivity uses diagonals across antialiased contours.
    block = alpha.crop((box[0]-1, box[1]-1, box[2]+1, box[3]+1))
    w, h = block.size
    state = bytearray(1 if v else 0 for v in block.tobytes())

    def flood(start, kind):
        pending = deque([start])
        state[start] = 2
        total = 0
        while pending:
            k = pending.popleft()
            total += 1
            x, y = k % w, k // w
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    nx, ny = x+dx, y+dy
                    if 0 <= nx < w and 0 <= ny < h and state[ny*w+nx] == kind:
                        n = ny*w+nx
                        state[n] = 2
                        pending.append(n)
        return total

    flood(0, 0)
    holes = [flood(i, 0) for i in range(len(state)) if state[i] == 0]
    # A detached part must have an opaque body. A lone fringe pixel from
    # resampling is not a detached part. The hole check above still uses alpha 0.
    state = bytearray(1 if v >= 128 else 0 for v in block.tobytes())
    islands = sum(1 for i in range(len(state)) if state[i] == 1 and flood(i, 1))
    clipped = box[0] == 0 or box[1] == 0 or box[2] == alpha.width or box[3] == alpha.height
    return {'empty': False, 'holes': len(holes), 'holePixels': sum(holes), 'islands': islands, 'clipped': clipped}


def masks(folder, samples):
    records = []
    for frame, sample in samples:
        if 'mask' not in sample:
            continue
        with Image.open(folder / sample['mask']) as img:
            check = enclosed(img.convert('RGBA').getchannel('A'))
        records.append(dict(frame=frame, **check))
    return {'frames': len(records), 'holes': sum(p['holes'] for p in records),
            'withHoles': [p for p in records if p['holes'] or p['empty']],
            'disconnectedFrames': sum(p['islands'] != 1 for p in records),
            'clippedFrames': sum(p['clipped'] for p in records)}


def feet(samples):
    held = {}
    worst = 0
    stances = 0
    measured = 0
    for row in samples:
        now = {}
        for id in row['ground']:
            point = row['feet'][id]
            first = held.get(id)
            if first is None:
                first = point
                stances += 1
            else:
                measured += 1
                worst = max(worst, math.hypot(point['x']-first['x'], point['y']-first['y']))
            now[id] = first
        held = now
    return dict(maxDriftPx=round(worst, 6), stances=stances, measured=measured)


def compare(before, after, output, labels, note):
    ims = []
    for scene in (before, after):
        img = game_view(Image.open(scene).convert('RGB'))
        img.thumbnail((710, 430), Image.Resampling.LANCZOS)
        ims.append(img)
    width = ims[0].width + ims[1].width + 54
    canvas = Image.new('RGB', (width, max(i.height for i in ims)+95), '#fbf2e6')
    draw = ImageDraw.Draw(canvas)
    font = ImageFont.truetype(STILL_FONT, 22)
    small = ImageFont.truetype(STILL_FONT, 16)
    for x, picture, title in zip([18, ims[0].width+36], ims, labels):
        draw.text((x, 12), title, font=font, fill='#3a2a24')
        canvas.paste(picture, (x, 44))
    draw.text((18, canvas.height-38), note, font=small, fill='#3a2a24')
    canvas.save(OUT/output)


def attack_impact(record):
    all_frames = record['times']
    all_samples = [sample for sample in record['samples'] if (sample.get('battle') or {}).get('beat')]
    if not all_samples:
        return min(len(all_frames)-1, len(all_frames)//3), None
    attack = all_samples[0]['battle']['beat']
    same = [s for s in all_samples if s['battle']['beat'] == attack]
    chosen = min(same, key=lambda s: abs(s['battle']['t'] - attack['impact']-18))
    target = chosen['ms'] / 1000
    matched = min(range(len(all_frames)), key=lambda i: abs(all_frames[i]-target))
    if abs(all_frames[matched] - target) > 6:
        matched = min(len(all_frames)-1, round((chosen['ms'] - record['samples'][0]['ms']) * len(all_frames)
                      / max(1, record['samples'][-1]['ms'] - record['samples'][0]['ms'])))
    return matched, round(chosen['battle']['t'] - attack['impact'], 2)


def main():
    qa = {'capturedInElectron': True, 'captures': {}}
    for mode, variant in [('farm','after'),('farm','before'),('walk','after'),('walk','before'),('classic','after'),('diorama','after'),('combat','after'),('combat','before')]:
        path = SOURCE / f'{mode}-{variant}' / 'capture.json'
        if not path.exists():
            continue
        folder, report = read(mode, variant)
        qa['captures'][f'{mode}-{variant}'] = {'errors': report['errors'],
            'records': {r['name']: r['frames'] for r in report['records']}}
        if mode == 'farm' and 'fps' in report:
            qa['captures'][f'{mode}-{variant}'].update(fps=report['fps'], visibleCutouts=report['visibleCutouts'], gpu=report['gpu'])
        if variant != 'after':
            continue
        for record in report['records']:
            name = record['name']
            if not record['frames'] or (mode == 'farm' and name == 'farm_walk' and (SOURCE / 'walk-after/capture.json').exists()):
                continue
            out = {'adventure_follow': mode + '_follow'}.get(name, name)
            crop = (252, 300, 760, 644) if name == 'farm_walk' else None
            animated(folder / name, record, out + '.gif', 900, crop)
            if name == 'farm_walk':
                qa['farmFeet'] = feet(record['samples'])
                qa['farmSilhouette'] = masks(folder / name, [(s['frame']*3 + s.get('sub', 2), s) for s in record['samples']])
            if mode == 'combat':
                qa[f'{name}Silhouette'] = masks(folder / name, [(i, v) for i, s in enumerate(record['samples']) for v in s['value']])
    farm = 'walk' if (SOURCE / 'walk-after/capture.json').exists() else 'farm'
    if (SOURCE / (farm + '-before/farm_walk')).exists() and (SOURCE / (farm + '-after/farm_walk')).exists():
        compare(SOURCE/(farm+'-before/farm_walk/0015.png'), SOURCE/(farm+'-after/farm_walk/0015.png'),
                'compare_farm.png', ('Farm · Trước', 'Farm · Rig cutout'), 'Khung 16 của cùng lệnh đi trong Farm, bước thời gian 50 ms.')
    if (SOURCE / 'impact-before/impact.png').exists() and (SOURCE / 'impact-after/impact.png').exists():
        a, before = read('impact', 'before')
        b, after = read('impact', 'after')
        qa['impactComparison'] = {'before': before['exactImpact'], 'after': after['exactImpact']}
        compare(a/'impact.png', b/'impact.png', 'compare_combat.png',
                ('Combat · Trước', 'Combat · Rig cutout'), 'Cùng mốc impact trên timeline đòn đánh thường.')
    elif (SOURCE / 'combat-before/battle_attack').exists() and (SOURCE / 'combat-after/battle_attack').exists():
        a, ra = read('combat', 'before')
        b, rb = read('combat', 'after')
        x, xm = attack_impact(info(ra, 'battle_attack'))
        y, ym = attack_impact(info(rb, 'battle_attack'))
        qa['impactComparison'] = {'beforeFrame': x, 'afterFrame': y, 'sampleDeltaMs': [xm, ym]}
        compare(a/'battle_attack'/f'{x:04}.png', b/'battle_attack'/f'{y:04}.png',
                'compare_combat.png', ('Combat · Trước', 'Combat · Rig cutout'), 'Hai khung lấy theo mốc va chạm của đòn đánh thường.')
    (OUT/'motion_metrics.json').write_text(json.dumps(qa, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(json.dumps({k:v for k,v in qa.items() if k != 'captures'}, ensure_ascii=False))


if __name__ == '__main__':
    main()
