from chung import *
from scipy import ndimage
import numpy as np,neo,ast
from fractions import Fraction as F
ndi=ndimage
# Chỉ nạp các hàm thuần đã đọc. Không chạy mã cấp mô đun cũ.
for path,names in [(o/'M0/cat_tran.py',['getmask','split','separate']),(c/'cong-cu/kiem_tran.py',['flat_regions'])]:
 tree=ast.parse(path.read_text('utf-8-sig'))
 tree.body=[x for x in tree.body if isinstance(x,ast.FunctionDef) and x.name in names]
 assert len(tree.body)==len(names)
 exec(compile(tree,str(path),'exec'))
root=N/'tran/soot_cat';k='soot_cat';log=read(L);rec=log['F/'+k]['moi'][0]
assert sha(H/rec['tep'])==rec['sha256']
parts=separate(Image.open(H/rec['tep']),True)
assert len(parts)==4
entries=sorted([e for e in frames(k) if e['hanh_dong']=='idle'],key=lambda e:e['o'])
ims=[];details=[]
for e,(im,box,margin) in zip(entries,parts):
 scale=min(1,472/max(max(j[0].size) for j in parts))
 canvas=Image.new('RGBA',(512,512))
 sprite=im.resize(tuple(round(i*scale) for i in im.size),Image.Resampling.LANCZOS)
 canvas.alpha_composite(sprite,((512-sprite.width)//2,492-sprite.height))
 if not ims:ref=neo.pose(canvas)
 z=neo.position(canvas,e,ref)
 assert z['dx']==0
 ims.append(canvas);details.append(dict(o=e['o'],sheet=box,le=margin,scale=scale,neo=z))
steps=[neo.diff(i,j) for i,j in zip(ims,ims[1:]+ims[:1])];ratio=3*steps[-1]/sum(steps[:3])
def height(im):
 x,y,r,b=im.getchannel('A').point([0]*17+[255]*239).getbbox();return b-1-y
g=[];paths=[];out=root/'cat'
for i,(im,e,v) in enumerate(zip(ims,entries,details)):
 ar=np.asarray(im);al=ar[:,:,3];x,y,r,bbox=im.getbbox();ys,xs=np.nonzero(al>128)
 m=min(x,y,512-r,512-bbox);ft=int(ys.max());h=F(height(im),height(ims[0]));fl=flat_regions(ar,512**2//2500)
 sm=F(int(((al>16)&(al<240)).sum()),int((al>16).sum()))
 u=ims[(i+1)%4];a1=ar.astype('int16');a2=np.asarray(u).astype('int16');mask=(a1[:,:,3]>16)|(a2[:,:,3]>16)
 assert steps[i]==F(int(abs(a1-a2)[mask].sum()),int(mask.sum())*4)
 assert tuple(im.getbbox())==(np.nonzero(al)[1].min(),np.nonzero(al)[0].min(),np.nonzero(al)[1].max()+1,np.nonzero(al)[0].max()+1)
 v.update(xy=im.getbbox(),foot=ft,ratio=str(h),loop=str(ratio),steps=list(map(str,steps)),flat=fl,semi=str(sm))
 flags=[im.mode=='RGBA' and im.size==(512,512) and e['o']==i+1,m>=4,not v['neo']['hit'],abs(ft-492)<=6,F(72,100)<=h<=F(135,100),min(steps)>=1 and ratio<=F(13,10),'diem_phat' not in e,not fl and sm<=F(12,100),None]
 print(i+1,im.getbbox(),flags,float(sm),float(ratio),[float(x) for x in steps])
 for j,(ok,rule) in enumerate(zip(flags,['RGBA 512² và hồ sơ','mép ≥4','6% cùng dấu','492 ±6','0,72–1,35','≥1 và ≤1,3','idle không phát','§8.1 T8','8/4 fps ≥3 vòng']),1):
  g.append(gate('F/soot_cat',rel(out/e['file']),'T'+str(j),'chua_kiem' if ok is None else 'truot' if not ok else 'mien' if j==7 else 'dat',v,rule,['tran/soot_cat/do.json','tran/soot_cat/soi.png']))
if not sys.argv[1:]:sys.exit()
out.mkdir(exist_ok=False)
for im,e in zip(ims,entries):
 p=out/e['file'];im.save(p);assert Image.open(p).tobytes()==im.tobytes();paths.append(sha(p))
panel([(str(i+1),im) for i,im in enumerate(ims)],4,root/'soi.png',320)
save(root/'ho-so-khung.json',entries);save(root/'do.json',details)
rec.update(sha_khung=paths,ket_qua='T1–T8 không có cờ, chờ T9' if not any(x['ket_qua']=='truot' for x in g) else 'trượt, dừng',cong=[x['ket_qua'] for x in g])
save(L,log);save(K,read(K)+g)
state('G2 · Mèo Muội 3/3','Ghép CP2 vào CP1, làm G4',updates={'F/soot_cat':('chờ duyệt' if 'trượt' not in rec['ket_qua'] else 'dừng, chờ chủ',rec['ket_qua'])})