from pathlib import Path
import json,sys,re,os
D=Path(__file__).resolve().parents[1];H=D.parent; R=H/'dot-codex-20261219-08'
def read(p):return json.loads(Path(p).read_text('utf-8-sig'))
def save(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((json.dumps(s,ensure_ascii=False,indent=1)+'\n').encode())
# N12: same brightness, tile selection and folded AUC as map2dAcceptKit.
from PIL import Image
import numpy as np
from math import floor
def probe(web,m,v):
 i=v['index'];z=v['zoom'];t=m['tile'];size=t*z
 rgb=np.asarray(Image.open(web/'captures'/f'{i}.webp').convert('RGB'),dtype=np.float32)
 assert rgb.shape==(900,1600,3)
 lum=np.floor(rgb[:,:,0]*.2126+rgb[:,:,1]*.7152+rgb[:,:,2]*.0722+.5)
 walk=[];block=[]
 def coord(mid,origin,n):return floor(mid+(n*t-origin)*z+.5)
 for y,row in enumerate(m['terrain']):
  a,b=max(0,coord(450,v['y'],y)),min(900,coord(450,v['y'],y+1))
  if b<=a:continue
  for x,c in enumerate(row):
   l,r=max(0,coord(800,v['x'],x)),min(1600,coord(800,v['x'],x+1))
   if r<=l or (r-l)*(b-a)<floor(size**2+.5)-2*size:continue
   (walk if c in '.,=^sc' else block).append(float(lum[a:b,l:r].mean()))
 a=np.sort(block)
 raw=float((np.searchsorted(a,walk,'left')+np.searchsorted(a,walk,'right')).mean()/(2*len(a))) if block and walk else .5
 auc=round(max(raw,1-raw),3)
 return dict(index=i,auc=auc,walk=len(walk),blocked=len(block),ok=auc>=.65 and min(len(walk),len(block))>20)
data={}
for row in read(D/'geometry.json'):
 k=row['id'];web=D/k/'web'
 m=read(web/'map.json')
 data[k]=[probe(web,m,v) for v in row['views']]
save(D/'grey.json',data)
print(sum(len(a) for a in data.values()),sum(not t['ok'] for a in data.values() for t in a),[k for k,a in data.items() if not all(t['ok'] for t in a)])