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
from bienluoi import *
from PIL import ImageDraw
checks=[(int(x),int(y)) for y,x in zip(*np.nonzero(edge&orig))]
checks.extend((q['x'],q['y']) for q in m['groups'])
z=[];images=[]
for x,y in checks:
 a,b=x*im.width/W,y*im.height/Y
 c,d=(x+1)*im.width/W,(y+1)*im.height/Y
 pic=im.crop((round(a),round(b),round(c),round(d)))
 col=np.array(pic,dtype=int);r,g,b=col.transpose(2,0,1)
 z.append([x,y,float(part[y,x]),float(part2[y,x]),float(((r>b+20)&(r>150)).mean())])
 if min(z[-1][2:])<=.60:
  print(z[-1]);images.append(pic.resize((122,122)))
if images:
 s=Image.new('RGB',(len(images)*124,122))
 for i,v in enumerate(images):s.paste(v,(124*i,0))
 s.save(M/'mep.png')
save(M/'mep.json',z)