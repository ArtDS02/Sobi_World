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
from PIL import Image
from collections import defaultdict
import light,math
def measure(bg,pack,base,pair):
 def place(o):
  return round(min(max(o['chan'][0]-o['ax'],40),max(40,pack['width']-40-o['w']))),round(o['chan'][1]-o['ay'])
 rect=[(*place(o),o['w'],o['h']) for o in pair]
 l=min(x for x,y,w,h in rect)-36;t=min(y for x,y,w,h in rect)-36
 r=max(x+w for x,y,w,h in rect)+36;b=max(y+h for x,y,w,h in rect)+36
 def state(o):
  im=Image.open(base/pack['files'][o['file']]).convert('RGBA').resize((o['w'],o['h']),Image.Resampling.LANCZOS)
  a=bg.crop((l,t,r,b));x,y=place(o)
  a.paste(im,(x-l,y-t),im);return np.asarray(a).astype('i')
 a,b=map(state,pair)
 z=np.abs(a-b).mean(axis=2)/255
 # The largest cell response, sampling every other pixel like gameForestSteps.diffCell.
 return float(round(max(z[y:y+48:2,x:x+48:2].mean() for y in range(0,z.shape[0]-47,8) for x in range(0,z.shape[1]-47,8)),5))
def finish(k):
 if k in marks:objects.MAPS=ref(D9/'drafts.json')
 web=D9/k/'web';m=read(web/'map.json')
 pack=read(web/'scene.json')
 basepath=art/'scenes'/(k+'.json');data=read(basepath)
 scene=profiles.Scene(basepath);out=D9/'nang'/k;out.mkdir(exist_ok=True,parents=True)
 before=sha(web/'scene.json');bg=Image.open(web/pack['files']['nen']).convert('RGB')
 by=defaultdict(list);changes={};values={}
 for o in pack['objects']:by[o['id']].append(o)
 for oid,states in by.items():
  if len(states)<2:continue
  pair=[states[0],states[-1]]
  need=.03 if pair[0]['kind']=='chest' else .05
  initial=diff=measure(bg,pack,web,pair)
  # Give lit and spent states different silhouettes. Only the picture box changes.
  if diff<need:
   target=pair[-1] if pair[0]['kind']=='puzzle' else pair[0]
   start=target.copy()
   for ratio in [1.08,1.14,1.21,1.28,1.36,1.45]:
    for name in ('w','h','ax','ay'):target[name]=round(start[name]*ratio)
    diff=measure(bg,pack,web,pair)
    if diff>=need+.003:break
   changes[oid]=[initial,diff]
  values[oid]=diff
 extra=[]
 def piece(file,px,py,w,h,layer,label):
  if not (scene.assets_dir/file).exists():return
  w=round(w/2)*2;h=round(h/2)*2
  spec=dict(file=file,chan=[int(px),int(py)],co_px=[w,h],neo_px=[w//2,h-4],lop=layer,nhom=label)
  im=scene.sprite(spec)
  rgb=light.lift_at(im.convert('RGB'),(int(px)-w//2,int(py)-h+4),scene.size,data['light']['grade'],True).convert('RGBA')
  rgb.putalpha(im.getchannel('A'));im=rgb.resize((w//2,h//2),Image.Resampling.LANCZOS)
  key='detail'+str(len(extra));im.save(out/(key+'.png'));im.save(out/(key+'.webp'),quality=90)
  extra.append(spec);pack['files'][key]=key+'.webp'
  pack['pieces'].append(dict(key=key,x=int(px)/2,y=int(py)/2,ax=w/4,ay=(h-4)/2,w=w//2,h=h//2,layer=layer,file=file,group=label,hiddenCover=False,onlyOpen=False))
 for i,deck in enumerate(data['decks']):
  x,y=deck['at'];w,h=deck['co_px']
  if w<240 or h<140 or w<h*.95 or not deck['file'].endswith('_mat.png'):continue
  for side,dy in [('sau',10),('truoc',h-8)]:
   name=deck['file'].replace('_mat.png','_lan_can_'+side+'.png')
   piece(name,x+w/2,y+dy,w,min(108,w*.21),2,'cau-'+str(i))
 # Flat stepping stones at wet monster feet. Leave the exact contact and paths alone.
 z=region(k);wet=np.load(D9/k/'mask.npz')['wet']
 kind={'rung':'da_reu_uot_a','nui':'da_tang_c','tan_tich':'bac_da_a','bien':'da_ha_b','thanh_den_tat':'bac_them_a','thung_khong_ngu':'da_reu_cham_b','dao_mai_rua':'da_vay_mai_b','dinh_giong':'da_troi_a'}
 for g in m['groups']:
  x,y=g['x'],g['y']
  if m['terrain'][y][x]=='=' or wet[y*4:y*4+4,x*4:x*4+4].mean()<.38:continue
  name='stone__'+z+'__'+kind[z]+'.png'
  piece(name,x*80+40,y*80+65,126 if g['kind']=='normal' else 168,52,1,'bo-'+g['id'])
 data['pieces']+=extra
 write(out/'source.json',json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
 write(out/'scene.json',json.dumps(pack,separators=(',',':')))
 save(out/'data.json',dict(before=before,source=sha(basepath),extra=len(extra),changes=changes,values=values))
 print(k,len(extra),changes,flush=True)
 profiles.Scene.ground.fget.cache_clear();profiles.Scene.toned.cache_clear();profiles.Scene.ground_tone.fget.cache_clear()
if __name__=='__main__':
 for k in sys.argv[1:]:finish(k)
