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
import numpy as np
from PIL import ImageDraw
sys.path.insert(0,str(Path('scripts/art/map2d').resolve()))
import tone
def render(k,v):
 root=R/'kiem/quai'/k[2:];root.mkdir(exist_ok=True,parents=True)
 refs=[Path(x) for x in read(R/'anh'/k/'prompt.json')['referenced_image_paths']]
 im=Image.open(v['file']).convert('RGBA');assert im.size==tuple(v['khung'])
 ground=Image.open(refs[1]).convert('RGB');fg=tone.measure(im);bg=tone.measure(ground)
 metrics=[round(a/max(1,b0),3) for a,b0 in zip(fg,bg)]
 v['do_tong']=dict(goc=fg,nen=bg,ti_le=metrics)
 for j,(name,limit) in enumerate(zip(['độ sáng giữa','vùng sáng','độ bão hòa'],[1,1.08,1.6])):
  msg=name+' vượt 5% so với ngưỡng trên nền khu'
  if metrics[j]>limit*1.05 and msg not in v['xem']:v['xem'].append(msg)
 alpha=im.getchannel('A');a=np.array(alpha)
 bot=np.nonzero(a>=128)[0].max()
 low=a[int(.84*bot):,:]>=128
 xs=np.nonzero(low)[1]
 x0,x1=np.percentile(xs,[3,97]);y0=int(bot-.04*im.height)
 v.update(id=k[2:],huong='phai',chan=[int((x0+x1)/2),y0],be_ngang_chan=max(1,int(x1-x0)))
 ground=ImageOps.fit(ground,(1920,1080),Image.Resampling.LANCZOS).convert('RGBA')
 def place(body,pos,span,px=None):
  body=body.convert('RGBA');size=span/max(body.size);x,y=pos
  w,h=[round(u*size) for u in body.size];body=body.resize((w,h),Image.Resampling.LANCZOS)
  if px:x0,y0=[round(u*size) for u in px]
  else:x0,y0=w//2,h
  pad=Image.new('RGBA',(2*w,120));ImageDraw.Draw(pad).ellipse((w*.62,60-w*.08,w*1.38,60+w*.08),fill=(35,14,47,110))
  ground.alpha_composite(pad.filter(ImageFilter.GaussianBlur(6)),(x-w,y-60))
  ground.alpha_composite(body,(x-x0,y-y0))
 for ex,pos,length in [('dew_frog',300,101),('bramble_boar',1420,125),('old_treant',1700,290)]:
  place(Image.open(r.parent/'tham-chieu/quai-map-mau'/(ex+'_map.png')),(pos,630),length)
 place(Image.open(r.parent/'tham-chieu/vat-mau/bui_a.png'),(720,630),134)
 place(im,(960,630),300 if max(im.size)>640 else 120,v['chan'])
 ground.convert('RGB').save(root/'1920.jpg',quality=95)
 ground.resize((960,540),Image.Resampling.LANCZOS).convert('RGB').save(root/'960.jpg',quality=95)
 black=Image.new('L',im.size,255);black.paste(0,(0,0,*im.size),alpha);black.thumbnail((150,150));black.save(root/'den.png')
def check():
 p=R/'kiem/cat-G.json';data=read(p)
 for k,v in data.items():
  if v.get('loi'):print(k,'alpha');continue
  render(k,v)
  if v['xem']:print(k,v['xem'])
 save(p,data)
 save(R/'xuat/G/ho-so-quai.json',[{key:v[key] for key in ('id','file','huong','chan','be_ngang_chan')} for v in data.values() if 'id' in v])
if __name__=='__main__':check()