import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-06').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
R=H/'dot-codex-20261219-06';B=H/'dot-codex-20261219-05';G=R/'kiem/cong-kiem.json'
from soi5 import audit,ids,D,directory
from statistics import median
from html import escape
from math import sqrt
rows={}
names=ids if '--du' in sys.argv else ids[:1]
ext=read(Path('content/adventure/art_extents.json'))['arts']
html=['''<!doctype html><html lang="vi"><meta charset="utf-8"><title>Trận thật · 1920 × 1080</title>
<style>body{margin:24px;background:#192331;color:#efe7d0;font:16px/1.5 system-ui}section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}a{color:#a3dcff}img{width:100%;display:block}h2{color:#ffcd87}small{color:#cbdfe9}nav{display:flex;gap:12px;flex-wrap:wrap;position:sticky;top:0;background:#192331;z-index:1;padding:8px}h2{scroll-margin-top:120px}</style>
<h1>Sobi Adventure · Trận thật trong Electron</h1>
<p>Bản dev 1920 × 1080, hiệu ứng đầy đủ. Nhấn ảnh để xem nguyên cỡ. Ảnh cũ dùng bộ rối ở cùng hạng. Bộ thử chọn nhóm cao nhất loài đứng đầu, tách một địch, tăng máu để tránh kết thúc sớm. Vào Sảnh và nhận heo bằng giao diện. Chọn lượt trong bản sao RAM của chuyến đi thử, gọi startBattle và act của game. Chụp cửa sổ sau khi game vẽ, không dựng khung hoặc ghép UI.</p>
<p>FPS tính giữa hai lần vẽ đầu và cuối từ lúc ra lệnh đến lúc bắt được ô tung chiêu, bao gồm thời gian suy nghĩ, trước khi dừng hình. Đây là một kỹ năng mỗi pha. Cận chiến và phép đánh vào mục tiêu có thể che thân trong chốc lát. Điểm phát lấy từ khung sau lật và xoay. Với hiệu ứng gắn vào mục tiêu hoặc mặt đất, giữ nguyên vị trí trúng chiêu.</p><nav>''']
html.extend(f'<a href="#{k}">{k[6:]}</a>' for k in names);html.append('</nav>')
for name in names:
 z=audit(name);q=read(directory(name)/(name+'.json'));rows[name]=z
 p=q['idle']['frame'];k=name.removesuffix('_p2')[6:]
 old=ext[name]['battle'];im=Image.open(Path('public/assets/props/combat/adventure')/k/(p['key']+'.png'))
 x,y,X,Y=im.getchannel('A').getbbox()
 z['ty_le_than']=sqrt((X-x)*(Y-y)*p['scale'][0]*p['scale'][1]/(old[0]*old[1]))*512/p['box'][0]
 z['chenh_chan']=p['xy'][1]+(Y-1-p['origin'][1])*p['scale'][1]-p['feet']['y']
 z['bay']=any('tam_than' in a for a in frames(k) if a['hanh_dong'].endswith('idle'))
 z['khung_chuyen']=[r[1] for r in q['check']['track'] if '_idle_' not in r[1]]
 assert q['cast']['frame']['source'] and z['sai_so']<.001 and z['sai_so_chieu']<.001
 links=z['tep']
 html.append(f"""<h2 id="{name}">{escape(l['F/'+k]['ten'])} · {name}</h2>
 <small>{z['nhom']['kind']} · {z['phep']} · {z['fps']:.2f} FPS · hộp {z['co'][0]} × {z['co'][1]} · điểm phát ({z['nguon']['x']:.2f}, {z['nguon']['y']:.2f}) · <a href="{directory(name).name}/{name}.json">Nhật ký</a></small><section>""")
 for a,label in zip(['old','idle','cast','hurt'],['Đối chiếu cũ','Nghỉ','Tung chiêu','Nhận đòn']):
  path=links[a]['path'][5:]
  html.append(f'<a href="{path}">{label}<img loading="lazy" src="{path}" alt="{label} {name}"></a>')
 html.append('</section>')
 print(name,round(z['ty_le_than'],2),round(z['chenh_chan'],2),z['bay'],z['phep_chieu'],len(z['khung_chuyen']))
if '--du' in sys.argv:
 assert len(rows)==36
 write(R/'tran/TRAN.html','\n'.join(html)+'</html>');save(R/'tran/do.json',rows)
 print('FPS',min(x['fps'] for x in rows.values()),median(x['fps'] for x in rows.values()),max(x['fps'] for x in rows.values()),'max err',max(x['sai_so'] for x in rows.values()),max(x['sai_so_chieu'] for x in rows.values()))