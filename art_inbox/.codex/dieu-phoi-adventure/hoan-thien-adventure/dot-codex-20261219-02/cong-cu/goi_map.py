from lot import *
from trang import page
def pic2(name,p):return [name,rel(p,J) if p.drive==J.drive else p.as_uri()]
def cp4():
 items=[]
 for k in maps[:6]:
  id='C/thung_khong_ngu' if k.startswith('zone') else 'B/'+k
  row=l[id];path=Path(row['ket_qua']);assert sha(path)==row['sha256']
  src=read(n/'map'/(k+'-so.json'));guide=Path(src['nguon']);assert sha(guide)==src['sha']
  im=Image.open(path).convert('L');folder=N/'map/cho-xem';folder.mkdir(exist_ok=True)
  if k.startswith('zone'):
   cls=rp.decode(dict(id=k,zoneId='zone_sleepless',terrain=style['terrain82'],cols=src['luoi'][0],rows=src['luoi'][1]),Image.open(guide).convert('RGB'))
   mask=np.isin(cls,[B.ORDER.index(x) for x in DRY])
  else:
   from lot import surface
   mask=surface(k,Image.open(guide).convert('RGB'))
  from scipy.ndimage import binary_erosion
  mask=np.array(Image.fromarray(mask).resize(im.size,Image.Resampling.NEAREST))
  board=im.convert('RGB');board.paste('#d12547',(0,0,*im.size),Image.fromarray(mask^binary_erosion(mask)))
  op=folder/(k+'.jpg');board.save(op,quality=95)
  pics=[pic2('Tranh đang giữ',path),pic2('Xám · biên dự kiến',op),pic2('Sơ đồ khi tạo tranh',guide),pic2('Bảng kiểm cũ',n/'map'/(k+'.jpg'))]
  if (N/'map'/k/'sau.png').exists():pics.append(pic2('Đề xuất hình học, chưa áp dụng',N/'map'/k/'sau.png'))
  items.append(dict(id=id,title=row['ten'],desc=row['loi']+' · '+id,pics=pics))
 page('cp4','CP4 · Sáu tranh chờ xem','Khoảng 6–10 phút. Bấm ảnh để xem cỡ thật. Đánh Lỗi mới xét vẽ lại khi lô được mở. Đây là ảnh trước tích hợp, chưa có ảnh trong game.',items)
 return {x['id']:('chờ duyệt','duyet/DUYET-CP4.html · chỉ kết luận hình ảnh') for x in items}
