from pathlib import Path
import json,sys,re,os
D=Path(__file__).resolve().parents[1];H=D.parent; R=H/'dot-codex-20261219-08'
def read(p):return json.loads(Path(p).read_text('utf-8-sig'))
def save(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((json.dumps(s,ensure_ascii=False,indent=1)+'\n').encode())
from PIL import Image
import statistics
from collections import Counter
roster=read('content/adventure/enemies.json')['enemies']
actions=read('content/adventure/skills.json')['skills']
skills={s['id']:s for s in actions}
proof=D/'tran/proof';proof.mkdir(exist_ok=True,parents=True)
report=[];retry=[]
for unit in roster:
 id=unit['id'];folder=next((D/'tran'/f for f in ('repeat','live') if (D/'tran'/f/(id+'.json')).exists()),None)
 if not folder:
  retry.append(id);continue
 data=read(folder/(id+'.json'));shot=data['cast'];beat=shot['beat'];check=data['check'];key=beat['skillId']
 magic=skills[key]['category']!='physical'
 element=skills[key].get('element') or unit['element']
 if element=='SELF':element=unit['element']
 glyph='adv_spell_'+('thunder' if element=='LIGHTNING' else element.lower())
 if beat['circle']!=magic or magic and glyph not in shot['glyphs'] or not magic and shot['glyphs']:
  retry.append(id);continue
 if magic:
  big=beat['pose']=='ultimate'
  assert all(abs((beat[k]-beat['start'])-v)<1 for k,v in zip(['cast','release','impact'],[510,1700,1920] if big else [256,950,1235]))
 for kind in ['idle','cast','hurt']:
  p=folder/(id+'-'+kind+'.jpg')
  assert p.exists()
  dest=proof/(id+'-'+kind+'.webp')
  if not dest.exists():Image.open(p).save(dest,quality=90)
 f=data['idle']['frame']
 report.append(dict(id=id,skill=key,glyph=shot['glyphs'],magic=magic,box=f['box'],foot=f['feet'],flip=f['flip'],source=shot['frame']['source'],fps=round(check['fps'],1),frames=check['n'],worst=round(max(check['dt'],default=0),1),flashes=len(check['flashes']),projection=check['error'],keys=[data[k]['frame']['key'] for k in ['idle','cast','hurt']]))
print('Tổng',len(report),Counter(x['magic'] for x in report),'nháy',sum(v['flashes'] for v in report))
if report:print('fps',min(x['fps'] for x in report),statistics.median(x['fps'] for x in report),max(x['fps'] for x in report),'thiếu điểm phát ở khung chụp',sum(x['source']==None for x in report))
save(D/'tran/retry.json',retry)
print('Cần chụp',retry)
if not retry:save(D/'tran/real.json',report)
