from pathlib import Path
import sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-03'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
import re
def checkpoint(stage,updates={}):
 st=read(S);log=read(L)
 for key,(status,note) in updates.items():
  st[key]['trang_thai']=status
  if note not in st[key]['bang_chung']:st[key]['bang_chung'].append(note)
 save(S,st)
 m=read(R/'kiem/moc.json')
 files=list(m['sha'])+[rel(p,H) for p in sorted(R.rglob('*')) if p.is_file() and p.suffix in ('.json','.md','.py','.png','.html','.jpg')]
 text=f"""# Adventure · {stage}
Đợt {R.name}. Chưa đủ §0. Đọc BAO-CAO.md nếu có và kiem/phieu.json. G3 cần T9 và cách ly, thử 1 loài đủ cổng trước, còn 7 loài cần soi T3/T4. Không tự nhận.
- Git ui-popup-standard trước commit {m['git']}, chỉ tiếp nhận commit chính chỉ thị. U8.2 chỉ đọc {m['u82']}. Kiểm SHA, 167 SHA cũ, 81 hồ sơ, 356 đường dẫn và phiếu mới. Không chạy lại script ghi dữ liệu vào đợt cũ.
- Chủ cho Chân Núi lượt 3, Vịnh thêm 1 riêng. Bãi chỉ thêm 1 nếu CP3 loại vì vân xiên. Không mở lại 13 ngoại lệ. Kết quả từng lượt trong so-luot.json. Trần cam chỉ áp đất đá. M5 cần ≥2/3 và CP3. Chưa mở lô.
- {collections.Counter(q['trang_thai'] for q in st.values()).most_common()}
## SHA-256
"""
 text+=''.join(sha(H/p)+'  '+p+'\n' for p in files)
 text+='\n## Lượt dùng theo ID, chi tiết gốc và phần còn trong so-luot.json\n'
 for k,v in sorted(log.items()):text+='- '+k+' '+json.dumps(v['luot'],ensure_ascii=False)+' bổ sung '+str(v.get('luot_bo_sung') or 0)+(' ngoại lệ 19/12 '+str(v['ngoai_le_1912']) if 'ngoai_le_1912' in v else '')+'\n'
 write(T,text)
 print(stage)
