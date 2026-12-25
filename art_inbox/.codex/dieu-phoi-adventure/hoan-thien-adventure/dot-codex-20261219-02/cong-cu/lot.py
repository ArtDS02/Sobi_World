from chung import *
from dia import *
import newmaps_necks as neck
old=read(w/'content/adventure/maps.json')
old=old if isinstance(old,list) else old['maps']
draft=read(atlas/'maps_draft.json')
world={k:dict(x,**draft.get(k,{})) for x in old for k in [x['id']]};world.update(new)
trials=maps[-3:]
def source(k):return (o/'A1/phu-bai/so-do' if k.endswith('beach') else a/'so-do')/(k+'.png')
def surface(k,im):
 m=model(k);cls=rp.decode(m,im);raw=rp.tilegrid(m);p=32
 dry=np.isin(cls,[B.ORDER.index(z) for z in DRY])|rp.expand(raw=='=',p)
 if k in marks:
  x,y,ww,hh=[marks[k][j]*p for j in ('x','y','w','h')];dry[y:y+hh,x:x+ww]=0
 return dry
def scan(k):
 m=model(k);im=Image.open(source(k)).convert('RGB')
 assert im.width==m['cols']*32
 mask=surface(k,im);cuts,limits=rp.routes(m)
 if k.endswith('cove'):cuts.append((1.25,10.5,90));limits.append(4)
 widths=rp.widths(mask,32,cuts)
 bad=[[*c,t,float(z)]for c,t,z in zip(cuts,limits,widths) if z<t+.3]
 live=world[k]
 print(k,len(bad),min(widths-limits),m['terrain']==live['terrain'],neck.c16_main(live,neck.core(live['terrain'],5)),flush=True)
 return dict(sha=sha(source(k)),so=len(cuts),hep=bad,khoa=metric[k]['frozen'] or k=='map_mountain_peak' or k.startswith('map_storm_'),dong_nhat=m['terrain']==live['terrain'],thin5=neck.c16_main(live,neck.core(live['terrain'],5)))
if __name__=='__main__':
 data={k:scan(k) for k in (list(metric) if sys.argv[1:] else trials[:1]) if (a/'so-do'/(k+'.png')).exists()}
 save(N/'kiem/du-phong.json',data)