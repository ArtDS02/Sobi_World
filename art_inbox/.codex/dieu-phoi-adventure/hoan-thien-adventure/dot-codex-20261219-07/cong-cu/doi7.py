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
from goi7 import *
from made7 import sample
from moc7 import update
import shutil
validate()
v=F/'vien';audit=read(v/'ssim.json')
notes=['Mầm non và tua rêu còn nét, màu vàng hơi dịu.','Viền chân và rãnh móng tách rõ.','Nhánh nhỏ, mạch sáng và ngón gỗ không đứt.','Móng cong, chóp áo và mắt đủ nét.','Lông trắng hơi mềm, không thấy quầng.','Đầu tua và giác hút còn liền. Sắc xanh hồng dịu nhẹ.']
assert len(audit)==12
gs=read(G);lines=['# So viền trong trận thật · 1920 × 1080','','Cột trái PNG, phải WebP 90. Trận dev bằng dữ liệu tạm, cố định cùng ô nghỉ và tư thế. Hạt nền và biểu tượng lượt có thể khác. So ảnh toàn màn hình và viền phóng 3 lần. Đo SSIM RGB vùng thân, ΔE00 ở dải quanh rìa alpha. Không thấy mất bộ phận, vệt khối hoặc viền sáng mới ở cỡ chơi.','','![Toàn bộ](so.png)','','|Loài|Ảnh|SSIM thân|ΔE00 viền TB|Nhận xét|','|---|---|---:|---:|---|']
for i,k in enumerate(sample):
 a,b=audit[2*i:2*i+2]
 paths=[v/f'{k}-{x}.png' for x in ['o','c','vien']]
 assert a['k']==b['k']==k and [sha(u) for u in paths[:2]]==[a['sha'],b['sha']]
 lines.append(f"|{l['F/'+k]['ten']}|[PNG]({paths[0].name}) · [WebP]({paths[1].name}) · [viền]({paths[2].name})|{b['SSIM']:.5f}|{b['vien']:.3f}|{notes[i]}|")
 row=gate('F/'+k,k,'WebP-trước','dat',dict(b,mat=notes[i]),'So trực tiếp trong Electron, không có lỗi thấy rõ',[rel(p,R) for p in paths])
 row['nguon_duyet']=AUTH;gs.append(row)
write(v/'SO.md','\n'.join(lines)+'\n')
q=read(F/'nguon.json');assert sha(manifest)==q['manifest']
png=q['png'];z=read(stage);assert len(z)==len(png)==3848
assert not git('status','--short','--',str(src),str(manifest))
orig=manifest.read_bytes();new=orig.decode();back=F/'png'
for r in z:
 key=r['tep'][:-4];file,copy,prev=png[key];p=Path(file)
 assert p.resolve().is_relative_to(src.resolve()) and sha(p)==sha(Path(copy))==prev==r['sha']
 assert not p.with_suffix('.webp').exists() and sha(F/'c'/(key+'.webp'))==r['webp']
s=read(manifest)
for entry in s['props']:
 if entry['id'] in png:
  assert 'public/assets/'+entry['asset']==png[entry['id']][0]
  entry['asset']=entry['asset'][:-4]+'.webp'
import re
new,n=re.subn(r'("props/combat/adventure/\w+/adv_enemy_\w+)\.png"',r'\1.webp"',new)
assert n==3848 and json.loads(new)==s
print(n,flush=True)
if '--ghi' not in sys.argv:sys.exit()
save(G,gs);update('Sáu loài qua so viền trong trận, thay định dạng 81 bộ, giữ PNG gốc và ID.',[v/'SO.md',v/'ssim.json',stage])
assert not back.exists()
back.mkdir()
with (F/'manifest-truoc.json').open('xb') as f:f.write(orig)
for r in z:
 key=r['tep'][:-4];p=Path(png[key][0]);wfile=p.with_suffix('.webp')
 with wfile.open('xb') as dst,(F/'c'/wfile.name).open('rb') as f:shutil.copyfileobj(f,dst)
 assert sha(wfile)==r['webp']
def atomic(p,raw,data):
 assert raw==p.read_bytes()
 t=p.with_suffix('.tmp06')
 with t.open('xb') as f:f.write(data)
 assert raw==p.read_bytes()
 t.replace(p)

atomic(manifest,orig,new.encode())
for r in z:
 key=r['tep'][:-4];p=Path(png[key][0]);backup=back/p.parent.name/p.name
 backup.parent.mkdir(exist_ok=True)
 assert p.resolve().is_relative_to(src.resolve()) and backup.resolve().is_relative_to(back.resolve()) and not backup.exists() and sha(p)==r['sha']
 p.rename(backup);assert sha(backup)==r['sha']
assert not list(src.rglob('*.png')) and len(list(src.rglob('*.webp')))==3848
save(F/'ket.json',dict(so=n,sha=sha(manifest),png=sum(u['bytes'][0] for u in z),webp=sum(u['bytes'][1] for u in z)))
update('Đã đổi 3.848 tệp WebP 90, kiểm SHA nguồn. Tiếp kiểm release, trận và E2E.',[manifest,F/'ket.json'])