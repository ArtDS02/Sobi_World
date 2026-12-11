"""Package Electron captures and measure each isolated silhouette."""
from collections import Counter
import json
from zipfile import ZipFile, ZIP_DEFLATED

from PIL import Image, ImageDraw, ImageFont

from package_review import OUT, STILL_FONT, animated, masks, read, shots


folder, report = read('actions')
rig = report.get('rig') or next((s['rig'] for r in report['records'] for s in r['samples'] if 'rig' in s), 'pig_knight')
metrics = {'rig': rig, 'electron': report['gpu']['electron'], 'webgl': report['gpu']['feature'],
           'errors': report['errors'], 'liveControls': report['controls'], 'liveSkill': report.get('liveSkill'), 'actions': {}}
names = {
    'idle': 'Chờ lượt', 'enter': 'Vào trận', 'attack': 'Đánh thường', 'guard': 'Phòng thủ',
    'cast': 'Thi triển phép', 'support': 'Dùng vật phẩm hỗ trợ', 'dodge': 'Né đòn',
    'hurt': 'Trúng đòn', 'hurt_heavy': 'Trúng đòn mạnh', 'hurt_crit': 'Trúng chí mạng',
    'ko': 'Gục', 'revive': 'Hồi sinh', 'heal': 'Nhận hồi máu', 'buff': 'Nhận cường hóa',
    'debuff': 'Chịu suy yếu', 'stunned': 'Choáng', 'frozen': 'Đóng băng', 'victory': 'Chiến thắng',
    'cleanse': 'Được giải hiệu ứng', 'resist': 'Kháng hiệu ứng',
    'ultimate': 'Tuyệt kỹ', 'g_shoot': 'Phóng phép', 'g_charge': 'Đột kích',
    'g_lash': 'Quét', 'g_roar': 'Gầm', 'g_slam': 'Đập', 'g_summon_ground': 'Gọi phép từ đất',
    'g_summon_sky': 'Gọi phép từ trời', 'g_channel': 'Dẫn phép', 'g_brace': 'Chống đỡ',
    'flee': 'Rút lui', 'live_guard': 'Phòng thủ qua nút trong game', 'live_attack': 'Đánh thường qua nút trong game',
    'live_skill': 'Thi triển qua nút trong game',
}

all_gifs = OUT / 'gifs'
all_gifs.mkdir(exist_ok=True)
images = []
for record in report['records']:
    name = record['name']
    base = folder / name
    live = 'times' in record
    raw = shots(base)
    if not raw:
        continue
    samples = ([(i, v) for i, s in enumerate(record['samples']) for v in s['value']]
               if live else [(3*s['frame'] + s['sub'], s) for s in record['samples']])
    relevant = report['expectedClips'].get(name, [name.removeprefix('live_')])
    seen = Counter(s.get('clip') for _, s in samples)
    if name == 'live_skill':
        relevant = [x for x in seen if x and (x.startswith('g_') or x == 'cast')] or ['cast']
    active = [(i, s) for i, s in samples if s.get('clip') in relevant]
    crop = None
    if not live and name != 'attack':
        with Image.open(raw[0]) as source:
            size = source.size
        x, y = (round(active[0][1]['center'][k]) for k in ('x', 'y')) if active else (230, 420)
        crop = (max(0, x-170), max(52, y-215), min(size[0], x+435), min(size[1], y+115))
    count = animated(base, record, f'gifs/{name}.gif', 900, crop)
    if name == 'hurt' and active and crop:
        animated(base, record, 'gifs/hurt_detail.gif', 900, (x-90, y-62, x+127, y+108))
    quality = masks(base, samples)
    at = len(raw)//2
    if active and not live:
        active.sort(key=lambda pair: pair[1]['clipMs'])
        at = min(len(raw)-1, active[len(active)//3][0]//3)
    if name in report['expectedClips'] or name == 'flee':
        with Image.open(raw[at]) as still:
            img = still.convert('RGB').crop(crop) if crop else still.convert('RGB')
            img.thumbnail((308, 174), Image.Resampling.LANCZOS)
            images.append((names[name], img))
    metrics['actions'][name] = {
        'name': names[name], 'gifFrames': count, 'expected': relevant,
        'missing': [r for r in relevant if not seen[r]], 'clipSamples': dict(seen),
        'faces': sorted({tuple(s.get('files', {}).get(p, '') for p in ('eyes', 'mouth')) for _, s in active}),
        **quality,
    }
    print(name, 'GIF', count, 'active', len(active), 'missing', metrics['actions'][name]['missing'],
          'masks', quality['frames'], 'gaps', quality['holes'],
          'disconnected', quality['disconnectedFrames'], 'clipped', quality['clippedFrames'])

sheet = Image.new('RGB', (960, 198*((len(images)+2)//3)), '#202521')
draw = ImageDraw.Draw(sheet)
for i, (label, img) in enumerate(images):
    x, y = (i % 3)*320, (i // 3)*198
    draw.text((x+10, y+5), label, font=ImageFont.truetype(STILL_FONT, 16), fill='#fff2dd')
    sheet.paste(img, (x+(320-img.width)//2, y+23+(174-img.height)//2))
sheet.save(OUT / 'combat_contact.png')

if rig == 'pig_boar':
    # Keep the same camera box for every action so the viewer can compare the poses.
    review = []
    durations = []
    font = ImageFont.truetype(STILL_FONT, 18)
    for name in ('enter', 'attack', 'guard', 'g_summon_ground', 'g_summon_sky', 'dodge', 'hurt', 'hurt_crit', 'ko', 'revive', 'ultimate', 'victory'):
        frames = shots(folder / name)
        for i, path in enumerate(frames[::2]):
            with Image.open(path) as source:
                crop = source.convert('RGB').crop((235, 205, 1035, 555)).resize((640, 280), Image.Resampling.LANCZOS)
            canvas = Image.new('RGB', (640, 314), '#29231e')
            canvas.paste(crop, (0, 34))
            ImageDraw.Draw(canvas).text((12, 7), names[name], font=font, fill='#fff2dd')
            review.append(canvas.quantize(colors=224, method=Image.Quantize.FASTOCTREE))
            durations.append(140 if i == 0 else 100)
    review[0].save(OUT / 'combat_review.gif', append_images=review[1:], duration=durations, save_all=True, loop=0, optimize=True)

(OUT / 'combat_metrics.json').write_text(json.dumps(metrics, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
with ZipFile(OUT / 'combat_gifs.zip', 'w', ZIP_DEFLATED) as archive:
    for path in sorted(all_gifs.glob('*.gif')):
        archive.write(path, path.relative_to(OUT))
    archive.write(OUT / 'combat_metrics.json', 'combat_metrics.json')
