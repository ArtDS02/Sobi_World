"""Summarise the five real-render samples from each host without dropping slow frames."""
from pathlib import Path
from collections import Counter
import json
import statistics

root = Path(__file__).resolve().parents[1]
prev = root.parent / "dot-codex-20261220-12"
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
baseline = read(prev/"summary.json")
prior = set(baseline["remaining"] + baseline["new"])
assert len(prior)==16 and len(maps)==41
points = {mid:read(web/mid/"web/points.json") for mid in maps}
assert sum(len(q) for q in points.values())==1347
results = {mid:{} for mid in maps}
misses, rounds, comparisons, traces = [], [], [], []
modes = {"browser":"Edge","electron":"Electron"}
peakLoad=0
for mode,label in modes.items():
    for run in range(1,6):
        file=f"final/frames-{mode}-high-{run}.json"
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
    for t in read(root/f"final/trace-{mode}.json"):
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
        worst=max((q for q in misses if q["id"]==mid),key=lambda q:max(q["peak"]/25,60/q["low"]))
        name=worst["point"]
        m["notes"].append(f'Đo khung Phaser · {name} · ô ({worst["x"]}, {worst["y"]}) · {modes[worst["mode"]]} · {worst["peak"]} ms · tối thiểu {worst["low"]} FPS. Xem N13 và N14.')
    label=("Vẫn có" if mid in prior else "Mới ghi nhận") if mid in fail else ("Hết cờ" if mid in prior else "Giữ đạt")
    table.append(f'| {link(m)} | {len(points[mid])} | {cells[0]} | {cells[1]} | {label} |')
for q in sorted(misses,key=lambda a:-a["peak"]):
    move=" / ".join(f"{name} {fps} FPS, {ms} ms" for name,fps,ms in [("đứng",*q["frame"][:2]), ("đi",*q["frame"][2:4])] if fps<60 or ms>25)
    comparisons.append(f'| {link(maps[q["id"]])} | {modes[q["mode"]]} {q["run"]} | {q["point"]} | {q["x"]}, {q["y"]} | {move} | {q["peak"]} | {q["low"]} |')
print("fails",len(fail),"old",len(old_hit),"new",len(later),"peakLoad",peakLoad)
print(counts,[(mode,len(hosts[mode]))for mode in modes])
print("trace",len(traces))
print("leaders",Counter((q["id"] for q in misses)).most_common(6))
print("low",sum(q["low"]<60 for q in misses))
print("worst",comparisons[:3])

slow_ids={q["id"] for q in misses if q["peak"]>25}
only_cadence=fail-slow_ids
slowcount=sum(q["peak"]>25 for q in misses)
ret = {m:read(root/f'final/trace-{m}.json') for m in modes}
repeat = [(m,t) for m in modes for t in ret[m] if any(s["peak"]>25 or s["fps"]<60 for s in t["samples"])]
summary=dict(checked=len(maps),prior=len(prior),passed=41-len(fail),resolved=sorted(prior-fail),
             remaining=sorted(old_hit),new=sorted(later),misses=misses,perMap=results)
nl="\n"
def names(ids):
    return ", ".join(m["name"] for k,m in maps.items() if k in ids) or "không"
extra = [f'{maps[t["id"]]["name"]} ({modes[m]}, {t["p"]["name"]})' for m,t in repeat]
profiles = [read(root/(x+".json")) for x in ("before","direct","after","final/after")]
memtable=[]
memory={}
for group in zip(*profiles, strict=True):
    mid=group[0]["id"]
    assert all(x["id"]==mid and x["frames"]>0 for x in group)
    values=[round(x["bytes"]/x["frames"]) for x in group]
    memory[mid]=values
    memtable.append(f'| {maps[mid]["name"]} | '+" | ".join(map(str,values))+f' | {100*(1-values[-1]/values[0]):.1f}% |')
walks=[read(root/f"walk-{phase}.json") for phase in ('before','final')]
walktable=[]
walkmemory={}
for a,b in zip(*walks,strict=True):
    mid=a["id"]
    assert b["id"]==mid and b["pos"]==a["pos"]
    assert all('RTX 3050' in s["adapter"] and s["turns"]>1 and s["frames"]>0 for s in (a,b))
    x,y=[round(s["bytes"]/s["frames"]) for s in (a,b)]
    walkmemory[mid]=[x,y]
    walktable.append(f'| {maps[mid]["name"]} | {x} | {y} | {100*(1-y/x):.1f}% | {a["turns"]} / {b["turns"]} |')
