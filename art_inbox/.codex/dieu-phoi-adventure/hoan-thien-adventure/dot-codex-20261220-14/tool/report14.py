"""Summarise the five real-render samples from each host without dropping slow frames."""
from pathlib import Path
from collections import Counter
import json
import statistics

root = Path(__file__).resolve().parents[1]
prev = root.parent / "dot-codex-20261220-13"
web = root.parent / "dot-codex-20261220-09"
catalog = root.parent / "dot-codex-20261220-10/catalog.json"

def read(p):
    return json.loads(p.read_text(encoding="utf8"))

def save(p, obj):
    payload=(json.dumps(obj, ensure_ascii=False, indent=2)+"\n").encode()
    if not p.exists() or p.read_bytes()!=payload:
        p.write_bytes(payload)

def fmt(values):
    return " / ".join(str(v) for v in values)

def link(info):
    return f'[{info["name"]}](http://localhost:5175/admin.html#/adventure-review/maps/{info["id"]})'

data = read(catalog)
maps = {m["id"]:m for m in data["maps"]}
baseline = read(prev/"summary.json")
prior = set(baseline["remaining"] + baseline["new"])
assert len(prior)==20 and len(maps)==41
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
ret = {m:read(root/f'trace-{m}.json') for m in modes}
repeat = [(m,t) for m in modes for t in ret[m] if any(s["peak"]>25 or s["fps"]<60 for s in t["samples"])]
summary=dict(checked=len(maps),prior=len(prior),passed=41-len(fail),resolved=sorted(prior-fail),
             remaining=sorted(old_hit),new=sorted(later),misses=misses,perMap=results)
nl="\n"
def names(ids):
    return ", ".join(m["name"] for k,m in maps.items() if k in ids) or "không"
extra = [f'{maps[t["id"]]["name"]} ({modes[m]}, {t["p"]["name"]})' for m,t in repeat]
gc=[]
for mode,t in repeat:
    for frame in t["slow"]:
        main=[task for task in frame["tasks"] if task[2]=="main" and task[0]=="MajorGC"]
        if main:
            gc.append(f'| {maps[t["id"]]["name"]} | {modes[mode]} | {t["p"]["name"]} | {frame["frame"]} | {frame["ms"]} | {main[0][1]} |')
timing=("Các khoảng trễ trùng MajorGC trên luồng chính được liệt kê bên dưới. Không cộng thời gian các sự kiện lồng nhau.\n\n| Map | Môi trường | Điểm | Khung | Khung (ms) | MajorGC (ms) |\n| --- | --- | --- | ---: | ---: | ---: |\n"+nl.join(gc) if gc else "Không ghi nhận khoảng trễ trùng MajorGC trên luồng chính trong lần đo riêng này.")

probes={}
rows=[]
for host,stage,label in [
    ('browser','before','Edge 553c2151'),('browser','hud','Edge HUD'),('browser','after','Edge cuối'),
    ('electron','before','Electron 553c2151'),('electron','after','Electron cuối')
]:
    path=f'frames-{host}-high-{stage}.json'
    sample=read(root/path)
    assert len(sample['rows'])==20 and {x['id'] for x in sample['rows']}==prior and len(sample['marks'])==60
    assert 'RTX 3050' in sample['adapter'] and sample['power']=='Online' and sample['loop']<=3
    byphase={'enter':[],'play':[],'leave':[]}
    minor=[]
    for e in sample['gc']:
        if e['name']=='MinorGC': minor.append(e['dur']/1000)
        if e['name']!='MajorGC':continue
        last=next(t for t in reversed(sample['marks']) if t['ts']<=e['ts'])
        which,mid=last['id'].split(':')
        byphase[which].append(dict(id=mid,ms=e['dur']/1000))
    def peak(k):
        return round(max(x['heap'][k] for x in sample['rows'])/1e6,1)
    def peaks(k):
        return fmt(round(s['ms'],1) for s in byphase[k]) or '—'
    probes[host+"-"+stage]=dict(byphase,minorCount=len(minor),minorTotalMs=round(sum(minor),1),
                        nativePeak=peak('embedderHeapUsedSize'),jsPeak=peak('usedSize'),backingPeak=peak('backingStorageSize'))
    rows.append(f'| [{label}]({path}) | {sample["loop"]} | {peak("usedSize")} | {peak("embedderHeapUsedSize")} | {peak("backingStorageSize")} | {len(minor)} | {peaks("enter")} | {peaks("play")} |')
