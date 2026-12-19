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
sys.path.insert(0,str(Path('scripts/art/map2d').resolve()))
import tone
def run(groups):
 cat=read(I);style=tone.load_style('kit')
 cached={}
 for group in groups:
  p=R/'kiem'/('cat-'+group.replace('/','-')+'.json')
  arr=read(p);result={}
  for k,v in arr.items():
   can=l.get(k,cat[k])['can'];bkey=can if can.startswith('C/') else 'B/'+can
   if bkey not in cached:cached[bkey]=tone.measure(Image.open(cat[bkey]['file']))
   ground=cached[bkey];src=Path(v['file']);im=Image.open(src).convert('RGBA')
   raw=tone.measure(im);output=tone.harmonize(style,src.name,im,ground)
   check=tone.check(style,src.name,output,ground)
   result[k]=dict(nen=bkey,so_nen=ground,goc=raw,dong_bo=tone.measure(output),truoc=check)
   balance={}
   if check:
    for t in range(99,64,-1):
     balance={'balance':[t/100]*3}
     test=tone.retouch(output,balance,im)
     check=tone.check(style,src.name,test,ground)
     if not check:break
    output=test
   result[k].update(chinh=balance,sau=tone.measure(output),loi=check)
   if check:print(k,check)
  save(p.with_name('tong-'+p.name[4:]),result)
  print(group,len(result),sum(bool(v['loi']) for v in result.values()))
if __name__=='__main__':run(sys.argv[1:])