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
V=R;R=H/'dot-codex-20261219-08';G=R/'kiem/cong-kiem.json';sys.path.insert(0,str(R/'cong-cu'))
I=R/'danh-muc.json';P8=d/'PROMPT-CODEX-HOAN-THIEN-TOAN-BO.txt'
from so8 import *
D9=H/'dot-codex-20261220-09'
sys.path.insert(0,str(D9/'cong-cu'))
from lot import world,marks,rp
import numpy as np
sys.path.insert(0,str(Path('scripts/art/map2d').resolve()))
for module9 in ('profiles','tone','shadows','dress','shade','light'):
 if 'worktrees' in str(getattr(sys.modules.get(module9),'__file__','')):sys.modules.pop(module9)
import profiles
assert profiles.ROOT.resolve()==Path.cwd().resolve()
from scene9 import *
import review
from PIL import ImageDraw
def points(k,m,pack,path):
 pts=[];lm=landmark(k,m)
 def add(name,x,y,**settings):
  pts.append(dict(name=name,x=round(x),y=round(y),**settings))
 add('Toàn cảnh',pack['width']/2,pack['height']/2,whole=True)
 add('Xuất phát',*pack['start'])
 for side,dy in [('Sau',-60),('Trước',55)]:
  for p in [max((p for p in pack['pieces'] if p['layer']==2 and not p.get('monster') and not p.get('hiddenCover')),key=lambda v:v['h'])]:
   add(side+' vật lớn',p['x'],p['y']+dy)
 for n in ['covers','gates','exits','npcs','portal','chests','puzzles']:
  for o in ([m['portal']] if n=='portal' else m[n]):
   label=o.get('id','Dịch chuyển')
   x=(o['x']+o.get('w',1)/2)*40;y=(o['y']+o.get('h',1)/2)*40
   if n in ('covers','npcs'):add(label,x,y)
   else:
    for state in (False,True):add(label+(' · mở' if state else ' · đóng'),x,y,opened=state)
 add(lm['nameVi'],(lm['x']+lm['w']/2)*40,(lm['y']+lm['h'])*40)
 ys,xs=np.where(cells(m)=='=')
 if len(xs):add('Cầu chính',int(xs[0])*40+20,int(ys[0])*40+20)
 mask=Image.new('L',(pack['width'],pack['height']))
 for p in pack['pieces']:
  if p['layer'] not in [2,3] or p.get('monster'):continue
  im=Image.open(path/pack['files'][p['key']]).getchannel('A')
  mask.paste(255,(round(p['x']-p['ax']),round(p['y']-p['ay']),round(p['x']-p['ax'])+im.width,round(p['y']-p['ay'])+im.height),im)
 weights=nd.uniform_filter(np.array(mask.resize((m['cols'],m['rows']),Image.Resampling.BOX),dtype=float),7,mode='constant')
 clear=hit(np.isin(cells(m),list(rp.WALK))&~region_mask(m,m['gates']+[lm]),m)
 yy,xx=np.indices(weights.shape)
 for i in range(8):
  if not clear.any():break
  y,x=np.unravel_index(np.where(clear,weights,-1).argmax(),weights.shape)
  add('Chỗ rậm '+str(i+1),int(x)*40+20,int(y)*40+20)
  clear&=((yy-y)**2+(xx-x)**2>=36)
 return pts
def convert(k):
 root=D9/k;path=root/'pack';target=root/'web';target.mkdir(exist_ok=True)
 pack=read(path/'scene.json')
 m=next(v for v in read(D9/'candidate.json')['maps'] if v['id']==k)
 pts=points(k,m,pack,path)
 # contact proof of the assembled scene, with stateful objects
 extra=[];ids=set();keys=set(p['key'] for p in pack['pieces'])
 for o in pack['objects']:
  if o['id'] in ids or o['file'] in keys:continue
  ids.add(o['id']);extra.append(dict(key=o['file'],layer=o['lop'],x=o['chan'][0],y=o['chan'][1],ax=o['ax'],ay=o['ay']))
 frame=review.compose(path,dict(pack,pieces=pack['pieces']+extra))
 frame.thumbnail((1280,720));frame.save(target/'overview.webp',quality=90)
 frame.convert('L').save(target/'gray.webp',quality=90)
 for key,n in list(pack['files'].items()):
  dest=target/(key+'.webp')
  with Image.open(path/n) as im:
   if not dest.exists() or dest.stat().st_mtime<(path/n).stat().st_mtime:im.save(dest,quality=90)
   assert im.size==Image.open(dest).size
  pack['files'][key]=dest.name
 write(target/'scene.json',json.dumps(pack,separators=(',',':')))
 save(target/'points.json',pts)
 save(target/'map.json',{n:v for n,v in m.items() if n!='scene'})
 from exposure9 import grade,levels
 if k in levels:grade(k)
 print(k,len(pack['files']),len(pts),flush=True)
if __name__=='__main__':
 for name in sys.argv[1:]:convert(name)