def cp3():
 items=[];update={};rows=[];g=[x for x in read(K) if x.get('dot_nguon') or not (x['id'].startswith('A/') or x['cong']=='M5')]
 log=read(L)
 info=read(N/'kiem/du-phong.json')
 for k in trials+sorted(set(info)-set(trials)):
  key='A/'+k;name=l[key]['ten']
  root=N/'map'/(k+'-b' if k=='map_coast_sunken' else k);s0=info[k]
  if not (root/'do.json').exists():
   why='khóa hoặc phụ thuộc §1B' if s0['khoa'] else 'chờ xác nhận phạm vi phụ thuộc map khóa' if s0['hep'] else 'không cần nới'
   rows.append([k,len(s0['hep']),0,0,why]);continue
  v=read(root/'do.json');assert sha(root/'sau.png')==v['sau'] and sha(source(k))==v['sha']
  lo=min(v['lat'],key=lambda x:x[4]-x[3]);ok=v['ok']
  desc=f"{k} · {v['thay_px']} px trên {len(v['o_cham'])} ô ảnh, 0 ô terrain. Lát sát ngưỡng nhất ({lo[0]}, {lo[1]}) đạt {lo[4]} / cần {lo[3]+.3} ô."
  if not ok:desc+=' Giữ nguồn. Cầu dài 6 ô, lòng cầu 4 ô. Nới tiếp sẽ đụng mặt cầu trên nước.'
  rows.append([k,len(s0['hep']),v['thay_px'],len(v['o_cham']),'đề xuất' if ok else 'loại M3'])
  pics=[pic2(label,root/f) for label,f in [('Trước','truoc.png'),('Sau · bản sao','sau.png'),('Phóng đoạn đầu đã đổi','toi.png')]]
  if k in trials:
   rec=log['B/'+k]['moi'][-1];art=H/rec['tep'];assert sha(art)==rec['sha']
   pics.insert(2,pic2('Hướng dẫn vật liệu',root/'vat-lieu.png'))
   items.append(dict(id='B/'+k,title=name+' · tranh thử '+str(rec['lan'])+'/3',desc='M4 chưa đạt. '+rec['soi']+' '+str(rec['loi'])+' Chỉ ghi ý kiến, không vượt cổng.',pics=[pic2('Tranh',art),pic2('Xám · viền đi được',root/'va-cham.png'),*pics[:3],pic2('Xám',root/'xam.png')]))
  if k.endswith('cove'):
   desc+=' Xác nhận vị trí hõm theo A1. Ô kích hoạt x=12–13 y=31, hõm ở vách bên dưới y=33,25 để giữ bãi đi được.'
   pics.append(pic2('Hõm trong tranh',art))
  items.append(dict(id=key,title=name+' · hình học'+(' và hõm' if k.endswith('cove') else ''),desc=desc,pics=pics))
  update[key]=('chờ duyệt' if ok else 'dừng, chờ chủ',rel(root/'do.json',H)+' '+desc)
  for tag,passed in list(zip(['C20','C21','C22','C23','C24'],v['checks']))+[('M3',ok),('P3',not v['khac_P3'])]:
   g.append(gate(key,rel(root/'sau.png'),tag,'dat' if passed else 'truot',[lo,v['thin5_main'],v['atlas'],v['thay_px']],'U8.2 và dự phòng 0,3, P3 đối chiếu bằng tia vô hướng',[rel(root/x) for x in ['do.json','toi.png','sang.png']]))
  if k=='map_coast_sunken':
   fail=N/'map'/k
   g.append(gate(key,rel(fail/'sau.png'),'C21','truot',read(fail/'do.json')['metrics']['topology'],'liên thông phải giữ nguyên, loại bản a',[rel(fail/x) for x in ['do.json','toi.png','sang.png']]))
 g.append(gate('B','map','M5','truot','0/3','≥2/3 và chủ duyệt CP3',[rel(N/'map'/k/'sau-luot.json') for k in trials]))
 g.append(gate('G4','map','P2','dat','Chân Núi 19 px đầu tiên','thử một ca trước',['map/map_mountain_foot/toi.png']))
 save(K,g)
 write(N/'map/phan-loai.tsv','id\tlát thiếu\tpx đổi\tô ảnh\tquyết định\n'+'\n'.join('\t'.join(map(str,x)) for x in rows))
 page('cp3','CP3 · Tranh thử và hình học','Khoảng 12–18 phút. Sáu mục đầu là ba ca thử. Bấm ảnh để phóng. Xét riêng tranh và hình học. Bản sao chưa vào game. Mục chỉ xét hình học không dùng lượt tạo tranh.',items)
 return update
if __name__=='__main__':
 updates=cp3();updates.update(cp4())
 updates['B/map_forest_falls']=('dừng, chờ chủ','Thác Rêu hết 3/3, lấn cột 41. Giữ địa hình do kề Đầm khóa.')
 state('CP1–CP4 · M5 chưa mở','Kiểm SHA rồi nhập từng phiếu bằng nhap_t9.py. Chọn 1 loài đủ cổng sau T9. G5 giữ lượt Chân Núi theo M4. Không mở lô.','duyet/DUYET-T9.html, DUYET-CACH-LY.html, DUYET-CP3.html, DUYET-CP4.html',updates)