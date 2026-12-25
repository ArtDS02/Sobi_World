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
import shutil, re
from datetime import datetime
from PIL import ImageOps, ImageFilter
def ref(p):return rel(p,Path.cwd()) if p.resolve().drive==R.drive else p.as_posix()
def mark(stage,st,log,catalog):
 save(S,st);save(L,log);save(I,catalog)
 rows=[S,L,I,G,P8];idx=R/'kiem/moc.json'
 save(idx,{ref(f):sha(f) for f in rows})
 prev=T.read_text('utf-8-sig').split('## SHA-256')[0] if '## Toàn bộ' in T.read_text('utf-8-sig') else '# Sobi Adventure\n## Toàn bộ · PROMPT-CODEX-HOAN-THIEN-TOAN-BO.txt · 93111487 · U8.2 bc1730b4 chỉ đọc\n'
 write(T,prev+f'- {datetime.now():%d/%m %H:%M} · {stage}\n## SHA-256\n'+''.join(sha(f)+'  '+rel(f,H)+'\n' for f in rows)+'\n## Lượt dùng\nChi tiết theo ID trong so-luot.json, trường toan_bo. Tiếp tục theo danh-muc.json, kiểm bản gốc trước khi gọi lại.\n')
def verify():
 assert git('branch','--show-current')=='ui-popup-standard'
 for f,hv in read(R/'kiem/moc.json').items():assert sha(Path(f))==hv,f
def init():
 from moc7 import validate
 assert not I.exists() and len(validate())==332
 st=read(S);log=read(L);catalog={}
 for key,obj in l.items():
  if key[0] not in 'BCDEGI':continue
  src=Path(obj['ket_qua']) if obj['ket_qua'] else None
  if src and obj.get('sha256'):assert sha(src)==obj['sha256'],key
  if key.startswith('B/') and log[key].get('U9'):src=H/log[key]['U9'][-1]['tep']
  if not src and key.startswith('E/') and obj['luot']:
   f0=o/'A2/bo-sung-chung'/obj['ten']/'xuat'/obj['file']
   if f0.exists():src=f0
  item=dict(ten=obj['ten'],file=ref(src) if src else '',sha=sha(src) if src else '',nguon='giữ nguyên' if src else 'thiếu',ghi_chu=obj.get('loi',''))
  catalog[key]=item
  st[key]['toan_bo']='giữ ảnh để duyệt admin' if src else 'cần vẽ'
  log[key]['toan_bo']=[]
 for name in 'water fire nature earth metal thunder dark light void'.split():catalog['A3/'+name]=dict(ten=name,file='',nguon='thiếu')
 save(G,[gate('N/so',ref(P8),'mốc','dat',332,'93111487, worktree bc1730b4 sạch, 332 SHA',['93111487:TRANG-THAI.md'])])
 print(collections.Counter(k.partition('/')[0] for k,v in catalog.items() if not v['file']))
 mark('A · Đã kiểm mốc 332 SHA, đọc §2. Giữ 17 nền và 2 bản xuất cũ của E theo A4. Tiếp A1, 24 nền U8.2 chưa có bản chọn.',st,log,catalog)
def retry(k,desc):
 verify();st=read(S);log=read(L);cat=read(I);v=cat[k]
 assert len(log[k]['toan_bo'])==1 and v['nguon']=='mới' and not v.get('dang')
 assert k.startswith('D/rung/stone__da_reu_uot_') or k=='D/rung/stone__bac_da_thac'
 root=R/'anh'/k;z=read(root/'prompt.json')
 z['prompt']=z['prompt'].split('write it): ')[0]+'write it): '+desc+'\nUse image 1'+z['prompt'].split('\nUse image 1')[1]
 p=root/'prompt-2.json';save(p,z)
 log[k]['toan_bo'][0]['loi']='Sai chủ đề, vẽ cả thác nước và ao thay cho vật rời'
 v.update(file='',sha='',nguon='thiếu',thu_lai=2,ban_cu=v['file'])
 mark('A2 · '+k+' sai chủ đề, giữ thác nguyên gốc. Cho vẽ vật riêng lần 2 theo §1.',st,log,cat)
def before(k):
 verify();st=read(S);log=read(L);cat=read(I);v=cat[k]
 assert not v['file'] and not v.get('dang')
 p=R/'anh'/k/('prompt-2.json' if v.get('thu_lai') else 'prompt.json');z=read(p)
 refs={x:sha(Path(x)) for x in z.get('referenced_image_paths',[])}
 assert len(refs)==len(z.get('referenced_image_paths',[]))
 seq=log.setdefault(k,{'toan_bo':[]})['toan_bo']
 assert len(seq)==(1 if v.get("thu_lai") else 0)
 seq.append(dict(ten=k,prompt=ref(p),sha=sha(p),tham_chieu=refs,trang_thai='ghi trước'))
 v['dang']=True
 mark('A · '+k+' đã ghi trước lượt '+str(len(seq))+'.',st,log,cat)
def after(k,f0):
 verify();st=read(S);log=read(L);cat=read(I);v=cat[k];seq=log[k]['toan_bo']
 assert v.pop('dang') and not v['file'] and seq[-1]['trang_thai']=='ghi trước'
 root=R/'anh'/k;img=root/('goc-2.png' if v.get('thu_lai') else 'goc.png');src=Path(f0)
 assert src.is_file() and src.suffix=='.png'
 if not img.exists():
  with img.open('xb') as fp:fp.write(src.read_bytes())
 assert sha(img)==sha(src)
 im=Image.open(img);im.load();assert im.format=='PNG'
 v.update(file=ref(img),sha=sha(img),nguon='mới',co=im.size,mode=im.mode)
 seq[-1].update(trang_thai='đã nhận',file=v['file'],anh_sha=v['sha'],co=im.size)
 if k in st:st[k].update(toan_bo='đã nhận ảnh, chờ xem trên admin');st[k]['bang_chung'].append(rel(img,H))
 mark('A · '+k+' đã nhận '+str(im.size)+'.',st,log,cat)
 print(k,im.size,im.mode)
if __name__=='__main__':globals()[sys.argv[1]](*sys.argv[2:])