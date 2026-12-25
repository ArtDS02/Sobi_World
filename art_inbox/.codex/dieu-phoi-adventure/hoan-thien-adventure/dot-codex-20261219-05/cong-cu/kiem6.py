import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-05').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
from moc5 import capnhat
st=read(S);gs=read(G)
assert len(st)==941 and git('rev-parse','--short','HEAD')=='0300bf2f'
assert not any(x['cong']=='G6-tinh' for x in gs)
for z in T.read_text('utf-8-sig').split('## SHA-256\n')[1].split('## Lượt dùng')[0].splitlines():
 if z.strip():
  h,x=z.split('  ',1);assert sha(H/x)==h,x
bg=read(R/'nen/du.json')
comment=['Vịnh hẹp, mai chìm ở hai mép, sương sau cành còn tách.', 'Vết nứt tím trên mai bên phải, không lẫn sừng trùm.', 'Cầu gãy và đảo đá lơ lửng, chớp mờ trên cao.', 'Xoáy sét bên phải, chân đội hình rõ trên đất xám.', 'Đèn đơn bên trái và khu phố lùi vào sương, heo rõ.', 'Mặt gạch trầm, đèn và cột sáng dạt mép, sương đủ sáng.', 'Đảo ngược tách rõ nền trời, chân trời thấp sau trùm.', 'Khe bên phải, trời tối và rìa đảo vỡ, giữa sân thoáng.']
for (k,z),note in zip(bg.items(),comment,strict=True):
 name=k[2:];proof=['nen/du.json','nen/'+name+'.jpg','nen/ui-'+name+'.jpg',l[k]['kiem']]
 assert sha(Path(z['tep']))==z['sha'] and all(t['dat'] and t['goc_dat'] for t in z['kiem'].values())
 assert Image.open(R/proof[2]).size==(640,360)
 for c,m,rule in [('P3',z['kiem'],'Đo lại 3 mặt nạ diễn viên khác, tương phản và bão hòa phải vượt nền'),('G6-tinh',dict(cat=z['cat'],nhan_xet=note),'1600×900, phủ kín, cắt từ gốc không co kéo, nhận ra khu và tha hóa, mốc sân y380–430, đọc được 3 nhân vật ở 640×360, kiểm vùng UI, sạch')]:
  gs.append(gate(k,z['tep'],c,'dat',m,rule,proof))
 gs[-1]['nguon_duyet']=AUTH
 st[k].update(trang_thai='đã duyệt',nguon_duyet=AUTH,nguoi_kiem='Codex',pham_vi='Nền trận tĩnh. Chưa có khu chơi tương ứng.')
 st[k]['bang_chung'].append(R.name+'/'+proof[2]+' · '+note)
vat=read(R/'vat/du.json')
assert len(vat)==395 and read(R/'vat/mau.json')['E/chung/wood__ruong_go']['sha']==vat['E/chung/wood__ruong_go']['sha']
gs.append(gate('E/chung/wood__ruong_go','vat/mau.json','P2','dat',1,'Chạy thử đo tĩnh trước lô',['vat/mau.json','vat/mau-0.jpg']))
for k,x in vat.items():
 assert sha(Path(x['tep']))==x['sha']==l[k]['sha256'] and min(x['le'])>=8 and x['mode']=='RGBA'
 pf=['vat/du.json#'+k,x['anh'],x['o']]
 if x['dich']:
  assert (max(x['co']) if k[0]=='G' else x['co'])==x['dich']
  import struct
  with open(x['tep'],'rb') as f:assert list(struct.unpack('>II',f.read(24)[16:24]))==x['co']
  im=Image.open(x['tep'])
  assert list(im.size)==x['co'] and list(im.getchannel('A').getbbox())==x['hop']
 for c,status,m,r in [
 ('V1','chua_kiem',[x['hop'],x['le']],'Đã soi trên nền đỏ và sáng. Chưa soi toàn bộ viền 400%.'),
 ('V2','dat' if x['dich'] else 'chua_kiem',[x['co'],x['dich']],'80 px/ô +16, hoặc cạnh dài 640/1024 cho G. Thiếu bảng cỡ thì để mở.'),
 ('P3','dat',[x['hop'],x['do']],'Chỉ kiểm cỡ PNG có đích qua IHDR, phép đo hộp alpha và tông. PIL so NumPy, tone.measure so phân vị độc lập.'),
 ('V3','chua_kiem',x['ho_so'],'Cần ghép đúng lớp, trạng thái, neo và va chạm trên nền cuối.'),
 ('V4','chua_kiem',[x['nen'],x['do'],x['tran'],x['vuot']],'Đo tông thô để chuẩn bị. Chỉ nghiệm thu với nền đích sau phối màu.')]:
  gs.append(gate(k,x['tep'],c,status,m,r,pf))
 st[k]['bang_chung'].append(R.name+'/vat/du.json#'+k+' · Soi tĩnh, giữ phạm vi duyệt cũ.')
