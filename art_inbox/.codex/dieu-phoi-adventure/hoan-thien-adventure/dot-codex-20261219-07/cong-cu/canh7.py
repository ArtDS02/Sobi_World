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
from luoi7 import *
from moc7 import validate
import subprocess
D=M/'b3b';D.mkdir(exist_ok=True)
def rect(x,y,w,h):return [[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]
def polys(f):
 res=[]
 for y,row in enumerate(f):
  for i,j in np.flatnonzero(np.diff(np.r_[False,row,False])).reshape((-1,2)).tolist():
   res.append(rect(i*10,10*y,(j-i)*10,10))
 return res
def generate():
 validate()
 assert sha(p)==read(M/'qd3.json')['sha']
 # 10px subcells, x4 per tile. No inference on the edge of another map.
 fine=land.reshape(Y*4,10,W*4,10).mean((1,3))>=.5
 wet=lava.reshape(Y*4,10,W*4,10).mean((1,3))>=.5
 fine[rp.expand((raw=='~')|edge&~orig,4)]=False
 fine[rp.expand(orig&edge,4)]=True
 fine[rp.expand(part<=.5,4)]=False
 fine[rp.expand(deck,4)]=False
 gates=[dict(id=g['id'],band=[40*g['x'],40*g['y'],40*(g['x']+g['w']),40*(g['y']+g['h'])]) for g in m['gates']]
 bridges=[rect(39*40,6*40,40,200),rect(26*40,23*40,40,200)]
 assert list(zip(*np.nonzero(deck)))==[(j,39) for j in range(6,11)]+[(j,26) for j in range(23,28)]
 spec=dict(roads=[],checks=[],water_flow=[],earth_red_over_green=28,water_blue_over_red=18,cell=10,start=[100,1140],areas=polys(fine),water=polys(wet),bridges=bridges,gates=gates,cuts=[],moves=[],review_crops=[])
 scene=dict(note='B3b U9-3. Thử terrain trên bản sao, 0 vật. Dùng hồ sơ forest trống vì trình đọc cần asset_profile, không áp màu.',size=[5120,2880],tile_px=80,style='forest',asset_profile='forest',sources=dict(ground=rel(p,Path.cwd()),assets=rel(D,Path.cwd())),pieces=[],walk=spec)
 path=D/'scripts/art/map2d/scenes/map_mountain_foot.json';path.parent.mkdir(parents=True,exist_ok=True)
 save(path,scene);save(D/'atlas-maps.json',dict(maps=list(world.values())))
 for name,target in [('atlas',D/'atlas-maps.json'),('game',Path('content/adventure/maps.json'))]:
  proc=subprocess.run([sys.executable,'-B','-X','utf8','scripts/art/map2d/terrain.py','--scene',str(path),'--map',k,'--out',str(D/name),'--maps',str(target)],text=True,encoding='utf8',capture_output=True)
  print(proc.returncode,proc.stdout[:250],proc.stderr[-570:]);assert proc.returncode==0
 tmp=D/'thu.json'
 if not tmp.exists():
  tmp.write_bytes((D/'atlas-maps.json').read_bytes())
  proc=subprocess.run([sys.executable,'-B','-X','utf8','scripts/art/map2d/terrain.py','--scene',str(path),'--map',k,'--out',str(D/'atlas'),'--maps',str(tmp),'--write'],capture_output=True)
  assert proc.returncode==0,proc.stdout[-200:]
 new=next(e for e in read(tmp)['maps'] if e['id']==k)
 save(D/'thu-m1.json',new)
 brief(np.isin(rp.tilegrid(new),list(rp.WALK)))
if __name__=='__main__':generate()