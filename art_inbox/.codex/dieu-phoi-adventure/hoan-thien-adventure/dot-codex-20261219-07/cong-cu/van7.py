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
import numpy as np
from scipy import ndimage as nd
M=R/'map'
pics=[H.parents[1]/'tron-bo-adventure/tham-chieu/nen-rung-sau.png',*sorted((B/'map/map_mountain_foot').glob('U9-*/goc.png'))]
old=read(B/'map/cham-cu.json')
pics.extend((B/'map'/e['tep']).resolve() for e in old)
def tensor(a,b,m):
 x=a[m].astype('float64');y=b[m].astype('float64')
 if not len(x):return [0,None,None]
 u=np.mean(x*x);v=np.mean(y*y);w=np.mean(x*y)
 return [len(x),float(np.hypot(u-v,2*w)/(u+v)),float(np.sqrt(u+v))]
def base(p):
 im=Image.open(p).convert('RGB');arr=np.asarray(im,dtype='float32')
 return im,arr,arr[:,:,0]>arr[:,:,1]+15
def score(i,p):
 im,a,col=base(p);g=a.mean(2)
 bl=nd.gaussian_filter(g,6)
 grad=np.hypot(nd.sobel(bl,0),nd.sobel(bl,1))
 m=nd.binary_erosion((grad<6)&col&(g>110),iterations=8)
 hp=g-nd.gaussian_filter(g,3)
 cnt,h,b=tensor(nd.sobel(hp,1),nd.sobel(hp,0),m)
 if -1<i<4:assert (round(h,3),round(b,2))==[(.538,13.60),(.530,21.42),(.515,11.14),(.487,13.44)][i]
 # Independent check on flat tiles. Angular energy of wavelengths 3 to 16 px with a Hann taper.
 tile=24;win=np.outer(np.hanning(tile),np.hanning(tile));fy,fx=np.meshgrid(np.fft.fftfreq(tile),np.fft.fftfreq(tile))
 freq=np.hypot(fx,fy);keep=(freq>=1/16)&(freq<=1/3);theta=np.exp(2j*np.arctan2(fy,fx))
 power=np.zeros_like(freq);count=0
 for y in range(0,g.shape[0]-tile+1,12):
  for x in range(0,g.shape[1]-tile+1,12):
   if not m[y+12,x+12] or m[y:y+tile,x:x+tile].sum()<tile**2*.8:continue
   w=g[y:y+tile,x:x+tile];power+=np.abs(np.fft.fft2((w-w.mean())*win))**2;count+=1
 spec=abs((power*theta)[keep].sum())/power[keep].sum() if count else None
 rms=np.sqrt(power[keep].sum()/count/(win**2).sum()/tile**2) if count else None
 dist=nd.distance_transform_edt(m);y,x=np.unravel_index(dist.argmax(),m.shape)
 for width in (960,1920):
  scaled=im.resize((width,round(width*im.height/im.width)),Image.Resampling.LANCZOS)
  xx=max(84,min(width-84,round(x*width/im.width)));yy=max(60,min(scaled.height-60,round(y*width/im.width)))
  scaled.crop((xx-84,yy-60,xx+84,yy+60)).save(M/f'{i}-{width}.png')
  if width==960:scaled.resize((256,144)).save(M/f'{i}-nho.jpg',quality=95)
 z=dict(i=i,tep=rel(p,R) if p.drive==R.drive else p.as_posix(),sha=sha(p),vung=[int(x),int(y)],px=cnt,huong=h,bien_do=b,dat_so=bool(cnt and h<=.538 and b<=16.32),mau_fft=count,fft=spec,rms=rms)
 if i>=4:assert z['sha']==old[i-4]['sha']
 print(i,cnt,h,b,spec,rms,flush=True);return z

sys.path.append(str(B/'map'))
import do_tranh
def check(k,j):
 global M
 M=R/'map'/k/f'U9-{j}';p=M/'goc.png'
 do_tranh.M=M;do_tranh.analyze(k,p,M)
 z=score(-1,p);save(M/'qd3.json',z);print(z['dat_so'])
if __name__=='__main__':check(sys.argv[1],int(sys.argv[2]))
