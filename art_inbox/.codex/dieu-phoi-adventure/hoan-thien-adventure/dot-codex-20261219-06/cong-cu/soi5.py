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
import math
from PIL import ImageDraw
D=R/'tran/game'
pr=read(Path('src/areas/adventure/ui/battleDrawings.json'))
fx=read(Path('content/adventure/battle_fx.json'))['skills']
ids=[e['id']+p for e in read(Path('content/adventure/enemies.json'))['enemies'] if e['art'] in pr for p in (['','_p2'] if e.get('boss') else [''])]
def directory(name):
 if name=='enemy_shadow_priest':return R/'tran/te4'
 return R/'tran/mep' if name in read(R/'kiem/mep.json') else D
def audit(name):
 D=directory(name)
 q=read(D/(name+'.json'));now=q['now'];check=q['check']
 assert now['stage']==[1920,1080] and now['effects']=='full' and not check['flashes']
 assert check['n']>3 and check['error']<0.001
 assert q['old']['unit']['box']==now['unit']['box']
 error=None
 for act in ['idle','cast','hurt']:
  im=Image.open(D/(name+'-'+act+'.jpg'));assert im.size==(1920,1080)
  z=q[act]['frame'];assert z['flip'] and z['visible'] and z['art']==name
  if act=='cast':
   cell,=[c for clip in pr[name]['clips'].values() for c in clip if c[0]==z['key']]
   _,x,y=cell;dx=(z['size'][0]-x-z['origin'][0])*z['scale'][0];dy=(y-z['origin'][1])*z['scale'][1];t=z['rot']
   error=math.hypot(z['xy'][0]+math.cos(t)*dx-math.sin(t)*dy-z['source']['x'],z['xy'][1]+math.sin(t)*dx+math.cos(t)*dy-z['source']['y'])
   assert error<0.001
  else:assert '_'+act+'_' in z['key']
 keys=[x[1] for x in check['track']]
 skill=q['cast']['beat']['skillId']
 return dict(id=name,co=now['unit']['box'],nhom=now['t'],phep=skill,fx=[x['fx'] for x in fx[skill]['script'] if x['do']=='vfx3d'],nguon=q['cast']['frame']['source'],sai_so=error,phep_chieu=check['projection'],sai_so_chieu=check['error'],fps=check['fps'],so_khung=check['n'],cho=now['ready'],khung=keys,tep={a:{'path':rel(D/(name+'-'+a+'.jpg'),R),'sha':sha(D/(name+'-'+a+'.jpg'))} for a in ['old','idle','cast','hurt']})
def panel5(start):
 out=Image.new('RGB',(1440,6*226),'#182634');dr=ImageDraw.Draw(out)
 for row,k in enumerate(ids[start:start+6]):
  if not (directory(k)/(k+'.json')).exists():print('thiếu',k);continue
  z=audit(k)
  dr.text((5,226*row),k+'  '+str(z['co'][0])+'   '+z['phep']+'  '+str(round(z['fps'],2))+' FPS  '+str(z['phep_chieu'])+' samples',fill='white')
  for i,a in enumerate(['old','idle','cast','hurt']):
   src=Image.open(R/z['tep'][a]['path']);box=int(max(660,z['co'][0]*1.72))
   if a=='cast':box=max(1120,box)
   x=1270 if a!='cast' else int(max(720,min(1080,z['nguon']['x'])))
   crop=(x-box//2,840-int(box*.56),x+box//2,840)
   out.paste(src.crop(crop).resize((358,201),Image.Resampling.LANCZOS),(360*i,226*row+17))
 out.save(R/f'tran/soi-{start}.jpg',quality=96)
if __name__=='__main__':
 for i in sys.argv[1:]:panel5(int(i))