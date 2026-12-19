from lot import *
from skimage.color import rgb2hsv
from scipy import ndimage as nd
k=sys.argv[1];key='B/'+k;root=N/'map'/k;log=read(L);item=log[key]['moi'][-1]
file=H/item['tep'];assert sha(file)==item['sha']
im=Image.open(file).convert('RGB');a0=np.asarray(im,dtype='float64');w0,h0=im.size
m=world[k];cols,rows=m['cols'],m['rows'];sx=w0/cols;sy=h0/rows
guide=Image.open(root/'sau.png');geom=read(root/'do.json')
assert sha(root/'sau.png')==geom['sau']
geom2=rp.measure(model(k),guide,marks.get(k));assert json.dumps(geom2,sort_keys=True)==json.dumps(geom['metrics'],sort_keys=True)
mtn='foot' in k;beach='beach' in k;coast=not mtn
def test(col,delta):
 r,g,b=col.transpose(2,0,1)
 if mtn:return (r>118+delta)&(g>84+delta)&(r-b>28+delta)&(r-g<=89)&~((b<40)&(r>126))
 if beach:return (r>116+delta)&(r-g>26+delta)&(r-b>49+delta)
 return (r-g>31+delta)&(r>108+delta)
cuts=geom['lat'];lab=['chuẩn']*len(cuts)
if beach:
 for x,y,d,_ in read(root/'vat-lieu.json')['ao']:cuts.append([x,y,d,4.5,None]);lab.append('ao')
for e in m['exits']:
 for j in range(24):
  x,y=e['x']+e['w']/2,e['y']+e['h']/2
  if e['x'] in [0,cols-1]:x=(j+.5)/sx if e['x']==0 else cols-(j+.5)/sx;d=90
  elif e['y'] in [0,rows-1]:y=(j+.5)/sy if e['y']==0 else rows-(j+.5)/sy;d=0
  else:break
  cuts.append([x,y,d,4.5,None]);lab.append(e['id'])
x,y,d=np.array([v[:3] for v in cuts]).T[:,:,None];t=(np.arange(-384,384)+.5)/64
X=x+np.cos(np.radians(d))*t;Y=y+np.sin(np.radians(d))*t
inside=(X>=0)&(Y>=0)&(X<cols)&(Y<rows)
deck=(np.array([list(r) for r in m['terrain']])=='=')[np.clip(Y.astype(int),0,rows-1),np.clip(X.astype(int),0,cols-1)]
samples=np.stack([map_coordinates(ch,[Y*sy-.5,X*sx-.5],order=1,mode='nearest') for ch in a0.transpose(2,0,1)],2)
vals=[]
for sig in (.05,.11):
 z=gaussian_filter1d(samples,sig*64,axis=1);ds=4 if mtn or beach else 6
 for delta in [-ds,0,ds]:
  valid=(test(z,delta)|deck)&inside
  l0,r0=np.split(valid,2,axis=1)
  count=lambda a:np.argmax(np.pad(~a,((0,0),(0,1)),constant_values=True),axis=1)
  vals.append(np.where(l0[:,-1]&r0[:,0],(count(l0[:,::-1])+count(r0))/64,0))
trace=[dict(nhom=tag,at=c[:3],limit=c[3],guide=c[4],px=[c[0]*sx,c[1]*sy],widths=list(v),lower=min(v)-2/min(sx,sy)) for tag,c,v in zip(lab,cuts,np.array(vals).T)]
small={s:min((v for v in trace if v['nhom']==s),key=lambda v:v['lower']-v['limit']) for s in set(lab)}
fail=[v for v in trace if v['lower']<v['limit']]
guidewalk=surface(k,guide)
scale=lambda a:np.array(Image.fromarray(a).resize(im.size,Image.Resampling.NEAREST))
dry=scale(guidewalk);land=scale(guidewalk&~rp.expand(rp.tilegrid(m)=='=',32))
hue,sat,_=rgb2hsv(a0/255).transpose(2,0,1);orange=(hue*360>=20)&(hue*360<=70)&(sat>.45)&land
r,g,b=a0.transpose(2,0,1);wet=(r-g>89)|((b<40)&(r>126)) if mtn else b-r>18
wetref=scale(np.isin(rp.decode(model(k),guide),[B.ORDER.index(i) for i in WET]))
def drift(one,two):
 dist=nd.distance_transform_edt(~two,sampling=(1/sy,1/sx))*one
 y,x=np.unravel_index(dist.argmax(),dist.shape)
 return [float(dist[y,x]),int(x),int(y)]
