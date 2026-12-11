from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path
import json
import re

from PIL import Image


def read(path):
    return Path(path).read_text(encoding='utf-8-sig')


def data(path):
    return json.loads(read(path))


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def table(headers, rows):
    def row(items):
        return '| ' + ' | '.join(str(x).replace('|', r'\|') for x in items) + ' |'
    return '\n'.join([row(headers), row(['---'] * len(headers)), *(row(r) for r in rows)])


def excerpt(path, start=None, end=None, lang='ts'):
    lines = read(path).splitlines()
    i = next(i for i, l in enumerate(lines) if start in l) if start else 0
    j = next(k for k in range(i + 1, len(lines)) if end in lines[k]) if end else len(lines)
    return f'**`{path}:{i+1}–{j}`**\n\n```{lang}\n' + '\n'.join(lines[i:j]) + '\n```'


manifest = data('public/assets/manifest/assets.json')
assets = {r['id']: r for v in manifest.values() if isinstance(v, list) for r in v}
pigs = data('content/farm/species.json')['species']
fish = data('content/aquarium/fish.json')['fish']
enemies = data('content/adventure/enemies.json')['enemies']
npcs = data('content/shared/npcs.json')['npcs']
fx = data('content/adventure/battle_fx.json')
line = data('content/adventure/lineages.json')
rigs = {p.stem: data(p) for p in sorted(Path('content/anim/rigs').glob('*.json'))}
maps = data('content/adventure/maps.json')['maps']
styles = dict(re.findall(r'^\s*(fish_\w+): \'(\w+)\'', read('src/areas/aquarium/scene/swimStyles.ts'), re.M))
placed = defaultdict(set)
for m in maps:
    for g in m.get('groups', []):
        for token in re.findall(r'"(enemy_[^" ]+)"', compact(g)):
            placed[token].add(m['id'].removeprefix('map_'))

used = defaultdict(set)
for p in pigs:
    used[p['artId']].add('Farm')
for f in fish:
    used[f['art']].add('Aquarium')
    for i in range(1, 4):
        if (key := f"{f['art']}_swim{i}") in assets:
            used[key].add('Aquarium')
def combat_assets(art):
    used[art].add('map/base hoặc fallback')
    for key in assets:
        if key.startswith(f'cb_{art}_') or key in (f'{art}_hurt', f'{art}_prowl'):
            used[key].add(f'Adventure/{art}')


fighter = {p['artId']: p['nameVi'] for p in pigs if p['id'] in line['species']}
fighter.update({f['art']: f['nameVi'] for f in fish if f['id'] in line['fish']})
fighter.update({e['art']: e['nameVi'] for e in enemies})
for a, row in fx['creatures'].items():
    if a in fighter:
        for n, phase in enumerate(row.get('phases', []), 2):
            fighter[phase] = f'{fighter[a]} (pha {n})'
for art in fighter:
    combat_assets(art)
for art, rig in rigs.items():
    for part in rig['parts'].values():
        used[part['img']].add(art)

decor = [a for a in assets if re.match(r'^chr_(so|bi)$|^prop_(animal_|butterfly_|cloud_(bird|caterpillar)|.*drone)|^guardian_|^adv_npc_traveler', a)]
for a in decor:
    used[a].add('asset nhân vật / sinh vật / drone')
for n in npcs:
    used[n['artId']].add(n['id'])


