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
def trim(k):
 root=R/'anh'/k;p=root/'prompt.json';z=read(p)
 paths=z['referenced_image_paths']
 if len(paths)<=5:return
 ims=[Image.open(x).convert('RGB') for x in paths[3:]]
 for it in ims:it.thumbnail((600,400))
 out=Image.new('RGB',(sum(x.width+3 for x in ims),max(x.height for x in ims)),'#453b41')
 offset=0
 for it in ims:out.paste(it,(offset,0));offset+=it.width+3
 target=root/'mep.png';out.save(target)
 changed=z['prompt']
 for j in range(len(ims)):changed=changed.replace(f'Ảnh {j+4} là dải',f'Dải {j+1} từ trái sang trong ảnh 4 là dải')
 z.update(referenced_image_paths=paths[:3]+[target.as_posix()],prompt=changed)
 save(p,z)
if __name__=='__main__':
 verify()
 for k in sys.argv[1:]:
  a=read(I);log=read(L);st=read(S)
  if a[k].get('dang'):
   t=log[k]['toan_bo'][-1];assert len(t['tham_chieu'])>5 and not a[k]['file']
   log[k].setdefault('loi_dau_vao',[]).append(dict(t,loi='Quá 5 tham chiếu, bị từ chối trước khi tạo. Gộp dải mép.'))
   a[k].pop('dang');log[k]['toan_bo'].pop()
   mark('A · '+k+' quá 5 tham chiếu, chưa tạo, gộp dải mép.',st,log,a)
  trim(k)