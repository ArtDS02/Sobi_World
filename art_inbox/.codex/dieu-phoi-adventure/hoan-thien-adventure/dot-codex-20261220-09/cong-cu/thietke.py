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
Q=R;R=H/'dot-codex-20261219-07';G=R/'kiem/cong-kiem.json'
sys.path.insert(0,str(R/'cong-cu'))
V=R;R=H/'dot-codex-20261219-08';G=R/'kiem/cong-kiem.json';sys.path.insert(0,str(R/'cong-cu'))
I=R/'danh-muc.json';P8=d/'PROMPT-CODEX-HOAN-THIEN-TOAN-BO.txt'
from so8 import *
D9=H/'dot-codex-20261220-09'
sys.path.insert(0,str(D9/'cong-cu'))
from lot import world,marks,rp
import numpy as np
sys.path.insert(0,str(Path('scripts/art/map2d').resolve()))
for module9 in ('profiles','tone','shadows','dress','shade','light'):
 if 'worktrees' in str(getattr(sys.modules.get(module9),'__file__','')):sys.modules.pop(module9)
import profiles
assert profiles.ROOT.resolve()==Path.cwd().resolve()
props={p['id']:p for p in read(Path('content/adventure/props.json'))['props']}
live={m['id']:m for m in read(Path('content/adventure/maps.json'))['maps']}
areas={k:live.get(k,m) for k,m in world.items()}
themes="""sồi đầu lối|suối uốn từ bắc xuống nam qua hai cầu
vòng đá|suối
khoảng trống giữa rễ|khô
lán bên khe đỏ|dung nham từ bắc xuống nam
giếng thang nâng|dung nham qua khe dọc xuống nam
miệng núi rực|hồ dung nham giữa lòng núi trôi sang đông
hàng tượng vỡ|khô
nhịp cột hành lang|khô
tâm phong ấn|khô
cụm nấm đêm|suối từ đông bắc xuống tây nam
vách ướt|thác đổ xuống nam vào suối, vũng nhỏ bên phải trôi cùng chiều
chòi bên hồ|ao bắc, hồ vòng và các vũng phía đông trôi về đông
đèo giữa hai sườn|khe xanh từ đông bắc xuống tây nam
hầm bị khóa|hai túi nham thạch chảy xuống
mạch rune|khô
vỏ sò ven bờ|vịnh nam, vũng giữa bãi và mép đông trôi về đông
cọc bến gỗ|biển quanh rạn và các lạch hướng đông nam
sườn tàu gãy|nước quanh bãi và hõm tàu trôi về đông
tháp im tiếng|kênh ngang chảy sang đông
lòng đài trống|kênh góc tây bắc chảy về tây nam
bậc đá thành|kênh sát cổng chảy xuống nam
cửa chạm khắc|vùng ngập phía đông chảy xuống nam
bậc lên tháp|biển ngoài chân tháp hướng đông nam
đá ngậm hàu|eo giữa, ao ven thành chảy xuống tây nam
rìa xoáy|vành nước quanh đảo giữa xoay thuận kim đồng hồ
giàn giáo|kênh xưởng chảy về đông
hốc cây rỗng|suối tím chảy xuống nam
sợi chỉ đứt|hồ giữa khung trôi về đông
bóng đồng hồ|rãnh hẹp và lạch tây chảy xuống nam
đèn ngủ|lạch giữa làng chảy về đông
tán khép|khe dọc chảy về nam
đầu cột đồng|biển mây hướng đông
dây neo|biển mây hướng đông
mỏ chim|biển mây hướng đông
vành tổ|biển mây hướng đông
vòng đồng|biển mây hướng đông
vảy nứt|hai lạch song song chảy về nam
mõm rùa|vũng nhỏ và vành biển trôi về đông
tán cây cổ|biển quanh mai trôi về đông
đá vảy|biển phía bắc trôi về đông
mép đá sạt|lạch phía nam chảy về nam""".splitlines()
def landmark(k,m):
 if k in marks:return marks[k]
 p=m['props'][0];return {**props[p['prop']],**p}
def spec(k):
 m=areas[k];lm=landmark(k,m);hint,water=themes[list(world).index(k)].split('|')
 dx=int('đông' in water)-int('tây nam' in water);dy=int('nam' in water)
 if 'xuống nam' in water:dx=0
 count={n:len(m.get(n,[])) for n in 'groups chests nodes gates exits springs npcs puzzles covers lore'.split()}
 count.update(shrine=int(bool(m.get('shrine'))),portal=1,landmark=1)
 return dict(name=m['nameVi'],focus=hint,landmark=lm,water=water,direction=[dx,dy] if dx or dy else [1,0],count=count,game=k in live)
if __name__=='__main__':
 assert len(themes)==len(world)
 for k,m in areas.items():
  if k=='map_forest_deep':continue
  s=spec(k);lm=s['landmark'];root=D9/k;root.mkdir(exist_ok=True);save(root/'contract.json',s)
  doors=', '.join(e['to'] for e in m['exits'])
  write(root/'design.md',f"""# {s['name']} · {k}
Vật mốc {lm['nameVi']} ở ({lm['x']}, {lm['y']}). Nhấn vào {s['focus']}.
## Phải thấy
- Silhouette {lm['nameVi']} đọc được từ đường đi.
- Lối từ ({m['spawn']['x']}, {m['spawn']['y']}) tới portal và các cửa {doors}.
- Đủ {len(m['groups'])} nhóm với chân tách khỏi đá và thân cây.
- Đủ {len(m['chests'])} rương, phân biệt mở và đóng.
- Khu che mờ khi vào, vật ẩn hiện đúng lúc.
## Không được
Che mất {s['focus']}, khối tối mép cứng vô nguồn, cắt vật chính ở điểm duyệt, che đội không mờ, đổi đối tượng, gợi IP bên thứ ba hoặc đụng save thật.
## Mặt nước và hướng
{s['water']}. Mặt nạ chi tiết lấy từ màu tranh. Tách đoạn thác và xoáy trong hồ sơ cảnh.
## Điểm duyệt
Tính từ dữ liệu và gói. Toàn cảnh, xuất phát, trước và sau thân lớn, cầu, từng khu che, NPC, vật mốc, từng trạng thái cổng, cửa và portal, tám ô rậm nhất trong bán kính ba ô cách nhau ít nhất sáu ô.
## Số lượng
{', '.join(f'{n} {v}' for n,v in s['count'].items())}
""")
 print(len(areas)-1)
