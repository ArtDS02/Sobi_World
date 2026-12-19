from pathlib import Path
import json,sys,re,os
D=Path(__file__).resolve().parents[1];H=D.parent; R=H/'dot-codex-20261219-08'
def read(p):return json.loads(Path(p).read_text('utf-8-sig'))
def save(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((json.dumps(s,ensure_ascii=False,indent=1)+'\n').encode())
import csv,collections,math
from PIL import Image
def rows(p):return {x['key']:x for x in csv.DictReader(open('art_inbox/.codex/'+p,encoding='utf-8-sig'))}
ro=rows('sobi-monsters/danh-sach.csv'); more=rows('tron-bo-adventure/C-quai/quai.csv')
enemies={x['id']:x for x in read('content/adventure/enemies.json')['enemies']}
manifest={x['id']:x.get('asset') for x in read('public/assets/manifest/assets.json')['props']}
profiles=read('src/areas/adventure/ui/battleDrawings.json')
old=read(H/'dot-codex-20261219-05/tran/duyet.json')
new=read(H/'dot-codex-20261219-06/tran/thu-nhan.json')['loai']
expected=set('idle attack guard cast hurt stun dodge ultimate ko victory'.split())
catalog=read(R/'danh-muc.json')
units=[];report={};seen=set()
for key,m in ro.items():
 id='enemy_'+key;rank=m['hang'];notes=[]
 if key in new:notes.append('Giữ bản đã căn lại ở đợt 06. Soát chân khi '+{'chain_censer':'tung phép và vung xích','guard_crooked_mirror':'bị đánh','shadow_priest':'tung phép, bị đánh và dùng tuyệt kỹ'}[key]+'.')
 if catalog['G/'+key].get('ghi_chu') and not catalog['G/'+key]['ghi_chu'].startswith('B/map_'):notes.append('Dáng map · '+catalog['G/'+key]['ghi_chu'])
 element=enemies[id]['element'] if id in enemies else m['he']
 units.append(dict(id=id,name=m['ten'],zone=more[key]['khu'],element=element,rank=rank,live=id in enemies,notes=notes))
 phases=3 if rank=='trùm cuối' else 2 if rank=='trùm khu' else 1
 for i in range(1,phases+1):
  art=id+('' if i==1 else '_p'+str(i))
  actions=expected.copy()
  if rank in ['thường','mạnh']:actions.add('sacrifice')
  if phases>1:
   if i==1:actions.add('intro')
   else:actions.difference_update(['dodge','victory']);actions.add('transform')
  if phases==3 and i<3:actions.remove('ko')
  p=profiles[art]
  assert actions==set(p['clips']),art
  for a,clip in p['clips'].items():
   assert len(clip)==4
   label=key+'/'+(f'p{i}_' if phases>1 else '')+a
   assert label in old,label
   report[art+'/'+a]=dict(foot=p['foot'],previous=old[label]['ket_qua'],source=label,revised=key in new)
   for j,(img,*emit) in enumerate(clip,1):
    assert img==f'adv_{art}_{a}_{j}',img
    assert img not in seen
    seen.add(img)
    with Image.open(Path('public/assets')/manifest[img]) as im:
     assert im.mode=='RGBA' and im.width==im.height and im.width in [512,1024] and im.format=='WEBP'
     assert all(0<=v<im.width for v in emit+p['foot'])
assert len(seen)==3848 and len(units)==81 and len(enemies)==33
save(D/'tran/audit.json',report);save(D/'creatures.json',units)
print(len(report),len(seen),sum(bool(x['notes']) for x in units))
