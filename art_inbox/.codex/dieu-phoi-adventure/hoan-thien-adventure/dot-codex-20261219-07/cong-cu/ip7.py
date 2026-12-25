import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-06').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
R=H/'dot-codex-20261219-06';B=H/'dot-codex-20261219-05';G=R/'kiem/cong-kiem.json'
Q=R;R=H/'dot-codex-20261219-07';G=R/'kiem/cong-kiem.json'
sys.path.insert(0,str(R/'cong-cu'))
import re
guard=re.compile(r'(?<![a-z])(pikachu|pokemon|pokémon|digimon|sonic|mario|zelda|kirby|disney|ghibli|totoro|naruto|doraemon|batman|superman|marvel|warcraft|moogle|chocobo|minecraft|hollow knight|genshin|final fantasy|nintendo|studio ghibli|pixar|dreamworks|winnie|sanrio|angry birds|stardew|animal crossing|dragon ball|dungeons and dragons|league of legends|dark souls|elden ring)(?![a-z])',re.I)
records={}
def scan(p,body=None):
 t=p.read_text('utf-8-sig') if body is None else body
 if p.suffix=='.json':
  obj=json.loads(t)
  t=json.dumps(obj,ensure_ascii=False)
 hits=sorted({m.group().lower() for m in guard.finditer(t)})
 records[rel(p,Path.cwd())]=dict(sha=sha(p),co=hits,ky_tu=len(t))
 if hits:print(p.name,hits)
for p in [*Path('content/adventure').glob('*.json'),*Path('src/areas/adventure').rglob('*.ts'),Path('src/areas/adventure/ui/battleDrawings.json'),Path('tests/e2e/adventure.spec.ts'),Path('docs/ASSET_TODO.md'),Path('docs/decisions/097-adventure-khung-va-nen.md'),Path('docs/maps/MAP_2D_LESSONS.md')]:scan(p)
for p in [*Path('src/i18n').rglob('*.ts'),Path('content/i18n/en.json')]:
 text=p.read_text('utf-8-sig')
 lines=[x for x in text.splitlines() if re.search('adv_|adventure|enemy_|battle_|rootkeeper|fake chest',x,re.I)]
 if lines:scan(p,json.dumps(lines,ensure_ascii=False) if p.suffix=='.json' else '\n'.join(lines))
p=Path('public/assets/manifest/assets.json')
rows=[x for x in read(p)['props'] if x['id'].startswith('adv_enemy_')]
assert len(rows)==3848 and len(set(x['id'] for x in rows))==3848
scan(p,json.dumps(rows))
for k in db:scan(folder(k)/'prompt-da-dung.txt')
for p in [*(R/'map').rglob('B2.txt'),Path('docs/decisions/099-adventure-webp-va-luoi.md'),Path('scripts/assets/check.ts'),Path('src/core/assets/manifestSchema.ts'),*(R/'map').rglob('prompt.json'),Path('docs/decisions/098-adventure-kiem-tranh-va-tran.md')]:scan(p)
catalog={k:v['ten'] for k,v in l.items()}
print(len(records),len(catalog),guard.findall(str(catalog)))
save(R/'kiem/ip.json',dict(tep=records,id=catalog,nhan_dien=guard.findall(str(catalog))))