assert read(root/'fallback.json')['start']==[]
assert len(read(root/'fallback.json')['first'])==len(read(root/'fallback.json')['second'])==87
hud=read(root/'hud-parity.json')
assert len(hud)==41 and {x['id'] for x in hud}==set(maps)
dom={}
for tag in ['defer','hud']:
    snapshot=read(root/f'domwalk-{tag}.json')['rows'][-1]
    dom[tag]=sum(v for k,v in snapshot['byTag'].items() if k not in ('getImageData','cloneNode'))
cycles=read(root/'cycles.json')
assert len(cycles)==41 and {x['id'] for x in cycles}==set(maps) and all(len(x['cycles'])==6 and 'RTX 3050' in x['adapter'] for x in cycles)
assert all(c['id']==x['id'] and c['unloaded'] and c['ok'] and c['left']==c['after']==0 for x in cycles for c in x['cycles'])
reloadPeak=max(c['ms'] for x in cycles for c in x['cycles'])
raw=read(root/'control.json')
assert len(raw)==41 and {x['id'] for x in raw}==set(maps)
pairs=[v for x in raw for v in x['results']]
assert len(pairs)==164 and max(x['max'] for x in pairs)<=max(x['controlMax'] for x in pairs)==1
summary.update(probes=probes,created=dom,slowMaps=sorted(slow_ids),fpsOnly=sorted(only_cadence),
    hosts={m:sorted(ids) for m,ids in hosts.items()},traceRepeats=extra,gcOverlaps=len(gc),peakReloadMs=reloadPeak)
save(root/'summary.json',summary)
print('repeated',len(repeat),'gc',len(gc),'peak reload',reloadPeak)
def gc_stat(source):
    p=probes['electron-'+source]
    values=[v['ms'] for v in p['play']]
    return f"{sum(len(p[k]) for k in ['enter','play','leave'])} lần MajorGC, trong đó {len(values)} lần khi chạy điểm, đỉnh khi chạy điểm {max(values,default=0):.1f} ms, đỉnh khi vào map {max((v['ms'] for v in p['enter']),default=0):.1f} ms"
