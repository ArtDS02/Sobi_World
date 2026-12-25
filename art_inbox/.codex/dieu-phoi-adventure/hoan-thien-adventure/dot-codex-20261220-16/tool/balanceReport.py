from pathlib import Path
import json,statistics
D=Path(__file__).resolve().parents[1]
P=D.parent/'dot-codex-20261220-15'
def read(f):
    return json.loads(f.read_text('utf8'))
old,now=[read(p/'balance-80.json') for p in [P,D]]
oldC,newC=[read(p/'challenge.json') for p in [P,D]]
oldT,newT=[read(p/'trialBoss.json') for p in [P,D]]
c=Path('content/adventure')
zones=read(c/'zones.json')['zones']
names={m['id']:m['nameVi'] for m in read(c/'maps.json')['maps']}
foes={e['id']:e['nameVi'] for e in read(c/'enemies.json')['enemies']}
def match(d,id,key='zone'):
    return next(v for v in d if v[key]==id)
def pct(n):
    return str(n).replace('.',',')+'%'
def join(items):
    return '\n'.join(items)
def pair(a,b):
    return f'{a} → {b}'
def line(*values):
    return '| '+' | '.join(str(v) for v in values)+' |'
assert len(old['groups'])==len(now['groups'])==1237 and len(now['rows'])==128
assert len(set(x['map'] for x in now['groups']))==41
assert len(set((x['map'],x['key']) for x in now['groups']))==578
assert now['coverage']==69 and not now['absent']
for a,b in zip(old['groups'],now['groups']):
    assert (a['map'],a['key'])==(b['map'],b['key'])
assert len(oldT)==len(newT)==8
assert now['N']==old['N']==80 and len(now['rifts'])==240
assert all(x['level']<=30 for x in now['rows'])
curve,teams,quick,difficult,trial,maps,rift=[],[],[],[],[],[],[]
for z in zones:
    id=z['id']
    a,b=[[row for row in data['rows'] if row['zone']==id] for data in (old,now)]
    name=z['nameVi']
    assert len(a)==len(b)==16
    for x,y in zip(a,b):
        assert all(x[k]==y[k] for k in ('tier','mode','name','level','sp'))
    curve.append(line(name,b[2]['tier'],' / '.join(str(b[i]['level']) for i in (0,2,4)),*[pair(pct(a[i]['win']),pct(b[i]['win'])) for i in (0,2,4)],b[2]['reached'],b[2]['rounds']))
    teams.append(line(name,*[pct(b[i]['win']) for i in (2,6,7,8,9,10,11,12)],pct(b[14]['win']),b[15]['tier']+' '+pct(b[15]['win'])))
    before,after=[match(d['sweep'],id,'id') for d in [oldC,newC]]
    quick.append(line(name,pair(a[2]['exp'],b[2]['exp']),pair(before['exp'],after['exp']),pair(before['coins'],after['coins']),pair(before['loot'],after['loot']),'Có' if after['quickAtCap'] else 'Không'))
    s,t=match(oldT,id),match(newT,id)
    assert s['team']==t['team'] and s['level']==t['level']
    trial.append(line(names[t['map']],t['level'],pair(s['win'],t['win']),pair(s['timeout'],t['timeout']),round(t['rounds'],1)))
    for mid in z['maps']+z.get('branches',[]):
        pools=[q for q in now['groups'] if q['map']==mid]
        worst=min(pools,key=lambda q:(q['wins'],-q['rounds']))
        maps.append(line(names[mid],len(pools),worst['key'],', '.join(foes[e] for e in worst['ids']),pct(worst['win']),worst['rounds']))
for x,y in zip(old['groups'],now['groups']):
    if x['win']>=50 and y['win']>=50 and x['kind']!='boss':continue
    def timeouts(data,row):
        q=next((v for v in data['outliers'] if v['id']==row['key'] and v['ids']==row['ids']),None)
        return q['results'][0]['timeout'] if q else '—'
    difficult.append(line(names[x['map']],x['key'],pair(x['wins'],y['wins']),pair(timeouts(oldC,x),timeouts(newC,y)),pair(x['rounds'],y['rounds'])))
for l in [20,25,30]:
    a,b=[[v['floor'] for v in data['rifts'] if v['level']==l] for data in [old,now]]
    rift.append(line(l,pair(round(statistics.mean(a),1),round(statistics.mean(b),1)),pair(max(a),max(b)),*[pair(sum(v>=k for v in a),sum(v>=k for v in b)) for k in [10,20,30]]))
total=now['battles']+sum(len(j['results']) for j in newC['outliers'])*80+640
low=sum(q['win']<50 for q in now['groups'])
print('total',total,'low',low,'N',now['battles'],'challenge',len(newC['outliers']))
print(join(curve),join(quick),join(difficult),join(rift),sep='\n')
assert total==333436 and len(difficult)==20 and low==0
first=read(D/'pass1-challenge.json')
refined=[]
for key in ['g_l5_boss','g_t4_boss','g_v4_boss','g_v5_boss']:
    a,b=[match(q['outliers'],key,'id') for q in [first,newC]]
    x,y=a['results'][0],b['results'][0]
    refined.append(line(names[b['map']],key,pair(x['wins'],y['wins']),pair(x['timeout'],y['timeout']),pair(x['rounds'],y['rounds'])))