assert set(walkmemory)==prior
reductions=[100*(1-y/x) for x,y in walkmemory.values()]
summary["walkBytesPerFrame"]=walkmemory
parity=read(root/"final/parity.json")
tot=Counter()
assert len(parity)==41 and {x["id"] for x in parity}==set(maps)
for x in parity:
    assert x["quads"] and x["mismatches"]==0
    tot.update({k:v for k,v in x.items() if k!="id"})
cycles=read(root/'final/cycles.json')
assert len(cycles)==41 and {x["id"] for x in cycles}==set(maps)
assert all(len(x['cycles'])==6 and 'RTX 3050' in x["adapter"] for x in cycles)
reloads=[c for x in cycles for c in x['cycles']]
assert all(c["id"]==x["id"] and c["unloaded"] and c["ok"] and c["left"]==c["after"]==0 for x in cycles for c in x['cycles'])
summary.update(reloads=len(reloads),peakReloadMs=max(c['ms'] for c in reloads),withGlass=sum(c['before']>0 for c in reloads))
summary.update(slowMaps=sorted(slow_ids),fpsOnly=sorted(only_cadence),memory=memory,parity=tot,hosts={m:sorted(ids) for m,ids in hosts.items()})
save(root/"summary.json",summary)
gc=[]
for mode,t in repeat:
    for frame in t["slow"]:
        main=[task for task in frame["tasks"] if task[2]=="main" and task[0]=="MajorGC"]
        if main:
            gc.append(f'| {maps[t["id"]]["name"]} | {modes[mode]} | {t["p"]["name"]} | {frame["frame"]} | {frame["ms"]} | {main[0][1]} |')
