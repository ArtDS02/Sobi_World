from pathlib import Path
import json, statistics
from collections import Counter
D=Path(__file__).resolve().parents[1]
def read(p):
    return json.loads(p.read_text('utf8'))
b=read(D/'balance-80.json')
h=read(D/'challenge.json')
t=read(D/'trialBoss.json')
c=Path('content/adventure')
zones=read(c/'zones.json')['zones']
maps=read(c/'maps.json')['maps']
names={m['id']:m['nameVi'] for m in maps}
foes={e['id']:e['nameVi'] for e in read(c/'enemies.json')['enemies']}
assert b['N']==80 and b['coverage']==len(foes)==69 and not b['absent']
assert len(b['groups'])==sum(len(g['pool']) for m in maps for g in m['groups'])==1237
assert len({(x['map'],x['key']) for x in b['groups']})==578
assert len(h['outliers'])==20 and len(t)==8
def line(*args):
    return '| '+' | '.join(str(i) for i in args)+' |'
def pct(n):
    return str(n).replace('.',',')+'%'
def render(a):
    return '\n'.join(a)
def fmt(n):
    return str(round(n,1)).replace('.',',')
curve,parties,boss,money,checks,rift,detail=[],[],[],[],[],[],[]
for z in zones:
    name=z['nameVi']
    q=[v for v in b['rows'] if v['zone']==z['id']]
    assert len(q)==16 and all(v['level']<=30 for v in q)
    x=q[2]
    main=[x]+q[6:13]
    curve.append(line(name,x['tier'],' / '.join(str(v['level']) for v in q[:6:2]),*[pct(v['win']) for v in q[:6:2]],pct(q[3]['win']),x['reached'],fmt(x['rounds'])))
    parties.append(line(name,*[pct(v['win']) for v in main],pct(q[14]['win']),q[15]['tier']+' '+pct(q[15]['win'])))
    sim=next(f for f in t if f['zone']==z['id'])
    g=next(f for f in h['outliers'] if f['zone']==z['id'] and f['map']==z['maps'][-1])
    boss.append(line(name,foes[g['ids'][0]],g['results'][0]['wins'],g['results'][0]['timeout'],sim['win'],sim['timeout']))
    a=next(f for f in h['sweep'] if f['id']==z['id'])
    m=q[13]
    money.append(line(name,x['level'],x['need'],fmt(x['exp']),fmt(m['exp']),fmt(a['exp']),fmt(a['coins']),fmt(a['loot']),fmt(x['need']/a['exp'])))
    for mid in z['maps']+z.get('branches',[]):
        pools=[p for p in b['groups'] if p['map']==mid]
        worst=min(pools,key=lambda item:(item['wins'],-item['rounds']))
        pop=', '.join(foes[k]+(' ×'+str(n) if n>1 else '') for k,n in Counter(worst['ids']).items())
        detail.append(line(names[mid],x['level'],len(pools),worst['key'],pop,pct(worst['win']),fmt(worst['rounds'])))
for item in h['outliers']:
    if item['results'][0]['wins']>=40:continue
    checks.append(line(names[item['map']],item['id'],*[f["wins"] for f in item['results']],item['results'][0]['timeout']))
for level in [20,25,30]:
    a=[r for r in b['rifts'] if r['level']==level]
    f=[i['floor'] for i in a]
    rift.append(line(level,len(set(r['rule'] for r in a)),fmt(statistics.mean(f)),max(f),*[sum(v>=k for v in f) for k in [10,20,30]],fmt(statistics.mean(i['coins'] for i in a))))
