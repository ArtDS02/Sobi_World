"""Summarise the five real-render samples from each host without dropping slow frames."""
from pathlib import Path
from collections import Counter
import json
import statistics

root = Path(__file__).resolve().parents[1]
prev = root.parent / "dot-codex-20261220-15"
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
assert len(prior)==12 and len(maps)==41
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

samples={name:read(root/(name+'.json')) for name in ['before','after']}
assert [r['id'] for r in samples['before']]==[r['id'] for r in samples['after']]
def allocated(measure):
    return round(sum(x['bytes'] for x in measure)/sum(x['frames'] for x in measure))
mem=[allocated(samples[k]) for k in ['before','after']]
mem_rows=[]
for a,b in zip(samples['before'],samples['after']):
    mem_rows.append(f"| {maps[a['id']]['name']} | {a['frames']} | {allocated([a])} | {b['frames']} | {allocated([b])} |")
cadence={mode:[] for mode in modes}
for mode in modes:
    for run in range(1,6):
        values=read(root/f"frames-{mode}-high-{run}.json")
        dist=[fps for m in values['rows'] for v in m['rows'][0] for fps in (v[0],v[2])]
        assert len(dist)==2694
        cadence[mode].append(statistics.median(dist))
hud=read(root/'hud-parity.json')
assert len(hud)==41 and {x['id'] for x in hud}==set(maps)
cycles=read(root/'cycles.json')
assert len(cycles)==41 and {x['id'] for x in cycles}==set(maps) and all(len(x['cycles'])==6 and 'RTX 3050' in x['adapter'] for x in cycles)
assert all(c['id']==x['id'] and c['unloaded'] and c['ok'] and c['left']==c['after']==0 for x in cycles for c in x['cycles'])
reloadPeak=max(c['ms'] for x in cycles for c in x['cycles'])
raw=read(root/'control.json')
assert len(raw)==41 and {x['id'] for x in raw}==set(maps)
pairs=[v for x in raw for v in x['results']]
assert len(pairs)==164 and max(x['max'] for x in pairs)<=max(x['controlMax'] for x in pairs)==1
summary.update(allocations=mem,medians=cadence,slowMaps=sorted(slow_ids),fpsOnly=sorted(only_cadence),
    hosts={m:sorted(ids) for m,ids in hosts.items()},traceRepeats=extra,gcOverlaps=len(gc),peakReloadMs=reloadPeak)
stress={}
for mode in modes:
    source=read(root/f'frames-{mode}-high-stress.json')
    assert 'RTX 3050' in source['adapter'] and source['power']=='Online' and source['loop']<=3
    assert Counter(x['id'] for x in source['rows'])==Counter({mid:4 for mid in fail})
    values=[v for x in source['rows'] for v in x['rows'][0]]
    assert len(values)==164 and all(0<v[4]<=120 for v in values)
    assert len(source['render'])==len(values)*26
    major=[e['dur']/1000 for e in source['gc'] if e['name']=='MajorGC']
    stress[mode]=dict(peak=max(max(v[1],v[3]) for v in values),low=min(min(v[0],v[2]) for v in values),major=major)
    assert stress[mode]['low']>=60 and stress[mode]['peak']<=25
for x in cycles:
    mid=x['id']
    loads=[v['ms'] for mode in modes for v in results[mid][mode]]
    ms=max(v['ms'] for v in x['cycles'])
    maps[mid]['checks'][14]=f'Dựng {min(loads)}–{max(loads)} ms · RTX 3050 · 6/6 lần ra còn 0 texture · quay lại tối đa {ms} ms · chưa đo GPU tích hợp'
