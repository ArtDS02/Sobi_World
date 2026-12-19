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
def capnhat(nxt,more=()):
 src=T.read_text('utf-8-sig')
 pre,rest=src.split('## SHA-256\n')
 hashes,last=rest.split('## Lượt dùng',1)
 paths=[H/x.split('  ',1)[1] for x in hashes.splitlines() if x.strip()]
 lines=pre.split('## Quyết định nguyên văn')[1]
 part=pre.splitlines()[:2]+[f"- Mốc ui-popup-standard {git('rev-parse','HEAD')} trước commit đợt này. U8.2 chỉ đọc {git('-C',str(w),'rev-parse','HEAD')}. Kiểm Git và SHA trước khi tiếp tục.",'- '+nxt,'- 356 tệp giữ ngoài. Khóa 13 ngoại lệ và D02–D09, giữ luật D05.','- '+str(collections.Counter(x['trang_thai'] for x in read(S).values()).most_common())]
 assert len(read(S))==941 and git('branch','--show-current')=='ui-popup-standard'
 sha_rows=''.join(sha(x)+'  '+rel(x,H)+'\n' for x in dict.fromkeys([*paths,*more]) if x.is_file())
 write(T,'\n'.join(part)+'\n## Quyết định nguyên văn'+lines+'## SHA-256\n'+sha_rows+'\n## Lượt dùng'+last)
 print(part[-1])