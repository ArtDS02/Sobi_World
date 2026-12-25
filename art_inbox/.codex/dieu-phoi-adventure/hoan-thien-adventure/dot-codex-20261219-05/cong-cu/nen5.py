import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-05').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
from PIL import ImageStat as Stat
from math import sqrt
def do(k):
 rec=l[k];p=Path(rec['ket_qua']);g=read(Path(rec['kiem']))
 assert sha(p)==rec['sha256'] and sha(Path(g['goc']['path']))==g['goc']['sha256']
 im=Image.open(p);assert im.size==(1600,900) and im.convert('RGBA').getchannel('A').getextrema()==(255,255)
 if g['cat'] is None:
  import numpy as np
  array=np.asarray(Image.open(g['goc']['path']).convert('RGB'))
  ys,xs=np.where(np.all(array[:42,:73]==im.getpixel((0,0)),axis=-1))
  g['cat'],=([int(x),int(y),int(x)+1600,int(y)+900] for y,x in zip(ys,xs) if np.array_equal(np.asarray(im),array[y:y+900,x:x+1600]))
 assert im.convert('RGB').tobytes()==Image.open(g['goc']['path']).convert('RGB').crop(g['cat']).tobytes()
 # Independent check on current battle poses, using the old layout at each sprite's horizontal centre and baseline.
 out=im.convert('RGB');test={}
 def stats(rgb,mask):
  val=Stat.Stat(rgb.convert('L'),mask)
  return [val.stddev[0],Stat.Stat(rgb.convert('HSV').getchannel('S'),mask).mean[0]]
 for (name,r),who in zip(g['mau'].items(),['cb_pig_knight_idle','adv_enemy_old_treant_idle_1','adv_enemy_forest_wolf_idle_1']):
  ent=next(j for j in registry if j['id']==who)
  a=Image.open(Path('public/assets')/ent['asset']);a=a.crop(a.getbbox())
  if who.startswith('adv'):a=a.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
  a.thumbnail(r['size'],Image.Resampling.LANCZOS)
  x=r['pos'][0]+(r['size'][0]-a.width)//2;y=r['pos'][1]+r['size'][1]-a.height
  mask=a.getchannel('A').point([0]*129+[255]*127)
  hero=stats(a,mask);ground=stats(im.crop((x,y,x+a.width,y+a.height)),mask)
  test[who]=dict(vi_tri=[x,y],co=list(a.size),nhan_vat=hero,nen=ground,dat=all(t>b for t,b in zip(hero,ground)),goc_dat=all(t>b for t,b in zip(r['sprite'][1:],r['back'][1:])))
  out.paste(a,(x,y),a)
 out.resize((640,360),Image.Resampling.LANCZOS).save(dir1/(p.stem+'.jpg'),quality=95)
 print(k,[v['dat'] for v in test.values()],[v['goc_dat'] for v in test.values()])
 return dict(tep=str(p),sha=sha(p),nguon=g['goc'],cat=g['cat'],kiem=test)
registry=read(Path('public/assets/manifest/assets.json'))['props']
dir1=R/'nen';dir1.mkdir(exist_ok=True)
keys=[k for k in l if k.startswith('I/') and l[k]['ket_qua']]
if '--du' not in sys.argv:keys=keys[:1]
save(dir1/('du.json' if len(keys)>1 else 'mau.json'),{k:do(k) for k in keys})