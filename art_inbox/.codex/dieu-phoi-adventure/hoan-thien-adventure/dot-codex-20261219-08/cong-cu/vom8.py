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
def cut(group):
 data=read(R/'kiem'/('cat-'+group.replace('/','-')+'.json'));dest=R/'xuat'/group/'tach';dest.mkdir(exist_ok=True)
 pairs={}
 for k,v in data.items():
  if 'loi_mo' not in k and not ('__loi_' in k and '_mo_' in k) and not k.endswith('/moc-5'):continue
  if 'loi_bien_ben' in k:continue
  path=Path(v['file']);im=Image.open(path)
  a=np.asarray(im)
  yy,xx=np.indices(a.shape[:2]);w,h=im.size
  y,x=np.nonzero(a[:,:,3]>100)
  relY=(yy-y.min())/(y.max()-y.min())
  relX=(xx-x.min())/(x.max()-x.min())
  parts=(relY<(.56-.36*relX if k.endswith('_doc') else .37))|((relX>.31)&(relX<.69))
  masks=[parts,~parts&(relX<=.5),~parts&(relX>.5)]
  base=Image.new('RGBA',im.size);seg=[]
  for name,mask in zip(('vom','trai','phai'),masks):
   layer=Image.fromarray(np.where(mask[:,:,None],a,0).astype('uint8'));out=dest/(path.stem+'_'+name+'.png')
   if not out.exists():layer.save(out)
   assert Image.open(out).tobytes()==layer.tobytes()
   base.alpha_composite(layer);seg.append(dict(file=ref(out),lop=3 if name=='vom' else 2,chan=v['chan'],sha=sha(out)))
  assert np.array_equal(np.asarray(base)[a[:,:,3]>0],a[a[:,:,3]>0])
  pairs[k]=seg
 save(dest/'ho-so-vom.json',pairs);print(len(pairs),'khớp toàn bộ pixel có alpha')
if __name__=='__main__':
 for group in sys.argv[1:]:cut(group)
