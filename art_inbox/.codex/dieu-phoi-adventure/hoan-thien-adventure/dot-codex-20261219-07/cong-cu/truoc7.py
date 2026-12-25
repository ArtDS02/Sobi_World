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
from moc7 import validate,update
import re
M=R/'map'
def record(k,lan,doi,them):
 validate()
 key='B/'+k;g=read(G);log=read(L);seq=log[key].setdefault('U9',[]);ds=M/k;dest=ds/f'U9-{lan}'
 assert len(seq)==lan-1 and all(x['ket_qua']=='truot' for x in seq) and not dest.exists()
 assert lan<= (4 if k=='map_mountain_foot' else 3)
 z=read(ds/'b1.json');p3=read(ds/'b1-p3.json')
 assert z['ok'] and not p3['loi'] and sha(ds/'so-do.png')==z['guide'] and sha(Path(z['source']))==z['sha']
 assert z['min_main']>=4.8 and not z['thieu']
 old=read(Q/'map/cham.json')
 if lan==4:
  assert len(read(M/'nan.json')['can_tren'])==4
 else:
  assert all(q['B3a']=='truot' for q in old if q.get('id')==key)
 base=read(H/seq[-1]['prompt'])['prompt'] if seq else (ds/'B2.txt').read_text('utf-8-sig').strip()
 prompt=(base+'\n'+them).strip()
 assert all(i not in prompt.lower() for i in ['paint in place','trace','exactly aligned','keep every border','tô đè','khớp chính xác'])
 images=[ds/'so-do.png',H.parents[1]/'tron-bo-adventure/tham-chieu/nen-rung-sau.png']
 refs={p.as_posix():sha(p) for p in images}
 assert sha(images[1])=='2a88130899b26636f3f290e6a3b031451d49812178f0312cee2d2bdb03085fb0'
 dest.mkdir()
 bf=dest/'BRIEF.md';p=dest/'prompt.json'
 save(p,dict(prompt=prompt,referenced_image_paths=list(refs),transparent_background=False))
 write(bf,f"""# {l[key]['ten']} · U9-{lan}

{doi}

{them}

[Prompt nguyên văn](prompt.json) · [trước](../truoc.png) · [sau](../so-do.png) · [B1](../b1.json) · [P3](../b1-p3.json)

- [x] LESSONS §0, §6 · Đối chiếu tranh cũ, mép và vân theo mẫu, không vẽ lại mẫu khóa. Bổ sung 2 QĐ3.
- [x] §1 · Phân vai ảnh bố cục và mẫu vẽ tay, bảng vật liệu, lối đi, không vật đứng, chữ, khối bo, nét lặp. Sáng trên trái. Thiết kế gốc.
- [x] §2–4 · Để trống vị trí ghép, chưa đặt vật, đo tông ở nền đích. Không bóng vật tương lai.
- [x] §5–7 · Kế hoạch soi 960 và 1920 trên hai nền, ảnh xám, Sobel và P3 FFT. Cam ≤1% cho nền đất đá, cát xét theo quyết định chủ.
- [x] STANDARD §1–3 · U8.2 chỉ đọc, atlas, cửa, lối chính ≥4,8 ô ở sơ đồ. Giữ vị trí cổng, nhóm, khu ẩn, portal và lối ra. Sơ đồ hướng dẫn không phải tranh giao. Không sửa save, gameplay, camera, HUD.
- [x] §4–7 · B3a tách B3b. Kiểm đường, vật liệu và nham/nước. Lưới cuối cần ≥4,5 ô, C20–C24, đi được, atlas và vị trí cũ. G7 mới ghép lớp và nghiệm thu toàn bộ N1–N16, FPS.
""")
 for tag,rule in [('M1','LESSONS và STANDARD, phân vai hai ảnh'),('M2','B1 hướng dẫn vật liệu, không đổi mép, không mất ô cũ'),('M3','B1–2 kiểm lối chính, liên thông, nguồn và một thay đổi'),('P3','Giải mã độc lập, soi ảnh và khớp SHA')]:
  g.append(gate(key,rel(p,R),tag,'dat',dict(sha=sha(p),doi=doi,nguon=refs),rule,[rel(f,R) for f in [p,bf,ds/'b1.json',ds/'b1-p3.json']]))
 seq.append(dict(id=key,lan=lan,brief=rel(bf,H),prompt=rel(p,H),prompt_sha=sha(p),nguon=refs,doi=doi,them=them,ket_qua='da_ghi_truoc',cong='M1–M3, P3'))
 save(G,g);save(L,log);assert read(L)[key]['U9']==seq
 st=read(S);st[key]['trang_thai']='đang làm';st[key]['bang_chung'].append(rel(bf,H));save(S,st)
 update(f'Đã ghi sổ trước {key} U9-{lan}. Chờ ảnh gốc và kiểm B3.',[p,bf,ds/'b1.json',ds/'b1-p3.json',*images],', '.join(id+' U9-'+str(v['lan']) for id,e in log.items() for v in e.get('U9',[]) if R.name in v['brief']))
if __name__=='__main__':record(sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4] if len(sys.argv)>4 else '')