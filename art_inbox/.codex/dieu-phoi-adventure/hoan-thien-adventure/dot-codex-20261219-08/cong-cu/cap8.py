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
from cat8 import *
def check(group):
 cat=read(I);p=R/'kiem'/('cat-'+group.replace('/','-')+'.json');data=read(p)
 checks={};arch=[]
 for k,v in data.items():
  pair=v['ghep_voi']
  if not pair or not v['trang_thai'] or pair in checks:continue
  if not pair in data:
   if not k.endswith('loi_rung_duong_khoa_doc'):continue
   cfg=Path(cat[pair]['file']).parent
   q=read(cfg/'ho-so.json')[0];im=Image.open(cfg/q['file']).convert('RGBA')
   im.alpha_composite(Image.open(cfg/q['ghep_voi']))
  else:
   q=data[pair];im=Image.open(q['file'])
  other=Image.open(v['file'])
  assert im.size==other.size and v['chan']==q['chan'],k
  def h(art):
   a=np.asarray(art.getchannel('A'))>100
   ys,xs=np.where(a)
   return [int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())]
  bb0=h(im);bb1=h(other)
  test=Image.new('RGB',(3*im.width,im.height),'#342638')
  test.paste(im,(0,0),im);test.paste(other,(im.width,0),other)
  twin=Image.blend(test.crop((0,0,*im.size)),test.crop((im.width,0,im.width*2,im.height)),.5)
  test.paste(twin,(im.width*2,0));test.thumbnail((630,174));arch.append(test)
  checks[k]=dict(ghep=pair,khung=im.size,chan=q['chan'],bien_1=bb0,bien_2=bb1)
  print(k,bb0,bb1)
  if max(abs(bb0[x]-bb1[x]) for x in (0,2,3))>8:
   msg='Hai trạng thái chung khung và neo, mép hình lệch trên 8 px. Xem chuyển trạng thái.'
   if msg not in v['xem']:v['xem'].append(msg)
 save(p,data);dest=p.with_name(p.name.replace('cat-','cap-'));save(dest,checks)
 if arch:
  all0=Image.new('RGB',(630,sum(im.height for im in arch)),'#1c1427')
  dy=0
  for im in arch:all0.paste(im,(0,dy));dy+=im.height
  all0.save(dest.with_suffix('.jpg'),quality=93)
if __name__=='__main__':check(sys.argv[1])
