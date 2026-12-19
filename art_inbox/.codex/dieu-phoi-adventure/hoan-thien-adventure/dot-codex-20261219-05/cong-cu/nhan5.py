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
from trang import asset
import shutil,neo
from fractions import Fraction as Fr
def receive(k,act,turn,note,apply):
 key='F/'+k;log=read(L);s=read(S);gs=read(G)
 rec=next(q for q in log[key]['moi'] if q['sheet']=='corr_'+act+'_sheet' and q['lan']==turn)
 root=folder(k);src=H/rec['tep'];trial=src.parent
 assert sha(src)==rec['sha256']
 orig=root/'ho-so-khung.json';p=read(orig);raw=orig.read_bytes()
 encode=lambda e:(json.dumps(e,indent=2,ensure_ascii=False)+'\n').encode()
 assert encode(p)==raw and not (root/'kiem/doi-chieu.json').exists()
 old=read(N/'kiem/t9-goi.json');hashes={asset(t).name:old['hashes'][t] for x in old['items'] for t in x['frames']}
 info=read(R/'tran/thu-nhan.json');record=info['loai'][k];assert record['ho_so']==sha(orig)
 entries=read(trial/'ho-so-khung.json');evidence=read(trial/'do.json')
 assert len(entries)==4 and all(e['hanh_dong']==act for e in entries)
 duyet=read(R/'tran/duyet.json');assert duyet[k+'/'+act]['ket_qua']=='chua_kiem'
 panels=[rel(trial/x,R) for x in ['soi.png','do.json','BRIEF.md','ho-so-khung.json']]
 repl={};proofs=[]
 for e,m in zip(entries,evidence):
  f=e['file'];im=trial/'cat'/f
  assert all(m['T']) and m['tep']==f and sha(im)==m['sha'] and sha(root/'cat'/f)==hashes[f]
  assert e.keys()==next(x for x in p if x['file']==f).keys()
  assert all(Fr(x)>=1 for x in m['steps'])
  repl[f]=e
  for j,rule in enumerate(['RGBA 512², có hồ sơ','lề ≥4 px','neo 6% cùng dấu','y492 ±6','cao 0,72–1,35','bước ≥1','trong khung, cách thân ≤6%','viền và mảng phẳng','Bổ sung 1, đủ ba điều'],1):
   v=gate(key,rel(im,R),'T'+str(j),'mien' if j==7 and not m['diem'] else 'dat',m if j<9 else note,rule,panels,'Codex (chủ ủy quyền)' if j==9 else 'Codex')
   if j==9:v.update(nguon_duyet=AUTH)
   gs.append(v)
  proofs.append(dict(tep=f,nguon=rel(im,R),truoc=hashes[f],sau=m['sha']))
 prof=[repl.get(e['file'],e) for e in p]
 for e in p:
  if e['file'] not in repl:assert sha(root/'cat'/e['file'])==hashes[e['file']]
 cp=next(g for g in gs if g['cong']=='CP1' and g['id']==key)
 assert cp['so_do']['giu_lai']==[k+'/'+act]
 assert [a['id'] for a in record['hanh_dong'] if a['con_thieu']]==[k+'/'+act]
 gs.append(gate(key,panels[1],'P3','dat','PIL / NumPy kiểm bước, bbox, so lại điểm phát, SHA và định dạng JSON.','Trùng khớp',panels))
 gs.append(dict(gate(key,panels[1],'CP2','dat',note,'Thay 4 ô, 40 ô cũ đạt, đủ T1–T9',panels),nguon_duyet=AUTH))
 check=dict(truoc=sha(orig),doi=proofs)
 if not apply:
  save(trial/'thu-nhan.json',check);print(check['truoc']);return
 assert read(trial/'thu-nhan.json')==check
 bak=R/'tran/luu-tru-goc'/db[k]['goi']/k
 (bak/'cat').mkdir(parents=True)
 shutil.copy2(orig,bak/orig.name)
 assert raw==(bak/orig.name).read_bytes()
 for e in proofs:
  name=e['tep'];shutil.copy2(root/'cat'/name,bak/'cat'/name)
  assert sha(bak/'cat'/name)==e['truoc']
 for dest,data,before in [*((root/'cat'/e['tep'],(R/e['nguon']).read_bytes(),e['truoc']) for e in proofs),(orig,encode(prof),check['truoc'])]:
  tmp=dest.with_suffix('.tmp-codex5')
  with tmp.open('xb') as h:h.write(data)
  assert sha(dest)==before and tmp.read_bytes()==data
  tmp.replace(dest)
  assert dest.read_bytes()==data
 assert read(orig)==prof
 check.update(sau=sha(orig),luu=rel(bak,R))
 save(trial/'da-nhan.json',check)
 record.update(ho_so=sha(orig),thay=proofs,du_cong=True)
 for x in record['hanh_dong']:x['con_thieu']=[]
 info['du_cong'].append(k)
 duyet[k+'/'+act]=dict(id=k+'/'+act,ket_qua='dat',nguon_duyet=AUTH,nguoi_kiem='Codex (chủ ủy quyền)',anh=panels[0],nhan_xet=note,thay=duyet[k+'/'+act])
 s[key].update(trang_thai='đã duyệt',nguoi_kiem='Codex',nguon_duyet=AUTH)
 s[key]['bang_chung'].append(rel(trial/'da-nhan.json',H)+' · '+note)
 rec.update(ket_qua='dat',cong=panels,nhan=rel(trial/'da-nhan.json',H))
 save(S,s);save(G,gs);save(L,log);save(R/'tran/thu-nhan.json',info);save(R/'tran/duyet.json',duyet)
 capnhat('Dừng nhánh map B4 · Chân Núi U9 3/3 trượt B3a vì vân xiên lặp cả ba lần. Bãi 0, Vịnh 0. M5 0/3, chưa mở B3b hay lô map. G3 · 32 loài đã tích hợp. Kỵ Sĩ lượt 2 đã nhận sau CP2, 78 bộ qua T9. Tiếp theo kiểm các bộ thiếu gameplay.',[orig,trial/'da-nhan.json',*(root/'cat'/x for x in repl)])
if __name__=='__main__':receive('dark_lamp_knight','sacrifice',2,'Hai ủng và đèn giữ đường chân qua cả 4 ô và ảnh chồng. Nắm tay chạm ngực ô 2, duỗi ngang ô 3, lửa tắt dần ở ô 4. Điểm phát ở giữa khoang lửa.', '--nhan' in sys.argv)