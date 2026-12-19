from chung_u9 import *
turn=int(sys.argv[1]);opinion,row=sys.argv[2:]
k='map_mountain_foot';key='B/'+k;out=M/k/f'U9-{turn}'
art=out/'goc.png';meas=read(out/'so.json');p3=read(out/'p3.json')
assert p3['sha']==meas['sha']==sha(art)
proof=[out/x for x in ['so.json','p3.json','sang.jpg','toi.jpg','xam.jpg','soi.md']]
report=f"""# Chân Núi U9-{turn} • B3a trượt

{opinion}

[Ảnh gốc](goc.png) {meas['co'][0]} × {meas['co'][1]} • SHA-256 {sha(art)}

| Đo | [Lần 1](so.json) | [P3](p3.json) |
|---|---|---|
| Cam trên đất đá ≤1% | {meas['cam'][0]}/{meas['cam'][1]} | {p3['cam'][0]}/{p3['cam'][1]} |
| Sáng đất và vùng chặn | trung vị {meas['sang']} | trung bình {p3['do_sang_trung_binh']} |
| Dòng nham x39, x26 | hàng hụt lõi sáng {meas['nham39'][0]}, {meas['nham26'][0]} | hàng hụt lòng đỏ {p3['nham39']['trong']}, {p3['nham26']['trong']}. Liên thông 4 hướng {p3['nham39']['noi']}, {p3['nham26']['noi']} |
| Vân | Sobel đỉnh {meas['goc']}°, độ định hướng {meas['huong']} | cùng chiều xiên lên trên {p3['san']['giam_xien_len']}/{p3['san']['tong']} mẫu đất, {p3['da']['giam_xien_len']}/{p3['da']['tong']} mẫu đá |

P3 dùng bất đẳng thức nguyên RGB, lấy tâm theo tọa độ thực, đo liên thông phần đỏ kể cả nham tối. Vân so sai phân hai đường chéo cách 3 px ngang và 1 px đứng, trên ô 64 px. Số đo vân hỗ trợ mắt, không tự đặt ngưỡng. Không đo bề rộng trên pixel tranh. Chưa vào B3b hay G7.

![Tối 960](toi.jpg)
![Sáng 1920](sang.jpg)
![Xám 960](xam.jpg)
"""
write(out/'soi.md',report)
add(key,art,'B3a','truot',dict(**meas,mat=opinion),'Không bo khối, không biên thẳng hay vân lặp, màu đất đá ≤1% cam, đọc đường và liền dung nham',proof)
add(key,art,'P3','truot',p3,'RGB nguyên và liên thông nham tối, sai phân theo hướng trên nhiều mảng, ảnh xám và hai nền',proof+[M/'p3_u9.py'])
add(key,art,'B3b','chua_kiem',dict(ly_do='B3a trượt'),'Chỉ dựng terrain thử sau B3a đạt',proof)
lesson(row)
ledger=read(L);seq=ledger[key]['U9'];assert turn==len(seq) and seq[-1]['ket_qua']=='da_ghi_truoc'
seq[-1].update(tep=rel(art,H),sha=sha(art),ket_qua='truot',cong='B1, M1, B2 và P3 trước lượt đạt. B3a trượt, B3b chưa kiểm',soi=opinion,bang_chung=rel(out/'soi.md',H))
save(L,ledger)
print(sha(L),sha(docs),sha(G))
