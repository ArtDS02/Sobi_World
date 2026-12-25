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
import numpy as np
from moc5 import capnhat
from trang import asset
from PIL import ImageDraw
cases=read(R/'tran/t9.json')
gs=read(G);st=read(S);rv=read(R/'tran/duyet.json');plan=read(R/'tran/thu-nhan.json')
old=read(N/'kiem/t9-goi.json')
idx={(v['tep'],v['cong']):v for v in gs if v['id'].startswith('F/')}
notes={
'storm_yak/attack':'Ô 4 hãm đà sau cú húc như brief. Móng sau đứng x89–132 so với x90–131, móng trước chống ra x295–349. Đuôi rủ lọt dải 12% ở dáng nghỉ. Thân và đầu ngẩng lên trên chân trụ khi hãm.',
'stone_sentinel/attack':'Ô 4 chân sau x186–251 so với x189–249, chân trước duỗi sang x286–345 khi thu giáo. Cạnh khiên tới x170 ở dáng nghỉ. Đúng tư thế ghìm trên chân duỗi ghi trong brief.',
'thorn_sprout/cast':'Ô 3 Mầm Gai mở thế trụ khi phóng dây. Chân sau x66–141 và x57–129 ở hai ô lấy lực 3 và 1, trở về x116–188 ở ô 4 so với nghỉ x122–188. Biên trước chỉ lùi 12 px khi chân sau mở 56 px. Độ rộng thế trụ tăng từ 230 lên 274 px, hai chân không trôi cùng nhau.'}
evidence={};sheets=[x for x in cases if x['can_soi']]
for page in [0,1]:
 out=Image.new('RGB',(1250,9*122),['#8a1735','#fff7da'][page])
 draw=ImageDraw.Draw(out)
 for j,a in enumerate(sheets):
  k,act=a['id'].split('/')
  rec=[]
  for i,name in enumerate([k+'_corr_idle_1.png',*a['tep']]):
   im=pic(k,name);alpha=np.asarray(im)[:,:,3];y,x=np.where(alpha>128)
   bottom=int(y.max());band=alpha[bottom-10:bottom+1]>128
   s0=np.where(band.sum(axis=0)>=4)[0];runs=[v for v in np.split(s0,np.where(np.diff(s0)>1)[0]+1) if len(v)>=3]
   rec.append(dict(tep=name,hang=[bottom-10,bottom],tiep_dat=[[int(v[0]),int(v[-1])] for v in runs],max_alpha_phia_duoi=int(alpha[bottom+1:].max())))
   x0=i*250;y0=j*122;cut=im.crop((0,int(im.width*.55),im.width,im.height)).resize((245,110))
   out.paste(cut,(x0,y0+11),cut);draw.text((x0+4,y0),name,fill=['white','black'][page])
   for l1,r1 in rec[-1]['tiep_dat']:
    draw.line((x0+l1*245/im.width,y0+117,x0+r1*245/im.width,y0+117),fill='#139ddd',width=2)
  evidence[a['id']]=rec
 out.save(R/f'tran/chan-{page}.jpg',quality=96,subsampling=0)
save(R/'tran/chan.json',evidence)
if '--xac-nhan' not in sys.argv:sys.exit()
for a in sheets:
 if a['id'] not in notes:continue
 k,act=a['id'].split('/');key='F/'+k;note=notes[a['id']]
 proofs=['tran/chan-0.jpg','tran/chan-1.jpg','tran/chan.json#'+a['id'],a['anh'],rel(folder(k)/'prompt-da-dung.txt',R)]
 for p,ts in a['can_soi'].items():
  assert ts==['T3']
  v=idx[p,'T3'];v.update(truoc=v['ket_qua'],phan_loai='B',ket_qua='mien',ly_do=note,nguoi_kiem='Codex',bang_chung=proofs)
  v.pop('dot_nguon',None);v.pop('soi',None)
 for name in a['tep']:
  v=idx[name,'T9']
  v.update(ket_qua='dat',nguon_duyet=AUTH,bang_chung=proofs+['tran/t9.json','tran/duyet.json'])
  v['so_do']['nhan_xet']=note
 rv[a['id']].update(ket_qua='dat',nhan_xet=note,nguon_duyet=AUTH,can_soi={},co_cu=a['can_soi'])
 gs.append(gate(key,'tran/chan.json','P3','dat',evidence[a['id']],'Phân biệt chân chịu lực với đuôi, khiên và thế duỗi. Dải phụ 11 hàng, giữ cột có ≥4 pixel alpha >128, đoạn ≥3 cột. Không thay phép đo T3.',proofs))
 entry=plan['loai'][k];assert not entry['thay'] and sha(folder(k)/'ho-so-khung.json')==entry['ho_so']
 for spec in old['items']:
  if not spec['id'].startswith(k+'/'):continue
  for path in spec['frames']:
   f=asset(path);assert sha(f)==old['hashes'][path]
   assert all(idx[f.name,'T'+str(i)]['ket_qua'] in ['dat','mien'] for i in range(1,10))
 for v in entry['hanh_dong']:v['con_thieu']=[]
 entry['du_cong']=True;assert k not in plan['du_cong'];plan['du_cong'].append(k)
 cp=next(v for v in gs if v['id']==key and v['cong']=='CP1')
 cp.update(ket_qua='dat',nguon_duyet=AUTH);cp['so_do']['giu_lai']=[];cp['bang_chung'].extend(proofs)
 st[key].update(trang_thai='đã duyệt',nguoi_kiem='Codex',nguon_duyet=AUTH)
 st[key]['bang_chung'].append(R.name+'/tran/chan.json · Nhận đủ SHA, không đổi tệp. '+note)
save(G,gs);save(R/'tran/duyet.json',rv);save(R/'tran/thu-nhan.json',plan);save(S,st)
capnhat('Dừng nhánh map B4 · Chân Núi U9 3/3 trượt B3a vì vân xiên lặp cả ba lần. Bãi 0, Vịnh 0. M5 0/3, chưa mở B3b hay lô map. G3 · 77 bộ qua T9, 6 hành động của 4 bộ chưa đạt. Đã tích hợp Rêu Con. Nối tiếp gói có trong enemies.json.',[R/'tran/chan.json'])