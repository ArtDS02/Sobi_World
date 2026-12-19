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
from made7 import *
from scipy import ndimage as nd
from skimage.metrics import structural_similarity
from skimage.color import rgb2lab,deltaE_ciede2000
import numpy as np
from PIL import ImageDraw
def measure(group):
 d=F/group;rows=read(d/'shots.json')
 results=[];montage=Image.new('RGB',(600,1902),'#142234');draw=ImageDraw.Draw(montage)
 for i,k in enumerate(sample):
  frames=[v for v in rows if v['k']==k]
  assert len(frames)==2
  p=frames[0]['pose'];assert p['flip'] and p['rot']==0
  im=Image.open(src/k/(p['key']+'.png'));alpha=np.array(im.getchannel('A'))
  x,y=p['xy'];sx,sy=p['scale'];ox,oy=p['origin'];w,h=p['size']
  top=round(y-oy*sy);left=round(x-(w-ox)*sx);r=round(x+ox*sx);b=round(y+(h-oy)*sy)
  Y,X=np.mgrid[top:b,left:r];use=nd.map_coordinates(alpha,[oy+(Y+.5-y)/sy-.5,w-ox-(X+.5-x)/sx-.5],order=1)>240
  use=nd.binary_erosion(use,np.ones((7,7)))
  yy,xx=np.where(use);cx=left+(int(xx.min())+int(xx.max()))//2;cy=top+(int(yy.min())+int(yy.max()))//2
  extent=max(260,int(max(np.ptp(xx),np.ptp(yy)))+52)
  for j,v in enumerate(frames):
   tag=v['tag'];q=v['pose']
   assert p['key']==q['key'] and p['xy']==q['xy'] and p['box']==q['box'] and q['flip']
   assert abs(q['origin'][1]*q['scale'][1]-oy*sy)<.001
   pic=Image.open(d/(k+'-'+tag+'.png')).convert('RGB');assert pic.size==(1920,1080)
   patch=np.asarray(pic.crop((left,top,r,b)))
   if j==0:base=patch
   score=structural_similarity(base,patch,channel_axis=2,data_range=255,full=True)[1][use].mean()
   diff=deltaE_ciede2000(rgb2lab(base[use]),rgb2lab(patch[use]))
   row=dict(k=k,tag=tag,n=len(diff),SSIM=score,DE=diff.mean(),p95=np.percentile(diff,95),sha=sha(d/(k+'-'+tag+'.png')))
   edge=nd.maximum_filter(use,size=15)&~nd.minimum_filter(use,size=5)
   e=deltaE_ciede2000(rgb2lab(base[edge]),rgb2lab(patch[edge]))
   row.update(vien=e.mean(),p95vien=np.percentile(e,95))
   results.append(row)
   left1,top1=xx.min(),yy.min()
   sel=nd.uniform_filter(edge.astype(float),size=56)
   by,bx=np.unravel_index(sel.argmax(),sel.shape)
   bx,by=max(32,min(patch.shape[1]-32,bx)),max(32,min(patch.shape[0]-32,by))
   if not j:zoom=Image.new('RGB',(384,192))
   zoom.paste(Image.fromarray(patch[by-32:by+32,bx-32:bx+32]).resize((192,192),Image.Resampling.NEAREST),(192*j,0))
   if j:zoom.save(d/(k+'-vien.png'))
   print(k,tag,len(diff),round(score,5),round(diff.mean(),4),round(row['p95'],4))
   crop=pic.crop((cx-extent//2,cy-extent//2,cx+extent//2,cy+extent//2))
   montage.paste(crop.resize((296,296),Image.Resampling.LANCZOS),(300*j,i*317+19))
   draw.text((5+300*j,317*i+2),f'{k}  {tag}    SSIM {score:.5f}    dE00 {diff.mean():.3f}',fill='#f7d495')
 montage.save(d/'so.png');save(d/'ssim.json',results)
if __name__=='__main__':measure(sys.argv[1])