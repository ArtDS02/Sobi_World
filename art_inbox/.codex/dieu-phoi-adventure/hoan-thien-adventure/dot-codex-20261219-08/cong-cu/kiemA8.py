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
def check():
 verify();cat=read(I);log=read(L);g=read(G);st=read(S)
 count=collections.Counter();dups={};fail=[];pending=[];new=[];refs={}
 for k,v in cat.items():
  if not v.get('file'):pending.append(k);continue
  assert sha(Path(v['file']))==v['sha'],k
  if v.get('nhom'):
   assert all(cat[x].get('file') for x in v['nhom']),k
   assert not log[k]['toan_bo']
   continue
  key=k.partition('/')[0]
  count[(key,v['nguon'])]+=1
  if key=='B':
   meta=read(R/'xuat'/k/'xuat.json');assert meta['sha']==v['sha']
   assert Path(meta['chon']).is_file()
  seq=log[k].get('toan_bo',[])
  if v['nguon']!='mới':assert not seq;continue
  assert v['nguon']=='mới' and 1<=len(seq)<=2 and seq[-1]['file']==v['file']
  if len(seq)==2:assert seq[0].get('loi')
  for turn in seq:
   assert turn['trang_thai']=='đã nhận'
   assert sha(Path(turn['file']))==turn['anh_sha']
   assert sha(Path(turn['prompt']))==turn['sha'],turn['prompt']
   for rp,val in turn['tham_chieu'].items():
    if rp not in refs:refs[rp]=sha(Path(rp))
    assert refs[rp]==val,rp
  if v['sha'] in dups:fail.append([k,dups[v['sha']]])
  dups[v['sha']]=k
  if key=='B':continue
  if not v.get('xuat'):pending.append(k+' (xuất)');continue
  p=Path(v['xuat'])
  with Image.open(p) as im:
   im.load()
   if key=='I':assert im.size==(1600,900) and im.mode=='RGB'
   else:
    assert im.mode=='RGBA'
    box=im.getchannel('A').getbbox();assert box
    if min(box[0],box[1],im.width-box[2],im.height-box[3])<8:fail.append([k,'lề'])
    if key=='G' and max(im.size)!=int(l[k]['co']):fail.append([k,'cỡ'])
  if 'sha_xuat' in v:assert sha(p)==v['sha_xuat']
  new.append(k)
 print('Kiểm',count,'tham chiếu',len(refs),'lỗi',fail)
 print('Chờ',len(pending),pending[:3]);print('Cổng',collections.Counter((x['cong'],x['ket_qua']) for x in g))
 if '--chot' not in sys.argv:return
 assert not pending and not fail and all(v['ket_qua']=='dat' for v in g)
 assert all(sum(n for (grp,_),n in count.items() if grp==key)==total for key,total in dict(B=41,D=389,E=113,G=81,I=10,A3=9).items())
 for p in (R/'kiem').glob('tong-*.json'):assert all(not v['loi'] for v in read(p).values()),p
 for p in (R/'kiem').glob('cat-*.json'):
  for k,v in read(p).items():
   assert sha(Path(v['file']))==v['sha']
   cat[k].update(sha_xuat=v['sha'],xem=' · '.join(v['xem']))
 for k,v in cat.items():
  if k.startswith('B/'):v['xuat']=read(R/'xuat'/k/'xuat.json')['chon']
  if k not in st and k.startswith('A3/'):st[k]=dict(id=k,toan_bo='đã xuất',bang_chung=[v['xuat']])
 mark('A · 41 nền, 389 vật D, 113 vật E, 81 dáng map, 10 nền trận, 9 ký hiệu. Đã kiểm SHA, khung và tông. Chờ kiểm mã và commit A, sau đó B.',st,log,cat)
if __name__=='__main__':check()