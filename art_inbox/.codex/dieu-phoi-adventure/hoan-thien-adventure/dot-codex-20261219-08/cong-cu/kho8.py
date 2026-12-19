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
def main():
 cat=read(I);folder=R/'xuat/kho';folder.mkdir(exist_ok=True)
 def copy(src,name):
  out=folder/name
  if not out.exists():shutil.copyfile(src,out)
  assert sha(src)==sha(out)
 meta={};profiles={};assets={}
 for k,v in cat.items():
  if k[0] not in 'DE' or v.get('nhom'):continue
  path=Path(v.get('xuat') or v['file']);name=path.name
  profile=path.parent/'ho-so.json'
  if profile.is_file():
   if profile not in profiles:profiles[profile]={x['file']:x for x in read(profile)}
   meta0=profiles[profile].get(name,{})
  else:meta0={}
  if '__' not in name:
   kinds={'bui':'foliage','cau':'wood','cay_lon':'bark' if '_than' in name else 'foliage','cay_nho':'sapling','da_':'stone','hoa':'accent','la_sen':'foliage','lau_say':'foliage','cong':'stone','goi_y':'accent','kho':'stone','phu':'foliage','soi':'stone'}
   kind=next((val for m,val in kinds.items() if name.startswith(m)),None)
   if not kind:print('Loại?',name);continue
   name=kind+'__'+name
  kind,rest=name.split('__',1);zone=k.split('/')[1].replace('-','_')
  out=kind+'__'+zone+'__'+rest
  assert out not in assets,out
  copy(path,out);img=Image.open(path);ww,hh=img.size
  level=meta0.get('lop') or (4 if 'phu_' in name else 3 if '_tan' in name or 'cong_vom' in name else 1 if 'cau_mat' in name or 'soi_' in name else 2)
  meta[k]=dict(meta0,ten=v['ten'],nguon=ref(path),sha=sha(path),file=out,co_px=img.size,chan=meta0.get('chan',[ww//2,hh//2 if level in [1,4] else hh-8]),lop=level)
  assets[out]=k
 print(len(meta),'vật',collections.Counter(x['lop'] for x in meta.values()))
 save(folder/'ho-so.json',meta)
 creatures={v['id']:v for v in read(r/'quai/ho-so-quai.json')}
 p=R/'xuat/G/ho-so-quai.json'
 if p.is_file():creatures.update({v['id']:v for v in read(p)})
 for k,v in cat.items():
  if k[0]!='G' or v['nguon']=='thiếu' or v['nguon']=='mới' and not v.get('xuat'):continue
  name=k[2:];path=Path(v.get('xuat') or v['file']);img=Image.open(path)
  if name not in creatures:
   y,x=np.where(np.asarray(img.getchannel('A'))>127)
   base=x[y>y.max()-.16*img.height]
   lo,hi=np.percentile(base,[3,97])
   creatures[name]=dict(id=name,huong='phai',chan=[int((lo+hi)/2),int(y.max()-.04*img.height)],be_ngang_chan=int(hi-lo),ghi_chu='đo trực tiếp mẫu')
  creatures[name].update(file=ref(path),sha=sha(path))
  ax,ay=creatures[name]['chan'];assert 0<ax<img.width and 0<ay<img.height,(name,ax,ay)
 print(len(creatures),'dáng quái')
 save(folder/'ho-so-quai.json',list(creatures.values()))
if __name__=='__main__':main()