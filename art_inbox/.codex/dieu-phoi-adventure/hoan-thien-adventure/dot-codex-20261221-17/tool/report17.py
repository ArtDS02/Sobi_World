"""Summarise the five real-render samples from each host without dropping slow frames."""
from pathlib import Path
from collections import Counter
import json
import statistics

root = Path(__file__).resolve().parents[1]
prev = root.parent / "dot-codex-20261220-16"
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
assert len(prior)==10 and len(maps)==41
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
partial=read(root/'interrupted-edge-4.json')
assert len(partial['rows'])==25 and sum(len(m['tests']) for m in partial['rows'])==833
partial_slow=[(m['id'],i,v) for m in partial['rows'] for i,v in enumerate(m['rows'][0]) if max(v[1],v[3])>25 or min(v[0],v[2])<60]
assert len(partial_slow)==1 and partial_slow[0][:2]==('map_forest_marsh',30)
follow,=read(root/'trace-interrupted.json')
assert follow['map']==follow['id']=='map_forest_marsh' and follow['p']['name']=='Chỗ rậm 4' and follow['samples'][1]['maxMove']>0
peaks=fmt(v['peak'] for v in follow['samples'])
note=f"Đo khung Phaser · Ngoài 5 phiên Edge đủ, lượt gián đoạn ghi 29 ms ở Đầm Sương, ô (22, 40). Đo riêng đứng và đi {peaks} ms."
maps[follow['id']]['notes'].append(note)
summary.update(interrupted=dict(samples=833,misses=partial_slow,recheck=follow['samples']))
continuous=read(root/'continuous-electron.json')
assert continuous['frames']==35022 and not continuous['status']['dataLossOccurred']
major=[g['dur'] for g in continuous['gc'] if g['name']=='V8.GC_MARK_COMPACTOR']
marks={m['id']:m['ts'] for m in continuous['marks']}
crypt=[g['dur'] for g in continuous['gc'] if marks['play:map_ruins_crypt']<=g['ts']<marks['leave:map_ruins_crypt']]
summary.update(v8=dict(frames=continuous['frames'],maxUs=max(major),collections=len(major),spikes=continuous['spikes']))
diag=read(root/'diagnostics.json')
diag_rows=[f"| {k} | {v['median']}% | {v['p95']:.1f}% | {v['peak']}% | {v['memory']} | {v['over19']} | {len(v['over25'])} |" for k,v in diag.items()]
overlaps = [f"| {label} | {maps[g['id']]['name']} | {g['ms']} | {g['main'][0]/1000} | {g['gpu'][0]/1000} | {g['gpuPercent']}% |" for mode,label in modes.items() for g in diag[mode+'-final']['over25']]
summary.update(diagnostics=diag,finalBytes=allocated(read(root/'final.json')))
save(root/'summary.json',summary)
print('repeated',len(repeat),'gc',len(gc),'peak reload',reloadPeak)
report=f"""# Adventure · Hiệu năng map và đội Chơi thử

Từ [e38e78ea](../dot-codex-20261220-16/NGHIEM-THU.md) · nhánh `ui-popup-standard` · [Số đo từng map](summary.json) · [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review/maps).

## Kết quả trên RTX 3050

- {41-len(fail)}/41 map đạt cả N13 và N14, trước đó 31. Edge đạt {41-len(hosts['browser'])}/41 và Electron {41-len(hosts['electron'])}/41, trước đó mỗi môi trường 35.
- Trong 10 map có cờ ban đầu, {len(prior-fail)} hết cờ gồm {names(prior-fail)}. Còn {len(old_hit)} map cũ gồm {names(old_hit)}. Ghi nhận {len(later)} map mới gồm {names(later)}.
- {len(misses)}/13.470 mẫu trượt, trước đó 15. Trong đó {slowcount} mẫu vượt 25 ms và {sum(q["low"]<60 for q in misses)} dưới 60 FPS, có thể trùng. Đỉnh {max(z['peak'] for x in results.values() for items in x.values() for z in items)} ms, trước đó 372,8 ms.
- Nạp và dựng tối đa {peakLoad} ms. [Ra và vào lại](cycles.json) đủ 246/246 lần, còn 0 texture map khi rời. Dựng lại tối đa {reloadPeak} ms.
- Trung vị FPS của cửa sổ 12 khung trong từng phiên Edge là {fmt(cadence['browser'])}, Electron là {fmt(cadence['electron'])}. Chưa đo trên RTX 2060 hoặc GPU tích hợp.

[Phiên Edge bị ngắt khi ứng dụng cập nhật](interrupted-edge-4.json) có 833 mẫu trên 25 map, một mẫu đứng 29 ms ở Đầm Sương, Chỗ rậm 4, ô (22, 40). [Đo lại tại chỗ](trace-interrupted.json) có đỉnh đứng / đi {peaks} ms. Giữ ghi chú này trong admin. Số liệu chấm ở trên dùng năm phiên đầy đủ mỗi môi trường, gồm cả lượt Edge 4 chạy lại từ đầu.

## Đo GPU và luồng chính trong phiên dài

Mốc before là e38e78ea, after là 145d94a9, final là bản bù trễ 5ac5a635 dùng để chấm N13–N15. Đợt đo bản trung gian bị ngắt, đã lưu [sáu phiên và một phần phiên thứ bảy](145d94a9/). Không gộp kết quả giữa các phiên bản.

Chạy riêng trước và sau sửa, mỗi lần đi liên tục 41 map với 1.347 điểm mỗi môi trường, cờ dev, RTX 3050. Ghi 35.022 mốc postrender mỗi phiên, gồm cả hai khung ổn định ở mỗi điểm. Chia trace Edge mỗi bốn map, Electron từng map, giữ nguyên tiến trình và thế giới thử. Lần thử gom bốn map Electron bị đầy bộ đệm nên đã chạy lại. Các phiên dưới đây có đủ khung và không báo mất sự kiện. [Kết quả tổng hợp](diagnostics.json).

| Phiên | Tải GPU trung vị | P95 | Đỉnh | Bộ nhớ GPU toàn máy tối đa (MiB) | Khoảng ≥19 ms | Khoảng >25 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
{nl.join(diag_rows)}

Lấy mẫu nvidia-smi toàn máy cách khoảng 500 ms, chỉ tính mẫu trong khoảng chơi. Trace CDP lưu tác vụ từ 0,5 ms trên CrRendererMain và CrGpuMain, lọc theo thời điểm bấm mốc trong phiên. Khoảng trễ lấy từ hai lần vẽ xong liên tiếp trong cùng map, kể cả khi đặt lại vị trí. Độ dài tác vụ là phần trùng dài nhất trong 24 sự kiện được giữ tại mỗi khoảng. Không cộng các sự kiện lồng nhau. Tải GPU lấy mẫu thưa và thời gian luồng GPU của Chromium không cho biết chính xác thời gian thực thi từng lệnh trên GPU.

- Trước sửa, 7 khoảng vượt 25 ms. Tại Điện Phong Ấn trên Electron, khoảng 199,4 ms chỉ trùng tối đa 1,09 ms tác vụ chính và 0,56 ms luồng GPU. Tại Mỏ Quặng Bỏ Hoang, khoảng 25,9 ms trùng 20,7 ms MajorGC. Chưa đủ bằng chứng để quy mọi lần chậm cho cùng một nguyên nhân.
- Chơi thử ưu tiên tác vụ tương tác với scheduler.postTask nếu có. Đặt chu kỳ 1.000/165 ms và dùng thời gian thực của Phaser. Giữ setTimeout làm dự phòng, kiểm tác vụ cũ khi ngủ và thức. Các phiên sau sửa đều xác nhận bộ hẹn mới hoạt động.
- Ở bản trung gian còn một khoảng 26,326 ms tại Đỉnh Dung Nham, trùng 5,75 ms tác vụ chính. Khoảng này nằm ngoài các cửa sổ chấm đứng và đi, vốn có đỉnh 22,7 ms Electron và 22,8 ms Edge trong hai phiên trace. Số khoảng từ 19 ms tăng ở cả hai môi trường so với trước sửa. Hai thay đổi được đo cùng nhau, chưa tách riêng tác động của bộ hẹn. Các lượt chấm N13 và N14 bên dưới chạy độc lập, tắt trace.
- [Edge trước](profile-browser-high-before.json) · [Edge sau](profile-browser-high-after.json) · [Electron trước](profile-electron-high-before.json) · [Electron sau](profile-electron-high-after.json). [Edge cuối](profile-browser-high-final.json) · [Electron cuối](profile-electron-high-final.json). Tải phần cứng nằm trong sáu tệp gpu-*.csv cùng thư mục.

- Ở bản cuối, nếu tác vụ bị muộn thì lần hẹn kế tiếp trừ phần đã trễ, chờ tối thiểu 1 ms. Không chạy bù nhiều khung. Có {sum(len(diag[k]['over25']) for k in diag if k.endswith('-final'))} khoảng vượt ngưỡng trong hai phiên trace cuối.

| Môi trường | Map | Khoảng (ms) | Tác vụ chính trùng dài nhất (ms) | Tác vụ GPU trùng dài nhất (ms) | Mẫu tải GPU gần nhất |
| --- | --- | ---: | ---: | ---: | ---: |
{nl.join(overlaps) or 'Không có khoảng vượt ngưỡng.'}

Trong cửa sổ chấm đứng và đi của hai lượt có trace cuối, đỉnh là 22,6 ms trên Edge và 22,9 ms trên Electron. Bảy khoảng chậm ở bảng trên xuất hiện khi tính cả hai khung ổn định lại sau khi đặt đội. Thống kê N13 và N14 dùng các lượt không bật trace.

Ở lượt Electron 3 và 4 không bật trace, Hầm Mộ Rune chậm ở hai vị trí khác nhau quanh giây 111. Hai mẫu có thời gian khung lớn nhất trong từng khoảng cho thấy bộ nhớ JS giảm từ 214,4 xuống 149,4 MB và từ 213,6 xuống 149,5 MB. Tổ Mây trên Edge giảm từ 154,4 xuống 109,8 MB. Chênh lệch là dấu hiệu cần kiểm tra thu gom bộ nhớ. Không thể xác định trực tiếp nguyên nhân từ các khung không bật trace.

[Đo V8 liên tục trên Electron](continuous-electron.json) qua 41 map, 35.022 mốc khung, không mất sự kiện và không ép thu gom. Trong {len(major)} lần V8.GC_MARK_COMPACTOR, lần dài nhất là {max(major)/1000} ms. Ở Hầm Mộ Rune, lần thu gom dài nhất trong lúc chơi là {max(crypt,default=0)/1000} ms. Số khoảng trên 25 ms khi chơi trong phiên này là {len(continuous['spikes'])}. Chưa xác định được nguyên nhân của hai lần trễ ở giây 111.

## Nước và bộ nhớ

- 13.110 ô nước trên 36 map dùng một đối tượng Phaser mỗi lớp. Vẫn dùng shader gốc và cắt theo camera. [So hình](control.json) ở 164 góc nhìn với ảnh Phaser theo từng ô và đối chiếu alpha, chênh tối đa 1 mức màu, bằng đối chứng. [Kiểm bản đồ nhỏ](hud-parity.json) trên 41 map.
- Đo HeapProfiler ở điểm xuất hiện trong 7 giây mỗi map, lấy mẫu mỗi 16 KiB gồm cả đối tượng đã thu gom. Tổng byte ước tính chia số khung ở bản trung gian giảm từ [{mem[0]}](before.json) xuống [{mem[1]}](after.json), tương ứng {round(100*(1-mem[1]/mem[0]),1)}%. Bảng này so hai lần trước và sau khi gom nước. [Đo lại sau khi bù thời gian](final.json) ghi {summary['finalBytes']} byte/khung. Tổng ước tính ở lần cuối giảm {round(100*(1-summary["finalBytes"]/mem[0]),1)}% so với trước. Bãi Vỏ Sò tăng nhẹ ở lần cuối. Bản thử gọi batchQuad trước khi ghi thẳng vào bộ đệm tăng lên 47.520 byte/khung nên đã bỏ. Lượt thử đó chạy đồng thời với kiểm tra mã, chỉ dùng để phát hiện vị trí cấp phát.

| Map | Khung trước | Byte/khung trước | Khung sau | Byte/khung sau |
| --- | ---: | ---: | ---: | ---: |
{nl.join(mem_rows)}

## Đội Chơi thử Tàn Tích Cổ

Đổi Heo Hiệp Sĩ sang Heo Valkyrie, giữ Hướng Dương và Nhím, cấp 17, thuộc tính COMMON và trang bị như cũ. Chỉ áp dụng khi bắt đầu Chơi thử trong Tàn Tích Cổ. Không đổi quái, tiến trình hoặc đội của bản phát hành. Trong [16 đội thử](rosters.json) thay tối đa một thành viên cùng vai trò tấn công, hỗ trợ hoặc chống chịu, ưu tiên đội có cơ hội vượt trùm cao để duyệt. Với 80 hạt giống ban đầu và 160 hạt bổ sung, đội cũ thắng 2/80 và 4/160. Đội mới thắng 73/80 và 154/160.

Dùng trực tiếp [đội từ trialWorld](trialBoss.json) đấu tự động riêng với trùm ở tám khu, mỗi khu 80 trận và thêm một lượt dùng hạt giống mặc định. Điện Phong Ấn thắng 73/80, hạt mặc định thắng vòng 12. Bảy khu khác trùng kết quả đợt 16. Phép thử giả định đội đầy máu, trùm là cuộc chạm trán thứ nhất. Kết quả không đại diện cho tỷ lệ vượt toàn tuyến sau hao tổn.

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

Đã chạy npm run check theo danh sách tệp ở bản sao riêng, 2.921 bài kiểm thử đạt. Chạy lại 190 bài Adventure, kiểm tra tài sản phát hành và hai E2E Adventure đều qua. Chạy lại từ gốc repo, cửa sổ PowerShell thứ nhất khởi động máy chủ QA cục bộ chỉ dùng thế giới thử.

    $h = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure'
    node --import tsx "$h/dot-codex-20261220-11/tool/qa11.mjs" (Get-Location).Path

Cửa sổ thứ hai cùng biến $h. Lệnh ghi vào thư mục đo, lưu bản sao trước khi chạy lại.

    $p = "$h/dot-codex-20261221-17"
    $env:ANIM_GPU = 'high'
    $env:GC14 = '0'
    node --import tsx "$p/tool/rosters.mts"
    node "$p/tool/trialBoss.mjs"
    node "$p/tool/checkHud.mjs"
    node "$p/tool/control.mjs"
    # Dùng before trên e38e78ea, after trên 145d94a9 và final trên 5ac5a635.
    # Dữ liệu của phiên gián đoạn được lưu riêng, giữ nguyên khi chạy lại.
    node "$p/tool/memory17.mjs" after
    python "$p/tool/profile.py" after electron browser
    python "$p/tool/profile.py" final electron browser
    node "$p/tool/memory17.mjs" final
    python "$p/tool/diagnose.py"
    foreach ($i in 1..5) {{
      foreach ($mode in 'browser','electron') {{
        node "$p/tool/fps17.mjs" $mode $i
        if ($LASTEXITCODE) {{ throw "Lượt đo không hoàn tất" }}
      }}
    }}
    $env:M2D_TRACE = '1'
    foreach ($mode in 'browser','electron') {{
      node "$p/tool/trace17.mjs" $mode
    }}
    node "$p/tool/trace17.mjs" browser interrupted
    node "$p/tool/continuous.mjs" electron
    node "$p/tool/cycles17.mjs"
    python -B "$p/tool/report17.py"
"""
(root/"NGHIEM-THU.md").write_bytes(report.encode())
before=read(catalog)
for old,m in zip(before['maps'],data['maps'],strict=True):
    assert old['id']==m['id']
    assert old['checks'][:12]==m['checks'][:12] and old['checks'][15:]==m['checks'][15:]
    assert all(old[k]==m[k] for k in old if k not in ('notes','checks'))
save(catalog,data)
