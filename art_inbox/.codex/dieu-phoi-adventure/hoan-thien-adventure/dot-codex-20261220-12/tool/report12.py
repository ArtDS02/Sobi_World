"""Summarise the five real-render samples from each host without dropping slow frames."""
from pathlib import Path
from collections import Counter
import json
import statistics

root = Path(__file__).resolve().parents[1]
prev = root.parent / "dot-codex-20261220-11"
web = root.parent / "dot-codex-20261220-09"
catalog = root.parent / "dot-codex-20261220-10/catalog.json"

def read(p):
    return json.loads(p.read_text(encoding="utf8"))

def save(p, obj):
    p.write_bytes((json.dumps(obj, ensure_ascii=False, indent=2)+"\n").encode())

def fmt(values):
    return " / ".join(str(v) for v in values)

def link(info):
    return f'[{info["name"]}](http://localhost:5175/admin.html#/adventure-review/maps/{info["id"]})'

data = read(catalog)
maps = {m["id"]:m for m in data["maps"]}
prior = set(read(root/"baseline.json"))
assert len(prior)==28 and len(maps)==41
points = {mid:read(web/mid/"web/points.json") for mid in maps}
assert sum(len(q) for q in points.values())==1347
results = {mid:{} for mid in maps}
misses, rounds, comparisons, traces = [], [], [], []
modes = {"browser":"Edge","electron":"Electron"}
peakLoad=0
for mode,label in modes.items():
    for run in range(1,6):
        file=f"frames-{mode}-high-{run}.json"
        source = read(root/file)
        assert source["gpu"]=="high" and source["run"]==mode and "RTX 3050" in source["adapter"]
        assert source["power"]=="Online" and 0<source["loop"]<=3
        assert len(source["rows"])==41 and {x["id"] for x in source["rows"]}==set(maps)
        stats=[]
        for x in source["rows"]:
            mid=x["id"]
            assert x["view"]==[1600,900] and x["fpsLimit"]==165 and not x["diorama"] and x["mini"]>1
            assert [t["name"] for t in x["tests"]]==[t["name"] for t in points[mid]]
            assert len(x["rows"])==1 and len(x["rows"][0])==len(x["tests"])==len(x["markers"])
            measured=x["rows"][0]
            slow=below=failed=0
            for i,(p,v) in enumerate(zip(x["tests"],measured)):
                assert 0<v[4]<=120 and min(v)>0, (file,mid,p,v)
                peak=max(v[1],v[3])
                low=min(v[0],v[2])
                slow+=peak>25
                below+=low<60
                if peak>25 or low<60:
                    failed+=1
                    misses.append(dict(mode=mode,id=mid,run=run,point=p["name"],x=p["x"]//40,y=p["y"]//40,
                        peak=peak,low=low,walking=v[3]>v[1],sample=i,frame=v))
            item=dict(slow=slow,below=below,failed=failed,peak=max(max(v[1],v[3]) for v in measured),
                      low=min(min(v[0],v[2]) for v in measured),ms=x["ms"])
            peakLoad=max(peakLoad,x["ms"])
            stats.append(item)
            results[mid].setdefault(mode,[]).append(item)
        rounds.append(f'| [{label} {run}]({file}) | {source["loop"]} | {min(z["low"] for z in stats)} | {max(z["peak"] for z in stats)} | {sum(z["slow"] for z in stats)} | {sum(z["below"] for z in stats)} | {sum(z["failed"]==0 for z in stats)} |')
    checked = set()
    for t in read(root/f"trace-{mode}.json"):
        mid = t["id"]
        name = t["p"]["name"]
        assert t["map"]==mid and t["traceFrames"]>0 and t["samples"][1]["maxMove"]>0
        for i in t["indices"]:
            checked.add((mid,name,i))
        stand,walk=t["samples"]
        traces.append(f'| {maps[mid]["name"]} | {label} | {name} | {fmt(t["indices"])} | {stand["fps"]} | {stand["peak"]} | {walk["fps"]} | {walk["peak"]} |')
    assert checked=={(q["id"],q["point"],q["run"]) for q in misses if q["mode"]==mode}
