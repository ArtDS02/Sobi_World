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
V=R;R=H/'dot-codex-20261219-08';G=R/'kiem/cong-kiem.json';sys.path.insert(0,str(R/'cong-cu'))
I=R/'danh-muc.json';P8=d/'PROMPT-CODEX-HOAN-THIEN-TOAN-BO.txt'
from so8 import *
from lot import world,marks,model,metric,rp,surface,A,edge_pairs,cell,OPP
from scipy import ndimage as nd
import numpy as np
cat=read(I)
styles={'storm':'dinh_giong','turtle':'dao_mai_rua','darklamp':'thanh_den_tat','sleepless':'thung_khong_ngu','coast':'thanh_chim','map_ruins_workshop':'xuong_tuong'}
base=r.parent/'tham-chieu'
colors={
'ruins':('b9a182','514844','746350','427781','đất đá vôi xám vàng mòn, phiến nền cũ loang rêu, gờ nâu lạnh đổ vụn'),
'forest':('a17c68','365549','63473f','407a84','đất nện ánh mận ấm, mùn lá, rêu xanh già, cỏ dày thấp, suối xanh lục lam'),
'mountain':('a57869','514652','644543','c64332','đất tro hồng nâu, đá bazan xám tím, nham đỏ sâu mạch nóng mảnh trong lòng, không phủ cam'),
'coast':('dfba89','465356','674f49','407689','cát xám kem ẩm, đá chìm viền xanh rêu, nước ngọc lam'),
'darklamp':('b59b7e','50474c','675553','3f6179','nền phố lát đá vàng xám mòn, bờ đá đậm thấp, kênh nước ánh chàm'),
'sleepless':('a4839a','483955','5e4157','333553','đất tím xám sáng, rêu chàm, lá bạc, nước tím đen trong sâu viền ánh trăng'),
'storm':('a8a7a5','545e74','5f5264','cbd6e3','đất pha vụn granit xanh bạc, vách đá xám tím, biển mây xám xanh xốp có chiều sâu'),
'turtle':('cbac7e','695748','735247','398785','đất cát nâu vàng, đá mai phong hóa có rêu xanh ngọc và nước ngọc lam trong')}
def style(k):
 zone=k.split('_')[1];s0=styles.get(k,styles.get(zone))
 return Path(cat['C/'+s0]['file']) if s0 else base/f'nen-tran-{zone}.png'