@lru_cache(None)
def measure(path):
    p = Path('public/assets') / path
    if not p.is_file():
        return 'THIẾU', '—', '—', '—', '—'
    with Image.open(p) as src:
        im = src.convert('RGBA')
        alpha = im.getchannel('A')
        mask = alpha.point(lambda x: 255 if x >= 224 else 0)
        rgb = im.convert('RGB')
        palette = rgb.quantize(colors=24, method=Image.Quantize.FASTOCTREE)
        colors = palette.getpalette()
        counts = Counter(v for v, a in zip(palette.tobytes(), mask.tobytes()) if a)
        swatches = ['#' + ''.join(f'{x:02X}' for x in colors[3*k:3*k+3]) for k, _ in counts.most_common(4)]
        # Dark perimeter proxy: sample rays along both sides of both axes; this also sees baked-in shadows.
        lum = rgb.convert('L').load()
        pix = mask.load()
        runs = []
        for horizontal in (True, False):
            length, cross = im.size if horizontal else im.size[::-1]
            for i in range(0, cross, max(1, cross//96)):
                for reverse in (False, True):
                    walk = range(length-1, -1, -1) if reverse else range(length)
                    n = 0
                    started = False
                    for j in walk:
                        x, y = (j, i) if horizontal else (i, j)
                        if pix[x, y] == 0 and not started:
                            continue
                        if pix[x, y] == 0 or lum[x, y] >= 100:
                            break
                        started = True
                        n += 1
                    if n:
                        runs.append(n)
        runs.sort()
        proxy = f'{runs[len(runs)//2]} / {runs[int((len(runs)-1)*.9)]} ({len(runs)})' if runs else '—'
        return f'{im.width}×{im.height}', p.stat().st_size, src.format, ' '.join(swatches), proxy


def files_for(asset):
    if asset not in assets:
        return []
    row = assets[asset]
    return [(k, v) for k, v in row.items() if k in ('asset', 'sleepAsset', 'wakeAsset') and isinstance(v, str)] + [(k, v) for top in row.values() if isinstance(top, dict) for k, v in top.items() if isinstance(v, str) and v.endswith(('.png', '.webp', '.jpg', '.svg'))]


def combat_tag(art):
    if art not in fighter:
        return 'CHƯA CÓ'
    return 'Có · ' + ('R' if art in rigs else 'F')


def enemy_map(enemy):
    maps_for_id = sorted(placed[enemy['id']])
    return 'Adventure · đứng ở ' + ', '.join(maps_for_id) if maps_for_id else 'Adventure · không thấy ID trong pool của map; dữ liệu combat'


parts = []
parts.append('### 2.1 Danh mục theo từng giống, loài và art ID\n')
parts.append(table(['Sinh vật', 'ID dữ liệu / art', 'Khu và động tác ngoài trận', 'Combat', 'Hệ hình'], [
    *[(p['nameVi'], f"{p['id']} / `{p['artId']}`", 'Farm · đi; theo đội trên map nếu đủ điều kiện', combat_tag(p['artId']), 'P') for p in pigs],
    *[(f['nameVi'], f"{f['id']} / `{f['art']}`", f"Aquarium · bơi ({styles.get(f['id'], 'fish')})" + ('; theo đội nếu được chọn' if f['id'] in line['fish'] else ''), combat_tag(f['art']), 'T' if f['art'] == 'fish_sea_turtle' else 'Q') for f in fish],
    *[(e['nameVi'], f"{e['id']} / `{e['art']}`", enemy_map(e), combat_tag(e['art']), 'M + ' + ('R' if e['art'] in rigs else 'F')) for e in enemies],
    *[(n['nameVi'], f"{n['id']} / `{n['artId']}`", n['area'] + ' · portrait, có thể dùng chung ảnh với vật trang trí', 'CHƯA CÓ', 'N') for n in npcs],
]))
parts.append('\n### 3.1 Kích thước và đo màu theo từng file\n')
parts.append('Đo trên file gốc. Bốn màu là tâm cụm RGB phổ biến trong pixel alpha ≥224 (quantize 24 cụm, kể cả pixel antialias đủ đục). Cột viền ghi median / P90 (px) và n tia có pixel tối. Tia đi từ rìa theo 4 hướng trục đến alpha ≥224 rồi đếm đoạn liên tiếp luma <100. Chỉ số này có thể tính cả bóng, lông hoặc thân đen, bỏ qua viền sáng và không thay thế đo stroke thủ công. Hướng sáng cần đối chiếu ảnh; metadata và phép đo này không xác định được hướng sáng. `—` là không có mẫu theo ngưỡng.\n')
parts.append(table(['ID manifest', 'File trong `public/assets/`', 'px', 'bytes', 'Format', 'Màu RGB', 'Viền tối ước lượng'], [
    (key, f'`{path}`', *measure(path)) for key in sorted(used) for _, path in files_for(key)
]))

parts.append('\n### 4.1 Bảng rig sinh ra từ JSON hiện hành\n')
parts.append('`at` là vị trí bind tuyệt đối trong canvas rig; offset gắn = `at − parent.at`. Pivot trên ảnh thật dùng tỉ lệ của `box` nhân với kích thước texture. `skin` không có pivot ảnh duy nhất; bảng xương và danh sách vùng bind ghi các điểm điều khiển. `z` theo JSON, thiếu là 0. Variant slot cùng một bone nhưng có thể khác hộp và pivot. Danh sách gồm cả rig được đăng ký nhưng chưa tìm thấy đường vào gameplay.\n')
for art, r in rigs.items():
    bones = {b['id']: b for b in r['bones']}
    bound = []
    for b in r['bones']:
        options = ([b['part']] if b.get('part') else list(b.get('slot', {}).get('pictures', {}).values())) or [None]
        for part in options:
            x, y = b['at']
            parent = b.get('parent')
            px, py = bones[parent]['at'] if parent else (0, 0)
            box, dims, pivot = '—', '—', '—'
            if part:
                p = r['parts'][part]
                box = p['box']
                paths = files_for(p['img'])
                dims = measure(paths[0][1])[0] if paths else 'THIẾU'
                bx, by, bw, bh = box
                if '×' in dims:
                    tw, th = map(int, dims.split('×'))
                    pivot = f'{(x-bx)/bw*tw:.2f}, {(y-by)/bh*th:.2f}'
            bound.append((b['id'], part or 'xương', dims, pivot, parent or '—', f'{x}, {y} (Δ {x-px:.2f}, {y-py:.2f})', b.get('z', 0)))
    skin = r.get('skin')
    if skin:
        for part in dict.fromkeys([skin['part'], *skin.get('poses', {}).values()]):
            p = r['parts'][part]
            paths = files_for(p['img'])
            bound.append(('skin', part, measure(paths[0][1])[0] if paths else 'THIẾU', 'mesh', 'weights', compact(p['box']), skin.get('z', 0)))
    for c in r['chains']:
        part = c.get('part')
        paths = files_for(r['parts'][part]['img']) if part else []
        bound.append((c['id'], part or 'chain logic', measure(paths[0][1])[0] if paths else '—', 'đầu chuỗi', c['parent'], f"{compact(c['at'])}; {c['len']} px / {c['segments']} đoạn", c.get('z', 0)))
    parts.append(f"\n#### Rig `{art}`\n\n{len(r['bones'])} xương, {len(r['chains'])} chain, {len(r['parts'])} texture khai báo, {len(r['clips'])} clip, `res={r.get('res',1)}`. `feel={compact(r.get('feel',{}))}`. Springs `{compact(r.get('springs',[]))}`. " + (f"Grid `{compact(skin['grid'])}`, soft `{skin.get('soft')}`, vùng bind `{compact([v['bind'] for v in skin['regions']])}`." if skin else 'Không khai báo mesh skin.') + '\n\n' + table(['Bone/chain', 'Ảnh', 'Texture px', 'Pivot texture px', 'Cha / binding', 'Bind / offset', 'z'], bound))

parts.append('\n### 5.1 Hành động theo từng art combat\n')
states = ['idle', 'attack', 'cast', 'hurt', 'ko', 'victory', 'guard', 'move']
parts.append('`C` = clip trực tiếp. `R→…` = rig có fallback. `F` = body motion chung và đổi ảnh nếu pose tương ứng có file. `Ảnh idle` = pha/chuyển động chung có chạy và thiếu ảnh riêng. `move` ghi khả năng của rig, xem mục 5 để biết đòn đánh có gọi clip này hay không. Chờ lượt dùng idle / marker cho mọi đơn vị. Lao và về chỗ dùng body motion với melee đủ điều kiện; **CHƯA CÓ** clip chân đồng bộ cho đường chạy này. Victory có cue tự động cho bên người chơi khi thắng; phía địch có thể có art/clip dữ liệu nhưng **CHƯA CÓ** cue thắng tự động tương đương. Guard được gọi khi có sự kiện guard, không ngụ ý AI địch đều có nhánh tự chọn guard.\n')
fallback = {'guard': 'idle', 'ko': 'hurt'}
def status(a, key):
    if a in rigs:
        clips = rigs[a]['clips']
        return 'C' if key in clips else 'R→' + (fallback.get(key, 'idle') if fallback.get(key) in clips else 'idle')
    if key in ('move', 'guard'):
        return 'CHƯA CÓ clip riêng'
    return 'F' if f'cb_{a}_{key}' in assets or key == 'idle' or key == 'hurt' and f'{a}_hurt' in assets else 'Ảnh idle'


parts.append(table(['Tên / art', *states], [(f'{n} / `{a}`', *(status(a, k) for k in states)) for a, n in sorted(fighter.items())]))
parts.append('\nBảng giá trị thực của rig (ms clip trước tempo/time warp, rot độ, x/y px rig, sx/sy tỉ lệ). Ký hiệu mỗi ô là `len/fade: min…max theo bone.channel`. Danh sách keyframe đầy đủ có trong JSON.\n')


def metrics(clip):
    if not clip:
        return '—'
    values = []
    for bone, channels in clip.get('tracks', {}).items():
        for channel, keys in channels.items():
            x = [k[1] for k in keys]
            eases = '/'.join(dict.fromkeys(k[2] if len(k) == 3 else 'inOut' for k in keys[:-1]))
            values.append(f'{bone}.{channel} {min(x)}…{max(x)} ({eases})')
    return f"{clip['len']}/{clip.get('fade',0)}" + (': ' + ', '.join(values) if values else '')


for a, r in rigs.items():
    if a not in fighter and a != 'octopus':
        continue
    parts.append(f'\n#### Clip `{a}`\n\n' + table(['Clip','Thông số','Pose ảnh (ms)', 'Waves'], [(key, metrics(c), compact(c.get('faces', {}).get('pose', [])), compact(c.get('waves', {}))) for key, c in r['clips'].items()]))

parts.append('\n### 5.2 Nguyên văn idle, attack, hurt của ba rig\n')
for name in ('pig_knight', 'enemy_forest_wolf', 'enemy_mossling'):
    path = f'content/anim/rigs/{name}.json'
    for key in ('idle','attack','hurt'):
        ls = read(path).splitlines()
        start = next(i for i, line_ in enumerate(ls) if line_.startswith(f'    "{key}": {{'))
        end = next(i for i in range(start + 1, len(ls)) if re.fullmatch(r'    },?', ls[i]))
        parts.append(f'**`{path}:{start+1}–{end+1}`**\n\n```json\n' + '\n'.join(ls[start:end+1]) + '\n```')

parts.append('\n### 10.1 Trích nguyên văn mã chạy\n')
base = 'src/areas/'
adv = base+'adventure/'
farm = base+'farm/scene/'
aq = base+'aquarium/scene/'
anim = 'src/systems/animation/'
cases = [
    ('Vòng lặp Phaser và cấu hình', [('node_modules/phaser/src/dom/RequestAnimationFrame.js', 'this.step = function step', 'Stops the requestAnimationFrame'), (farm+'config/phaser.ts', 'export function phaserConfig', '/** Zooms'), ('src/ui/world/fitCamera.ts', None, None), (adv+'scene/AdventureScene.ts','override update(time:', '  private updateFoe'), (farm+'scenes/MainFarmScene.ts','override update(', None), (aq+'AquariumScene.ts', 'override update(', None), (adv+'scene/battle/BattleScene.ts','override update(',None)]),
    ('Rig, skin, tween, và bộ chọn hành động', [(anim+'clip.ts','const c1','const DEFAULT'), (anim+'life.ts',None,None), (anim+'skeleton.ts',None,None), (anim+'warp.ts',None,None), (anim+'poseFade.ts',None,None), (anim+'performer.ts','  private switchTo','  nudgeRoot'), ('src/ui/puppet/puppet.ts','  constructor(','  private applyLook'), ('src/ui/puppet/skinView.ts','  private view(','  /** The pose showing'), (adv+'ui/battlePerf.ts','export function perfOf',None), (adv+'ui/battlePose.ts','export function poseOf',None), (adv+'ui/poseKit.ts','export const lerp',None), (adv+'ui/battleMoves.ts','const lerp',None), (adv+'scene/battle/battlePuppets.ts','  draw(u:', '  hide(id:')]),
    ('Input, đi bộ, lang thang, bơi và rig rùa', [('src/systems/character/move.ts','export function inputVector','/** The way'), ('src/systems/character/move.ts','export function stepCharacter','/** The asked'), (adv+'logic/walkMotion.ts',None,None), (adv+'scene/walker.ts','  update(dir:', '  /** The party dissolving'), (adv+'scene/diorama/party.ts','  update(pose:', '  /** Poses'), (adv+'scene/diorama/dioramaRenderer.ts', '    const p = walker.position;', None), (farm+'prefabs/PigMover.ts','  walkTo(', '  /** Rest pose:'), (farm+'prefabs/PigMover.ts','  refresh()', '  destroy()'), (farm+'state/wander.ts','export function wanderTarget','/** Facing'), (farm+'state/pigBrain.ts','  private free(',None), (base+'garden/scene/gardenLife.ts', 'function along',None), (aq+'fishSwim.ts','export function steer', 'const lerp'), (aq+'fishSwim.ts','  update(time:', '  /** Holds still'), (aq+'turtlePaddleRig.ts','const FLIPPERS',None), (base+'cloud/scene/cloudBird.ts','  update(',None), (base+'plaza/scene/ambientLife.ts','  update(dtMs:',None)])
]
for title, fragments in cases:
    parts.append(f'\n#### {title}\n')
    for path, first, last in fragments:
        try:
            parts.append(excerpt(path, first, last, 'js' if path.endswith('.js') else 'ts'))
        except StopIteration:
            raise ValueError(f'Đổi mốc trích dẫn: {path} {first!r} {last!r}') from None

parts.append('\n### 7.1 Chỗ dùng easing khai báo và các hàm nội suy\n')
hits = defaultdict(list)
for p in sorted(Path('src').rglob('*.ts')):
    if not any(k in p.as_posix() for k in ('/scene/', '/ui/world/', '/systems/animation/', '/adventure/ui/')):
        continue
    for n, row in enumerate(read(p).splitlines(), 1):
        for match in re.finditer(r"\b(?:ease|easing)\s*:\s*['\"]([^'\"]+)['\"]|\b(?:const|function)\s+(\w*(?:[Ee]ase|[Ss]moothstep|[Ss]ettle|[Ll]erp)\w*)\s*(?:=|\()", row):
            hits[match.group(1) or match.group(2)].append(f'{p.as_posix()}:{n}')
parts.append('Chỉ mục tĩnh gồm trường `ease`/`easing` dạng literal và hàm tên `ease`/`smoothstep`/`settle`/`lerp` trong thư mục renderer, UI thế giới và animation. Tên truyền động qua biến, easing clip JSON, phép nội suy inline và mặc định Phaser được trình bày ở mục 7 và bảng clip.\n')
for key, refs in sorted(hits.items()):
    parts.append(f'- **{key}** · ' + ', '.join(f'`{r}`' for r in refs))

parts.append('\n### 10.2 Chỉ mục file\n')
paths = sorted({p.as_posix() for p in Path('src').rglob('*.ts') if any(k in p.as_posix() for k in ('/scene/', '/ui/world/', '/ui/puppet/', '/systems/animation/', '/systems/character/', '/systems/creature/', '/systems/combat/', '/adventure/logic/', '/adventure/ui/battle'))} | {p.as_posix() for p in Path('content/anim/rigs').glob('*.json')} | {f'public/assets/{path}' for aid in used for _, path in files_for(aid)})
parts.append('<details><summary>Mở danh sách file nguồn và ảnh liên quan</summary>\n\n' + '\n'.join(f'- `{p}`' for p in paths) + '\n\n</details>')

out = Path('AUDIT_CREATURES.md')
marker = '<!-- AUDIT GENERATED -->'
narrative = read(out).split(marker)[0].rstrip()
out.write_text(narrative + '\n\n' + marker + '\n\n' + '\n\n'.join(parts) + '\n', encoding='utf-8')
