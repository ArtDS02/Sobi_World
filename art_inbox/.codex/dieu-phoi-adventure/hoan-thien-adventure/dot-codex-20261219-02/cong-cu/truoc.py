from lot import *
k=sys.argv[1];key='B/'+k;root=N/'map'/k
p=read(root/'prompt.json');v=read(root/'do.json');m=read(root/'vat-lieu.json')
assert v['ok'] and not m['khac'] and sha(source(k))==v['sha'] and sha(root/'sau.png')==v['sau']
assert [sha(Path(x)) for x in p['referenced_image_paths']]==p['sha'] and m['sha']==p['sha'][0]
assert not any(s in p['prompt'] for s in ['in place','strict segmentation','EXACTLY aligned'])
assert git('-C',str(w),'status','--porcelain')=='' and git('rev-parse','HEAD').startswith('db6cc55a')
z=read(L);item=z[key];assert not item['moi'] and item['con']>0
lan=item['luot']+1;assert lan==(2 if 'foot' in k else 3)
dest=root/'goc'/f'U82-{lan}.png';dest.parent.mkdir(exist_ok=True);assert not dest.exists()
change='Chuyển hướng dẫn sang vật liệu theo DE-XUAT §3, kèm hình học G4. Chủ xác nhận ngày 19/12 cho thay cả câu tô đè bằng mô tả bố cục theo vật liệu, giữ nguyên mọi mục tiêu khác ở cả ba ca.'
gap=min(x[4]-x[3] for x in v['lat']);assert gap>=.3
write(root/'BRIEF.md',f"""# {l[key]['ten']} · {key} · thử {lan}/3
{change} [Hai prompt và thứ tự nguồn](prompt.json). Đầu ra {dest.name}. imagegen tích hợp.
## Đối chiếu trước lượt
- [x] LESSONS §0 và §6 đối chiếu lỗi A1, §1 một tranh liền, viền tự nhiên, bảo toàn lối, không tô đè, ảnh 1 không lưới, chú giải hoặc vật đứng. Giữ chi tiết địa chất, loại chữ, vật và bóng rời.
- [x] §2–3 tách vật ghép sau, đo lại điểm đặt và tone trên nền đích. §4 hướng sáng trên trái. §5, §6b và §7 giữ các kiểm cỡ thật, mật độ, góc, va chạm và cảnh thật cho sau lượt và G7.
- [x] STANDARD §1.1–1.7, §1.9–11 giữ camera, dữ liệu, tầng, tỷ lệ, không đổi game hoặc save. §1.8 và §2 art nguyên bản, đọc rõ bề mặt. §1.12 bản đồ kề theo C23, ảnh 5 chỉ ghép mép tạm, Đầm cũ chưa duyệt.
- [x] §3 giữ vị trí cửa và khoảng trống, nước, mốc, điểm đặt sau. §4 và §6 kiểm N1–16 sau lượt, tách ngoại tuyến và trong game. §5 và §7 chỉ thị §1A, thử lẻ, không nhân lô khi chưa qua M5 và CP3.
- [x] M2 [ảnh 1](vat-lieu.png) theo trung vị vật liệu, [giải ngược](vat-lieu.json) 0 px khác. Các cửa theo biên mở. Dấu địa hình bổ sung {m['moc']}. Vịnh theo đúng A1, cát ở điểm kích hoạt, vách đầu tiên phía nam mới là chỗ lõm. Chờ CP3.
- [x] M3 [đo](do.json) {len(v['lat'])} lát, dư tối thiểu {gap} ô. Bãi bổ sung {len(m['ao'])} lát ao. C20–C24, atlas và thin5 chính. Không đổi ô terrain.
## Loại sau lượt
Đo 24 hàng cửa và mọi lát sau trừ 2 px, 4,5 chính và 4 phụ. Núi kiểm cam/ô liu ≤1%, hai rạch nham, chênh bắc ≤29, khối và vân theo đề xuất §5. Bãi kiểm ao, cửa, dốc, vân và hàng 12. Vịnh kiểm túi phụ, lõm và mép bắc. Lệch quá một ô hoặc thiếu kiểm thì không nhận.
""")
g=read(K)
for j,res in enumerate([change,m['khac'],gap],1):
 g.append(gate(key,rel(root/'vat-lieu.png'),'M'+str(j),'dat',res,['LESSONS và STANDARD theo phiếu','giải mã 0 px và đủ dấu','dư ≥0,3 ô'][j-1],[rel(root/x) for x in ('BRIEF.md','vat-lieu.json','do.json','prompt.json')]))
save(K,g)
item['luot']=lan;item['con']-=1
item['moi'].append(dict(id=key,lan=lan,brief=rel(root/'BRIEF.md',H),nguon=dict(zip(p['referenced_image_paths'],p['sha'])),doi=change,tep=rel(dest,H),ket_qua='đã dành, không gửi lại',cong='M1–3 trước lượt đạt'))
save(L,z);state('G5 · '+key+' lần '+str(lan),'Kiểm đầu ra rồi chuyển ca',updates={key:('đang làm',rel(root/'BRIEF.md',H))})