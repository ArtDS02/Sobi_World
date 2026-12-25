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
def bounds(im):
 a=np.asarray(im.getchannel('A'))
 assert a.max()>200
 rect=im.getchannel('A').point(lambda x:255 if x>=12 else 0).getbbox()
 edge=[int(sum(t>127)) for t in (a[0,:],a[:,-1],a[-1,:],a[:,0])]
 return rect,edge
def spec(k,ratio):
 g,zone,n=k.split('/')
 m=n.split('__')[-1]
 layer=2;pair=None;foot=None;w=h=None
 if m.startswith('phu'):
  layer=4
  x=read(R/'anh'/k/'prompt.json')['prompt']
  w,h=map(int,re.search(r'(\d+) × (\d+)',x).groups())
 elif m.startswith(('vat_moc','moc-')):
  x=read(R/'anh'/k/'prompt.json')['prompt']
  dim=re.search(r'(\d+) × (\d+)',x)
  foot=list(map(int,dim.groups())) if dim else [3,3]
  w=max(foot[0],min(7,5.5*ratio));h=max(3,w/ratio)
 elif m.startswith('loi_'):
  w,h=(4.5,3.85) if m=='loi_rung_duong_khoa_doc' else (4.5,3.75)
  pair=k.replace('_khoa_','_mo_') if '_khoa_' in k else k.replace('_mo_','_khoa_')
 else:
  if m.startswith(('bac_da','vo_so','rong_kho','soi_nui','ray_mo','cau_da_mat','cau_go','phien_sang')):layer=1
  if m.startswith('co_tan'):layer=3
  if m.startswith(('lo_lua','cot_thu_loi','phien_sang')):
   base=k.rsplit('_',1)[0]
   pair=(base+'_'+dict(lo_lua='chay',cot_thu_loi='sang',phien_sang='bat')[m.rsplit('_',1)[0]]).replace('stone__','magic__') if m.endswith('_tat') else (base+'_tat').replace('magic__phien','stone__phien')
  dim={'cay_chet':(None,5.5),'re_troi':(3,1.2),'nam_phat':(1.15,None),'nam_cao':(None,3),'da_reu':(2,None),'bac_da_thac':(2,3),'bac_da':(4.5,2),'co_than':(None,4.75),'co_tan':(4.6,None),'bui_bien':(1.45,None),'da_bo':(2.4,None),'da_ha':(1.7,None),'vo_so':(.8,None),'rong_kho':(.95,None),'go_troi':(2,1),'coc_cau':(.6,1.5),'choi_ca':(4,3.5),'da_tang':(2.55,None),'cot_da':(None,4.5),'vach_':(4,2.5),'thong_kho':(None,3.8),'bui_kho':(1.4,None),'soi_nui':(1,.6),'tinh_the':(1.4,None),'ray_mo_doc':(1,4),'ray_mo_ngang':(4,1),'cau_da_mat':(6,4),'cau_da_lan':(6,1.5),'cau_go':(4.5,3),'suoi_hoi':(2,1.8),'bia_':(1,1.6),'goi_y':(2,2),'lo_lua':(1.2,1.6),'cot_thu_loi':(1,3),'phien_sang':(1.5,1)}
  w,h=next((val for short,val in dim.items() if m.startswith(short)),(1.45,None))
 if m.startswith('cay_mong'):
  if m.endswith('_tan'):w,h,layer=min(6,4.2*ratio),None,3
  else:w,h=None,4.8
  pair=k.replace('bark__','foliage__').replace('_than','_tan') if layer==2 else k.replace('foliage__','bark__').replace('_tan','_than')
  foot=[2,1] if layer==2 else [0,0]
 if m.startswith('cau_mong'):
  w,h,layer=(6,4,1) if m.endswith('_mat') else (6,1.6,2)
  foot=[0,0]
 if m.startswith('to_bac'):layer=3;w,h=2.5,None
 if m.startswith('den_mong'):layer=3;w,h=None,1.4
 if m.startswith('cay_con'):w,h=None,3
 if m.startswith('da_reu_cham'):w,h=2.2,None
 if m.startswith('nam_den'):w,h=None,1.1
 if w==None:w=h*ratio
 if h==None:h=w/ratio
 return round(w*80),round(h*80),layer,pair,foot
