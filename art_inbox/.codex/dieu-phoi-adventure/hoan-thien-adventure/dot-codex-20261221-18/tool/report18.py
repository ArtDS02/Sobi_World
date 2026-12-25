"""Summarise the five real-render samples from each host without dropping slow frames."""
from pathlib import Path
from collections import Counter
import json
import statistics

root = Path(__file__).resolve().parents[1]
prev = root.parent / "dot-codex-20261221-17"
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
assert len(prior)==3 and len(maps)==41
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
for x in cycles:
    mid=x['id']
    loads=[v['ms'] for mode in modes for v in results[mid][mode]]
    ms=max(v['ms'] for v in x['cycles'])
    maps[mid]['checks'][14]=f'Dựng {min(loads)}–{max(loads)} ms · RTX 3050 · 6/6 lần ra còn 0 texture · quay lại tối đa {ms} ms · chưa đo GPU tích hợp'
v8={}
v8_table=[]
v8_focus=[]
for stage, label in [('before','Trước'),('after','Sau')]:
    f='continuous-electron-'+stage+'.json'
    x=read(root/f)
    assert 'RTX 3050' in x['adapter'] and x['power']=='Online' and x['loop']<=3
    assert x['frames']==35022 and not x['status']['dataLossOccurred'] and len(x['marks'])==123
    assert {q['id'] for q in x['heapByMap']}==set(maps)
    marks={m['id']:m['ts'] for m in x['marks']}
    origin=marks['enter:map_forest_edge']
    major=[e['dur'] for e in x['gc'] if e['name']=='V8.GC_MARK_COMPACTOR']
    peak=max(major, default=0)/1000
    peakHeap=max(m['heap'] for m in x['heapByMap'])/1e6
    peakStore=max(m['external'] for m in x['heapByMap'])/1e6
    v8[stage]=dict(major=len(major),peakMajor=peak,heap=peakHeap,backingStorage=peakStore,spikes=x['spikes'])
    v8_table.append(f"| [{label}]({f}) | {len(major)} | {peak} | {peakHeap:.1f} | {peakStore:.1f} | {len(x['spikes'])} |")
    for row in x['heapByMap']:
        mid=row['id']
        if mid not in prior|fail:continue
        q=next(m for m in x['rows'] if m['id']==mid)
        a,b=(marks[k+':'+mid] for k in ['play','leave'])
        high=max(max(v[1],v[3]) for v in q['rows'][0])
        v8_focus.append(f"| {label} | {maps[mid]['name']} | {(a-origin)/1e6:.2f}–{(b-origin)/1e6:.2f} | {row['major']} | {row['maxGC']/1000} | {high} |")
hold=[]
long_gc=[]
summary['longSession']={}
for trial in ['hold-electron-gate','hold-electron-bush','lean-electron-bush']:
    x=read(root/(trial+'.json'))
    row,=x['rows']
    lean=trial.startswith('lean')
    assert x['frames']==(0 if lean else row['n']) and not x['status']['dataLossOccurred']
    assert x['power']=='Online' and x['loop']<=3 and "RTX 3050" in x['adapter']
    assert row['id']=='map_ruins_crypt' and row['xmax']>row['xmin'] and row['end']>=(275000 if 'bush' in trial else 125000)-30
    summary['longSession'][trial]=dict(frames=row['n'],peak=round(row['peak'],1),slow=len(row['spans']))
    for g in x['spikes']:
        duration=lambda name:max((e['dur']/1000 for e in g['gc'] if e['name']==name),default=None)
        long_gc.append(f"| [{trial}]({trial}.json) | {g['s']:.3f} | {g['us']/1000} | {duration('V8.GC_MARK_COMPACTOR') or '—'} | {duration('V8.GC_HEAP_EMBEDDER_TRACING_EPILOGUE') or '—'} |")
lean_row=row
rune=maps['map_ruins_crypt']
rune['notes']=[s for s in rune['notes'] if not s.startswith('Phiên dài Electron ·')]
rune['notes'].append('Phiên dài Electron · Hầm Mộ Rune (36, 18) có hai khung 36,1 và 37,7 ms ở giây 111 và 217 trùng GC của V8. Lượt không lưu dấu từng khung vẫn có 37,8 và 28,1 ms. Theo dõi riêng dù 360 mẫu N13–N14 đạt.')

