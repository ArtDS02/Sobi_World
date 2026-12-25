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
from lot import *
M=H/"dot-codex-20261219-07/map"
from skimage.measure import label
from scipy import ndimage as nd
k='map_mountain_foot';key='B/'+k
turn=int(sys.argv[1]);out=M/k/f'U9-{turn}'
art=out/'goc.png';meas=read(out/'so.json')
img=Image.open(art).convert('RGB')
R,Gg,Bb=np.asarray(img).transpose(2,0,1).astype(int)
w0,h0=img.size
mask=(R>2*Gg)&(R>2*Bb)&(R>55)
p3={}
for x,y in [(39,6),(26,23)]:
 y0,y1=round(y*h0/36),round((y+5)*h0/36);x0,x1=round(x*w0/64),round((x+1)*w0/64)
 band=mask[y0:y1,x0:x1]
 lab=label(band,connectivity=1)
 p3['nham'+str(x)]=dict(trong=int((~band.any(1)).sum()),noi=bool((set(lab[0])&set(lab[-1]))-{0}),min=int(band.sum(1).min()))
# Hue 20..70 and saturation above 0.45 using integer inequalities on red and yellow sectors.
orange=((R>=Gg)&(Gg>=Bb)&(3*(Gg-Bb)>=R-Bb)&(20*Bb<11*R))|((Gg>R)&(R>=Bb)&(6*(Gg-R)<=Gg-Bb)&(20*Bb<11*Gg))
dry=np.array([[(c in '^,sc.') for c in row]for row in world[k]['terrain']])
mat=dry[np.floor((np.arange(h0)+.5)*36/h0).astype(int)[:,None],np.floor((np.arange(w0)+.5)*64/w0).astype(int)[None,:]]
p3['cam']=[int(orange[mat].sum()),int(mat.sum())]
gray=np.asarray(img.convert('L')).astype(float)
hi=gray-nd.gaussian_filter(gray,4)
for name,base in [('san',mat),('da',~mat&~mask)]:
 usable=nd.minimum_filter(base,size=25)
 data=[]
 for y in range(0,h0-63,64):
  for x in range(0,w0-63,64):
   sl=np.s_[y:y+64,x:x+64]
   t=usable[sl]
   if t.sum()<2000:continue
   val=hi[sl]
   score=[]
   for z in (val,val[::-1]):
    score.append(float(np.abs(z[:-1,:-3]-z[1:,3:]).mean()))
   data.append([x,y,*score])
 p3[name]=dict(giam_xien_len=sum(i[3]<i[2] for i in data),tong=len(data),vidu=sorted(data,key=lambda row:row[3]/row[2])[:4])
p3['do_sang_trung_binh']=[float(gray[m].mean()) for m in [mat,~mat]]
p3['sha']=sha(art);assert sha(art)==meas['sha']
save(out/'p3.json',p3);print(p3)
