from pathlib import Path
import sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
from fractions import Fraction as F
from trang import asset
import numpy as np
import neo
from PIL import ImageDraw
spec=read(N/'kiem/t9-goi.json')
lookup=collections.defaultdict(dict)
for v in read(G):
 if v['id'].startswith('F/'):lookup[v['tep']][v['cong']]=v
Z=read(n/'tran/neo.json')
index={k:i for i,k in enumerate(db)}
entries=sorted(spec['items'],key=lambda x:(index[x['id'].split('/')[0]],x['id']))
def diff(p,q):
 a,b=map(np.asarray,(p,q));use=np.maximum(a[:,:,3],b[:,:,3])>16
 return F(int(np.abs(a[use].astype(np.int16)-b[use]).sum()),4*int(use.sum()))
def run(entry,i,cell):
 k,ac=entry['id'].split('/')
 names=[];ims=[];flags={};pts=[]
 for path in entry.get('alt',entry['frames']):
  f=asset(path).resolve();assert sha(f)==spec['hashes'][path]
  name=rel(f,N) if 'alt' in entry else f.name
  names.append(name);g=lookup[name]
  assert all(g['T'+str(z)]['id']=='F/'+k for z in range(1,10))
  for t in range(1,9):
   tag='T'+str(t)
   if g[tag]['ket_qua'] not in ['dat','mien']:flags.setdefault(name,[]).append(tag)
  im=Image.open(f);assert im.mode=='RGBA';ims.append(im)
  m=np.asarray(im)[:,:,3]>128
  yy,xx=np.nonzero(m)
  pts.append([float(xx.mean()),float(yy.mean()),int(yy.max()),int(xx.min()),int(xx.max())])
 steps=[diff(p,q) for p,q in zip(ims,ims[1:])]
 loop=diff(ims[-1],ims[0]) if ac.endswith('idle') else steps[1] if ac.endswith('stun') else None
 ratio=3*loop/sum(steps) if loop is not None else None
 if 'alt' not in entry:
  v=Z[k][names[0]]
  assert steps==list(map(F,v['steps'])) and (not loop or F(v['loop'])==loop)
 else:
  assert steps==[neo.diff(p,q) for p,q in zip(ims,ims[1:])] and loop==neo.diff(ims[-1],ims[0])
 assert min(steps)>=1
 bb=[x.getchannel('A').getbbox() for x in ims]
 bbox=(min(x[0] for x in bb),min(x[1] for x in bb),max(x[2] for x in bb),max(x[3] for x in bb))
 imgs=[]
 for im in ims:
  im=im.crop(bbox);im.thumbnail((cell-2,cell-2),Image.Resampling.LANCZOS)
  imgs.append(im)
 board=Image.new('RGB',(cell*5+6,2*cell+16),'#323641')
 dr=ImageDraw.Draw(board);dr.text((2,0),f'{i:03} '+entry['id']+(' !' if flags or ratio and ratio>F(13,10) else ''),fill='#ff9f8a' if flags else '#ffffff')
 for j,bg in enumerate(['#861e35','#fff6dc']):
  tiles=[]
  for im in imgs:
   tile=Image.new('RGB',(cell,cell),bg);tile.paste(im,((cell-im.width)//2,(cell-im.height)//2),im);tiles.append(tile)
  a,b=(2,1) if ac.endswith('stun') else (3,0) if ac.endswith('idle') else (0,2)
  for h,tile in enumerate(tiles+[Image.blend(tiles[a],tiles[b],.5)]):board.paste(tile,(h*cell+(4 if h==4 else 0),14+j*cell))
 return board,dict(i=i,id=entry['id'],tep=names,steps=list(map(str,steps)),loop=str(loop) if loop else None,ratio=str(ratio) if ratio else None,can_soi=flags,toa_do=pts,hop=bbox,onion=[a+1,b+1])
if __name__=='__main__':
 full='--du' in sys.argv;cell=68 if full else 109;cols=3 if full else 1;rows=10 if full else 11
 out=R/'tran'/'t9';out.mkdir(exist_ok=True)
 results=[];select=entries if full else entries[:11]
 for i,entry in enumerate(select):
  b,row=run(entry,i,cell)
  j=i%(cols*rows);pg=i//(cols*rows)
  if not j:sheet=Image.new('RGB',(cols*b.width,rows*b.height),'#323641')
  sheet.paste(b,(j//rows*b.width,j%rows*b.height))
  p=out/(f'{pg:02}.jpg' if full else 'thu.jpg')
  row['anh']=rel(p,R);results.append(row)
  if j==cols*rows-1 or i==len(select)-1:sheet.save(p,quality=93,subsampling=0)
 save(R/'tran'/('t9.json' if full else 'thu.json'),results)
 print(len(results),sum(bool(x['can_soi']) for x in results),[(x['id'],x['ratio']) for x in results if x['ratio'] and F(x['ratio'])>F(13,10)])