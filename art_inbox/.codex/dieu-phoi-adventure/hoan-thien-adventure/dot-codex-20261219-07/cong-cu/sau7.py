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
from moc7 import validate,update
def record(k,j,eye,reason,approved=True,passed=False):
 validate()
 key='B/'+k;g=read(G);log=read(L);e=log[key]['U9'][-1];st=read(S)
 d=R/'map'/k/f'U9-{j}';p=d/'goc.png';z=read(d/'qd3.json');q=read(d/'so.json')
 assert sha(p)==z['sha']==q['sha'] and e['lan']==j and e['ket_qua']=='da_ghi_truoc'
 a=approved and z['dat_so'];title=f"{st[key]['ten']} U9-{j}";tags={'QĐ3':z['dat_so'] and approved,'P3':z['mau_fft']>0,'B3a':a}
 if k=='map_mountain_foot':assert q['cam'][0]*100<=q['cam'][1]
 files=[p,d/'so.json',d/'qd3.json',d/'toi.jpg',d/'sang.jpg',d/'xam.jpg',d/'-1-960.png',d/'-1-1920.png']
 u=dict(z,soi=eye,ly_do=reason)
 if a:
  b=d/'b3b';v=read(b/'ket.json');di=read(b/'di.json')
  files.extend(b/x for x in ['ket.json','di.json','atlas.png','game.png','luoi.png','thu-m1.json'])
  files.extend(x for x in [d/'p3.json',d/'mep.json',d/'mep.png'] if x.exists())
  if j==3:
   b=d/('sat' if k.endswith('cove') else 'nan');v=read(b/'ket.json');di=read(b/'di.json')
   files.extend(b/x for x in ['ket.json','di.json','luoi.png','thu-m1.json','p3.json','do.json','sau.png'])
   if (b/'co.png').exists():files.append(b/'co.png')
   u['p3luoi']=read(b/'p3.json')
  tags.update(dict(zip(['C20','C21','C22','C23','C24'],v['checks'])))
  u.update(lat_hep=len(v['lat']),atlas=v['atlasCheck'],thieu=[t['missing'] for t in di['tests']],lech=v['atlas'],cu=[t['oldSims'] for t in di['tests']])
  if passed:assert all(tags.values()) and not di['delta'] and not u['thieu'][-1] and not v['lech_di']
  tags['B3b']=passed
 tags['M4']=passed
 note=d/'soi.md'
 write(note,f"""# {title} · {key}

{eye}

QĐ3 Sobel {z['huong']} và {z['bien_do']}. Ngưỡng 0,538 và 16,32. FFT {z['fft']} trên {z['mau_fft']} cửa sổ. So mắt với Rừng Sâu ở 960 và 1920. Cát theo màu nhìn thấy, trần cam chỉ áp cho đất đá.

{reason}

{tags}

"""+' · '.join(f'[{x.name}]({rel(x,d)})' for x in files))
 files.append(note)
 for tag,ok in tags.items():
  t=gate(key,rel(p,R),tag,'dat' if ok else 'truot',u,'B3a mắt và QĐ3. B3b các lát ≥4,5 ô, atlas, liên thông, nhóm và ô cũ. Xem chi tiết trong hồ sơ kèm theo.',[rel(x,R) for x in files])
  if ok and tag in ['B3a','B3b']:t['nguon_duyet']=AUTH
  g.append(t)
 e.update(ket_qua='dat' if passed else 'truot',cong='B3b' if a else 'B3a',tep=rel(p,H),sha=sha(p),bang_chung=rel(note,H),soi=eye+' '+reason)
 last=j==(4 if k=='map_mountain_foot' else 3)
 st[key]['bang_chung'].append(rel(note,H))
 if not passed:
  docs=Path('docs/maps/MAP_2D_LESSONS.md')
  raw=docs.read_bytes();nl=b'\r\n' if b'\r\n' in raw else b'\n';sep=nl*2+b'## 6b.'
  assert sep in raw
  line=('- '+title+' · '+reason).encode()
  with docs.open('r+b') as fp:fp.write(raw.replace(sep,nl+line+sep))
  files.append(docs)
  st[key].update(trang_thai='dừng, chờ chủ' if last else 'đang làm',ly_do_dung=reason if last else '')
 save(G,g);save(L,log);save(S,st)
 update(title+' '+e['cong']+' '+e['ket_qua']+'. '+reason,files)
if __name__=='__main__':record(sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4],len(sys.argv)==5)