import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-05').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
from moc5 import capnhat
import shutil
info=read(R/'tran/thu-nhan.json')
changes=info['loai']['soot_cat']['thay']
root=folder('soot_cat');old=R/'tran/luu-tru-goc/08/soot_cat'
assert len(info['du_cong'])==74 and 'soot_cat' in info['du_cong'] and len(changes)==4
assert all(not v['thay'] for k,v in info['loai'].items() if k!='soot_cat')
assert all(read(S)['F/'+k].get('nguon_duyet')==AUTH for k in info['du_cong'])
def paths(row):
 return root/'cat'/row['tep'],R/row['nguon'],old/'cat'/row['tep']
assert not old.exists()
for row in changes:
 dest,source,bak=paths(row)
 assert sha(dest)==row['truoc'] and sha(source)==row['sau'] and dest.parent==root/'cat'
(old/'cat').mkdir(parents=True)
shutil.copy2(root/'ho-so-khung.json',old/'ho-so-khung.json')
assert sha(old/'ho-so-khung.json')==info['loai']['soot_cat']['ho_so']==sha(root/'ho-so-khung.json')
for row in changes:
 dest,source,bak=paths(row)
 shutil.copy2(dest,bak)
 assert sha(bak)==row['truoc']
 row['sao_luu']=rel(bak,R)
save(R/'tran/sao-luu.json',changes)
for row in changes:
 dest,source,bak=paths(row)
 assert sha(dest)==sha(bak)==row['truoc']
 temp=dest.with_suffix('.tmp05')
 with temp.open('xb') as h:h.write(source.read_bytes())
 assert sha(temp)==row['sau'] and sha(dest)==row['truoc']
 temp.replace(dest)
 assert sha(dest)==row['sau']
 row['kiem_lai']=sha(dest)
save(R/'tran/da-nhan.json',changes)
st=read(S)
for k in info['du_cong']:
 st['F/'+k]['bang_chung'].append(R.name+'/tran/'+('da-nhan.json' if k=='soot_cat' else 'thu-nhan.json')+' · nhận bộ gốc, JSON giữ nguyên')
save(S,st)
print(sum(info['loai'][k]['so_khung'] for k in info['du_cong']))
capnhat('G3 đã nhận 74 bộ. 4 khung nghỉ Mèo Muội thay có sao lưu, đối chiếu SHA cũ theo tran/da-nhan.json. 7 bộ còn cờ. Kế tiếp thử mossling. B1 map đang kiểm.',[R/'tran/da-nhan.json',R/'tran/thu-nhan.json',*(paths(x)[0] for x in changes)])