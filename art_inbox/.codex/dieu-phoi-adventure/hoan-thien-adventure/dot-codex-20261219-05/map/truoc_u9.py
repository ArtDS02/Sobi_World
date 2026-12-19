from chung_u9 import *
k='map_mountain_foot'; key='B/'+k; root=M/k
turn=int(sys.argv[1]);out=root/f'U9-{turn}'
rec=read(L); seq=rec[key].setdefault('U9',[])
assert turn<=3 and len(seq)+1==turn and all(t['ket_qua']=='truot' for t in seq)
assert git('-C',str(w),'rev-parse','HEAD').startswith('bc1730b4') and not git('-C',str(w),'status','--short')
guide=root/'so-do.png';style_im=b/'tron-bo-adventure/tham-chieu/nen-rung-sau.png'
b1=read(root/'b1.json'); assert b1['guide']==sha(guide) and b1['ok'] and not read(root/'b1-p3.json')['loi']
assert sha(style_im)=='2a88130899b26636f3f290e6a3b031451d49812178f0312cee2d2bdb03085fb0'
args=sys.argv[2:]
if turn==1:
 change='Ca đầu U9 theo B1–B2, hướng dẫn vật liệu và phong cách Rừng Sâu.'; addition=''
 prompt=(root/'B2.txt').read_text('utf-8-sig').strip()
else:
 change,addition=args
 prompt=read(H/seq[-1]['prompt'])['prompt']+'\n'+addition
assert not any(s in prompt.lower() for s in ['paint in place','trace','exactly aligned','keep every border','tô đè','khớp chính xác'])
refs={f.as_posix():sha(f) for f in (guide,style_im)}
out.mkdir()
p=out/'prompt.json';brief=out/'BRIEF.md'
save(p,dict(prompt=prompt,referenced_image_paths=list(refs),transparent_background=False))
write(brief,f"""# Chân Núi • {key} • U9-{turn}

{change}

{addition}

[Prompt nguyên văn và nguồn theo thứ tự](prompt.json) · [trước](../truoc.png) · [sau](../so-do.png) · [B1](../b1.json) · [P3](../b1-p3.json) · [atlas](../../atlas.png)

## M1
- [x] LESSONS §0, §6 đối chiếu các lỗi đất cam, vân xiên, túi vuông và mất nham của Chân Núi. Ghi bài học từng lượt lỗi.
- [x] §1 sơ đồ lượn, không chữ, vật, lưới. Một tranh liên tục vẽ mới. Hai tham chiếu phân vai, vật liệu riêng, ba cửa và hai rạch nham ở cột 39, 26. Cấm khối bo, hoa văn lặp.
- [x] §2 tông vật đo theo nền đích ở bước ghép. §3 để trống hai bãi cầu, cổng, sân, vật ghép riêng. §4 sáng trên trái, bóng và chuyển động ở game.
- [x] §5 xem trên hai nền ở 1920, 960 và ảnh xám. §6b ghép và thử sau B3. §7 giữ kiểm FPS và cờ mở, không coi tranh tĩnh là game.
- [x] STANDARD §1.1–3 dữ liệu U8.2 chỉ đọc, camera, đội giữ nguyên. §1.4–7 mặt nham, che đội, nhãn và HUD dành bước ghép. §1.8 và §2 góc 3/4, tỷ lệ, tông thấp, nguyên bản. §1.9–11 không đụng save thật, dev, code. §1.12 ba mép atlas không lệch ô.
- [x] §3 vị trí đất, dốc, cửa, nham, mốc và vùng ẩn lưu B1. §4 N12 tĩnh trước, N1–16 trọn bộ khi tích hợp. §5 thử đơn theo B4. §6–7 đối chiếu riêng đường sáng, dung nham và từng vật liệu. B3a kiểm màu cam ≤1% đất đá, mắt và P3. B3b so terrain và lưới cuối khi B3a đạt, lối chính ≥4,5 ô.
""")
for tag,rule in [('M1','Bảng đối chiếu LESSONS, STANDARD và kiểm hình hướng dẫn'),('B2','Hai tham chiếu, bảng vật liệu, phạm vi, tọa độ, không cụm cấm'),('P3','Kiểm tay theo vị trí thực của hai rạch và cửa trên ảnh, đối chiếu nguồn với B1 và SHA ảnh phong cách')]:
 add(key,p,tag,'dat',dict(sha=sha(p),nguon=refs,doi=change),rule,[brief,p,guide,root/'b1-p3.json',style_im])
seq.append(dict(id=key,lan=turn,brief=rel(brief,H),prompt=rel(p,H),prompt_sha=sha(p),nguon=refs,doi=change,them=addition,ket_qua='da_ghi_truoc',cong='B1, P3, M1, B2 đạt'))
prev=read(L);del rec[key]['U9'];prev[key].pop('U9',None)
assert prev==rec
rec=read(L);rec[key]['U9']=seq;save(L,rec)
assert read(L)[key]['U9']==seq
print(sha(p),sha(L),sha(G))