def prep(k):
 key='B/'+k;root=R/'anh'/key;root.mkdir(exist_ok=True,parents=True)
 v=l[key];src=Path(v['nguon'][0]['path']);assert sha(src)==v['nguon'][0]['sha256']
 doc=Path(v['nguon'][1]['path']) if len(v['nguon'])>1 else r.parent/'A-map'/(k+'.md')
 text=doc.read_text('utf-8-sig');desc=text.split('**Không khí khu:**')[0].strip().split('\n')[-1].split('Vật mốc')[0];vibe=text.split('**Không khí khu:**')[-1].split('\n')[0]
 zone=k.split('_')[1];soil,block,cliff,liquid,theme=colors[zone]
 m=world[k];x,y=m['cols'],m['rows']
 im=Image.open(src).convert('RGB');assert im.size==(x*32,y*32)
 z=np.asarray(im);arr=np.zeros_like(z)
 def rgb(h):return tuple(bytes.fromhex(h))
 pal={'ceb28c':soil,'9e8668':bytes(q-5 for q in rgb(soil)).hex(),'e28c46':bytes(q+6 for q in rgb(soil)).hex(),'969668':bytes(q+12 for q in rgb(soil)).hex(),'462c22':cliff}
 wet=['426ca0','d65428','549cd6','7078e4','ced8e8','46b2ac']
 vals={bytes(col).hex():(pal.get(bytes(col).hex()) or (liquid if bytes(col).hex() in wet else block)) for _,col in im.getcolors()}
 assert len(set(vals.values()))==len(vals)
 for col,val in vals.items():arr[(z==rgb(col)).all(2)]=rgb(val)
 floor=surface(k,im);border=np.zeros_like(floor);border[:,[0,-1]]=1;border[[0,-1],:]=1
 dist,idx=nd.distance_transform_edt(~floor,return_indices=True)
 noise=nd.zoom(np.random.default_rng(sum(map(ord,k))).normal(size=(y*2,x*2)),16)
 labels,count=nd.label(floor);near=labels[tuple(idx)]
 demand=(dist<=np.clip(12.8+noise*3.1,6,18))&~border&~floor&(nd.maximum_filter(near,4)==nd.minimum_filter(near,4))
 demand&=~(arr==rgb(liquid)).all(2)
 if k in marks:
  j=marks[k];demand[j['y']*32:(j['y']+j['h'])*32,j['x']*32:(j['x']+j['w'])*32]=0
 if rp.components(floor|demand)!=rp.components(floor):demand[:]=0
 arr[demand]=arr[tuple(idx)][demand]
 rec=z.copy();rec[demand]=rec[tuple(idx)][demand];rev=np.zeros_like(arr)
 for col,val in vals.items():rev[(arr==rgb(val)).all(2)]=rgb(col)
 assert np.array_equal(rec,rev)
 Image.fromarray(arr).save(root/'vat-lieu.png')
 cuts,limits=rp.routes(model(k));width=rp.widths(floor|demand,32,cuts)
 thin=[[*a,t,float(w0)] for a,t,w0 in zip(cuts,limits,width) if w0<t+.3]
 points='\n'.join(t for t in text.splitlines() if t.startswith(('| lối ra','| chỗ đặt cầu','| cổng nguyên tố','| khu ẩn','| vật mốc','| cổng dịch chuyển','| thác')))
 if not points:points='\n'.join(str((i['id'],i['x'],i['y'])) for i in m['exits'])
 p=f"""Vẽ mới một bức tranh liền làm mặt đất của {v['ten']} cho game Sobi World. Tranh ngang {x}:{y}, phủ kín khung, độ phân giải lớn nhất. Chỉ xuất nền. Mọi thông tin sau đây đều ở ngoài tranh.
Ý cảnh: {desc} {vibe} Các vật, cây và công trình kể trong bối cảnh sẽ được ghép riêng, chỉ chừa chỗ.
Tham chiếu | Dùng | Không dùng
Ảnh 1 | Bố cục các vùng vật liệu, hướng nối, tỷ lệ | Không chép từng điểm, biên hình học hoặc màu phẳng
Ảnh 2 Rừng Sâu | Phong cách vẽ tay, góc nhìn, ánh sáng, độ chi tiết, chuyển bờ | Không lấy địa hình hay bảng màu nếu khác khu
Ảnh 3 | Không khí, sắc độ và chất liệu của khu | Không lấy góc, bố cục hay vật đứng
Các dải mép nếu có | màu và chất đất nối biên | không lấy bố cục

Bảng vật liệu: {theme}.
#{soil} và các biến sắc gần kề là đường, thềm, sân, dốc thoải ĐI ĐƯỢC, cùng chất đất. #{block} nền chặn sẫm, #{cliff} gờ đứng thấp, #{liquid} {'biển mây' if zone=='storm' else 'dung nham' if zone=='mountain' else 'nước'} nếu có, KHÔNG đi được. Chỉ vẽ các loại thực sự hiện diện. Các dải chất lỏng hoặc mây phải liền mạch đến hai bờ, kể cả dưới chỗ đặt cầu.
Vị trí | tọa độ ô từ góc trên trái, x sang phải, y xuống ({x} × {y}) | giữ mặt phẳng trống, không vẽ vật
{points}
Lối chính rộng từ 4,8 ô suốt chiều dài và tới hẳn cạnh tranh. Nhánh nhỏ từ 4,3 ô. Các miệng lối mở thoáng, tránh lấn bờ. Vẽ đầy đủ nền khu ẩn. Đọc được đường sáng trên nền tối khi thu nhỏ ảnh xám.
Được vẽ mặt đất, sỏi chìm dưới nửa ô, bờ dốc thấp dưới một ô, mặt nước tĩnh nếu có, hạt nhỏ thưa ven rìa. Cọ mềm chạm màu loang đa hướng, khoảng trống rộng êm, không sọc xiên, không lặp hạt. Mép tự nhiên uốn bất quy tắc đan xen, tránh hình hộp bo góc, đường thẳng, nét viền đều và đa giác.
Không vẽ cây, rễ lớn, bụi, nấm, hoa cao, đá tảng, cổng, đường ray, bậc xây, tượng, rương, cột, đèn, nhà, tường, cầu, hàng rào, vật đứng, sinh vật, người, bóng vật chưa có, hiệu ứng, tha hóa, chữ số, nhãn, watermark, logo, khung hoặc lưới.
Góc 3/4 từ trên, nền trải phẳng, chỉ gờ lộ mặt phía người xem. Sáng trên trái, bóng tím mát. Tỷ lệ nhân vật đặt sau cao 2,45 ô, heo 1,55 ô. Mềm, tinh tế, tương phản dưới nhân vật. Thiết kế gốc vẽ tay. Không chân trời, không đẳng cự, không ảnh chụp, không 3D bóng, không pixel art."""
 ex=R/'mau/chi-tiet-rung.png'
 if not ex.exists():
  sample=Image.open(base/'nen-rung-sau.png')
  sample.crop((int(.6*sample.width),int(.22*sample.height),int(.93*sample.width),int(.69*sample.height))).save(ex)
 refs=[root/'vat-lieu.png',ex,style(k)]
 p=p.replace('Ý cảnh:','Ưu tiên tuyệt đối hình ảnh đầu tiên cho bố cục của toàn khung. Mọi ảnh sau chỉ dùng để tham khảo chất vẽ. Không để những địa hình trong ảnh phụ xuất hiện thay cho địa hình ảnh 1. Ý cảnh:').replace('chỗ đặt cầu |','dải trống, không nối đường qua chất lỏng |')
 p+='\\nHãy ưu tiên đúng bố cục của ảnh 1 trên toàn cảnh, cả những phần không có đường đi. Không thêm sông vào nơi ảnh 1 không có sông.'
 for i,j,side,ts in edge_pairs(A):
  if k not in [i,j]:continue
  other=j if k==i else i;side=OPP[side] if k==i else side
  if not cat.get('B/'+other,{}).get('file'):continue
  neighbor=Image.open(cat['B/'+other]['file']);mx=world[other]
  coords=[cell(A[other],side,v,offset) for v in ts for offset in [0,5]]
  xx,yy=zip(*coords);box=(min(xx),min(yy),max(xx)+1,max(yy)+1)
  strip=neighbor.crop(tuple(round(a*scale) for a,scale in zip(box,[neighbor.width/mx['cols'],neighbor.height/mx['rows']]*2)))
  pp=root/('mep-'+OPP[side]+other+'.png');strip.save(pp);refs.append(pp)
  p+='\nẢnh '+str(len(refs))+' là dải nối cạnh '+dict(N='bắc',S='nam',E='đông',W='tây')[OPP[side]]+' của tranh đang vẽ.'
 save(root/'prompt.json',dict(prompt=p,referenced_image_paths=[t.resolve().as_posix() for t in refs],transparent_background=False))
 met=dict(so_do=ref(src),sha=sha(src),mau=vals,lech=0,doi=int(demand.sum()),lien_thong=rp.components(floor|demand),lat=len(width),hep=thin,brief=ref(doc))
 save(root/'so.json',met)
 print(k,len(refs),len(thin),flush=True)
if __name__=='__main__':
 for k in sys.argv[1:]:prep(k)