bad={k:v for k,v in read(R/'tran/duyet.json').items() if v['ket_qua']!='dat'}
assert len(bad)==5
block={}
for k,z in st.items():
 a=k[0];v=l[k];state=z['trang_thai']
 reason=''
 if state=='đã tích hợp':continue
 if a in 'FH' and state=='đang làm':
  names=[x for x in bad if x.startswith(k[2:]+'/')];assert names
  reason=', '.join(names)+' · Cờ T3/T4 chưa khép, thiếu căn cứ dịch neo A/A2 hoặc lỗi nguồn C. Xem tran/chan.json và tran/duyet.json.'
 elif a in 'FH' and state=='đã duyệt':
  reason='Chủ khóa nhận diện D02–D09. Không vẽ lại.' if k.startswith('F/concept/') else 'Chưa có đối tượng chơi trong enemies.json. Giữ bộ thử cô lập và phê duyệt.'
 elif a in 'MN':continue
 elif a=='I' and k in bg:reason='Nền tĩnh đã duyệt, chưa có khu chơi tương ứng.'
 elif k=='C/thung_khong_ngu' or v['can'].startswith('C/thung_khong_ngu'):reason='Chủ yêu cầu giữ Thung Lũng Không Ngủ. Không dùng lượt phụ thuộc.'
 elif state=='khóa theo lệnh chủ' or state=='dừng, chờ chủ':reason=v['tiep']+' · Giữ lệnh và lịch sử, không mở thêm.'
 elif a in 'ABCDGEJKL':
  reason='B4 dừng map sau 3 lượt U9 Chân Núi. '+dict(A='Giữ U8.2, không dựng lưới cuối.',B='Chưa qua nghiệm thu B3 trên lưới cuối.',C='Chỉ giữ vai trò tham chiếu. Không mở bản đồ.',D='Cần nền đích để ghép và kiểm V.',E='Cần nền đích để kiểm cặp và tông.',G='Thiếu nghiệm thu dáng ở nền đích.',J='Phụ thuộc map.',K='Phụ thuộc các mục gốc của khu.',L='Phụ thuộc đủ bộ F, G và H.')[a]
 else:raise RuntimeError(k)
 if state not in ['đã duyệt','khóa theo lệnh chủ','dừng, chờ chủ']:
  z.update(trang_thai='dừng, chờ chủ',truoc_khi_dung=state,ly_do_dung=reason)
 if k=='C/dao_mai_rua':reason+=' Chỉ duyệt phong cách.'
 if k=='B/map_mountain_foot':reason='U9 3/3 trượt B3a vì vân xiên lặp, dừng B4.'
 if k in ['B/map_coast_beach','B/map_coast_cove']:reason='B4 dừng ở Chân Núi. U9 chưa mở.'
 block[k]=dict(truoc=state,sau=z['trang_thai'],can=v['can'],ly_do=reason,tham_chieu=v.get('tham_chieu',[]))
 z['bang_chung'].append(R.name+'/kiem/phu-thuoc.json#'+k+' · '+reason)
print(collections.Counter(z['trang_thai'] for z in st.values()),len(block))
if '--ghi' in sys.argv:
 save(R/'kiem/phu-thuoc.json',block);save(G,gs);save(S,st)
 capnhat('Dừng nhánh map B4 · Chân Núi U9 3/3 trượt B3a vì vân xiên lặp cả ba lần. Bãi 0, Vịnh 0. M5 0/3, chưa mở B3b hay lô map. G3 có 32 bộ chạy, 46 thử riêng, còn 3 bộ vướng T3/T4. G6 kiểm 395 PNG và duyệt 8 nền trận tĩnh. G7 chưa mở. Đang đối chiếu G8.',[G,R/'kiem/phu-thuoc.json',R/'vat/du.json',R/'nen/du.json'])