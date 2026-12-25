from chung_u9 import *
from skimage.color import rgb2hsv
from scipy import ndimage as nd
def old():
 for k in trials:
  src=sorted((o/'A1'/k/'goc').glob('U82-*.png'))
  if k.endswith('cove'):src.insert(0,w/'art_inbox/.codex/tron-bo-adventure-u82/phien-a/map_coast_cove/goc/U82-1.png')
  for t in read(L)['B/'+k]['moi']:
   assert sha(H/t['tep'])==t['sha']
   src.append(H/t['tep'])
  for p in src:yield k,p
 for k in maps[:6]:
  row=l['C/thung_khong_ngu' if k.startswith('zone_') else 'B/'+k]
  src=Path(row['ket_qua']).resolve()
  assert sha(src)==row['sha256']
  yield k,src
def analyze(k,p,root):
 root.mkdir(exist_ok=True,parents=True)
 im=Image.open(p).convert('RGB')
 grid=style['terrain82'] if k.startswith('zone') else model(k)['terrain']
 m=len(grid[0]);n=len(grid)
 orig=np.asarray(im);fx=im.width/m;fy=im.height/n
 h,sat,val=rgb2hsv(orig).transpose(2,0,1)
 walk=np.isin(np.array([list(x) for x in grid]),list(set(rp.WALK)-set('=')))
 region=np.asarray(Image.fromarray(walk).resize(im.size,Image.Resampling.NEAREST))
 orange=((h*360>=20)&(h*360<=70)&(sat>.45)&region)
 ratio=float(orange.sum()/region.sum())
 gray=np.asarray(im.convert('L'),float)
 gx=nd.sobel(gray,1);gy=nd.sobel(gray,0)
 ang=np.mod(np.arctan2(gy,gx)+np.pi/2,np.pi)
 energy=np.hypot(gx,gy)
 hist=np.histogram(ang[region],bins=18,range=(0,np.pi),weights=energy[region])[0]
 rels=np.mean(np.exp(2j*ang[region])*energy[region])/energy[region].mean()
 features=dict(ten=k,tep=pathstr(p),sha=sha(p),co=im.size,luoi=[m,n],cam=[int(orange.sum()),int(region.sum()),ratio],goc=int(hist.argmax())*10,huong=float(abs(rels)),sang=[float(np.median(gray[v])) for v in [region,~region]],mau='mắt' if 'coast' in k else 'đất đá ≤1%')
 if k.endswith('foot'):
  R1,G1,B1=orig.astype(int).transpose(2,0,1)
  lava=(R1-G1>89)|((B1<40)&(R1>126))
  for x,y in [(39,6),(26,23)]:
   cut=lava[round(y*fy):round((y+5)*fy),round(x*fx):round((x+1)*fx)]
   labels,total=nd.label(cut,np.ones((3,3)))
   features['nham'+str(x)]=[int((~cut.any(1)).sum()),bool((set(labels[0])&set(labels[-1]))-{0})]
 for width,color,name in [(960,'#1a1527','toi'),(1920,'#fff2d8','sang')]:
  height=round(width*im.height/im.width)
  display=Image.new('RGB',(width+24,height+24),color)
  display.paste(im.resize((width,height),Image.Resampling.LANCZOS),(12,12));display.save(root/(name+'.jpg'),quality=95)
 im.convert('L').resize((960,round(960*im.height/im.width))).save(root/'xam.jpg',quality=94)
 save(root/'so.json',features)
 print(root.name,im.size,round(100*ratio,3),features['goc'],round(features['huong'],2),features.get('nham39'),features.get('nham26'))
if __name__=='__main__':
 if 'cu' in sys.argv:
  for i,(k,p) in enumerate(old(),1):
   if i>1 and 'du' not in sys.argv:break
   if i==1 and 'du' in sys.argv:continue
   analyze(k,p,M/'cu'/str(i))
 else:
  art=Path(sys.argv[1]);analyze(art.parent.parent.name,art,art.parent)