fail={q["id"] for q in misses}
old_hit=prior&fail
later=fail-prior
counts=Counter(q["mode"] for q in misses)
hosts={m:{q["id"] for q in misses if q["mode"]==m} for m in modes}
table,details=[],[]
for mid,m in maps.items():
    cells=[]
    m["notes"]=[n for n in m["notes"] if not n.startswith(("Có khung trên 25 ms","Có mẫu dưới 60 FPS","Đo khung Phaser"))]
    for idx,(mode,title) in enumerate(modes.items()):
        samples=results[mid][mode]
        peaks=[z["peak"] for z in samples]
        lows=[z["low"] for z in samples]
        bad=sum(z["failed"] for z in samples)
        status="Chưa đạt" if bad else "Đạt trên RTX 3050"
        m["checks"][12+idx]=(f'{status} · {title} · {len(points[mid])} điểm × 5 phiên · khung Phaser chậm nhất {fmt(peaks)} ms · '
            f'FPS thấp nhất {fmt(lows)} · {bad} mẫu không đạt · chưa đo RTX 2060 và GPU tích hợp')
        cells.append(f'{min(lows)} / {max(peaks)}')
        details.append(f'| {m["name"]} | {title} | {fmt(lows)} | {fmt(peaks)} | {bad} |')
    if mid in fail:
        worst=max((q for q in misses if q["id"]==mid),key=lambda q:q["peak"])
        name=worst["point"]
        m["notes"].append(f'Đo khung Phaser · {name} · ô ({worst["x"]}, {worst["y"]}) · {modes[worst["mode"]]} · {worst["peak"]} ms. Xem N13 và N14.')
    label=("Vẫn có" if mid in prior else "Mới ghi nhận") if mid in fail else ("Hết cờ" if mid in prior else "Giữ đạt")
    table.append(f'| {link(m)} | {len(points[mid])} | {cells[0]} | {cells[1]} | {label} |')
for q in sorted(misses,key=lambda a:-a["peak"]):
    move="đi" if q["walking"] else "đứng"
    comparisons.append(f'| {link(maps[q["id"]])} | {modes[q["mode"]]} {q["run"]} | {q["point"]} | {q["x"]}, {q["y"]} | {move} | {q["peak"]} | {q["low"]} |')
print("fails",len(fail),"old",len(old_hit),"new",len(later),"peakLoad",peakLoad)
print(counts,[(mode,len(hosts[mode]))for mode in modes])
print("trace",len(traces))
print("leaders",Counter((q["id"] for q in misses)).most_common(6))
print("low",sum(q["low"]<60 for q in misses))
print("worst",comparisons[:3])
ret = {m:read(root/f'trace-{m}.json') for m in modes}
repeat = [(m,t) for m in modes for t in ret[m] if any(s["peak"]>25 or s["fps"]<60 for s in t["samples"])]
summary=dict(checked=len(maps),prior=len(prior),passed=41-len(fail),resolved=sorted(prior-fail),
             remaining=sorted(old_hit),new=sorted(later),misses=misses,perMap=results)
save(root/"summary.json",summary)
nl="\n"
def names(ids):
    return ", ".join(m["name"] for k,m in maps.items() if k in ids) or "không"
extra = [f'{maps[t["id"]]["name"]} ({modes[m]}, {t["p"]["name"]})' for m,t in repeat]
cold = []
for i in range(1,6):
    file=f"cold-electron-high-{i}.json"
    entry=read(root/file)
    assert entry["power"]=="Online" and entry["loop"]<=3 and "RTX 3050" in entry["adapter"]
    x,=entry["rows"]
    assert x["id"]=="map_mountain_foot" and len(x["rows"][0])==len(points[x["id"]]) and all(q[4]>0 for q in x["rows"][0])
    v=x["rows"][0]
    cold.append(f'| [Electron {i}]({file}) | {entry["loop"]} | {min(min(q[0],q[2]) for q in v)} | {max(max(q[1],q[3]) for q in v)} | {sum(max(q[1],q[3])>25 for q in v)} |')