timing=("Các khoảng trễ trùng MajorGC trên luồng chính được liệt kê bên dưới. Không cộng thời gian các sự kiện lồng nhau.\n\n| Map | Môi trường | Điểm | Khung | Khung (ms) | MajorGC (ms) |\n| --- | --- | --- | ---: | ---: | ---: |\n"+nl.join(gc) if gc else "Không ghi nhận khoảng trễ trùng MajorGC trên luồng chính trong lần đo riêng này.")
report=f"""# Adventure · N13–N14 trên RTX 3050

Từ `80f43f3a`, nhánh `ui-popup-standard`. Xem [kết quả trước](../dot-codex-20261220-12/NGHIEM-THU.md) và [16 map có cờ ban đầu](../dot-codex-20261220-12/summary.json). Chạy `npm run admin`, mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps), chọn **Chơi thử**.

## Kết quả

- {41-len(fail)}/41 map đạt cả hai ngưỡng trong cả 10 phiên trên RTX 3050. Edge đạt {41-len(hosts["browser"])}/41 và Electron đạt {41-len(hosts["electron"])}/41.
- Trong 16 map ban đầu, {len(prior-fail)} map hết cờ. Còn {len(old_hit)} map gồm {names(old_hit)}.
- Có {len(later)} map ngoài danh sách cũ ghi nhận mẫu chậm trong lần đo này. Danh sách gồm {names(later)}.
- {len(misses)}/13.470 mẫu không đạt, gồm {counts["browser"]} trên Edge và {counts["electron"]} trên Electron. Có {sum(q["low"]<60 for q in misses)} mẫu dưới 60 FPS ở ít nhất một tư thế. Đỉnh dựng khi đo {peakLoad} ms. Đã kiểm lại cả vòng đời bộ ảnh vì thay đổi cách vẽ nhãn.
- Kết luận chỉ áp dụng cho cấu hình chủ dự án yêu cầu lần này. Chưa xác nhận RTX 2060 hoặc GPU tích hợp theo chuẩn gốc. Các mẫu dài hơn ở phần trace không thay thế bất kỳ kết quả nào của năm lượt. [Số liệu tổng hợp](summary.json).

## Kiểm lại vòng đời ảnh

[Edge, 6 vòng mỗi map](final/cycles.json) có {len(reloads)} lần giải phóng và dựng lại đúng map, trong đó {summary["withGlass"]} lần đang có nền nhãn lưu sẵn. Sau mỗi lần giải phóng, số texture map và số nền nhãn còn lại đều bằng 0. Thời gian dài nhất từ ngừng cảnh tới khi dựng lại là {summary["peakReloadMs"]} ms. Đỉnh tải và dựng ban đầu ở phép đo riêng này là {max(x['load']+x['build'] for x in cycles)} ms.

## Hai đợt kiểm

- [Đợt đầu ở edc0f8f9](DO-LAN-DAU.md) có 47/13.470 mẫu trượt trên 26 map. Tại Thư Viện Chìm, phép đo riêng trong Electron ghi nhận khung 77,2 ms trùng 71,28 ms V8 thu gom bộ nhớ trên luồng chính. Đây là kết quả riêng của đợt đầu.
- Sau đợt đầu, khi đi ở Thung Nấm, việc dựng lại viền và nền nhãn quái chiếm nhiều cấp phát do Phaser chia hình bo góc thành các tam giác ở mỗi khung. Bản cuối tái sử dụng nền nhãn cùng kích thước trên từng map duyệt và giải phóng cùng bộ ảnh map. Chữ và biểu tượng vẫn dùng cách vẽ cũ. [Ảnh so sánh trước ở trên, sau ở dưới](label.png) cho thấy khác biệt nhỏ ở khử răng cưa đường viền. [Số đo](label.json) có 588 pixel chênh trên 5 đơn vị màu trong vùng 440 × 140, lớn nhất 32. Các ảnh map đọc trực tiếp số đo gốc và tỉ lệ khi có, với đường dự phòng dùng thuộc tính công khai của Phaser.
- Toàn bộ số liệu chấm điểm dưới đây thuộc 10 phiên mới trên bản cuối `f6ee3b03`. Bảng trong trang duyệt dùng riêng đợt này.

## Phân loại độ trễ

- {slowcount} mẫu có khung trên 25 ms ở {len(slow_ids)} map. Trong đó {len(prior&slow_ids)} map thuộc danh sách cũ. {len(only_cadence)} map chỉ trượt ngưỡng FPS gồm {names(only_cadence)}. Mọi cờ trên đều được giữ trong trang duyệt.
- [Đo nhịp riêng trên Electron ẩn](cadence.json) sau lượt Edge thứ ba của đợt đầu. Trên map đầu, trung vị thời gian khung vào khoảng 15,4–15,5 ms khi hẹn giờ ở 165, 200 và 251 FPS. Cả ba đạt khoảng 66 FPS. Thử requestAnimationFrame kèm giới hạn 120 hoặc 165 bằng vòng lặp Phaser đạt 33 FPS. Giữ nguyên cấu hình game. Thử nghiệm này không xác định nguyên nhân của từng lần chậm.
- [Số liệu đợt trước](../dot-codex-20261220-12/summary.json) có {sum(q["peak"]>25 for q in baseline["misses"])} mẫu vượt 25 ms và {sum(q["low"]<60 for q in baseline["misses"])} mẫu dưới 60 FPS. Bộ nhớ cấp phát giảm không đảm bảo mọi khung đạt ngưỡng.

## Cấp phát bộ nhớ và kiểm tra hình

- Khi duyệt map dev bằng WebGL, các ảnh của map dùng chung hai ma trận và ghi sáu đỉnh trực tiếp vào bộ đệm của pipeline Phaser. Phaser vẫn quản lý texture, thứ tự vẽ và lệnh xuất bộ đệm. Ảnh cắt, lật, có ma trận cha hoặc hiệu ứng hậu kỳ dùng đường vẽ có sẵn. Không đổi thư viện, dữ liệu map hay điều kiện mở cờ.
- Chỉ cập nhật độ sâu khi thay đổi. Tái sử dụng các điểm trên đường đi của đội đến khi đặt lại vị trí hoặc có bước mới. Lấy danh sách vật tương tác khi vào map. Các tối ưu này cũng dùng cho cảnh Adventure thường.
- [So dữ liệu đỉnh](final/parity.json) trên 41 map, cùng ảnh và camera, vẽ từng ảnh bằng hai cách, đối chiếu từng từ 32 bit trong 42 từ của mỗi hình. Tổng {tot["images"]:,} ảnh, {tot["quads"]:,} lượt, {tot["water"]:,} lượt nước, {tot["rotated"]:,} có xoay và {tot["faded"]:,} có alpha dưới 1. Số sai khác bằng 0. Đây là đối chiếu đầu vào GPU.
- CDP HeapProfiler lấy mẫu mỗi 16 KiB trong 7 giây đứng yên trên mỗi map, kể cả đối tượng đã thu gom. Chia số byte ước lượng cho số lần Phaser vẽ xong. Đây là tốc độ cấp phát ước lượng, không phải RAM hay VRAM thường trú. [Ban đầu](before.json), [ghi đỉnh trực tiếp](direct.json), [tối ưu độ sâu và bộ nhớ đệm](after.json), [bản cuối](final/after.json).

| Map | Byte/khung trước | Ghi trực tiếp | Đợt đầu | Sau cùng | Giảm |
| --- | ---: | ---: | ---: | ---: | ---: |
{nl.join(memtable)}

### Khi đội di chuyển

Đo bổ sung ở 16 map ban đầu trong Edge trên RTX 3050. Đội đi qua lại 7 giây tại điểm đầu tiên ngoài chế độ toàn cảnh của từng map. So [trước](walk-before.json) với [sau](walk-final.json) ở cùng vị trí và hướng ban đầu, mỗi lần đều kiểm tra đội thực sự đổi hướng. Lần trước lấy các tệp cảnh từ `80f43f3a` trong thư mục tạm. Lần sau dùng bản cuối. [Số liệu trung gian ở edc0f8f9](walk-after.json). Đây là phép đo cấp phát riêng, không thay cho các lần chấm FPS.

Mức giảm ước tính từ {min(reductions):.1f}% đến {max(reductions):.1f}%, trung vị {statistics.median(reductions):.1f}%.

| Map | Byte/khung trước | Sau | Giảm | Số lượt quay về trước / sau |
| --- | ---: | ---: | ---: | ---: |
{nl.join(walktable)}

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

Ô tính từ 0 ở góc trái trên. Cột thao tác liệt kê từng tư thế không đạt, hai cột cuối tính chung cả hai tư thế.

| Map | Phiên | Điểm | Ô x, y | Thao tác | Đỉnh (ms) | FPS thấp nhất |
| --- | --- | --- | --- | --- | ---: | ---: |
{nl.join(comparisons)}

## Trace đo riêng

Đã chạy lại {len(traces)} tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](final/trace-browser.json) và [Electron](final/trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại có {len(traces)-len(extra)}/{len(traces)} tổ hợp đạt hai ngưỡng. Còn {len(extra)} tổ hợp chưa đạt gồm {', '.join(extra) or 'không'}.

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
{nl.join(traces)}

{timing}

Đã thử riêng cách nạp ảnh HTMLImageElement thay cho XHR trong phiên duyệt tạm. CDP sau khi lấy mẫu heap tại Chân Núi cho thấy dung lượng lưu bên ngoài heap JS vẫn xấp xỉ 159 MB và heap JS còn sống khoảng 41 MB ở cả hai cách. Giữ trình nạp hiện có. Xem [cách đang dùng](heap13.json) và [thử nạp trực tiếp](heap-element.json). Các tệp chỉ chứa số liệu tổng hợp.

Khung dài nhất ở phiên Edge 2 tại Hầm Mộ Rune, ô (2, 19), Dịch chuyển · mở. Phaser ghi nhận 348,2 ms giữa hai lần vẽ xong. Bộ đo nội bộ ghi nhận khoảng 340,2 ms trong phần cập nhật cảnh, không đọc thêm mặt nạ. Khi kiểm lại điểm đó trên Edge, đỉnh đứng là 8,8 ms và đỉnh đi là 10,2 ms. Chưa xác định được nguyên nhân của đỉnh ban đầu. Điểm Electron có MajorGC cũng ở Hầm Mộ Rune là lối ra phía bắc, vị trí khác.

## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
{nl.join(details)}

## Kiểm thử mã

Tại mốc `f6ee3b03`, `npm run check` trên bản sao riêng các file thuộc mốc đã qua kiểm kiểu, lint, kiến trúc, tài sản và 2.916 kiểm thử. Thử thêm Adventure UI, tài sản phát hành và E2E Adventure trên thư mục làm việc. Chưa thay đổi giới hạn khung, cờ dev hay dữ liệu chơi.

## Chạy lại

Chạy trên PowerShell từ gốc repo. Dùng thư mục kết quả riêng để bảo toàn các số đo đã lưu. Khởi động máy chủ cục bộ ở cửa sổ thứ nhất.

```powershell
$h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
node --experimental-strip-types "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path
```

Cửa sổ thứ hai dùng cùng biến $h. Đóng máy chủ sau khi đo.

```powershell
$k = "$h/dot-codex-20261220-13"
$env:ANIM_GPU = 'high'
$env:M2D_FINAL='1'
node "$k/tool/label13.mjs"
node "$k/tool/cycles13.mjs"
node "$k/tool/parity.mjs"
node "$k/tool/memory13.mjs" final/after
node "$k/tool/walk13.mjs" final
foreach ($i in 1..5) {{
  foreach ($mode in 'browser','electron') {{
    node "$k/tool/fps13.mjs" $mode $i
    if ($LASTEXITCODE) {{ throw "Lượt đo không hoàn tất" }}
  }}
}}
$env:M2D_TRACE = '1'
foreach ($mode in 'browser','electron') {{
  node "$k/tool/trace13.mjs" $mode
}}
python -B "$k/tool/report13.py"
```
"""
(root/"NGHIEM-THU.md").write_bytes(report.encode())
save(catalog,data)