def render(k,v):
 src=Path(v['file']);im=Image.open(src)
 assert sha(src)==v['sha'] and im.format=='PNG'
 if im.mode!='RGBA':return {'loi':'alpha'}
 bb,e=bounds(im);im=im.crop(bb)
 n=k.split('/')[-1]
 if k.startswith('G/'):
  z=int(l[k]['co'])-16
  fact=z/max(im.size)
  wi,hi=round(fact*im.width),round(fact*im.height);layer=2;pair=None;foot=[0,0]
  n+='_map'
 elif k.startswith('A3/'):wi=hi=128;layer=1;pair=None;foot=[0,0]
 else:wi,hi,layer,pair,foot=spec(k,im.width/im.height)
 fac=min(wi/im.width,hi/im.height)
 actual=tuple(round(z*min(1,fac)) for z in im.size)
 art=im.resize(actual,Image.Resampling.LANCZOS)
 x=(wi+16-art.width)//2;y=(hi+16-art.height)//2 if layer in (1,4) else hi+8-art.height
 out=Image.new('RGBA',(wi+16,hi+16));out.paste(art,(x,y))
 zone=k.split('/')[1] if k[0] in 'DE' else ''
 if zone=='thung_khong_ngu' and '__' not in n:
  if n.startswith('moc-'):
   kind=['bark','wood','stone','wood','bark'][int(n[-1])-1]
   n=kind+'__vat_moc_mong_'+n[-1]
  elif n.startswith('loi'):n='bark__loi_mong_'+n[4:]
  elif n=='phu':n='foliage__phu_mong'
 dest=R/'xuat'/k.split('/')[0]/zone/(n+'.png')
 if v.get('thu_lai') and (R/'anh'/k/'xuat-1.json').exists():dest=dest.parent/'lan-2'/dest.name
 dest.parent.mkdir(exist_ok=True,parents=True)
 if not dest.exists():out.save(dest)
 else:assert out.tobytes()==Image.open(dest).tobytes(),k
 base=np.asarray(out.getchannel('A'))>=96
 xf=np.where(base[max(y+art.height-round(.2*art.height),0):,:])[1]
 ax=round(float(np.median(xf))) if len(xf)>0 and not pair and layer==2 else wi//2+8
 ay=8+hi-round(.04*art.height) if layer==2 and not pair else 8+hi if layer==2 else hi//2+8
 if not foot:foot=[0,0] if layer!=2 or pair else [max(1,round(.65*wi/80)),1]
 obs=[]
 if max(e)>=4:obs.append('chạm biên gốc')
 if fac>1.0001:obs.append('thiếu cỡ nguồn')
 if layer==4 and min(art.width/wi,art.height/hi)<.93:obs.append('kiểm độ kín')
 test=R/'kiem/alpha'/k/('lan-2' if v.get('thu_lai') and (R/'anh'/k/'xuat-1.json').exists() else '');test.mkdir(exist_ok=True,parents=True)
 previews=[]
 for col in ['#261b32','#c31528']:
  z=Image.new('RGB',out.size,col);z.paste(out,(0,0),out)
  proof=test/(col[1:]+'.png')
  if not proof.exists():z.resize((4*z.width,4*z.height),Image.Resampling.NEAREST).save(proof,compress_level=1)
  z.thumbnail((160,148));previews.append(z)
 combined=Image.new('RGB',(320,148),'#292132')
 for ix,z in enumerate(previews):combined.paste(z,(ix*160,0))
 combined.save(test/'x.jpg',quality=93)
 return dict(file=ref(dest),sha=sha(dest),lop=layer,co_o=[wi/80,hi/80],chan=[ax,ay],o_chiem=foot,nhom_cao=round(hi/80,2),bong='khong' if layer!=2 else 'dai' if wi>hi*1.4 else 'tron',lay=layer==3,ghep_voi=pair,lech_ghep=[0,0],trang_thai=n if pair and not "cay_mong" in k else None,bien=e,ti_le=fac,xem=obs,khung=[wi+16,hi+16],noi_dung=actual)
if __name__=='__main__':
 cat=read(I);group=sys.argv[1]
 ks=[k for k,v in cat.items() if k.startswith(group) and v['nguon']=='mới' and v['file']]
 aim=R/'kiem'/('cat-'+group.replace('/','-')+'.json')
 obj=read(aim) if aim.exists() else {}
 for k in ks:
  if k not in obj:obj[k]=render(k,cat[k]);save(aim,obj)
  if obj[k].get('xem') or 'loi' in obj[k]:print(k,obj[k].get('xem'),obj[k].get('bien'),obj[k].get('loi'))
 print(len(ks))
 if ks:
  sheet=Image.new('RGB',(960,148*((len(ks)+2)//3)),'#292132')
  for i,k in enumerate(ks):
   path=R/'kiem/alpha'/k/('lan-2' if cat[k].get('thu_lai') and (R/'anh'/k/'xuat-1.json').exists() else '')/'x.jpg'
   if path.exists():sheet.paste(Image.open(path),((i%3)*320,(i//3)*148))
  sheet.save(aim.with_suffix('.jpg'),quality=93)
