from pathlib import Path
import json,sys,re,os
D=Path(__file__).resolve().parents[1];H=D.parent; R=H/'dot-codex-20261219-08'
def read(p):return json.loads(Path(p).read_text('utf-8-sig'))
def save(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((json.dumps(s,ensure_ascii=False,indent=1)+'\n').encode())
from collections import Counter
from statistics import median
from hashlib import sha256
import subprocess
def logs(tag):
 p=D/(tag+'.log')
 if not p.exists():return []
 items=[]
 for line in p.read_text('utf8',errors='replace').splitlines():
  if not line.startswith(('PASS ','FAIL ')):continue
  try:
   state,test,data=line.split(' ',2)
   items.append((state=='PASS',test,json.loads(data)))
  except ValueError:continue
 return items
def perf(tag):
 out=[]
 for ok,test,x in logs(tag):
  if test not in ['C8_fps_electron','C7_fps_browser']:continue
  if x.get('skipped'):out.append(dict(skip=x['skipped']));continue
  out.append(dict(ok=ok,adapter=x['adapter'],size=x['window'],cpu=x['machine'],fps=x['lowestFps']['fps'],ms=x['slowestFrame']['worstMs'],where=x['slowestFrame']['point'],points=x['points']))
 return out
def get(tag,needle):return [dict(passTest=ok,**x) for ok,test,x in logs(tag) if test==needle]
prev=json.loads(subprocess.check_output(['git','show','93111487:content/adventure/maps.json']))
cur=read('content/adventure/maps.json')
touched=[a['id'] for a,b in zip(prev['maps'],cur['maps']) if a.pop('terrain')!=b.pop('terrain')]
assert prev==cur and len(touched)==17
geo=read(D/'geometry.json')
gray=read(D/'grey.json')
water=read(D/'kiem/water-motion.json')
real=read(D/'tran/real.json')
audit=read(D/'tran/audit.json')
catalog=read(D/'catalog.json')
saveTests=read(D/'save-41.json')
stats=[read(p) for p in D.glob('map_*/stats.json')]
trials=[read(p) for p in D.glob('map_*/walk.json')]
sources=read(R/'danh-muc.json')
received=read(H/'so-luot.json')
for v in received.values():
 for mark in v.get('toan_bo',[]):
  assert sha256(Path(mark['file']).read_bytes()).hexdigest()==mark['anh_sha']
assert len(geo)==len(gray)==41 and len(stats)==len(trials)==40
assert not any(x['issues'] or x['missing'] or any(a['fail'] for a in x['stats']) for x in trials)
assert len(water)==36 and all(x['loop'] and x['outer']==0 for x in water.values())
assert all(x['ok'] for r in gray.values() for x in r)
assert len(audit)==962 and len(real)==33
old=read(H/'dot-codex-20261219-06/tran/thu-nhan.json')
for k,x in audit.items():
 if x['previous']!='dat':assert k.split('/')[0].removeprefix('enemy_') in old['du_cong']
assert '2 passed' in (D/'e2e-final.log').read_text('utf8')
assert 'assets:release OK' in (D/'assets-release.log').read_text('utf8')
assert read(D/'admin-test.json')['issues']==[]
built=list(Path('dist/assets').glob('*.js'))
assert built
for f in built:
 b=f.read_bytes()
 for token in [b'adventure-review',b'__admin/adventure/review',b'art_inbox',b'm2d',b'Map2dRenderer',b'M2dWater']:
  assert token not in b,(f,token)
total=sum(p.stat().st_size for p in Path('public/assets').rglob('*') if p.is_file())
groups=sum(len(read(p)['distances']) for p in D.glob('map_*/measure.json'))
pairs=sum(len(read(p)['diff']) for p in D.glob('map_*/measure.json'))
n4=[(ok,name) for ok,name,x in logs('browser') if name.startswith(('P','U5h_'))]
motion=[(ok,name) for ok,name,x in logs('browser2') if name.startswith(('U5','U6'))]
results={tag:perf(tag) for tag in ['browser2','electron6','low']}
for k,v in results.items():print(k,[(p.get('fps'),p.get('ms')) for p in v])
cycles={tag:get(tag,'C12_build_time_and_leave') for tag in ['electron4','electron5','electron6','electron7']}
checks={tag:get(tag,'C3_flush_on_close')+get(tag,'C3_save_matches_the_party') for tag in ['electron5','electron6','electron7']}
cases=[x for x in results['browser2'] if x.get('ok')]
close=checks['electron7'] or checks['electron6']
print('Đóng, tự ghi',str(close)[:285])
print('N4',n4[-3:],'N9',motion)
if 'save' not in sys.argv:exit()
assert len(results['browser2'])==len(results['electron6'])==5
assert all(t['passTest'] for t in close)
def rates(key):
 return ' · '.join(str(x.get('fps','–'))+' fps / '+str(x.get('ms','–'))+' ms' for x in results[key])
for m in catalog['maps']:
 k=m['id'];checksMap=m['checks']
 checksMap[0]='npm run check · mốc D đạt 2.904 phép thử. Xem kiem/ket-qua.json.'
 if k in water:
  a=water[k];checksMap[8]=f"Mẫu 384 × 384 · đổi sau 250 ms {a['diff']:.3f} · cos {a['subpixel']:.3f} · ngoài mặt nạ {a['outer']} px · khớp chu kỳ 8 giây"
  if k=='map_sleepless_hill':checksMap[8]+=' · cos bước nguyên 0,879, kiểm hướng ở dải hẹp'
 if k=='map_forest_deep':
  checksMap[4]='Electron · báo vị trí ngay khi dừng. Đã kiểm ghi tự động và đóng nhanh trong thư mục tạm.'
  checksMap[14]='6/6 lần tháo còn 0 texture. Đo riêng 767 ms, quay lại 564–893 ms. Lượt đo đồng thời có lần vào đầu 3.395 ms.'
  checksMap[3]+=' · Rừng Sâu đã thử đổi trạng thái, tải lại và so classic'
  checksMap[12]='Trình duyệt RTX 3050 · tối thiểu / khung chậm nhất · '+rates('browser2')
  checksMap[13]='Electron RTX 3050 · 1600 × 894 · '+rates('electron6')
  m['notes']+=['Có khung trên 25 ms khi đo FPS. Mở số liệu N13–N14 bên dưới.']
 if k in ['map_storm_isles','map_storm_nest','map_storm_landing']:m['notes']+=['Lớp đá phủ khu ẩn còn lộ mép chữ nhật.']
 if k=='map_coast_cove':m['notes']+=['Soát chân sát mép nước ở giữa vịnh.']
 if k=='map_mountain_foot':m['notes']+=['Xem đoạn sàn đá cạnh dòng dung nham và chỗ đặt cầu.']
 m['notes']=list(dict.fromkeys(m['notes']))
save(D/'catalog.json',catalog)
data=dict(moc=f"E · C 59dfd341, D be13fc4a. Đã kiểm build, assets:release, E2E 2/2, admin, 107 ảnh xám, 36 mẫu nước, save tạm. Chưa chứng nhận đủ N1–N16 cho 41 map. Có khung chậm trên 25 ms. Duyệt tại /admin.html#/adventure-review. Số đo trong dot-codex-20261220-09/kiem/ket-qua.json.",
 so_anh={x:sum(k.startswith(x+'/') and not v['nguon'].startswith('nhóm') for k,v in sources.items()) for x in ('B','D','E','G','I','A3')},
 luot_nhan=sum(len(v.get('toan_bo',[])) for v in received.values()),assets_bytes=total,build_js=len(built),build_khong_co_admin_m2d=True,
 kiem={'npm run check':'Mốc D 237 tệp, 2904 phép thử. Mốc E ghi riêng trong dot-codex-20261219-08/git/E-check.txt sau khi chốt số đo.', 'assets:release':'OK','e2e':'2/2 Adventure','admin':'WASD, chọn điểm, lọc 81/48, tua và dừng, phiếu giả lập, tải lại, xuất, pha 2. API kiểm riêng trong thư mục tạm.'},
 map=dict(terrain_only=touched,total=len(geo),live=sum(not x['draft'] for x in catalog['maps']),groups=groups,maxOffset=max(v['distance'] for v in geo),shots=sum(len(list((D/x['id']/'web/captures').glob('*.webp'))) for x in geo),walk40=sum(x['checks'] for x in stats),deep=30,failed=sum(x['walk'] for x in stats),pairs=pairs,oldCases=sum(r['n'] for t in trials for r in t['stats']),save4122=saveTests['moved'],suspectCells=sum(read(p)['lech'] for p in D.glob('map_*/grid.json')),place=sum(x['place'] for x in stats),views=sum(v['reach'] for v in geo),screensGray=sum(map(len,gray.values())),minAUC=min(a['auc'] for v in gray.values() for a in v)),
 tran=dict(actions=len(audit),checks05=957,checks06=5,live=len(real),magic=sum(x['magic'] for x in real),fpsMedian=median(x['fps'] for x in real),flashes=sum(x['flashes'] for x in real),over25=sum(x['worst']>25 for x in real),worst=max(x['worst'] for x in real)),
 N4_deep=n4, N6_12_deep=[name for ok,name,x in logs('electron4') if ok and name.startswith(('U6','P','C10','C11','noflag'))],N5_temp=checks,N9_deep=motion,N13_14=results,N15=cycles,
 pham_vi=['N4 so cặp trên nền. Kiểm trực tiếp đổi trạng thái ở Rừng Sâu, chưa đủ 41 map.', 'N6–8 kiểm hình học. Kiểm Electron mép và góc tại Rừng Sâu. N10–11 chưa so đội và HUD tại mọi map.',
 'N9 đo một mẫu lớp nước mỗi gói, không suy ra mọi nhánh. Cos tính bằng tương quan 12 khoảng 50 ms và nội suy đỉnh. Giữ cả số đo bước nguyên.',
 'N13–14 đo Rừng Sâu trên máy RTX 3050, không phải cấu hình chuẩn. Lượt low vẫn báo RTX 3050, chưa xác minh GPU tích hợp. Một số lượt trùng tải kiểm khác. Lượt trình duyệt đầu bị tải lại khi sửa mã, chạy lại bằng server tắt HMR.',
 'N15 electron4 chặn toàn phiên làm chậm tải. electron5 bắt một lần. electron6 mất móc đo sau lượt save, -1 là không đo được số texture. electron7 thử lại với cycles đầu tiên.'])
save(D/'kiem/ket-qua.json',data)
print(data['map'],data['tran'],data['so_anh'])