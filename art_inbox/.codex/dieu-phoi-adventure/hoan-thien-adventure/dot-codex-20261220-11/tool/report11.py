"""Tổng hợp lại từ kết quả thực chạy. Không công nhận lượt thiếu, thay GPU hay bỏ khung xấu."""
import json
from collections import Counter
from pathlib import Path

here = Path(__file__).resolve().parents[1]
previous = here.parent / "dot-codex-20261220-10"
web = here.parent / "dot-codex-20261220-09"
catalog = previous / "catalog.json"

def read(p):
    return json.loads(p.read_text(encoding="utf8"))

def save(p, data):
    p.write_bytes((json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode())

def fmt(xs):
    return " / ".join(map(str,xs))

data = read(catalog)
maps = {m["id"]:m for m in data["maps"]}
ids = list(maps)
cross = {m["id"]:m for m in read(here/"cross.json")}
cells = read(here/"cells.json")
counts = Counter(x["decision"] for x in cells)
assert len(set((x["map"],x["x"],x["y"]) for x in cells)) == 1139
assert len(maps) == len(cross) == 41 and sum(x["dev"] for x in maps.values()) == 23
support = {int(k):v for line in read(here/"proof.json") for k,v in line["covered"].items()}
assert set(support) == {x["id"] for x in cells if x["decision"] in ("atlas","pin","link")}
assert min(support.values()) > .5
cycle = {x["id"]:x for x in read(here/"cycles.json")}
forest = {mid for mid in ids if mid.startswith("map_forest_")}
repeat = {x["id"]:x for x in read(here/"cycles-forest.json")}
assert set(repeat)==forest and len(forest)==6
assert all(len(x["cycles"])==6 and all(c["ok"] and c["left"]==0 and c["unloaded"] for c in x["cycles"]) for x in cycle.values())
cycle.update(repeat)
assert set(cycle)==set(ids)
for mid,x in cycle.items():
    assert len(x["cycles"])==6 and all(t["ok"] and t["unloaded"] and t["left"]==0 for t in x["cycles"]), mid
    assert x["count"]==cross[mid]["objects"] and x["foes"]==cross[mid]["groups"],mid
    assert all(p["visible"] for p in x["pos"]), mid
results = {mid:{} for mid in ids}
runs, points = [], {mid: read(web / mid / "web/points.json") for mid in ids}
assert sum(len(p) for p in points.values()) == 1347
supplement, forestNotes, stalls = [], [], []
for mode, title in [("browser","Edge"),("electron","Electron")]:
    for i in range(1,6):
        name = f"points-{mode}-high-{i}.json"
        run = read(here/name)
        assert run["power"]=="Online" and 0<run["loop"]<=3 and "RTX 3050" in run["adapter"]
        assert run["run"]==mode and run["gpu"]=="high"
        byid = {x["id"]:x for x in run["rows"]}
        assert set(byid)==set(ids) and len(run["rows"])==41
        finalName = f"points-{mode}-high-forest-{i}.json"
        final = read(here/finalName)
        assert final["power"]=="Online" and 0<final["loop"]<=3 and final["adapter"]==run["adapter"]
        assert {row["id"] for row in final["rows"]}==forest and not any(t["diorama"] for t in final["rows"])
        def compare(rows):
            flat=[v for row in rows for v in row["rows"][0]]
            return f'{sum(max(v[1],v[3])>25 for v in flat)} | {max(max(v[1],v[3]) for v in flat)}'
        forestNotes.append(f'| [{title} {i}]({finalName}) | {final["loop"]} | {compare([byid[k] for k in forest])} | {compare(final["rows"])} |')
        byid.update({row["id"]:row for row in final["rows"]})
        for mid,row in byid.items():
            if any(v[4]==0 or v[4]>120 for v in row["rows"][0]):
                rerunName = f"points-{mode}-high-retry-{i}.json"
                extra = read(here/rerunName)
                assert extra["power"]=="Online" and 0<extra["loop"]<=3 and extra["adapter"]==run["adapter"]
                orig = row["rows"][0]
                row = next(z for z in extra["rows"] if z["id"]==mid)
                assert all(0<t[4]<=120 for t in row["rows"][0])
                supplement.append(f'- {title} {i} · {maps[mid]["name"]} · lượt gốc có {sum(t[4]==0 for t in orig)} mẫu đứng yên khi ra lệnh đi, độ dời lớn nhất {max(t[4] for t in orig)} px, khung chậm nhất {max(max(t[1],t[3]) for t in orig)} ms, FPS thấp nhất {min(min(t[0],t[2]) for t in orig)}, {sum(max(t[1],t[3])>25 for t in orig)} mẫu trên 25 ms, dựng {byid[mid]["ms"]} ms. [Đo lại đủ map]({rerunName}) · CPU {extra["loop"]} s · Online.')
            assert row["view"]==[1600,900] and len(row["rows"])==1
            measurements = row["rows"][0]
            assert len(measurements)==len(points[mid]) and all(r[4]>0 for r in measurements),(name,mid)
            assert [p["name"] for p in points[mid]]==[p["name"] for p in row["tests"]]
            stats = dict(ms=row["ms"],fps=min(min(r[0],r[2]) for r in measurements),
                worst=max(max(r[1],r[3]) for r in measurements),
                slow=sum(max(r[1],r[3])>25 for r in measurements),
                below=sum(min(r[0],r[2])<60 for r in measurements))
            results[mid].setdefault(title,[]).append(stats)
            for point, v in zip(row["tests"], measurements):
                if max(v[1],v[3])>25 or min(v[0],v[2])<60:
                    stalls.append((mid,title,i,point["name"],point["x"]//40,point["y"]//40,v))
        values = [r[title][-1] for r in results.values()]
        runs.append(f'| [{title} {i}]({name}) | {run["loop"]} | {min(v["fps"] for v in values)} | {max(v["worst"] for v in values)} | {sum(v["slow"] for v in values)} | {sum(v["below"] for v in values)} | {max(v["ms"] for v in values)} |')
details, table, totals = [],[],Counter()
for mid,res in results.items():
    m = maps[mid]
    gates = m["checks"]
    newer = cycle[mid]
    ms = [newer["load"]+newer["build"]]
    badges = []
    m["notes"] = [s for s in m["notes"] if not s.startswith(("Có khung trên 25 ms","Có mẫu dưới 60 FPS","Dựng vượt 1.500 ms"))]
    for ix,title in enumerate(("Edge","Electron")):
        samples = res[title]
        peaks = [s["worst"] for s in samples]
        lowest = [s["fps"] for s in samples]
        slow = sum(s["slow"] for s in samples)
        below = sum(s["below"] for s in samples)
        ms += [s["ms"] for s in samples]
        totals[title+"Slow"] += slow
        totals[title+"Low"] += below
        totals[title+"Maps"] += slow>0
        if slow or below: badges.append(title)
        gates[12+ix] = (f'Chưa đạt · {title} · RTX 3050 · {len(points[mid])} điểm × 5 phiên riêng · '
            f'khung chậm nhất từng phiên {fmt(peaks)} ms · FPS thấp nhất {fmt(lowest)} · {slow} mẫu trên 25 ms · thiếu RTX 2060 và GPU tích hợp')
        details.append(f'| {m["name"]} | {title} | {fmt(peaks)} | {fmt(lowest)} | {fmt([s["ms"] for s in samples])} |')
    peak = max(ms)
    back = max(x["ms"] for x in newer["cycles"])
    gates[14] = ("Chưa đạt · " if peak>1500 else "")+f'Dựng {min(ms)}–{peak} ms · RTX 3050 · 6/6 lần ra còn 0 texture · quay lại tối đa {back} ms · chưa đo GPU tích hợp'
    if badges:
        text = "Có khung trên 25 ms" if max(s["worst"] for xs in res.values() for s in xs)>25 else "Có mẫu dưới 60 FPS"
        m["notes"].append(text+" khi đo FPS. Xem N13 và N14.")
    if peak>1500: m["notes"].append(f"Dựng vượt 1.500 ms. Xem N15 ({peak} ms).")
    totals["n15"] += peak<=1500
    totals["n13n14"] += not badges
    local = Counter(x["decision"] for x in cells if x["map"]==mid)
    ground = local["link"]+local["pin"]+local["atlas"]
    channel = "Dev" if m["dev"] else "Thường + dev"
    worst = [max(s["worst"] for s in res[t]) for t in ("Edge","Electron")]
    table.append(f'| [{m["name"]}](http://localhost:5175/admin.html#/adventure-review/maps/{mid}) | {channel} | {13+int(peak<=1500)}/16 | {sum(local.values())} | {local["cut"]} | {ground} | {worst[0]} | {worst[1]} | {peak} | {back} |')
peak = max(max(s["ms"] for res in results.values() for v in res.values() for s in v),max(x["load"]+x["build"] for x in cycle.values()))
peakBack = max(c["ms"] for x in cycle.values() for c in x["cycles"])
print(totals,peak,peakBack)
print("deep", [s["ms"] for v in results["map_forest_deep"].values() for s in v])
print("spikes", [(t,max(s["worst"] for x in results.values() for s in x[t])) for t in ("Edge","Electron")])
print("slowest load",[(mid,max(s["ms"] for v in x.values() for s in v)) for mid,x in results.items() if max(s["ms"] for v in x.values() for s in v)>1500])
trace = read(here/"trace.json")
gaps = [s for t in trace for s in t["slow"] if not s["point"].startswith("outside")]
traceNote = f'Đo lại riêng {len(trace)} map trên Edge với `M2D_TRACE=1`, có {len(gaps)} khoảng trễ trên 25 ms trong các cửa sổ đo. '
if gaps:
    z = max(gaps,key=lambda s:s["ms"])
    traceNote += f'Khoảng dài nhất {z["ms"]} ms tại {z["point"]}. Số busyMs trong trace cộng cả các sự kiện lồng nhau nên không dùng để quy thời gian cho riêng bộ vẽ. '
traceNote += 'Xem [trace rút gọn](trace.json). Các khoảng ngoài cửa sổ đứng và đi được ghi riêng, gồm cả lúc đặt đội sang tọa độ khác. Thu trace làm tăng tải, tách riêng khỏi năm lượt chính. Không áp ngoại lệ Rừng Sâu cho khung chậm khác.'
priority = []
for mid,num in Counter(s[0] for s in stalls).most_common():
    missed = [q for q in stalls if q[0]==mid]
    _,mode,session,place,x,y,values = max(missed,key=lambda q:max(q[-1][1],q[-1][3]))
    at = "đứng" if values[1]>=values[3] else "đi"
    priority.append(f'| [{maps[mid]["name"]}](http://localhost:5175/admin.html#/adventure-review/maps/{mid}) | {num} | {place} | {x}, {y} | {mode} {session} · {at} | {max(values[1],values[3])} |')
assert len(priority) == 41-totals["n13n14"]
report = f"""# Adventure · Kiểm lưới và hiệu năng 41 map

Từ `5c035987` trên `ui-popup-standard`. Mốc lưới `125aef3f`. Giữ cờ dev. Chạy `npm run admin`, mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps), chọn **So khớp lưới** và **Chơi thử**. Bản thường giữ 18 map. Bản thử có 41 map. [Quyết định 101](../../../../../docs/decisions/101-adventure-thu-23-map.md) và [danh sách quái](../dot-codex-20261220-10/NGHIEM-THU.md#36-loài-mới-chờ-duyệt) không đổi.

## 1.139 ô đã đối chiếu

- 37 map có cờ, 4 map không có cờ. 312 ô đã chặn thêm. 254 ô cần đi qua để giữ liên thông, vị trí cố định hoặc mép atlas. Đã bổ sung 147 cụm đá lát hoặc ván từ kho ảnh hiện có trên lớp mặt đất, chỉnh tông theo map. Không vẽ lại tranh nền. Độ phủ trên từng ô bổ sung thấp nhất {min(support.values())*100:.2f}%. [Đối chiếu độ phủ](proof.json).
- Giữ 519 ô nhìn ra nền đi được, 23 ô đã có cầu hoặc mặt lát, 31 ô đã bị vật thể chặn. [Đủ tọa độ và kết luận](cells.json). Trên trang duyệt, xanh ngọc là chặn thêm, vàng là nối mặt đi, xanh lam là giữ nền hoặc cầu, tím là vật đã chặn. Ảnh chụp tĩnh của đợt trước có trước lần chỉnh này. Xem bản đang chạy để duyệt thẩm mỹ.
- 33 gói thay đổi. 78 tổ hợp cổng, 993 điểm đi chi tiết trên gói đổi. Không mất kết nối đến vật tương tác hoặc nhóm quái. Đã khởi động trận trên từng map. [Tổng hợp](summary.json) và [đối chiếu](cross.json).
- 4.122 vị trí giả lập mỗi chế độ. Bản thường không dời vị trí nào. Bản thử dời 747 vị trí về ô trống đi tới được. Bộ thử chủ động lấy nhiều vị trí ở ô đổi, tỷ lệ này không phải ước tính ảnh hưởng tới người chơi.

## N13–N15

- Tải gói WebP một yêu cầu cho từng map dev, dùng chung dữ liệu nén và cắt theo chỉ mục. Khi gói thiếu hoặc hỏng, tải từng tệp. Đọc mặt nạ alpha bằng canvas dùng lại, tiếp tục từ vị trí trước, giảm cập nhật độ mờ và tính lại vị trí nhóm. Đóng bitmap khi bỏ lần tải, khi trùng hoặc rời map.
- Máy cắm điện, i5-12400F, RTX 3050, Direct3D 11, 1600 × 900. Năm lần khởi động độc lập mỗi môi trường, mỗi lần đi hết 41 map. Chạy nối tiếp. CPU đo riêng trước từng phiên. Mọi lượt đều Online và ≤ 3 giây. Edge headless và cửa sổ Electron ẩn, tắt giới hạn khung và VSync để tránh hạ tần số cửa sổ nền. FPS đo bằng requestAnimationFrame, không phải tần số màn hình.
- Mỗi lượt có 1.347 điểm. Đặt đội ở ô đi được gần nhất phía trong bản đồ, tránh ô chuyển cảnh. Sau khi nạp mặt nạ, đo 12 khoảng khung đứng và 12 khoảng khi bắt đầu đi tại từng điểm. Tất cả mẫu dùng để tính có độ dời sau khi kiểm lại các lượt nêu bên dưới. Mỗi dòng số liệu gốc gồm FPS đứng, ms chậm nhất lúc đứng, FPS đi, ms chậm nhất lúc đi và độ dời pixel. Đây là mẫu ngắn, không thay thế kiểm đi liên tục. Đếm mẫu theo điểm và lượt, một mẫu có thể lỗi ở cả hai tư thế.
- Edge có {totals["EdgeSlow"]}/6.735 mẫu trên 25 ms ở {totals["EdgeMaps"]} map. Electron có {totals["ElectronSlow"]}/6.735 mẫu ở {totals["ElectronMaps"]} map. {totals["n13n14"]}/41 map giữ cả hai ngưỡng trên máy này trong cả mười phiên. **Chưa chốt N13 và N14** vì còn khung chậm và thiếu RTX 2060 cùng GPU tích hợp. Không lấy trung bình để bỏ qua khung chậm.
- {traceNote}
- N15 dùng loadMs + buildMs, gồm lượt đầu của mỗi phiên và [lượt kiểm bộ nhớ](cycles.json). {totals["n15"]}/41 map đạt ngưỡng GPU rời 1.500 ms. Chậm nhất {peak} ms. Lần thăm dò đầu trộn kiểm mép và rời map, gặp chuyển cảnh hoặc quá thời gian, dừng sau 9 map. [Dữ liệu thăm dò](cycles-with-exits.json) không dùng để kết luận. Đo lại tại điểm xuất phát và đối chiếu mã map sau mỗi lần dựng. Gọi suspend → leave và dựng lại 6 lần mỗi map, 246/246 lần còn 0 texture của map sau leave. Vào lại tối đa {peakBack} ms. Chưa đo ngưỡng 4 giây trên GPU tích hợp.
- Trước khi chuyển sang dùng chung dữ liệu nén, lượt thử [Edge](early-browser.json) và [Electron](early-electron.json) ghi nhận Rừng Sâu 1.500 và 1.004 ms. Tách hai lượt này khỏi năm lượt sau cùng.

| Lượt | CPU (s) | FPS thấp nhất | Khung chậm nhất (ms) | Mẫu > 25 ms | Mẫu < 60 FPS | Dựng tối đa (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
{chr(10).join(runs)}

### Đo lại sáu map Rừng

Trace trước khi sửa ở Lõi Rừng cho thấy `puffyNormals` của diorama 3D chiếm 45,9 ms mẫu CPU trong một khoảng trễ 101,2 ms. Khi dùng cờ 2D, hiển thị classic trong lúc chờ gói để tránh tạo diorama thừa. Không đổi đường chạy khi tắt cờ. Chỉ 6 map Rừng có diorama. Trước khi bỏ dựng 3D, đỉnh dựng của cả 41 map là 1.331 ms ở Rừng Sâu trong 10 phiên đầy đủ. Đã chạy lại cả 5 phiên trên hai nền tảng cho 6 map này và [36 lần rời map](cycles-forest.json). Đã xác nhận không khởi tạo diorama ở cả 60 lần đo. Bảng tổng hợp dùng số mới của 6 map Rừng và số đã đo của 35 map không dùng diorama. Mỗi tệp gốc 41 map vẫn chứa đủ số trước thay đổi.

| Phiên Rừng | CPU (s) | Mẫu > 25 ms trước | Đỉnh trước (ms) | Mẫu > 25 ms sau | Đỉnh sau (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
{chr(10).join(forestNotes)}

### Kiểm lại bước đi

Giữ nguyên tệp gốc của từng lượt ở bảng trên. Khi có mẫu không di chuyển hoặc dịch chuyển quá 120 px trong 12 khoảng khung, đo lại cả map trong tiến trình riêng, chọn bước đầu tránh hướng đi vào ô cửa. Các bảng thống kê dùng lượt bổ sung cho map bị ảnh hưởng. Không loại mẫu theo thời gian hay FPS.

{chr(10).join(supplement)}

### Kiểm thêm tại điểm hay chậm

Trước khi sửa diorama, sau khi dừng trace, chờ 1,2 giây, đứng 3 giây rồi đi qua lại trong 2 giây ở cùng điểm. Bảng ghi riêng giá trị lớn nhất theo từng tư thế trên Edge.

| Map | Điểm | Đứng (ms) | Đi (ms) | Độ dời tối đa (px) |
| --- | --- | ---: | ---: | ---: |
{chr(10).join(f'| {maps[t["id"]]["name"]} | {t["test"]["name"]} | {t["follow"][0]["peak"]} | {t["follow"][1]["peak"]} | {t["follow"][1]["maxMove"]} |' for t in trace)}

## Điểm cần xem trước

{len(priority)} map có mẫu vượt 25 ms hoặc dưới 60 FPS. Xếp theo số mẫu không đạt trong cả hai môi trường. Mỗi dòng chỉ ra điểm có khung chậm nhất của map đó. Tọa độ là ô đứng đã đo, đếm từ 0 ở góc trái trên. Một lần đặt đội để đo có thể đưa đội tới gần lối ra hoặc vật tương tác. Cần thử lại bằng cách đi tới đó trong game.

| Map | Mẫu không đạt | Điểm | Ô x, y | Phiên và thao tác | Khung (ms) |
| --- | ---: | --- | --- | --- | ---: |
{chr(10).join(priority)}

## Kiểm tra kỹ thuật

- Mốc lưới `125aef3f`, mốc hiệu năng `8f922afc`. Lần kiểm trước mốc hiệu năng có 239 tệp, 2.914 kiểm thử đạt. `npm run check` chạy trên bản sao từ danh sách Git và tệp dự kiến commit. Kiểm trực tiếp ở thư mục làm việc gặp bốn lỗi lint trong hook Modernize ngoài Git. Giữ nguyên hook và luật lint.
- `npm run assets:release` và hai bài E2E Adventure đạt. Dữ liệu giả lập lưu tại thư mục tạm riêng. Không chạm save thật hay chỉnh phiếu duyệt.

## 41 map trong game

Cột đạt kế thừa N1–N12 và N16 của [đợt trước](../dot-codex-20261220-10/NGHIEM-THU.md) với các kiểm tra bổ sung trên lưới mới. Tính N15 theo GPU rời hiện có như đợt trước. Không map nào đủ 16/16. Các cột thời gian dùng ms, lấy giá trị lớn nhất. Tổng ô gồm cả các ô giữ nguyên.

| Map | Mở | Đạt | Tổng ô | Chặn | Nối | Edge | Electron | Dựng | Vào lại |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
{chr(10).join(table)}

## Kết quả từng lượt

| Map | Nền tảng | Khung chậm nhất (ms) | FPS thấp nhất | Dựng (ms) |
| --- | --- | --- | --- | --- |
{chr(10).join(details)}

## Chạy lại

Dùng PowerShell từ gốc repo. Các lệnh bên dưới ghi lại số đo trên phiên bản hiện tại. Các lượt trước sửa diorama lưu trong Git chỉ có giá trị lịch sử, không tái tạo được trên mã mới. Bộ đo dùng máy chủ tạm cổng 5193 chỉ nghe địa chỉ loopback. Tài khoản thử trong bộ nhớ và thư mục Electron tạm. Đóng máy chủ sau khi đo. Bộ đo xác nhận đúng tên GPU của máy chạy lần này, dùng ANIM_EXPECT_GPU để chỉ định tên GPU khi dùng cấu hình khác. Bản tổng hợp này chỉ áp dụng cho RTX 3050.

```powershell
$j = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-11'
node --experimental-strip-types "$j/tool/qa11.mjs" (Get-Location).Path
```

Ở cửa sổ thứ hai đặt cùng biến $j.

```powershell
$env:ANIM_GPU = 'high'
foreach ($i in 1..5) {{
  foreach ($mode in 'browser','electron') {{
    node "$j/tool/fps11.mjs" $mode $i
  }}
}}
node "$j/tool/cycles11.mjs"
$env:M2D_TRACE = '1'
node --experimental-strip-types "$j/tool/trace11.mjs"
$ids = @('map_forest_edge','map_forest_deep','map_forest_heart','map_forest_hollow','map_forest_falls','map_forest_marsh')
foreach ($i in 1..5) {{
  foreach ($mode in 'browser','electron') {{
    node "$j/tool/fps11.mjs" $mode "forest-$i" @ids
  }}
}}
$env:RECHECK_WALKS = '0'
node "$j/tool/cycles11.mjs" @ids
python -B "$j/tool/report11.py"
```
"""
(here/"NGHIEM-THU.md").write_bytes(report.encode())
save(catalog,data)
