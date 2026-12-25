import sys,subprocess,os
from pathlib import Path
sys.path.insert(0,str(Path('art_inbox/.codex/dieu-phoi-adventure/dot-codex-20261219-01/cong-cu').resolve()))
from base import *
H=d/'hoan-thien-adventure'
N=H/'dot-codex-20261219-02'
J=H/'duyet'

S=H/'so-trang-thai.json';L=H/'so-luot.json';K=N/'kiem/cong-kiem.json'
def git(*args):return subprocess.check_output(['git','--no-optional-locks',*args],encoding='utf8').strip()
def rel(p,root=N):return Path(os.path.relpath(p,root)).as_posix()
def write(p,x):p.write_text(x,'utf8')
def gate(id,tep,cong,result,measure,rule,proof,who='Codex'):
 return dict(id=id,tep=tep,cong=cong,ket_qua=result,so_do=measure,nguong=rule,bang_chung=proof,nguoi_kiem=who)
def state(stage,nxt,wait='Chưa có trang mở',updates={}):
 st=read(S); log=read(L)
 for k,(z,why) in updates.items():
  st[k]['trang_thai']=z
  if why not in st[k]['bang_chung']:st[k]['bang_chung'].append(why)
 save(S,st)
 counts=collections.Counter(i['trang_thai'] for i in st.values())
 keys=[S,L,K,f,d/'PROMPT-CODEX-HOAN-THIEN.txt',n/'kiem/tep.tsv',N/'kiem/moc.json',*sorted(J.glob('*.html'))]
 text=f"""# Adventure · {stage}
Đợt {N.name}. Chưa đủ §0. Không tự nhận ảnh.
- Kế tiếp — {nxt}
- Chờ chủ — {wait}
- {counts.most_common()}
- Git ui-popup-standard, mốc trước commit {git('rev-parse','HEAD')}. Nếu có commit kế tiếp của chính chỉ thị, đối chiếu lịch sử, nội dung và cây Git trước khi tiếp tục.
- U8.2 chỉ đọc {git('-C',str(w),'rev-parse','HEAD')}. Kiểm lại moc.json, 167 SHA của tep.tsv, git status, git diff và hồ sơ trước khi nhập duyet/duyet-*.json.
- Khóa theo §1A/B, 13 ngoại lệ không mở. Giữ D02–09, D05 theo §5 G2. Chờ CP1 trước G3, CP3 và ≥2/3 trước lô. Chưa mở CP5.
## SHA-256
"""
 for p in keys:
  if p.exists():text+=sha(p)+'  '+rel(p,H)+'\n'
 text+='\n## Lượt dùng theo ID, chi tiết gốc và phần còn trong so-luot.json\n'
 for k,v in sorted(log.items()):text+='- '+k+' '+json.dumps(v['luot'],ensure_ascii=False)+' bổ sung '+str(v.get('luot_bo_sung') or 0)+'\n'
 write(H/'TRANG-THAI.md',text)
 print(stage,counts)
