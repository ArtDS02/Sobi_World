from lot import *
from scipy import ndimage as nd
import ast
from fractions import Fraction as F
info=read(N/'kiem/du-phong.json')
probe=a.parent.parent/'paintable_probe.py'
tree=ast.parse(probe.read_text('utf-8-sig'));tree.body=[x for x in tree.body if isinstance(x,ast.FunctionDef) and x.name in ['walk','thin']]
ns={'W':neck.WALK};exec(compile(tree,str(probe),'exec'),ns)
def ray(mask,c):
 x,y,angle=c;d=math.radians(angle);r=[]
 for side in (-1,1):
  for i in range(384):
   t=side*(i+.5)/64
   X,Y=math.floor((x+math.cos(d)*t)*32),math.floor((y+math.sin(d)*t)*32)
   if not(0<=X<mask.shape[1] and 0<=Y<mask.shape[0] and mask[Y,X]):break
  else:i=384
  r.append((i,X,Y))
 return r
def run(k):
 item=info[k];assert not item['khoa'] and item['dong_nhat'] and item['thin5'][0] and item['sha']==sha(source(k))
 root=N/'map'/(k+'-b' if k=='map_coast_sunken' and '--b' in sys.argv else k);root.mkdir(exist_ok=True)
 m=model(k);grid=world[k]['terrain'];before=Image.open(source(k)).convert('RGB');orig=np.array(before);rgb=orig.copy()
 dry=surface(k,before);start=dry.copy();raw=rp.tilegrid(m);p=32;steps=[]
 cls=rp.decode(m,before);wet=np.isin(cls,[B.ORDER.index(z) for z in WET]);deck=rp.expand(raw=='=',32)
 forbid=deck.copy()
 forbid[16::32,16::32]=1;forbid[[0,-1]]=True;forbid[:,[0,-1]]=True
 if k in marks:
  X,Y,W,H=[marks[k][j]*32 for j in ('x','y','w','h')];forbid[Y:Y+H,X:X+W]=1
 for x,y,deg,t,was in item['hep']:
  pts=(x,y,deg)
  for j in range(20):
   rays=ray(dry,pts)
   if sum(a[0] for a in rays)>=64*(t+.3):break
   choices=[]
   for num,X,Y in rays:
    if not(1<X<dry.shape[1]-2 and 1<Y<dry.shape[0]-2) or forbid[Y,X]:continue
    ys,xs=np.nonzero(dry[max(0,Y-4):Y+5,max(0,X-4):X+5]);ys+=max(0,Y-4);xs+=max(0,X-4)
    if not len(xs):continue
    j1=np.argmin((ys-Y)**2+(xs-X)**2);cy,cx=ys[j1],xs[j1]
    if deck[cy,cx] or ('--b' in sys.argv and X<2000):continue
    choices.append((int(wet[Y,X]),num,X,Y,int(cx),int(cy)))
   if not choices:break
   water,num,X,Y,cx,cy=min(choices)
   sl=np.s_[max(0,Y-10):Y+11,max(0,X-10):X+11]
   yy,xx=np.mgrid[sl];patch=(xx-X)**2+(yy-Y)**2<=9**2
   delta=patch & ~forbid[sl] & ~dry[sl] & nd.binary_dilation(dry[sl],np.ones((3,3))) & (wet[sl]==water)
   if not delta.any():break
   dry[sl][delta]=True;rgb[sl][delta]=rgb[cy,cx];steps.append([X,Y,cx,cy,int(delta.sum())])
 after=Image.fromarray(rgb);mask=surface(k,after);assert np.array_equal(mask,dry)
 change=np.any(rgb!=orig,2);yy,xx=np.nonzero(change);tiles=sorted(set(zip((xx//32).tolist(),(yy//32).tolist())))
 assert not (change&forbid).any() and (mask[start]).all()
 evals=rp.measure(m,after,marks.get(k))
 hist={}
 for key,v in refs.items():
  cs,ls=rp.routes(dict(m,terrain=v[k]['terrain']));val=rp.widths(mask,p,cs)
  hist[key]=dict(lats=len(cs),min_gap=float(min(val-ls)),errors=int(sum(val<ls)))
 edges=borders(k);cuts,limits=rp.routes(m)
 if k.endswith('cove'):cuts.append((1.25,10.5,90));limits.append(4)
 vals=rp.widths(mask,p,cuts)
 data=[[*pt,t,float(z)]for pt,t,z in zip(cuts,limits,vals)]
 diff=[]
 for pt,t,z in zip(cuts,limits,vals):
  one,two=ray(mask,pt);v=(one[0]+two[0])/64 if one[0] and two[0] else 0
  if v!=z:diff.append([pt,v,float(z)])
 g=evals;checks=[not g['errors'],not g['land_changed'] and not g['water_changed'] and g['same_links'] and all(g[y][0]==g[y][1]for y in ['water','topology']),not g['stair_lost'] and all(v['samples'] and not v['lost_entries'] and v['worst']['png']>=v['worst']['limit']for v in g['features']),all(t[4]==[]for t in edges),not any(v['errors']for v in hist.values())]
 core=neck.core(grid,5);thin=ns['thin'](grid,5)
 assert thin[1]-len(core)==thin[0]
 support=neck.c16_main(world[k],core)
 atlasrun=subprocess.run([str(w/'node_modules/.bin/tsx.cmd'),'scripts/maps/atlasCheck.ts'],cwd=w,capture_output=True,text=True)
 assert atlasrun.returncode==0
 check=all(checks) and not diff and support[0] and min(vals-limits)>=.3
 print(k,checks,len(tiles),len(xx),min(vals-limits),diff[:1],len(steps),flush=True)
 before.save(root/'truoc.png');after.save(root/'sau.png')
 surface2=surface(k,Image.open(root/'sau.png'));assert np.array_equal(surface2,mask)
 for bg,tag in [('#201533','toi'),('#fff6db','sang')]:
  board=Image.new('RGB',(800,400),bg)
  for idx,img in enumerate([before,after]):
   X,Y=steps[0][:2] if steps else (0,0)
   board.paste(img.crop((X-48,Y-48,X+48,Y+48)).resize((384,384),Image.Resampling.NEAREST),(8+idx*400,8))
  board.save(root/(tag+'.png'))
 save(root/'do.json',dict(id=k,source=str(source(k)),sha=sha(source(k)),w_sha=sha(a/'so-do'/(k+'.png')),sau=sha(root/'sau.png'),lat=data,truoc=item,thay_px=int(len(xx)),o_cham=tiles,o_terrain_doi=0,buoc=steps,metrics=g,edges=edges,history=hist,checks=checks,thin5_all=thin,thin5_main=support,atlas=atlasrun.stdout,khac_P3=diff,ok=bool(check),u6='terrain, tâm ô, mặt cầu, mép ngoài giữ nguyên'))
if __name__=='__main__':
 for k in [v for v in sys.argv[1:] if v!="--b"] or trials[:1]:run(k)