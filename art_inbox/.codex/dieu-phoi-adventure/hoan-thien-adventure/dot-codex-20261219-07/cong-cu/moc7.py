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
from collections import Counter
source=R/"QUYET-DINH.txt"
def validate(ignore=()):
 assert git('branch','--show-current')=='ui-popup-standard' and git('-C',str(w),'rev-parse','HEAD')=='bc1730b4c50431a7c08d767a9abb7539ccf8207b'
 assert not git('-C',str(w),'status','--short') and not git('diff','--cached','--name-only')
 raw=T.read_text('utf-8-sig')
 assert source.read_text('utf-8-sig') in raw and len(read(S))==941
 rows=[z.split('  ',1) for z in raw.split('## SHA-256\n')[1].split('## Lượt dùng')[0].splitlines() if z.strip()]
 skip=[p.resolve() for p in ignore]
 for h,x in rows:
  p=H/x
  if p.resolve() not in skip:assert sha(p)==h,x
 return rows
def update(message,paths,luot=None):
 rows=validate([S,G,L,*paths])
 raw=T.read_text('utf-8-sig');prefix,rest=raw.split('## SHA-256\n')
 old,last=rest.split('## Lượt dùng',1)
 prefix=prefix[prefix.index(source.read_text('utf-8-sig')):]
 head='# Adventure · Đợt 07 · 19/12/2026\n- Mốc ui-popup-standard '+git('rev-parse','HEAD')+' trước commit. U8.2 chỉ đọc bc1730b4. Không push.\n- '+message+'\n- '+str(Counter(i['trang_thai'] for i in read(S).values()).most_common())+'\n'
 names=list(dict.fromkeys([x for h,x in rows]+[rel(p,H) for p in [S,G,L,source,*paths]]))
 hashes=''.join(sha(H/x)+'  '+x+'\n' for x in names)
 if luot is not None:
  lines=[s for s in last.splitlines() if not s.startswith('Đợt 07 dùng')]
  lines.insert(1,'Đợt 07 dùng '+luot);last='\n'.join(lines)+'\n'
 write(T,head+'\n'+prefix+'## SHA-256\n'+hashes+'\n## Lượt dùng'+last)
 print(message,len(validate()))
if __name__=='__main__': print('SHA',len(validate()))