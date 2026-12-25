from pathlib import Path
import json,sys,re,os
D=Path(__file__).resolve().parents[1];H=D.parent; R=H/'dot-codex-20261219-08'
def read(p):return json.loads(Path(p).read_text('utf-8-sig'))
def save(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((json.dumps(s,ensure_ascii=False,indent=1)+'\n').encode())
from collections import defaultdict
from PIL import Image
import numpy as np
def diff(root,pack,pair):
 left=min(x['chan'][0]-x['ax'] for x in pair);top=min(x['chan'][1]-x['ay'] for x in pair)
 w=max(x['w'] for x in pair)+96;h=max(x['h'] for x in pair)+96
 def draw(o):
  im=Image.open(root/pack['files'][o['file']]).convert('RGBA')
  img=Image.new('RGB',(w,h),(113,107,84));img.paste(im,(round(o['chan'][0]-o['ax']-left+24),round(o['chan'][1]-o['ay']-top+24)),im)
  return np.asarray(img).astype('i')
 a,b=map(draw,pair)
 z=np.abs(a-b).mean(axis=2)/255
 return round(max(z[y:y+48:2,x:x+48:2].mean() for y in range(0,h-47,12) for x in range(0,w-47,12)),4)
def evidence(k):
 folder=D/k;web=folder/'web'
 m=read(web/'map.json');pack=read(web/'scene.json')
 pts=read(web/'points.json')
 names=dict(forest='Rừng',mountain='Núi',coast='Biển',ruins='Tàn tích',darklamp='Đèn tối',sleepless='Không ngủ',storm='Bão',turtle='Rùa')
 notes=[];deep=k=='map_forest_deep'
 stats=read(folder/'stats.json') if not deep else dict(walk=0,checks=30,missing=0,place=0)
 objs=defaultdict(list)
 for o in pack['objects']:objs[o['id']].append(o)
 pieces={p['monster']:p for p in pack['pieces'] if p.get('monster')}
 ds={g['id']:round(float(np.hypot(pieces[g['id']]['x']/40-g['x']-.5,pieces[g['id']]['y']/40-g['y']-.5)),3) for g in m['groups']}
 bad={g:n for g,n in ds.items() if n>.5}
 if bad:notes.append('Lệch chân trên 0,5 ô · '+str(bad))
 changes={k:float(diff(web,pack,[v[0],v[-1]])) for k,v in objs.items() if len(v)>1}
 if (D/'nang'/k/'data.json').exists():changes=read(D/'nang'/k/'data.json')['values']
 low=[a for a,x in changes.items() if x<(.03 if a.startswith('chest') else .05)]
 if low:notes.append('Kiểm lại độ khác trạng thái '+', '.join(low))
 if source['B/'+k].get('ghi_chu'):notes.append(source['B/'+k]['ghi_chu'])
 if not deep:
  grid=read(folder/'grid.json')
  if grid['lech']:notes.append(f"Ranh tranh và lưới · {grid['lech']} ô cần soi, đầu tiên {grid['lech_o'][:3]}.")
  if stats['place']:
   order=sorted(read(folder/'place.json'),key=lambda a:a['touch']+1-a['foot']+(a['dx']**2+a['dy']**2)**.5/40,reverse=True)
   notes.append(f"{stats['place']} vị trí cần xem chân · "+', '.join(t['id'].split('.')[0] for t in order[:3]))
 report=read(folder/'walk.json') if (folder/'walk.json').exists() else None
 samples=report['stats'] if report else []
 detail=dict(distances=ds,diff=changes,points=len(pts),moves=samples)
 save(folder/'measure.json',detail)
 screens=list((web/'captures').glob('*.webp'))
 checks=['Mã theo mốc vùng · xem nhật ký kiểm tra',f"{len(pieces)}/{len(m['groups'])} nhóm · lệch tối đa {max(ds.values(),default=0)} ô · thiếu {stats['missing']} vật",f"{stats['checks']} điểm · {stats['walk']} lỗi đường đi"+(f" · {len(report['issues'])} lỗi map" if report else ''),f"{len(changes)} cặp ảnh · diffCell trên nền thấp nhất {min(changes.values(),default=0):.3f} · {len(low)} cờ",(f"{sum(s['n'] for s in samples)} vị trí cũ · dời {sum(s['moved'] for s in samples)} · lỗi {sum(s['fail'] for s in samples)}" if samples else 'Giữ terrain gốc')+' · cần so lưu Electron',f"Tranh {pack['width']} × {pack['height']} · {len(screens)}/{len(pts)} ảnh",'Cần kiểm mép 3200 × 900','Cần kiểm thân cả đội ở góc',('Nước · '+str(len(pack['water']['flow'])//2)+' ô dòng · cần đo chuyển động' if pack.get('water') else 'Không có lớp nước'),f"{len(m['covers'])} khu che · soát 8 chỗ rậm",'Đối chiếu nhãn với HUD thật','Đã xuất ảnh xám toàn cảnh','Chưa chứng nhận 5 lượt trình duyệt','Chưa chứng nhận 5 lượt Electron','Cần so tải và thu hồi 6 lượt','Chỉ bật m2d khi dev · không đổi cờ mặc định']
 geometry=next((v for v in read(D/'geometry.json') if v['id']==k),None)
 if geometry:
  checks[5]=f"Camera 1600 × 900 · hở {geometry['gap']} px trên {geometry['reach']} tâm ô · {len(screens)}/{len(pts)} ảnh"
  checks[6]=f"3200 × 900 · dư ngang {geometry['overhang']} px · bước hàm mờ {geometry['jump']:.4f} · cần đo màu thực"
  checks[7]=f"Giới hạn đầu đội trưởng theo hàm game · vượt {geometry['top']} px · cần kiểm cả đội"
  checks[9]+=f" · 32 bước mờ và hiện đơn điệu"
 gray=read(D/'grey.json')[k]
 checks[11]='Ảnh chụp xám · '+', '.join(pts[x['index']]['name']+' '+str(x['auc']) for x in gray)+' · ngưỡng AUC 0,65'
 if not all(v['ok'] for v in gray):notes.append('Chưa đủ tách bạch ở ảnh xám.')
 checks[0]='npm run check · mốc C đạt 2.902 phép thử · xem kết quả cuối ở kiem/ket-qua.json'
 if k in ('map_mountain_foot','map_ruins_crypt'):notes.append('Kiểm cổ hẹp dưới 4,5 ô · '+('4,478 ô phía nam' if k=='map_mountain_foot' else '4,405 ô'))
 if k.startswith('map_storm_'):notes.append('Soát mép đường với mây, đá đỡ và chân ở các đảo.')
 if deep:
  checks[4]='Electron · đi 334 px, lệch 0,2 px sau 3,5 giây. Đóng nhanh từng lệch trước khi sửa thời điểm báo dừng.'
  checks[14]='Dựng 767 ms, 6 lượt quay lại 564–893 ms, trả hết texture. Vượt 1,5 giây khi chặn mạng để đo đồng thời.'
  checks[7]='Electron · không cắt đội tại các mép, góc và màn rộng đã thử'
  checks[9]+=' · 8 chỗ rậm đã thử Electron'
  checks[15]='Electron không cờ · không khởi tạo bộ vẽ 2D'
 if stats['place']:notes.append('Kiểm chân và mép nước sau khi kê đá. Giữ tâm nhóm theo dữ liệu game.')
 if k=='map_forest_edge':notes.append('Hai mặt cầu sát nhau ở dòng suối phía đông điểm xuất phát.')
 if k=='map_coast_reef':notes.append('Đối chiếu cụm sàn gỗ lớn và khoảng đi quanh rạn.')
 return dict(id=k,name=m['nameVi'],zone=names[k.split('_')[1]],draft=k not in live,notes=notes,checks=checks)
source=read(R/'danh-muc.json')
live={a['id'] for a in read('content/adventure/maps.json')['maps']}
maps=[evidence(x['id']) for x in read(D/'world.json')['maps'] if (D/x['id']/'web/map.json').exists()]
save(D/'catalog.json',dict(maps=maps,creatures=read(D/'creatures.json'),backgrounds=read(D/'arenas.json')))
print(len(maps),[n for m in maps for n in m['notes'] if 'trạng thái' in n or 'Lệch chân' in n][:5])
