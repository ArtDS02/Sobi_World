from dot4 import *
from lot import np,surface,math,map_coordinates,gaussian_filter1d
from skimage.color import rgb2lab
k=sys.argv[1];key='B/'+k;root=R/'map'/k;log=read(L);item=log[key]['moi'][-1]
file=H/item['tep'];e=read(root/'sau-luot.json');assert sha(file)==item['sha']==e['sha']
geom=read(root/'do.json')
mask=surface(k,Image.open(root/'sau.png'))
lab=rgb2lab(np.asarray(Image.open(file).convert('RGB')))
sx,sy=e['scale'];scale=min(sx,sy)
checks=[];bad=[];sus=[]
for q in e['lat']:
 x,y,d=q['at'];cx=math.cos(math.radians(d));cy=math.sin(math.radians(d))
 t=np.arange(-768,769)/96
 X=x+t*cx;Y=y+t*cy
 dry=map_coordinates(mask.astype('uint8'),[Y*32-.5,X*32-.5],order=0,mode='nearest')
 if not dry[768]:continue
 bounds=[]
 for side in (-1,1):
  dist=np.where(~dry[768::side].astype(bool))[0]
  if not len(dist):break
  bounds.append(float(side*dist[0]/96))
 if len(bounds)!=2:continue
 samples=np.stack([map_coordinates(ch,[Y*sy-.5,X*sx-.5],order=1,mode='nearest') for ch in lab.transpose(2,0,1)],1)
 edges=[]
 for sig in (1,1.5,2.5):
  grad=np.linalg.norm(gaussian_filter1d(samples,sig*96/scale,axis=0,order=1),axis=1)
  edges.append([float(t[np.argmax(np.where(abs(t-b)<=.75,grad,-1))]) for b in bounds])
 low=min(j-i for i,j in edges)-2/scale
 val=dict(at=q['at'],nhom=q['nhom'],px=q['px'],mau=q['lower'],duoi=low,nguong=q['limit'],bien=edges)
 checks.append(val)
 if q['lower']<q['limit'] and low<q['limit']:bad.append(val)
 elif q['lower']<q['limit'] or low<q['limit']:sus.append(val)
save(root/'kiem-lab-lat.json',checks)
print('Đo được',len(checks),'cùng dưới',len(bad),'khác',len(sus),bad[:2])
targets=[(56.875,32.875),(1.25,10.5)]
print([v for v in checks if tuple(v['at'][:2]) in targets])
if len(sys.argv)==2:sys.exit()
note=sys.argv[2]
problems=[f"{v['nhom']} {v['at']} px {v['px']} = {v['lower']} < {v['limit']}" for v in e['hep'].values() if v['lower']<v['limit']]
if k.endswith('foot'):
 if e['cam'][2]>.01:problems.append('cam >1%')
 if not all(e['nham'+str(j)][1] for j in (26,39)):problems.append('đứt nham')
if e.get('mep_bac',0)>29:problems.append('chênh bắc >29')
if '--loi' in sys.argv:problems.append(note)
g=read(G)
proof=[rel(root/x,R) for x in ['sau-luot.json','kiem-lab-lat.json','xam.png','va-cham.png','soi-toi.jpg','soi-sang.jpg','do.json']]
for j,desc in enumerate(['chưa tích hợp','chưa ghép vật','atlas và thin5 trên bản sao, chưa đi trong game','chưa có trạng thái','không đọc save',e['co'],'chưa chạy màn rộng','chưa ghép đội','mặt nước tĩnh','chưa có lớp che','chưa có HUD','xám và biên toàn cảnh, chưa có cảnh game','chưa đo FPS','chưa chạy Electron','chưa chạy game','chưa chạy game'],1):
 g.append(gate(key,rel(file,R),'N'+str(j),'chua_kiem',desc,'MAP_2D_STANDARD §4 N'+str(j),proof))
for j,ok in enumerate(geom['checks'],20):
 g.append(gate(key,rel(file,R),'C'+str(j),'dat' if ok else 'truot',geom['sau'],'sơ đồ đi kèm, chưa nghiệm thu tranh',proof))
result='truot' if problems else 'chua_kiem'
g.append(gate(key,rel(file,R),'M4',result,dict(cung_truot=bad,so_lat=len(e['lat']),can_soi=len(sus),loi=problems,ghi_chu=note,mau=e['cam'] if k.endswith('foot') else 'chờ CP3 mới, miễn trần cam'),'N1–16, C20–24, đề xuất §5',proof))
save(G,g);item.update(ket_qua=result,cong='M1–3 trước lượt, C20–24 sơ đồ. M4 '+result,loi=problems,soi=note);save(L,log)
checkpoint('G5 · đã đo '+k,{key:('dừng, chờ chủ' if problems else 'chờ duyệt',rel(root/'sau-luot.json',H)+' '+note)})