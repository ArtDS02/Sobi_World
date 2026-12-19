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
from lot import world,A,edge_pairs,OPP
from PIL import ImageChops,ImageDraw
from scipy import ndimage as nd
import numpy as np
cat=read(I);dst=R/'xuat/B'
def save0(im,p):
 if not p.exists():im.save(p,compress_level=2)
def check(k):
 v=cat['B/'+k];m=world[k];w,h=m['cols'],m['rows'];src=Path(v['file'])
 path=dst/k;proof=path/'kiem';out=path/'chon';proof.mkdir(exist_ok=True,parents=True);out.mkdir(exist_ok=True)
 if (path/'xuat.json').is_file():return
 assert sha(src)==v['sha']
 original=Image.open(src).convert('RGB')
 dest=out/f'nen-{w*64}.png'
 raw=out/'nen-goc.png'
 if not raw.exists():shutil.copyfile(src,raw)
 assert sha(raw)==v['sha']
 final=ImageOps.fit(original,(w*64,h*64),Image.Resampling.LANCZOS)
 if original.size!=final.size:final=final.filter(ImageFilter.UnsharpMask(radius=1.2,percent=40,threshold=3))
 save0(final,dest)
 scheme=Path(l['B/'+k]['nguon'][0]['path'])
 zone=Image.open(scheme).convert('RGB')
 ratio=1920/w
 g=final.resize((1920,round(h*ratio)),Image.Resampling.LANCZOS)
 shape=zone.resize(g.size,Image.Resampling.NEAREST)
 outline=ImageChops.difference(shape.filter(ImageFilter.MaxFilter(3)),shape.filter(ImageFilter.MinFilter(3))).convert('L').point(lambda a:190 if a>3 else 0)
 g.paste((255,235,95),(0,0,*g.size),outline)
 draw=ImageDraw.Draw(g,'RGBA')
 for x in range(w):draw.line((round(x*ratio),0,round(x*ratio),g.height),fill=(255,255,255,60))
 for y in range(h):draw.line((0,round(y*ratio),g.width,round(y*ratio)),fill=(255,255,255,60))
 save0(g,proof/'luoi-so-do.png')
 save0(final.convert('L').resize((960,round(h*960/w)),Image.Resampling.LANCZOS),proof/'den-trang-960.png')
 z=np.asarray(zone.resize((w,h),Image.Resampling.NEAREST));road=np.all(z==[158,134,104],axis=2)|np.all(z==[206,178,140],axis=2)
 coord=np.indices(road.shape);distance=nd.distance_transform_edt(road)
 scores=distance-.24*np.hypot(coord[0]-h/2,coord[1]-w/2)
 cy,cx=np.unravel_index(scores.argmax(),road.shape)
 cx,cy=float(cx+.5),float(cy+.5)
 def scene(im,x,y):
  a=max(0,min(im.width-2560,round(x*64-1280)));b0=max(0,min(im.height-1440,round(y*64-720)))
  return im.crop((a,b0,a+2560,b0+1440)).resize((1600,900),Image.Resampling.LANCZOS),int((x*64-a)*.625),int((y*64-b0)*.625)
 screen,px,py=scene(final,cx,cy);screen=screen.convert('RGBA')
 for j,name in enumerate(['adv_npc_traveler','prop_animal_pig_a','prop_animal_pig_b','prop_animal_pig_c']):
  hero=Image.open('public/assets/props/'+name+'.png').convert('RGBA')
  hero=hero.crop(hero.getchannel('A').getbbox());t=62 if j else 98
  hero=hero.resize((round(t*hero.width/hero.height),t),Image.Resampling.LANCZOS)
  screen.alpha_composite(hero,(px+108-j*88-hero.width//2,py-t))
 save0(screen.convert('RGB'),proof/'man-choi.png')
 close=Image.new('RGB',(1024,768))
 water=(z[:,:,2].astype(float)>z[:,:,0]+8)&(z[:,:,1]>70)
 for j,band in enumerate([nd.binary_dilation(road)&~road,water&~nd.binary_erosion(water),~road&~water,road]):
  candidates=np.argwhere(band)
  pt=min(candidates,key=lambda p:abs(p[0]-cy)+abs(p[1]-cx)) if len(candidates) and j!=3 else (cy,cx)
  a=max(0,min(final.width-512,round(float(pt[1])*64)-256));b0=max(0,min(final.height-384,round(float(pt[0])*64)-192))
  close.paste(final.crop((a,b0,a+512,b0+384)),(j%2*512,j//2*384))
 save0(close,proof/'can-canh.png')
 forest=Image.open(cat['B/map_forest_deep']['file']).convert('RGB')
 refmap=world['map_forest_deep'];forest=forest.resize((refmap['cols']*64,refmap['rows']*64),Image.Resampling.LANCZOS)
 compare=Image.new('RGB',(1600,1800));compare.paste(scene(final,cx,cy)[0],(0,0));compare.paste(scene(forest,refmap['cols']/2,refmap['rows']/2)[0],(0,900))
 save0(compare,proof/'so-sanh.png')
 save(path/'xuat.json',dict(goc=ref(src),sha=sha(src),co_goc=original.size,chon=ref(dest),co=final.size,phong=max(final.width/original.width,final.height/original.height),tam=[cx,cy],sha_chon=sha(dest)))
 print(k,flush=True)
def edge():
 for a,b1,side,ts in edge_pairs(A):
  vert=side in 'EW'
  def strip(k,s):
   m=A[k];start=(ts[0]-m['y' if vert else 'x'])*64;end=start+len(ts)*64
   im=Image.open(read(dst/k/'xuat.json')['chon'])
   if vert:
    x=im.width-768 if s=='E' else 0
    return im.crop((x,start,x+768,end))
   y=im.height-768 if s=='S' else 0
   return im.crop((start,y,end,y+768))
  one,two=strip(a,side),strip(b1,OPP[side])
  if side in 'WN':one,two=two,one
  img=Image.new('RGB',(1536,one.height) if vert else (one.width,1536));img.paste(one,(0,0));img.paste(two,(768,0) if vert else (0,768))
  save0(img,dst/a/'kiem'/('ghep-mep-'+b1+'.png'));save0(img,dst/b1/'kiem'/('ghep-mep-'+a+'.png'))
if __name__=='__main__':
 for k in sys.argv[1:] or list(world):check(k)
 if len(sys.argv)==1:edge()