for test,title in [('gate','Cổng đã mở (16, 33)'),('bush','Chỗ rậm 7 (36, 18)')]:
    file='hold-electron-'+test+'.json'
    x=read(root/file)
    row,=x['rows']
    assert x['frames']==row['n'] and not x['status']['dataLossOccurred'] and 'RTX 3050' in x['adapter']
    assert row['id']=='map_ruins_crypt' and row['xmax']>row['xmin'] and row['start']<107000 and row['end']>116000
    hold.append(f"| [{title}]({file}) | {row['n']} | {row['start']/1000:.1f}–{row['end']/1000:.1f} | {row['around']:.1f} | {row['peak']:.1f} | {len(row['spans'])} |")
summary.update(v8=v8)
for q in misses:
    sample=read(root/f"frames-{q['mode']}-high-{q['run']}.json")
    row=next(x for x in sample['rows'] if x['id']==q['id'])
    spike=next((e for e in row['spikes'] if e['name']==q['point']),None)
    if spike:q['profile']=spike['top']
focus=[]
for mid in maps:
    if mid not in prior: continue
    rows=[q for group in results[mid].values() for q in group]
    total=len(points[mid])*len(rows)
    old=max(q['peak'] for q in baseline['misses'] if q['id']==mid)
    focus.append(f"| {maps[mid]['name']} | {total-sum(q['failed'] for q in rows)}/{total} | {min(q['low'] for q in rows)} | {old} | {max(q['peak'] for q in rows)} |")
profiles=[]
for q in misses:
    a,b=sorted(q['profile'],key=lambda x:x['t'])
    profiles.append(f"| {maps[q['id']]['name']} | {modes[q['mode']]} {q['run']} | {b['t']/1000:.4f} | {a['heapMB']} → {b['heapMB']} | {b['workMs']:.1f} |")