summary.update(stress=stress)
save(root/'summary.json',summary)
print('repeated',len(repeat),'gc',len(gc),'peak reload',reloadPeak)
report=f"""# Adventure · Hiệu năng bản duyệt và cân bằng

Mốc [c9e47269](../dot-codex-20261220-15/NGHIEM-THU.md), nhánh `ui-popup-standard`. Đo bản `70cd940e` sau hai commit `cf9309d8` và `ce997427`. [Kiểm cân bằng](CAN-BANG.md) · [Chỉ số từng map](summary.json) · [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps).

## Kết quả RTX 3050

- {41-len(fail)}/41 map đạt cả N13 và N14, trước đó 29. Edge đạt {41-len(hosts['browser'])}/41 và Electron {41-len(hosts['electron'])}/41, trước đó lần lượt 39 và 29.
- Trong 12 map ban đầu, {len(prior-fail)} hết cờ gồm {names(prior-fail)}.
- {len(old_hit)} map cũ còn cờ gồm {names(old_hit)}. Có {len(later)} map phát sinh cờ gồm {names(later)}.
- Có {len(misses)} mẫu trượt trên 13.470 mẫu, trước đó 18. Edge có {counts['browser']}, Electron có {counts['electron']}. Trong đó {slowcount} mẫu vượt 25 ms, {sum(q["low"]<60 for q in misses)} dưới 60 FPS, có thể trùng nhau. Đỉnh {max(v['peak'] for item in results.values() for runs in item.values() for v in runs)} ms, trước đó 542,2 ms.
- Thời gian nạp và dựng cao nhất là {peakLoad} ms. [Thử rời và vào lại](cycles.json) đúng 246/246 lần, sau khi rời còn 0 texture map, dựng lại tối đa {reloadPeak} ms.
- Trung vị FPS theo cửa sổ 12 khung trong từng phiên Edge là {fmt(cadence['browser'])}, Electron là {fmt(cadence['electron'])}. Đây là số mô tả, giữ từng mẫu trượt kể cả khi đo lại đạt. Chưa đo trên RTX 2060 hoặc GPU tích hợp.

## Kiểm lại khi đổi map liên tục

Bờ Mai Nứt chiếm 5/15 mẫu chậm, Xưởng Tượng có 2 mẫu, gồm đỉnh 372,8 ms tại rương mở ô (9, 6) trên Electron. Cả hai map trượt trên cả hai môi trường. Ở khung tương ứng, bộ đo phần cập nhật map ghi 0,2 ms tại Xưởng Tượng và 0,1 ms ở khung 310,6 ms tại Bờ Mai Nứt. Phần đo này chưa bao trọn cả khung Phaser hoặc thời gian chờ GPU. Phiên chính không bật trace, chưa xác định nguyên nhân của các khoảng chậm.

Sau khi đo lại 15/15 điểm riêng, thử thêm bốn vòng qua cả 10 map còn cờ trong mỗi môi trường. Mỗi vòng gồm ba điểm đầu và mọi điểm đã trượt trên mỗi map, loại điểm trùng. Ghi thời gian các khung vẽ xong và sự kiện V8 trên luồng chính, không ép thu gom. 328/328 mẫu đạt trên hai môi trường. [Edge](frames-browser-high-stress.json) thấp nhất 131 FPS, đỉnh 21,5 ms. [Electron](frames-electron-high-stress.json) thấp nhất 133 FPS, đỉnh 19,6 ms. Thu gom lớn nhất 10,3 ms. Các lần thử riêng không tái hiện các khung chậm nên vẫn giữ cờ. Nếu đo thêm, nên ghi lịch luồng và GPU trong chính phiên dài, ưu tiên hai map này.

## Thay đổi và đối chiếu hình

- Khi vẽ các mảnh hình không xoay, dùng lại hai biên trên mỗi trục, giữ các mốc làm tròn Float32 và độ dịch pixel như Phaser. Vẫn tính đủ ma trận nếu có xoay. Màu được ghi thẳng vào bộ đệm 32 bit. [So pixel trực tiếp với Phaser](control.json) ở 164 góc nhìn trên 41 map có chênh tối đa 1 mức màu, bằng đối chứng. Đã kiểm mặt nạ alpha và [bản đồ nhỏ](hud-parity.json).
- Vị trí và tầm chạm của quái dùng chung cho các khung liên tiếp, cập nhật khi quái đổi hình. Vẫn kiểm ngủ, đã hạ, thời gian miễn chạm và khoảng cách tại từng khung. Đối chiếu với phép kiểm tương tác gốc. Bộ vẽ không lặp lệnh đổi trạng thái hiển thị khi không có thay đổi.
- Đo riêng qua HeapProfiler trên Edge khi đứng tại điểm xuất hiện trong 7 giây mỗi map, lấy mẫu mỗi 16 KiB và tính cả đối tượng đã thu gom. Ước tính tổng cấp phát chia số khung từ [{mem[0]}](before.json) xuống [{mem[1]}](after.json) byte/khung, giảm {round(100*(1-mem[1]/mem[0]),1)}%. Đây là phép lấy mẫu bộ nhớ JS độc lập với lượt chấm, không phải tổng RAM hoặc VRAM. Thay đổi dữ liệu duyệt được chạy trước lần đo bộ nhớ đầu tiên.

| Map | Khung trước | Byte/khung trước | Khung sau | Byte/khung sau |
| --- | ---: | ---: | ---: | ---: |
{nl.join(mem_rows)}

## Cân bằng

Đã chạy 333.436 trận trong tập so sánh cuối. Với đội chuẩn ở cấp giữa, tỷ lệ thắng trọn tuyến Tàn Tích Cổ tăng 5% lên 43,8% và Thành Đèn Tắt từ 0% lên 58,8%. Số phương án gặp quái dưới 50% thắng khi đánh riêng giảm từ 14 xuống 0. Đội khởi tạo của Chơi thử vẫn chỉ thắng 2/80 trận riêng tại Điện Phong Ấn. Các mức thưởng và giới hạn của phép mô phỏng có trong [báo cáo chi tiết](CAN-BANG.md).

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

Đã chạy npm run check theo danh sách tệp ở bản sao riêng, 2.920 bài kiểm thử đạt. Chạy lại 115 bài Adventure, kiểm tra tài sản phát hành và hai E2E Adventure đều qua. Chạy lại từ gốc repo, cửa sổ PowerShell thứ nhất khởi động máy chủ QA cục bộ chỉ dùng thế giới thử.

    $h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
    node --experimental-strip-types "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path

Cửa sổ thứ hai cùng biến $h. Lệnh ghi vào thư mục đo, lưu bản sao trước khi chạy lại.

    $p = "$h/dot-codex-20261220-16"
    $env:ANIM_GPU = 'high'
    $env:GC14 = '0'
    node "$p/tool/checkHud.mjs"
    node "$p/tool/control.mjs"
    node "$p/tool/memory16.mjs" after
    foreach ($i in 1..5) {{
      foreach ($mode in 'browser','electron') {{
        node "$p/tool/fps16.mjs" $mode $i
        if ($LASTEXITCODE) {{ throw "Lượt đo không hoàn tất" }}
      }}
    }}
    $env:M2D_TRACE = '1'
    foreach ($mode in 'browser','electron') {{
      node "$p/tool/trace16.mjs" $mode
    }}
    node "$p/tool/cycles16.mjs"
    # stress.mjs dùng danh sách cờ từ summary.json đã lưu của đợt này.
    foreach ($mode in 'browser','electron') {{
      node "$p/tool/stress.mjs" $mode stress
    }}
    python -B "$p/tool/report16.py"
"""
(root/"NGHIEM-THU.md").write_bytes(report.encode())
save(catalog,data)