text=f"""# Adventure · Điều chỉnh cân bằng sau cờ dev

So với [c9e47269](../dot-codex-20261220-15/CAN-BANG.md). Tất cả tỷ lệ trong báo cáo dùng AI chiến đấu, không đại diện cho tỷ lệ thắng của người chơi. Mỗi trường hợp dùng cùng 80 hạt giống ở hai phiên bản. Mũi tên chỉ thay đổi từ mốc cũ sang mốc mới.

## Kết luận

- Tàn Tích Cổ từ 4 lên 35 chuyến thắng ở cấp 17 với đồ rare. Cấp 22 từ 16 lên 53. Đội mặc định Chơi thử ở cấp 17 vẫn khó hạ trùm, 2/80 trận riêng. Đội có kỹ năng và đồ rare trong phép đo chính thắng 58/80 trận riêng.
- Thành Đèn Tắt từ 0 lên 47 chuyến thắng ở cấp 29. Gặp riêng Kẻ Nuốt Đèn, số trận hết 40 vòng với đồng đội còn sống giảm từ 80 xuống 2. Tỷ lệ đi cả tuyến ở cấp 28 cao hơn 29 và 30 với đội chuẩn. Quyết định tự động chọn chiêu, đội hình và thứ tự hành động có thể làm đường cong không đơn điệu. Chưa xác định nguyên nhân riêng cho chênh lệch này.
- Giảm từ 14 xuống {low} phương án gặp quái có tỷ lệ thắng dưới 50% khi đánh riêng ở cấp giữa. 50% là mốc sàng lọc của đợt trước. Một số trận riêng lên 80/80, cần thử tay để xem độ thử thách khi còn đủ tài nguyên. Các đội thiếu hồi phục vẫn rất khó quét sạch ba map liên tục.
- Chưa đề xuất mở cho người chơi. Cần thử tay Điện Phong Ấn bằng đội thật và so lại độ khó hai khu cuối. Giữ Khe Nứt là thử thách cuối game theo [quyết định 039](../../../../../docs/decisions/039-adventure-engagement.md). Tầng 30 vốn hướng tới chơi tay, chuẩn bị vật phẩm và cộng hưởng.

## Điều chỉnh

1. Giới hạn dải cấp Thành Đèn Tắt và Thung Lũng Không Ngủ ở 28–30 trong thế giới thử. Khu có cấp cuối bằng trần cho phép kiểm tra thắng nhanh ngay ở cấp trần. Vẫn bắt buộc đủ chênh lệch sức mạnh, nhóm thường, không biến thể, không áp dụng cho trùm. Giới hạn chiến binh vẫn là 30.
2. Tàn Tích giảm máu và sức tấn công của bốn loại địch, nhóm thường tối đa hai thành viên, bỏ cặp hồi máu trùng loài và giảm địch trùng trước trùm. Đổi hộ tống của Hộ Pháp sang tượng lửa. Giữ nguyên vị trí, số nhóm, con đầu đàn và trọng số bốc thăm. Cái giá của việc giảm số địch là giảm thưởng Đi nhanh ở Tàn Tích, đã đo trong bảng kinh tế.
3. Kẻ Nuốt Đèn, hiệp sĩ và Chimera vùng đèn dùng Vỏ Sắt thay cho chiêu hồi 30% máu kèm giải hiệu ứng. Bướm hộ tống vẫn có thể hồi máu. Thay thành viên thứ hai ở các cặp trùng gây khó bằng quái địa phương. Năm trùm phụ dùng mức tha hóa 3 thay cho 4. Cơ chế chuyển pha của trùm vẫn giữ nguyên.
4. [Cấu hình bản thử](../../../../../src/areas/adventure/logic/config/reviewBalance.ts) chỉ chạy khi đã chọn thế giới thử. Không đổi tệp quái và bản đồ đóng gói, phiên bản save, chỉ số người chơi hay hệ số thưởng. Màn chơi thường vẫn có 18 map, 4 khu và 33 loài.

## Đường chính

Đội chuẩn là Thiết Giáp đỡ đòn, Hỏa Giải tấn công, Nam Hải hỗ trợ, COMMON, 0 tim. Cây kỹ năng tự phân điểm theo cấp và số trùm tiên quyết. Cột đầu, giữa và cuối đo đánh hết nhóm chính trên ba map, mang theo máu, MP và nộ, dùng tối đa một suối mỗi map. Hai cột sau là số lần đến trùm trên 80 chuyến và số vòng trung bình mỗi trận ở cấp giữa sau chỉnh.

| Khu | Đồ | Ba cấp | Đầu | Giữa | Cuối | Tới trùm | Vòng |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
{join(curve)}

## Đội hình ở cấp giữa sau chỉnh

A là đội chuẩn, B là đội khởi đầu của công cụ, C ba pháp sư, D nước và sấm, E ba hư không, F tối và sáng, G ba tấn công, H độc thiên nhiên. Hai cột cuối thay trang bị của A. Không dùng thuốc, phước lành hay khẩu phần. Chưa mô phỏng mua bán, lách quái, mở cổng giữa chuyến và lựa chọn chiêu thủ công.

| Khu | A | B | C | D | E | F | G | H | Không đồ | Đồ khác |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
{join(teams)}

## Đội mặc định của Chơi thử

Thử trùm riêng bằng đội lấy từ trialWorld trong trình duyệt. Giữ nguyên đội và đồ uncommon để so sánh công bằng. Trong [thử trang bị ở Tàn Tích](trialTiers.json), ngay cả với đồ epic và phân 38 điểm kỹ năng, đội này thắng 21/80. [Thử năm loại hộ tống](escorts.json) không cho thấy phương án khác cải thiện kết quả của đội này. Không tăng cấp hoặc cho sẵn trang bị tốt hơn để nâng điểm so sánh.

| Map | Cấp | Thắng /80 | Hết vòng /80 | Vòng sau |
| --- | ---: | ---: | ---: | ---: |
{join(trial)}

## Đánh riêng trùm và 14 phương án khó

Mỗi lần bắt đầu đầy máu và MP. Hết vòng tính khi thua ở vòng 40 mà vẫn còn đồng đội sống.

| Map | Nhóm | Thắng /80 | Hết vòng /80 | Vòng trung bình |
| --- | --- | ---: | ---: | ---: |
{join(difficult)}

### Điều chỉnh lần hai

Sau lần đầu, bốn nhóm phụ còn nhiều trận hết vòng. Bảng dưới so từ sau lần đầu tới sau lần hai. Thay đổi chỉ liên quan bốn nhóm tùy chọn, không tham gia đường chính, Đi nhanh hay Khe Nứt. Đã tính lại cả 80 hạt giống mỗi nhóm và toàn bộ ma trận đối chiếu.

| Map | Nhóm | Thắng /80 | Hết vòng /80 | Vòng trung bình |
| --- | --- | ---: | ---: | ---: |
{join(refined)}

## Kinh tế

XP tuyến là phần thưởng chiến đấu thô mỗi chuyến ở cấp giữa, kể cả đường đi dở dang. Bỏ qua quà lần đầu và rương. Đi nhanh sau khi đã qua khu trả 70% theo luật sẵn có, đồ là số đơn vị rơi kỳ vọng. Cột cuối thử thắng nhanh với nhóm thường đầu tiên, đội chuẩn cấp 30 đồ epic, không biến thể. Kết quả không bảo đảm cho mọi nhóm.

| Khu | XP tuyến | XP đi nhanh | Xu đi nhanh | Đồ đi nhanh | Thắng nhanh |
| --- | ---: | ---: | ---: | ---: | --- |
{join(quick)}

## Khe Nứt

80 ngày với cùng luật theo ngày, cấp 20 đồ rare, cấp 25 và 30 đồ epic. Không sửa công thức tầng hay phần thưởng, các quái Tàn Tích dùng chỉ số mới trong thế giới thử. Tầng 30 chưa có lượt tự động thắng.

| Cấp | Tầng thắng trung bình | Cao nhất | Qua 10 | Qua 20 | Qua 30 |
| --- | ---: | ---: | ---: | ---: | ---: |
{join(rift)}

## Phương án khó nhất ở từng map

| Map | Số phương án | Nhóm | Đối thủ | Thắng | Vòng |
| --- | ---: | --- | --- | ---: | ---: |
{join(maps)}

## Kiểm tra lại

Tập kết quả cuối gồm 333.436 trận, gồm 323.196 trận trên đường đi, nhóm riêng và Khe Nứt, 9.600 trận đổi cấu hình và 640 trận từ đội thật của Chơi thử. Không cộng lần sàng lọc, số liệu bị thay thế hoặc các thử nghiệm trang bị riêng. [Lượt đi](balance-80.json), [đối chiếu](challenge.json), [đội Chơi thử](trialBoss.json). Dữ liệu trung gian [lần đầu](pass1-balance-80.json) và [đối chiếu đầu](pass1-challenge.json). Chạy lại toàn bộ trên bản cuối gồm các lệnh sau, ở gốc repo với $p trỏ tới thư mục đợt 16 và máy chủ QA 5193 đang chạy.

    node --import tsx "$p/tool/balance.mts" 80
    node --import tsx "$p/tool/challenge.mts" 80
    node "$p/tool/trialBoss.mjs"
    python -B "$p/tool/balanceReport.py"
"""
(D/'CAN-BANG.md').write_bytes(text.encode())