save(root/'summary.json',summary)
peak=max(z['peak'] for x in results.values() for items in x.values() for z in items)
print("Peak",peak,"low",min(z['low'] for x in results.values() for items in x.values() for z in items))
print("remaining",summary['remaining'],"new",summary['new'])
report=f"""# Adventure · Đợt 18 · Khung hình trong phiên dài

Bản đo `ce4adc86`. Mốc [3e1a89d2](../dot-codex-20261221-17/NGHIEM-THU.md), nhánh `ui-popup-standard`. [Số đo](summary.json) · [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps).

## Kết quả RTX 3050

- {41-len(fail)}/41 map đạt cả N13 và N14, trước đó 38. Edge đạt {41-len(hosts['browser'])}/41 và Electron {41-len(hosts['electron'])}/41, trước đó lần lượt 40 và 39.
- Trong 3 map cũ, {len(prior-fail)} hết cờ ({names(prior-fail)}), {len(old_hit)} còn cờ. Phát sinh {len(later)} cờ ({names(later)}).
- {len(misses)}/13.470 mẫu trượt, trước đó 4. Có {slowcount} mẫu vượt 25 ms và {sum(q["low"]<60 for q in misses)} dưới 60 FPS, tính theo từng mẫu. Đỉnh {peak} ms, trước đó 60,4 ms.
- Nạp và dựng tối đa {peakLoad} ms. [Ra và vào lại](cycles.json) đủ 246/246 lần, còn 0 texture map khi rời. Dựng lại tối đa {reloadPeak} ms.
- Trung vị FPS của cửa sổ 12 khung trong từng phiên Edge là {fmt(cadence['browser'])}, Electron là {fmt(cadence['electron'])}. Chưa đo trên RTX 2060 hoặc GPU tích hợp.

| Map ưu tiên | Mẫu đạt | FPS thấp nhất | Đỉnh cũ (ms) | Đỉnh mới (ms) |
| --- | ---: | ---: | ---: | ---: |
{nl.join(focus)}

## Hầm Mộ Rune và thu gom bộ nhớ

Ở đợt trước, Electron ghi hai khung 60,4 và 55,6 ms khi đi ở hai vị trí khác nhau quanh giây 111. Bộ nhớ JS giảm cùng thời điểm. Đợt này mỗi lượt trace V8 đi liền 41 map, không ép thu gom và không dừng ghi giữa các map. Mỗi lượt có 35.022 dấu khung vẽ xong, không mất sự kiện. Tính cả hai khung ổn định khi đặt đội trong cột cuối, bỏ khoảng chuyển map. Cột bộ nhớ là giá trị lớn nhất trong 41 lần đọc sau mỗi map, không đại diện tổng RAM hoặc VRAM.

| Electron | Số lần nén heap lớn | Dài nhất (ms) | Heap JS (MB) | Bộ nhớ đệm ngoài heap (MB) | Khoảng >25 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
{nl.join(v8_table)}

Thời gian tính từ lúc bắt đầu vào map đầu tiên, tốc độ chạy từng lượt khác nhau. Chỉ lấy sự kiện V8 trên luồng chính kéo dài ít nhất 0,5 ms, không cộng các tác vụ lồng nhau. Các lượt này tách riêng khỏi chấm N13 và N14.

| Lượt | Map | Thời gian chơi (s) | Số lần nén lớn | Tác vụ GC dài nhất (ms) | Đỉnh đứng hoặc đi (ms) |
| --- | --- | ---: | ---: | ---: | ---: |
{nl.join(v8_focus)}

Hai lượt Electron riêng đi qua lại tại hai vị trí từng chậm ở Hầm Mộ Rune. Khoảng giây tính từ khi tải trang. Giữ nguyên bộ hẹn khung và quái trong game. Ghi V8 liên tục, không trộn với 10 lượt chấm.

| Vị trí | Khung | Thời gian (s) | Đỉnh giây 107–116 (ms) | Đỉnh cả lượt (ms) | Khung >25 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
{nl.join(hold)}

**Hầm Mộ Rune còn giật trong phép thử kéo dài.** Tại ô (36, 18), cả hai khung quá ngưỡng trùng với V8 nén heap trên luồng chính. Cột cuối là một phần của chu kỳ thu gom, không cộng dồn. Lượt đối chứng [không lưu dấu từng khung](lean-electron-bush.json) đo bằng đồng hồ postrender và chỉ dùng mốc đầu lượt để đồng bộ thời gian với trace V8. Lượt này ghi {lean_row['n']} khung, đỉnh {lean_row['peak']:.1f} ms, có {len(lean_row['spans'])} khung trên 25 ms. Cả hai khoảng chậm của lượt đối chứng chứa sự kiện `V8.GCFinalizeMCReduceMemory` dài 30,111 và 25,425 ms. Mỗi cặp khung chậm cách nhau khoảng 106 giây. Việc bỏ dấu từng khung không loại được độ trễ. Chưa đủ dữ liệu để xem đây là chu kỳ cố định. Giữ nguyên cơ chế thu gom của V8, không thay cờ khởi động chung của Electron để tránh thay đổi mức dùng bộ nhớ ngoài Adventure.

| Lượt | Bắt đầu (s) | Khoảng khung (ms) | V8 nén heap (ms) | Kết thúc truy vết đối tượng phía trình duyệt (ms) |
| --- | ---: | ---: | ---: | ---: |
{nl.join(long_gc)}

Trong phép chấm N13–N14 ở hai phiên Electron khác nhau, khung chậm xuất hiện cách nhau 0,5 ms theo thời gian từ khi tải trang, gần mốc 111 giây từng gặp ở Hầm Mộ Rune. Hai điểm lần này thuộc Đầm Sương và Rạn San Hô. Cả bốn mẫu trượt đều ghi nhận heap JS giảm giữa hai lần đọc quanh khung chậm. Thời gian cập nhật logic map chỉ chiếm 0–0,2 ms. Đây là dấu hiệu cần theo dõi theo thời gian phiên, chưa đủ để kết luận V8 hay GPU gây ra từng khung chậm. Không bỏ cờ khi đo riêng đạt.

| Map | Phiên | Thời điểm cập nhật (s) | Heap JS (MB) | Logic map (ms) |
| --- | --- | ---: | ---: | ---: |
{nl.join(profiles)}

## Bộ nhớ và hình ảnh

Trong bản duyệt, bộ vẽ đọc trực tiếp các giá trị camera và độ trong suốt đã có của Phaser, dự phòng bằng thuộc tính công khai. Gói ảnh dùng một chỉ mục chung, chỉ tải riêng từng URL thiếu. Khi rời map, trình duyệt hỗ trợ chuyển quyền sở hữu bộ đệm sẽ trả vùng nhớ mặt nạ alpha ngay. Phần tương tác dùng lại danh sách vật, bỏ qua phép chiếu khi nhãn chưa đến hạn gửi nhưng vẫn cập nhật ngay khi đổi mục tiêu. Kiểm khoảng cách loại sớm quái nằm ngoài hình chữ nhật bao elip, giữ phép tính giao chạm tại biên. Không đổi luật, nội dung hoặc cờ dev.

Đo HeapProfiler ở điểm xuất hiện trong 7 giây mỗi map, lấy mẫu mỗi 16 KiB, tính cả đối tượng đã thu gom. Ước tính tổng byte chia số khung giảm từ [{mem[0]}](before.json) xuống [{mem[1]}](after.json), tương ứng {round(100*(1-mem[1]/mem[0]),1)}%. Đây là phép lấy mẫu độc lập với lượt chấm. Lượng cấp phát ước tính giảm nhưng lần nén heap dài nhất và đỉnh bộ nhớ ngoài heap trong lượt ghi V8 đều tăng. Không suy ra nguyên nhân từng khung trễ chỉ từ thay đổi bộ nhớ.

| Map | Khung trước | Byte/khung trước | Khung sau | Byte/khung sau |
| --- | ---: | ---: | ---: | ---: |
{nl.join(mem_rows)}

[So hình](control.json) ở 164 góc nhìn với Phaser, chênh tối đa 1 mức màu bằng đối chứng. Đối chiếu mặt nạ alpha và [bản đồ nhỏ](hud-parity.json) trên 41 map.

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

Trên bản đo, `npm run check` đạt 2.923 kiểm thử. Chạy riêng 213 kiểm thử Adventure, nhãn và gói ảnh đều đạt. `npm run assets:release` đạt. Cả hai kịch bản Playwright của `tests/e2e/adventure.spec.ts` đều đạt. Môi trường kiểm thử tách riêng, dùng dữ liệu tạm.

Từ cửa sổ PowerShell tại gốc repo, chạy máy chủ riêng với thế giới thử trong bộ nhớ.

    $h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
    node --import tsx "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path

Cửa sổ thứ hai dùng cùng biến $h. Để giữ số liệu gốc, sao chép thư mục tool sang thư mục mới cùng cấp với đợt 18. Thay đường dẫn $p tương ứng. Đo before trên 3e1a89d2, khởi động lại máy chủ khi đổi bản. sweep.py dùng lại lượt đã đủ số điểm, chạy tiếp lượt còn thiếu. report18.py ghi phần chấm và ghi chú hiệu năng vào danh mục admin.

    $p = "$h/dot-codex-20261221-18"
    node "$p/tool/memory18.mjs" before
    node "$p/tool/continuous.mjs" electron before
    # Sau khi đổi bản
    node "$p/tool/memory18.mjs" after
    node "$p/tool/control.mjs"
    node "$p/tool/checkHud.mjs"
    python -B "$p/tool/sweep.py"
    node "$p/tool/hold.mjs" electron gate 125000
    node "$p/tool/hold.mjs" electron bush 275000
    node "$p/tool/hold.mjs" electron bush 275000 lean
    python -B "$p/tool/report18.py"
"""
(root/"NGHIEM-THU.md").write_bytes(report.encode())
before=read(catalog)
for old,m in zip(before['maps'],data['maps'],strict=True):
    assert old['id']==m['id']
    assert old['checks'][:12]==m['checks'][:12] and old['checks'][15:]==m['checks'][15:]
    assert all(old[k]==m[k] for k in old if k not in ('notes','checks'))
save(catalog,data)
