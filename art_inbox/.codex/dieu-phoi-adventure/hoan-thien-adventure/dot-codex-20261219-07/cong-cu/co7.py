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
from moc7 import validate,update
from lot import rp,model,world,borders,neck,refs,source,a
from scipy import ndimage as nd
import numpy as np,ast
from skimage.measure import label,euler_number
from itertools import groupby
from PIL import ImageDraw
M=R/'map'
k='map_mountain_foot'
def b1(k):
 validate()
 src=B/'map'/k;dst=M/k;dst.mkdir(exist_ok=True)
 assert sha(src/'so-do.png')==read(src/'b1.json')['guide']
 m=world[k];z=read(src/'b1.json');p=32
 old=np.array(Image.open(src/'so-do.png'));rgb=old.copy()
 y,x=np.mgrid[:len(old),:old.shape[1]]/p
 # Expand only on the interior rock side of both entry throats.
 left=(((x-5.05)/1.52)**2+((y-23.7)/2.08)**2<1+.07*np.sin(8*y)+.09*np.sin(7*x))
 south=(((x-44.75)/3.3)**2+((y-31.15)/1.73)**2<1+.09*np.sin(6*x)+.06*np.sin(5*y))
 delta=(left|south)&np.isin(old[:,:,0],[82,83])
 rgb[delta]=[156,111,100]
 assert not delta[0].any() and not delta[-1].any() and not delta[:,0].any() and not delta[:,-1].any()
 def surface(arr):
  land=np.isin(arr[:,:,0],[156,162,168]);land|=rp.expand(rp.tilegrid(m)=='=',32)
  return land
 floor=surface(old);wide=surface(rgb);assert not (floor&~wide).any()
 assert rp.components(floor)==rp.components(wide)
 assert (label(wide,connectivity=1).max()==label(floor,connectivity=1).max()==2)
 streaks=[]
 for v in [rgb,rgb.transpose(1,0,2)]:
  streaks.append(max(len(list(g)) for r in np.any(v[1:]!=v[:-1],axis=-1) for val,g in groupby(r) if val))
 assert max(streaks)<=96,streaks
 assert not any(r[-1] for r in borders(k))
 tests={}
 for a1,ref in [('U82',m)]+[(v,dict(m,terrain=r[k]['terrain'])) for v,r in refs.items()]:
  cuts,lim=rp.routes(ref);vals=rp.widths(wide,32,cuts)
  assert all(vals>=np.array(lim)+.3)
  tests[a1]=dict(n=len(vals),min_main=float(min(vals[np.array(lim)>4])),min_side=float(min(vals[np.array(lim)==4])))
 assert neck.c16_main(m,neck.core(m['terrain'],5))[0]
 assert sha(Path(z['source']))==z['sha'] and z['ok'] and not read(src/'b1-p3.json')['loi']
 for path,arr in [(dst/'truoc.png',old),(dst/'so-do.png',rgb)]:
  Image.fromarray(arr).save(path)
  assert np.array_equal(np.array(Image.open(path)),arr)
 z.update(guide=sha(dst/'so-do.png'),avant=sha(src/'so-do.png'),doi_px=int(delta.sum()),them_o=int((delta.reshape(36,32,64,32).sum((1,3))>0).sum()),thang=streaks,thu=tests,them_o_terrain=0)
 save(dst/'b1.json',z)
 back=np.array(Image.open(dst/'so-do.png'))
 mask=(back[:,:,0]>120)&(back[:,:,1]>90)|rp.expand(rp.tilegrid(m)=='=',32)
 assert np.array_equal(mask,wide)
 save(dst/'b1-p3.json',dict(loi=0,doi_mep=0,topo=rp.components(mask),atlas=borders(k),cu=read(src/'b1-p3.json'),co=[float(mask[y*32:y*32+32,x*32:x*32+32].mean()) for x,y in [(5,23),(44,30),(45,30)]]))
 print(z['doi_px'],z['them_o'],tests,streaks)
if __name__=='__main__':b1(k)