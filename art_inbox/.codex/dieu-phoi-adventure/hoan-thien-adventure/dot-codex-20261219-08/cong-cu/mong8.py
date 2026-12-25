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
verify();cat=read(I);st=read(S);log=read(L)
prefix='D/thung_khong_ngu/'
def alt(i,n,desc,style):
 k=prefix+'vat-'+str(i);v=cat[k];child=prefix+n
 assert not v['file'] and child not in cat
 v.setdefault('nhom',[]).append(child)
 cat[child]=dict(ten=desc,cha=k,file='',nguon='thiếu',can=l[k]['can'])
 p=R/'anh'/child;p.mkdir(exist_ok=True,parents=True)
 z=read(R/'anh'/k/'prompt.json');z['referenced_image_paths'][1]=(r.parent/'tham-chieu/vat-mau'/(style+'.png')).resolve().as_posix()
 z['prompt']=z['prompt'].split('write it): ')[0]+'write it): '+desc+'\nUse image 1'+z['prompt'].split('\nUse image 1')[1]
 save(p/'prompt.json',z)
for suff,fm in [('a','wide asymmetric form with lower and longer projection to the left'),('b','slender upright form, sharply curved to right with stepped silhouette')]:
 for i,(n,desc,style) in enumerate([
 ('bark__cay_mong','Gnarly trunk of an ancient violet-grey dream tree with short raised forks and root flares. No leaves or canopy.','cay_lon_'+suff+'_than'),
 ('sapling__cay_con','A young silver purple tree, sturdy twisted stem under clusters of folded leaves.','cay_nho_'+suff),
 ('foliage__bui_cham','A low rounded bush of indigo leaves with muted lavender tips.','bui_'+suff),
 ('accent__nam_den','Unlit nightlight mushroom, curled lilac stalk and bell cap, no glow.','hoa_thap_'+suff),
 ('accent__to_bac','A delicate fan of silvery silk cobweb strung between two short violet twigs. No creature.','lau_say_'+suff),
 ('stone__da_reu_cham','Slate boulder with soft clumps of indigo moss.','da_'+suff),
 ('wood__den_mong','Hanging dream lantern, unlit, carved dark wood and silver-purple opaque silk, small hook on top, no post.','cong_cot_trai')],1):
  alt(i,n+'_'+suff+('_than' if i==1 else ''),desc+' '+fm+'.',style)
 alt(1,'foliage__cay_mong_'+suff+'_tan','One whole broad tree canopy of silver purple leaves viewed from above. No trunk, roots or branches visible. '+fm+'.','cay_lon_'+suff+'_tan')
 for j,sub in enumerate(['mat','lan_can_sau','lan_can_truoc']):
  material='thick hewn planks tied in muted silver rope' if suff=='a' else 'finer milled boards joined with dark violet iron nails'
  part=['bridge deck only, without railings or posts','rear handrail ONLY, no deck, two end posts','front handrail ONLY, no deck, two end posts'][j]
  alt(8,'wood__cau_mong_'+suff+'_'+sub,'One horizontal black wood '+part+'. '+material+'. Straight span from left to right with level ends. Long and wide.','cau_'+sub)
for k in list(cat):
 if k.startswith(prefix+'vat-'):
  cat[k]['nguon']='nhóm tách';st[k]['toan_bo']='theo từng tệp con'
mark('A2 · Thung Lũng Không Ngủ tách 8 nhóm thành 22 ảnh theo quy cách, mỗi nhóm hai dáng, tán/thân và lan can/mặt riêng.',st,log,cat)