floor=test(a0,0)|scale(rp.expand(rp.tilegrid(m)=='=',32))
deltas=[drift(dry,floor),drift(floor,dry),drift(wetref,wet),drift(wet,wetref)]
evidence=dict(sha=sha(file),co=im.size,scale=[sx,sy],lat=trace,hep=small,truot=len(fail),lech=deltas,cam=[int(orange.sum()),int(land.sum()),orange.sum()/land.sum()])
# Chuẩn hóa độ dài hai dải mép rồi đo RGB trung bình tuyệt đối mỗi cột.
strip=Image.open(read(root/'prompt.json')['referenced_image_paths'][4]).convert('RGB')
if not beach:
 a=int(w0*(.625 if mtn else .4375));edge=a0[0,:a] if mtn else a0[0,-a:]
 other=np.array(strip.resize((a,strip.height)))[-1];diff=abs(edge-other).mean(1)
 evidence.update(mep_bac=float(np.median(diff)),p90=float(np.percentile(diff,90)))
else:
 evidence.update(nuoc_dong_12=bool(wet[int(12.5*sy),-1]),tam_7_1=a0[int(sy*1.5),int(sx*7.5)].tolist())
 for name,side,u0,u1 in [('tay',0,0,384),('dong',-1,448,strip.width)]:
  half=strip.crop((u0,0,u1,strip.height)).resize((u1-u0,h0));evidence[name]=float(np.median(abs(a0[:,side]-np.array(half)[:,-1-side]).mean(1)))
if mtn:
 for xx,yy in [(39,6),(26,23)]:
  patch=wet[round(yy*sy):round((yy+5)*sy),round(xx*sx):round((xx+1)*sx)]
  regions,num=nd.label(patch,np.ones((3,3)));evidence['nham'+str(xx)]=[int((~patch.any(1)).sum()),bool((set(regions[0])&set(regions[-1]))-{0})]
elif not beach:
 evidence['hom']=[int(12*sx),int(33.25*sy),float(np.median(a0[int(33.25*sy):int(34.25*sy),int(12*sx):int(14*sx)]))]
im.convert('L').save(root/'xam.png')
comp=im.convert('L').convert('RGB');border=dry^nd.binary_erosion(dry);mask=Image.fromarray(border);comp.paste('#ec2348',(0,0,w0,h0),mask);comp.save(root/'va-cham.png')
for tag,color in [('toi','#1f192e'),('sang','#fff8e0')]:
 board=Image.new('RGB',(960,510),color)
 for j,row in enumerate(sorted(small.values(),key=lambda z:z['lower']-z['limit'])[:6]):
  x,y=map(round,row['px']);board.paste(im.crop((x-150,y-115,x+150,y+115)),(10+j%3*320,10+j//3*250))
 board.save(root/('soi-'+tag+'.jpg'),quality=95)
save(root/'sau-luot.json',evidence)
print({a:b for a,b in evidence.items() if a not in ['lat','hep']})
for tag,v in small.items():print(tag,v['at'],v['lower'],v['limit'])
if len(sys.argv)>2:
 note=sys.argv[2]
 problems=[f"{v['nhom']} {v['at']} px {v['px']} = {v['lower']} < {v['limit']}" for v in small.values() if v['lower']<v['limit']]
 if evidence['cam'][2]>.01:problems.append('cam >1%')
 if not beach and evidence['mep_bac']>29:problems.append('chênh bắc >29')
 if mtn and not all(evidence['nham'+str(j)][1] for j in (26,39)):problems.append('đứt nham')
 print(problems);g=[v for v in read(K) if v['tep']!=rel(file)]
 proof=[rel(root/x) for x in ['sau-luot.json','xam.png','va-cham.png','soi-toi.jpg','soi-sang.jpg','do.json']]
 for j in range(1,17):
  desc={1:'check G0 xanh, chưa tích hợp',2:'chưa ghép vật',3:'atlas và thin5 trên bản sao, chưa walk game',4:'chưa có trạng thái',5:'không đọc save',6:im.size,7:'chưa chạy màn rộng',8:'chưa ghép đội',9:'chỉ mặt nước tĩnh',10:'chưa có lớp che',11:'chưa có HUD',12:'xám và biên toàn cảnh, chưa có cảnh game',13:'chưa đo FPS',14:'chưa chạy Electron'}.get(j,'chờ bản trong game')
  g.append(gate(key,rel(file),'N'+str(j),'chua_kiem',desc,'MAP_2D_STANDARD §4 N'+str(j),proof))
 for j,ok in enumerate(geom['checks'],20):
  g.append(gate(key,rel(file),'C'+str(j),'dat' if ok else 'truot',geom['sau'],'sơ đồ đi kèm, không thay thế nghiệm thu tranh',proof))
 result='truot' if problems else 'chua_kiem'
 g.append(gate(key,rel(file),'M4',result,[problems,note],'N1–16, C20–24, đề xuất §5',proof))
 save(K,g);item.update(ket_qua=result,cong='M1–3 trước lượt, C20–24 sơ đồ. M4 '+result,loi=problems,soi=note);save(L,log)
 state('G5 · đã đo '+k,'Tiếp tục ca độc lập, không tự dùng lượt sau M4 trượt','CP3',updates={key:('dừng, chờ chủ' if problems else 'chờ duyệt',rel(root/'sau-luot.json',H)+' '+note)})