electron_note=f"Trên Electron, bản cũ có {gc_stat('before')}. Bản cuối có {gc_stat('after')}. Số đo thay đổi theo từng phiên, đặc biệt với cửa sổ ẩn."
report=f"""# Adventure · Thu gom bộ nhớ V8 và N13–N14 trên RTX 3050

Mốc gốc [553c2151](../dot-codex-20261220-13/NGHIEM-THU.md) trên nhánh `ui-popup-standard`. Bản duyệt sau hai mốc sửa mã `7a93fc78` và `696cf465`. Xem [số liệu tổng hợp](summary.json) hoặc mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps) sau khi chạy `npm run admin`.

## Kết quả

- {41-len(fail)}/41 map đạt trên cả hai môi trường trong 10 lần chạy. Edge đạt {41-len(hosts['browser'])}/41, Electron đạt {41-len(hosts['electron'])}/41. Đợt trước lần lượt là 21, 32 và 25.
- Trong 20 map có cờ trước, {len(prior-fail)} map hết cờ gồm {names(prior-fail)}.
- Còn {len(old_hit)} map trong danh sách cũ có cờ gồm {names(old_hit)}.
- Thêm {len(later)} map ghi nhận mẫu không đạt gồm {names(later)}.
- {len(misses)}/13.470 mẫu trượt ít nhất một ngưỡng, đợt trước có 32. Edge có {counts['browser']} mẫu, Electron có {counts['electron']}. Có {slowcount} mẫu vượt 25 ms và {sum(q['low']<60 for q in misses)} mẫu dưới 60 FPS. Một mẫu có thể trượt cả hai ngưỡng.
- Phạm vi máy theo yêu cầu là RTX 3050. Chưa kiểm lại trên RTX 2060 hay GPU tích hợp. Đỉnh tải và dựng khi chấm FPS là {peakLoad} ms. [Thử thêm 6 lần mỗi map](cycles.json) có 246 lần đúng map, sau khi rời đều còn 0 texture map, dựng lại chậm nhất {reloadPeak} ms.

## Kiểm riêng V8 trên 20 map ban đầu

Dùng cùng danh sách và cùng thứ tự, chạy ba phiên riêng trên Edge và hai phiên riêng trên Electron. CDP ghi mốc lúc bắt đầu đổi map và trước khi chạy các điểm trên map, kèm sự kiện thu gom bộ nhớ. Không ép thu gom, không chỉnh cờ V8. Mỗi pha được phân loại theo lúc bắt đầu sự kiện. Khoảng chạy điểm gồm cả đặt đội và ổn định trước khi bấm giờ. Các con số này không thay thế các lượt chấm FPS.

| Bản | CPU (s) | JS (MB) | Heap phía trình duyệt (MB) | Bộ nhớ ngoài JS (MB) | Số MinorGC | MajorGC khi vào map (ms) | MajorGC khi chạy điểm (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
{nl.join(rows)}

Các cột bộ nhớ là giá trị lớn nhất trong 20 lần lấy mẫu cuối mỗi map theo Runtime.getHeapUsage, lần lượt là usedSize, embedderHeapUsedSize và backingStorageSize. Không cộng các trường này để suy ra RAM của cả tiến trình. Trên Edge, từ bản gốc tới bản cuối, số lần thu gom lớn giảm từ 3 xuống 2. Đỉnh trong lúc chạy điểm giảm từ 51,5 xuống 28,0 ms. Khi vào Vịnh Đắm Tàu có một lần dài 174,5 ms. Tổng thời gian MajorGC trên Edge tăng trong phép thử này. Mỗi bản chỉ có một lần đo chuyên biệt nên chưa đủ cơ sở kết luận thời gian dừng luôn giảm.

{electron_note}

Đợt chấm điểm chính không bật thu sự kiện V8. Cụ thể, điểm ở Rừng Sâu có khung 278,6 ms và 34 FPS trong phiên Electron thứ tư chỉ đạt đỉnh 8,2 ms khi chạy lại. Vịnh Đắm Tàu có bốn mẫu lỗi, cả bốn đều đạt khi kiểm lại riêng. Giữ nguyên các cờ này. Chưa đủ căn cứ để quy tất cả cho V8.

## Các thay đổi và đối chiếu

1. Khi mở phiên duyệt, hoãn tạo 87 ảnh dự phòng cho heo đến khi vào Farm. Bộ đệm lưu ngoài heap JS sau khi lấy mẫu giảm khoảng 87 MiB tại Chân Núi. [Trước](heap-before.json), [sau](heap-defer.json) và [hai lần vào Farm](fallback.json) đều cho phép đối chiếu. Bản chơi thường vẫn tạo ảnh lúc khởi động.
2. Trong lúc duyệt, ngừng dựng lại thanh công cụ của các khu đang ẩn. Khi trở lại, mỗi khu đọc lại trạng thái hiện tại. Bản đồ nhỏ và bản mở rộng tái sử dụng các ô cùng vị trí. Bốn map đầu của tuyến đo ghi nhận số lần tạo phần tử qua createElement và createElementNS giảm từ {dom['defer']} xuống {dom['hud']}. [Trước](domwalk-defer.json) và [sau](domwalk-hud.json). [Kiểm 41 map](hud-parity.json) khớp ô và vị trí đội khi mở rồi đóng bản mở rộng.
3. Bỏ lượt vẽ nằm hẳn ngoài camera trong chế độ duyệt. Thu gọn bộ đệm RGBA của mặt nạ ngay sau khi đọc. [Kiểm 164 góc nhìn](control.json) có {sum(x['skipped'] for x in pairs)} lượt bỏ qua, tất cả đều ngoài khung. Đã kiểm {sum(x['pixels'] for x in raw)} giá trị alpha với nguồn. So cặp ảnh đầy đủ có {sum(x['different'] for x in pairs)} pixel khác trong {sum(x['pixels'] for x in pairs)}, tối đa 1 đơn vị màu, bằng mức lớn nhất khi vẽ hai lần không bỏ ảnh. [Lần kiểm ban đầu](pixels.json).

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

Đã chạy lại {len(traces)} tổ hợp điểm và môi trường. Đứng 3 giây, đi qua lại 2 giây. Trace qua CDP với `M2D_TRACE=1`, đánh dấu khung Phaser vẽ xong và ghi sự kiện trùng thời gian với các khoảng trên 25 ms. Bật trace làm tăng tải. Xem [Edge](trace-browser.json) và [Electron](trace-electron.json). Không mặc định mọi khoảng trễ là lỗi bộ vẽ hay thu gom rác.

Đo lại có {len(traces)-len(extra)}/{len(traces)} tổ hợp đạt hai ngưỡng. Còn {len(extra)} tổ hợp chưa đạt gồm {', '.join(extra) or 'không'}.

| Map | Môi trường | Điểm | Lượt cũ | FPS đứng | Đỉnh đứng (ms) | FPS đi | Đỉnh đi (ms) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
{nl.join(traces)}

{timing}


## Số liệu từng phiên

| Map | Môi trường | FPS nhỏ nhất | Đỉnh (ms) | Mẫu chưa đạt |
| --- | --- | --- | --- | ---: |
{nl.join(details)}

## Xác minh

Đối chiếu ảnh và mặt nạ trước khi chấm FPS. Đã kiểm riêng nhánh bộ đệm dùng chung và môi trường không có API thu nhỏ. Đã chạy kiểm kiểu, lint, kiến trúc, tài sản, kiểm thử tự động, kiểm tài sản phát hành và hai luồng E2E Adventure. Các lần chạy `npm run check` dùng bản sao riêng theo danh sách tệp commit, tránh các tệp đang sửa dở ở thư mục làm việc.

## Chạy lại

Chạy trên PowerShell từ gốc repo. Dùng thư mục kết quả riêng để bảo toàn các số đo đã lưu. Khởi động máy chủ cục bộ ở cửa sổ thứ nhất.

```powershell
$h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
node --experimental-strip-types "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path
```

Cửa sổ thứ hai dùng cùng biến $h. Đóng máy chủ sau khi đo.

```powershell
$k = "$h/dot-codex-20261220-14"
$env:ANIM_GPU = 'high'
$env:GC14 = '0'
# Trước bước chấm chính có thể đo riêng bằng GC14 trên máy chủ của từng phiên bản.
# Để so với mốc gốc, dùng tool/qaBase.mjs ở cổng 5193 thay cho qa11.mjs.
$ids = Get-Content "$k/ids.txt"
$env:GC14 = '1'
node "$k/tool/fps14.mjs" browser after @ids
node "$k/tool/fps14.mjs" electron after @ids
$env:GC14 = '0'
node "$k/tool/checkHud.mjs"
node "$k/tool/control.mjs"
node "$k/tool/cycles14.mjs"
foreach ($i in 1..5) {{
  foreach ($mode in 'browser','electron') {{
    node "$k/tool/fps14.mjs" $mode $i
    if ($LASTEXITCODE) {{ throw "Lượt đo không hoàn tất" }}
  }}
}}
$env:M2D_TRACE = '1'
foreach ($mode in 'browser','electron') {{
  node "$k/tool/trace14.mjs" $mode
}}
python -B "$k/tool/report14.py"
```
"""
(root/"NGHIEM-THU.md").write_bytes(report.encode())
save(catalog,data)