total=b['battles']+sum(len(j['results']) for j in h['outliers'])*80+len(t)*80
text=f"""# Adventure · Cân bằng chiến đấu và tiến trình

**Khuyến nghị giữ bốn khu mới sau cờ dev.** Khác biệt lớn nhất nằm ở Thành Đèn Tắt. Tại cấp 29, đội chuẩn thua cả 80 chuyến nhưng đội thiên về độc thắng 74. Cần thử lại độ khó với người chơi sau khi chọn dải cấp cho hai khu cuối. Đợt này giữ nguyên thông số chiến đấu, vật phẩm, kinh tế và điều kiện mở khu.

## Đề xuất theo thứ tự ưu tiên

1. **Chốt dải cấp.** Thành Đèn Tắt và Thung Lũng Không Ngủ ghi 28–38, trần chiến binh là 30. Đã sửa Chơi thử để dùng cấp 29 ở hai khu này thay cho 33. Trận thắng nhanh cần hơn trần khu ít nhất 1 cấp. Cả bốn khu mới không thể dùng tính năng đó, kể cả với đội cấp 30. Đi nhanh sau khi thắng trùm có điều kiện riêng. Nếu giữ trần 30, cân nhắc cho phép thắng nhanh ở cấp trần khi đủ chênh lệch sức mạnh.
2. **Thử giảm sức chống chịu ở Thành Đèn Tắt trước khi tăng cấp người chơi.** Đội chuẩn còn người sống khi hết 40 vòng trong cả 80 trận riêng với Kẻ Nuốt Đèn. Cấp 30, RARE, ba tim vẫn 0/80. Đội G ở cấp 29 thắng 72/80 trận riêng. Hai hiệp sĩ ở Tháp Hải Đăng chỉ thua 3/80 trước đội G. Nên thử riêng từng thay đổi về lá chắn, hồi phục hoặc máu và đo lại đội ít sát thương.
3. **Kiểm tra nhịp tăng độ khó.** Cùng dùng đồ rare, Tàn Tích chỉ 5% qua cả tuyến ở cấp 17, Bờ Biển 72,5% ở cấp 19. Núi có 28,8% khi quét tuyến, 100% nếu chỉ đánh hai tinh anh và trùm. Đầm Sương có ba nhóm thường có thể bốc hai bóng ma vùng biển, tỷ lệ thắng với cặp này chỉ 20–28,8%. Nên xem lại nguồn quái của nhánh rừng trước tiên.
4. **Thử trực tiếp các trận phụ.** Hai nhánh Thung Lũng thường thua do hết vòng. Tổ Mây và hai nhánh Đảo Mai Rùa chủ yếu thua vì bị hạ. Tăng đồng loạt sát thương quái hoặc hạ toàn bộ chỉ số sẽ che mất hai nguyên nhân khác nhau.
5. **Xem lại nhịp tích lũy.** Dù cơ chế Đi nhanh ổn định, ở cấp 29 cần khoảng 15 chuyến để đủ XP cho cấp cuối nếu chỉ dùng Đi nhanh. Khe Nứt chưa có lần hạ ác mộng tầng 30 với đội chuẩn, cần thử thêm đội có tim, khẩu phần và lựa chọn chiêu thủ công.

## Tuyến chính

Mỗi ô tỷ lệ dùng 80 hạt giống cố định. Cột quét tuyến tính mọi nhóm thường, đột biến, tinh anh và trùm trên ba map chính, như phép đo đường dài của dự án. Người chơi có thể lách nhóm, quay lại bằng cổng hoặc đã hạ tinh anh từ chuyến trước. Cột chỉ canh cửa là phép thử nhẹ hơn, đánh tinh anh và trùm khi ở cấp giữa. Số tới trùm và vòng trung bình mỗi trận thuộc kịch bản quét tuyến ở cấp giữa.

| Khu | Đồ | Cấp đầu / giữa / cuối | Đầu | Giữa | Cuối | Chỉ canh cửa | Tới trùm /80 | Vòng |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
{render(curve)}

## Đội hình và trang bị

Đo ở cấp giữa. Cột A là đội chuẩn đỡ đòn, tấn công và hỗ trợ. B là bộ khởi đầu của công cụ mô phỏng. C là ba pháp sư, D là nước và sấm, E là ba hư không, F là tối và sáng, G là đội độc thiên nhiên. Xem tên và kỹ năng trong [mã mô phỏng](tool/balance.mts). Hai cột cuối thay trang bị của A.

| Khu | A | B | C | D | E | F | Ba tấn công | G | Không đồ | Đồ khác |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
{render(parties)}

Cả ba đội C, D và ba tấn công đều 0/80 ở cả tám tuyến. Đây là kết quả tích lũy hao hụt khi AI phải đánh liên tục mà không dùng vật phẩm. Với 80 lượt, mỗi trận thắng tương ứng 1,25 điểm phần trăm. Chênh lệch vài trận chưa đủ kết luận về sức mạnh lớp nhân vật.

## Đánh trùm riêng ở cấp giữa

Xuất phát đầy máu và năng lượng phép. Hai đội cùng gặp một tập 80 trận. Cột Chơi thử lấy đúng đội khởi tạo trong game qua trình duyệt, trang bị uncommon và cây kỹ năng ban đầu. Đội A dùng trang bị theo bảng tuyến, tự phân bổ điểm. Hết vòng là số trận thua ở vòng 40 khi còn đồng đội sống.

| Khu | Trùm | A thắng | A hết vòng | Chơi thử thắng | Chơi thử hết vòng |
| --- | --- | ---: | ---: | ---: | ---: |
{render(boss)}

## 14 phương án gặp quái dưới 50% khi đánh riêng

Số trận thắng trên 80. Cấp cao là mức cuối trong bảng tuyến. Cột RARE nâng độ hiếm chiến binh và cho ba tim ở cấp cao. Cột epic đổi trang bị ở cấp cao. B và G giữ cấp giữa. Cột cuối đếm số lần đội A cấp giữa thua do hết vòng.

| Map | Nhóm | A giữa | A cao | RARE | epic | B | G | Hết vòng |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
{render(checks)}

## Kinh nghiệm và tài nguyên

Chi phí 30 trên 100 thể lực mỗi chiến binh, hồi cơ bản 10 mỗi giờ, kiệt sức 1 giờ khi thua. Đầy thanh đi được ngay 3 chuyến, hồi từ 10 lên 30 mất 2 giờ. Mỗi chuyến tiếp theo cần thêm 3 giờ hồi cơ bản. Đi nhanh trả hệ số 70% cho nhóm có thể đánh lại, không rương hay trùm. Cột đồ là số đơn vị rơi kỳ vọng mỗi chuyến Đi nhanh. Cột lượt lấy XP cần cho cấp kế chia XP Đi nhanh trung bình từ 0 XP hiện tại.

| Khu | Cấp | XP cần | XP tuyến | XP đánh lại | XP đi nhanh | Xu đi nhanh | Đồ | Lượt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
{render(money)}

XP tuyến và đánh lại là thưởng thô của các trận thắng, kể cả chuyến dở dang. Thành viên bị hạ nhận nửa XP. Đánh lại dùng quái sau thanh tẩy và bỏ nhóm đã bị hạ vĩnh viễn. Chưa tính rương, nhiệm vụ, quà lần đầu, dùng vật phẩm hoặc mua bán. Tàn Tích và hai khu cấp thế giới 20 cho khoảng 0,3 đơn vị rơi mỗi lượt Đi nhanh so với 4,8–4,9 ở hai khu cấp thế giới 16. Nên so giá trị và độ hiếm từng vật phẩm trước khi chỉnh.

## Khe Nứt

Mỗi cấp chạy 80 ngày giả lập 0–79 với luật và hạt giống ngày của game. Đội A nhận điểm của ba trùm trước, cấp 20 dùng rare, 25 và 30 dùng epic. Nghỉ sau mỗi tầng theo luật game, dừng khi thua hoặc qua 50 tầng. Xu chưa cộng rương.

| Cấp | Số luật | Tầng thắng TB | Cao nhất | Qua 10 | Qua 20 | Qua 30 | Xu TB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
{render(rift)}

## 41 map và phương án khó nhất mỗi map

Kiểm đủ 578 nhóm, 1.237 phương án trong các bảng chọn quái và cả 69 loài. Thử riêng từng phương án kể cả nhóm ban đêm và trời mưa. Cột tỷ lệ tính riêng phương án khó nhất, không nhân trọng số xuất hiện. Đội A độc lập ở mỗi trận.

| Map | Cấp | Phương án | Nhóm | Đối thủ | Thắng | Vòng |
| --- | ---: | ---: | --- | --- | ---: | ---: |
{render(detail)}

## Phạm vi và cách tái lập

Tổng {format(total,',').replace(',','.')} trận gồm {format(b['battles'],',').replace(',','.')} trận khảo sát, 9.600 trận đối chiếu và 640 trận của đội Chơi thử. Dùng autoBattle của game, hiệu ứng nhóm, biến thể, cộng hưởng đội và cây kỹ năng tự phân điểm. Lượt đi giữ HP, MP, nộ, dùng suối mỗi map tối đa một lần khi dưới 55% máu hoặc gặp nhóm mạnh. Cấp, chỉ số và kỹ năng cố định trong chuyến. Điểm SP cộng theo các khu bắt buộc đã qua, giả định cùng ba chiến binh hạ những trùm đó. Đội cơ sở COMMON, không tim. Chưa mô phỏng lựa chọn đường thực tế, phản ứng người chơi, tăng kỹ năng giữa chuyến, phước lành, đồ dùng, hay toàn bộ chuỗi tiến trình từ save mới.

Chạy từ gốc repo. Đặt biến PowerShell $p trỏ tới thư mục đợt 15. Phép thử trình duyệt cần máy chủ QA cục bộ cổng 5193 như [hồ sơ hiệu năng](NGHIEM-THU.md). Tệp kết quả được ghi ngay trong thư mục đợt đo.

    node --import tsx "$p/tool/balance.mts" 80
    node --import tsx "$p/tool/challenge.mts" 80
    node "$p/tool/trialBoss.mjs"
    python -B "$p/tool/balanceReport.py"

Dữ liệu gồm [lượt đi và từng nhóm](balance-80.json), [đối chiếu đội hình và Đi nhanh](challenge.json), [đội Chơi thử](trialBoss.json).
"""
(D/'CAN-BANG.md').write_bytes(text.encode())
print(total,len(detail),len(checks))
