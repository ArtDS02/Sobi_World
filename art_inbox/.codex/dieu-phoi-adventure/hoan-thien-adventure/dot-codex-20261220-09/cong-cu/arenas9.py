from pathlib import Path
import json,sys,re,os
D=Path(__file__).resolve().parents[1];H=D.parent; R=H/'dot-codex-20261219-08'
def read(p):return json.loads(Path(p).read_text('utf-8-sig'))
def save(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((json.dumps(s,ensure_ascii=False,indent=1)+'\n').encode())
from PIL import Image
names={'forest':'Rừng','coast':'Biển','mountain':'Núi','ruins':'Tàn tích','turtle':'Rùa','storm':'Bão','sleepless':'Không ngủ','darklamp':'Đèn tối','hollow':'Hư Không'}
base='/'+D.relative_to(Path.cwd()).as_posix()+'/'
stage=[]
for p in sorted(Path('public/assets/environment').glob('bg_battle_*.png')):
 k=p.stem.split('_')[2]
 stage.append(dict(name=names[k]+(' · Trùm' if p.stem.endswith('_boss') else ''),path='/assets/environment/'+p.name))
for k,v in read(R/'danh-muc.json').items():
 if not k.startswith('I/'):continue
 n=k.split('/')[1];p=R/'xuat/I'/(n+'.png')
 if not p.exists():p=Path(v['file'])
 dest=D/'tran/arenas'/(n+'.webp');dest.parent.mkdir(exist_ok=True,parents=True)
 if not dest.exists():Image.open(p).convert('RGB').save(dest,quality=90)
 label=n.split('_')
 stage.append(dict(name=names[label[1]]+' · '+dict(thuong='Thường',trum='Trùm',canve='Cận vệ',trumcuoi='Trùm cuối')[label[2]],path=base+'tran/arenas/'+dest.name))
save(D/'arenas.json',stage)
print(len(stage))