report=f"""# Adventure · N13–N14 trên RTX 3050

Từ `46203faf`, nhánh `ui-popup-standard`. Xem [kết quả trước](../dot-codex-20261220-11/NGHIEM-THU.md) và [28 map có cờ ban đầu](baseline.json). Chạy `npm run admin`, mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps), chọn **Chơi thử**.

## Kết quả

- {41-len(fail)}/41 map đạt cả hai ngưỡng trong cả 10 phiên trên RTX 3050. Edge đạt {41-len(hosts["browser"])}/41 và Electron đạt {41-len(hosts["electron"])}/41.
- Trong 28 map ban đầu, {len(prior-fail)} map hết cờ. Còn {len(old_hit)} map gồm {names(old_hit)}.
- Có {len(later)} map ngoài danh sách cũ ghi nhận mẫu chậm trong lần đo này. Danh sách gồm {names(later)}.
- {len(misses)}/13.470 mẫu không đạt, gồm {counts["browser"]} trên Edge và {counts["electron"]} trên Electron. Có {sum(q["low"]<60 for q in misses)} mẫu dưới 60 FPS ở ít nhất một tư thế. Đỉnh dựng khi đo {peakLoad} ms. Phép kiểm rời map 6 lần thuộc N15 đợt trước.
- Kết luận chỉ áp dụng cho cấu hình chủ dự án yêu cầu lần này. Chưa xác nhận RTX 2060 hoặc GPU tích hợp theo chuẩn gốc. Các mẫu dài hơn ở phần trace không thay thế bất kỳ kết quả nào của năm lượt. [Số liệu tổng hợp](summary.json).

## Thay đổi trong chế độ duyệt

- Gộp các ô cùng màu trên bản đồ nhỏ theo từng dải ngang rồi nối dọc khi cùng vị trí, màu và độ dài. Giữ nguyên viền lưới, vùng chưa khám phá, biểu tượng và vị trí đội. Có kiểm thử giải ngược về từng ô.
- Tái sử dụng dữ liệu cảnh theo phiên bản trạng thái thế giới. Cập nhật thời gian và tạm dừng ở mỗi khung. Tính lại khi đổi trạng thái, khu, mưa hoặc ánh sáng.
- Chỉ phiên `adventureReview` sử dụng bộ hẹn giờ Phaser, mục tiêu 165 FPS. Bản thường giữ cấu hình mặc định. Bài thử trước đó với cửa sổ không giới hạn tạo hàng nghìn lượt gọi mỗi giây. [Đo Edge](points-browser-high-1.json) và [đo Electron](points-electron-high-1.json) khi mới gộp ô và dùng lại dữ liệu còn 26 và 7 mẫu trên 25 ms. [Thử giới hạn 240 FPS](cap240.json) còn 14 mẫu trên 25 ms sau 9 map nên đã dừng phương án này.
- Bản đo cũ dùng nhịp requestAnimationFrame. Bản này dùng sự kiện postrender của Phaser và thời gian thực tế performance.now. Thay đổi cách đo cùng lúc với cách chạy game nên không quy toàn bộ chênh lệch cho một sửa đổi.

## Phép đo

Windows, nguồn điện Online, RTX 3050 với ANGLE Direct3D 11, `ANIM_GPU=high`, khung 1600 × 900. Mỗi môi trường chạy 5 tiến trình riêng, lần lượt đi qua 41 map trong thế giới thử ở bộ nhớ. Kiểm thời gian CPU trước khi chạy. Nếu vượt 3 giây thì dừng lượt. Cửa sổ Edge headless, Electron ẩn dùng thư mục tạm. Tắt giới hạn khung và VSync của trình duyệt như đợt trước. Chỉ đếm khung game vẽ xong, không ước lượng tốc độ màn hình vật lý.

Mỗi lượt có 1.347 điểm. Đặt đội tại ô hợp lệ gần điểm nhất, tránh đi vào cổng. Sau khi nạp mặt nạ và ổn định 2 khung, đo 12 khoảng khung đứng rồi 12 khoảng khi bắt đầu đi, gồm khung nhận lệnh. Mọi mẫu phải có độ dời. Ngưỡng từng tư thế ≥ 60 FPS và khung chậm nhất ≤ 25 ms. Nếu một tư thế vi phạm thì giữ cờ ở map đó. Trong JSON mỗi mẫu lần lượt ghi FPS đứng, ms đỉnh đứng, FPS đi, ms đỉnh đi và độ dời px. Không dùng trung bình giữa phiên để xóa cờ.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Map đạt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
{nl.join(rounds)}

## 41 map

Mỗi ô theo môi trường ghi FPS thấp nhất / thời gian khung chậm nhất (ms) trên mọi lượt. Nhãn so với đợt trước.

| Map | Điểm | N13 Edge | N14 Electron | Cờ trên RTX 3050 |
| --- | ---: | ---: | ---: | --- |
{nl.join(table)}

## Các mẫu chưa đạt

Ô tính từ 0 ở góc trái trên. Cột thao tác chỉ tư thế có khung chậm nhất.

| Map | Phiên | Điểm | Ô x, y | Thao tác | Đỉnh (ms) | FPS thấp nhất |
| --- | --- | --- | --- | --- | ---: | ---: |
{nl.join(comparisons)}

## Trace đo riêng

Đã chạy lại {len(traces)} tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](trace-browser.json) và [Electron](trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại còn {len(extra)} tổ hợp chưa đạt. {", ".join(extra) if extra else "Không có điểm nào lặp lại lỗi trong cửa sổ trace"}.

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
{nl.join(traces)}

### Chân Núi khi mở riêng

Khi đo lại điểm `cover_m1_a` bằng Electron, khung đứng 94,1 ms trùng với 87,3 ms V8 thu gom bộ nhớ trên luồng chính (`MajorGC`, khung 123 trong [trace](trace-electron.json)). Sự kiện lồng nhau không được cộng dồn. Đây là bằng chứng cho riêng khoảng trễ đó. Chưa có căn cứ gán 24 mẫu khác cùng nguyên nhân.

[Hồ sơ cấp phát](memory.json) là phép lấy mẫu riêng qua CDP trong 7 giây đứng ở mỗi map, tính cả bộ nhớ đã được thu hồi. Ở Chân Núi và Vịnh Đắm Tàu, hàm gửi sprite cho WebGL của Phaser (`batchSprite`) đứng đầu về số byte ước tính, tiếp theo là sắp xếp theo độ sâu. Các trị số này không phải dung lượng rò rỉ. Không ép thu gom bộ nhớ hay tắt hiệu ứng khi đo.

Kiểm chứng bổ sung bằng cách mở thẳng Chân Núi trong năm tiến trình Electron mới, đo đủ 36 điểm mỗi lần. Các lượt này không đi qua bản đồ khác. Lượt 1, 3 và 5 có khung trên 25 ms lần lượt ở lối đông, toàn cảnh và điểm xuất phát. Điểm cover_m1_a không lặp lại lỗi trong năm lượt mở riêng. Vẫn giữ cờ Chân Núi.

| Phiên | CPU (s) | FPS nhỏ nhất | Đỉnh (ms) | Mẫu > 25 ms |
| --- | ---: | ---: | ---: | ---: |
{nl.join(cold)}

## Kiểm tra kỹ thuật

- Mốc mã `8b077135`. `npm run check` đạt, gồm kiểm kiến trúc, tài nguyên và 2.916 kiểm thử trong 239 tệp. Dùng bản sao danh sách tệp Git và thay đổi đã kiểm trước commit để tách hook Modernize ngoài Git của thư mục làm việc. Giữ nguyên quy tắc lint và hook.
- `npm run assets:release` đạt. Hai bài E2E Adventure trên bản đóng gói đạt với dữ liệu giả lập ở thư mục tạm. Giữ nguyên dữ liệu và phiếu duyệt của chủ dự án.

## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
{nl.join(details)}

## Chạy lại

Chạy trên PowerShell từ gốc repo. Các lệnh sẽ ghi lại kết quả vào thư mục đợt này. Dữ liệu của lượt đã nghiệm thu nằm trong Git. Khởi động máy chủ cục bộ ở cửa sổ thứ nhất.

```powershell
$h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
node --experimental-strip-types "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path
```

Cửa sổ thứ hai dùng cùng biến $h. Đóng máy chủ sau khi đo.

```powershell
$k = "$h/dot-codex-20261220-12"
$env:ANIM_GPU = 'high'
foreach ($i in 1..5) {{
  foreach ($mode in 'browser','electron') {{
    node "$k/tool/fps12.mjs" $mode $i
    if ($LASTEXITCODE) {{ throw "Lượt đo không hoàn tất" }}
  }}
}}
$env:M2D_TRACE = '1'
foreach ($mode in 'browser','electron') {{
  node "$k/tool/trace12.mjs" $mode
}}
node "$k/tool/memory12.mjs"
foreach ($i in 1..5) {{
  node "$k/tool/foot.mjs" electron $i map_mountain_foot
}}
python -B "$k/tool/report12.py"
```
"""
(root/"NGHIEM-THU.md").write_bytes(report.encode())
save(catalog,data)
