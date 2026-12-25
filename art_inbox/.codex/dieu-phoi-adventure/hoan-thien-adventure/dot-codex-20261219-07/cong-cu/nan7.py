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
from moc7 import validate,update
from luoi6 import part,part2,deck,orig,edge,widths,m,im,p,raw,lines,rp
from van6 import pics,score
from PIL import ImageDraw
import numpy as np
from itertools import product
validate()
D=R/'map';seed=read(Q/'map/b3b/thu-m1.json')
assert sha(p)==read(Q/'map/so.json')[3]['sha']
xy=[(5,23),(44,30),(45,30),(0,25),(43,35)]
old=np.isin(rp.tilegrid(seed),list(rp.WALK))
rows=[]
for toggle in product([False,True],repeat=5):
 g=old.copy()
 for (x,y),t in zip(xy,toggle):g[y,x]=t
 bad_edge=np.count_nonzero((orig!=g)&edge)
 bad_soil=np.count_nonzero((part<=.5)&g&~deck)
 vals=[r for r in widths(g,m) if (r[0],r[1]) in [(2.875,24.375),(3.125,24.625),(44.125,33.125),(44.375,33.125)]]
 assert len(vals)==4
 rows.append(dict(toggle=toggle,edge=int(bad_edge),soil=int(bad_soil),lat=vals,ok=not bad_edge and not bad_soil and all(x[-1]>=4.5 for x in vals)))
# Upper envelope for every other tile, including any candidate accepted by either measurement.
upper=deck|(np.maximum(part,part2)>.5)
upper[edge]=orig[edge]
bad=[r for r in widths(upper,m) if r[-1]<r[3]]
assert not any(t['ok'] for t in rows) and len(bad)==4
v=Image.new('RGB',(980,424))
for i,(cx,cy) in enumerate([(3,24),(44,33)]):
 t=im.resize((3840,2160)).crop(((cx-3)*60,(cy-3)*60,(cx+5)*60,(cy+4)*60));d=ImageDraw.Draw(t)
 for y in range(7):
  for x in range(8):
   xx=cx+x-3;yy=cy+y-3
   if yy>=36:continue
   d.rectangle((x*60,y*60,x*60+59,y*60+59),outline=('#ff5b48' if (xx,yy) in xy else '#ffedd8'),width=(3 if (xx,yy) in xy else 1))
   d.text((x*60+4,y*60+4),f'{xx},{yy}\n{100*part[yy,xx]:.1f}%',fill='#ffffff')
 v.paste(t,(i*490,0))
v.save(D/'nan.png')
save(D/'nan.json',dict(anh=sha(p),xy=xy,ty_le=[[part[y,x],part2[y,x]] for x,y in xy],thu=rows,can_tren=bad,luoi=lines(upper)))
print(bad)
g=read(G);g.append(gate('B/map_mountain_foot','U9-3','B3b','truot',bad,'32 tổ hợp ô và cận trên hai phép đo. Giữ mép atlas và đất >50%, cần 4,5 ô.',['map/nan.json','map/nan.png','../'+Q.name+'/map/b3b/ket.json']))
save(G,g);update('Chân Núi thử 32 tổ hợp không đạt, mở U9-4. Hai ca biển độc lập, tối đa 3 lượt mỗi ca.',[D/'nan.json'])