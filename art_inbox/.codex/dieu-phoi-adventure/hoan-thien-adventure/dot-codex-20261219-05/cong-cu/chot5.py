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
from collections import Counter
assert git('rev-parse','--short','HEAD')=='0300bf2f'
assert git('-C',str(w),'rev-parse','HEAD')=='bc1730b4c50431a7c08d767a9abb7539ccf8207b' and not git('-C',str(w),'status','--short')
st=read(S);gs=read(G);before=json.loads(git('show','f442e6f6:'+rel(S,Path.cwd())))
assert set(st)==set(before)==set(l) and len(st)==941
assert all(sha(H/x.split('  ',1)[1])==x.split('  ',1)[0] for x in T.read_text('utf-8-sig').split('## SHA-256\n')[1].split('## Lượt dùng')[0].splitlines() if x.strip())
ip=read(R/'kiem/ip.json')
assert len(ip['tep'])==426 and not ip['nhan_dien'] and all(not r['co'] and sha(Path(p))==r['sha'] for p,r in ip['tep'].items())
assert all(x['nguon_duyet']==AUTH and x['nguoi_kiem']=='Codex' for x in st.values() if x['trang_thai']=='đã tích hợp')
results=read(R/'tran/duyet.json');assert len(results)==962 and sum(v['ket_qua']=='dat' for v in results.values())==957
profiles=read(Path('src/areas/adventure/ui/battleDrawings.json'))
manifest={row['id']:row['asset'] for row in read(Path('public/assets/manifest/assets.json'))['props'] if row['id'].startswith('adv_enemy_')}
assert set(manifest)=={cell[0] for z in profiles.values() for clip in z['clips'].values() for cell in clip}
allframes=[];proof={};old='props/adventure/battle/';new='props/combat/adventure/'
for b in ['mau','chinh','mo-rong']:
 d5=R/'tran'/b;pr=read(d5/'plan.json')
 for src,target,h in pr['files']:
  target=Path(target.replace(old,new));assert target==Path('public/assets')/manifest[target.stem]
  assert sha(target)==sha(Path(src))==h
  allframes.append(target.stem)
 for k,z in read(d5/'kiem-anh.json').items():
  assert sha(R/z['anh'])==z['sha'] and profiles[k]==pr['profiles'][k]
  proof[k]=z
assert len(allframes)==len(set(allframes))==len(manifest)==3720 and len(proof)==len(profiles)==88
assert sum(z['diem'] for z in proof.values())==1268
assert '2 passed' in (R/'kiem/e2e-r2.log').read_text('utf8') and 'assets:release OK' in (R/'kiem/release.log').read_text('utf8')
assert read(R/'kiem/san.json')['released']
for k,z in read(R/'kiem/mn.json').items():
 assert sha(Path(z['tep']))==z['sha'] and z.get('sha_ket_qua')==z['doi_chieu']
 st[k].update(trang_thai='đạt kỹ thuật',pham_vi='Đối chiếu hồ sơ và mốc bàn giao cũ, không quy đổi thành art đã tích hợp.')
 st[k]['bang_chung'].append(R.name+'/kiem/mn.json#'+k)
 gs.append(gate(k,z['tep'],'G8-ho-so','dat',z,'Tệp bằng chứng có thật, so SHA kết quả nếu sổ gốc đã ghi. Bản sao đối chiếu dung lượng và SHA.',['kiem/mn.json']))
gs.append(gate('M/khung','kiem/san.json','CP5','chua_kiem',dict(pha=88,khung=3720,diem=1268,tran=read(R/'kiem/san.json')),'Đã kiểm BattleScene cô lập. Thiếu CP5 đầy đủ với bản đồ và gameplay.', ['kiem/san.jpg','kiem/e2e-r2.log','kiem/san.json']))
gs.append(gate('M/thu','map/B4.md','G7','chua_kiem','B4 dừng nhánh map','B3a, B3b rồi mở lô khi ≥2/3',['map/B4.md','map/cong-kiem.json']))
assert '2899 passed' in (R/'kiem/check-g8.log').read_text('utf8')
gs.append(gate('N/bao-cao','BAO-CAO.md','G8','chua_kiem','Chưa đủ §0','Kiểm toàn bộ phạm vi và trạng thái cuối.',['kiem/check-g8.log','kiem/release.log','kiem/e2e-r2.log','kiem/ip.json','kiem/phu-thuoc.json']))
def tong(a):
 def dem(s0):return Counter(z['trang_thai'] for k,z in s0.items() if k.startswith(a))
 x,y=dem(before),dem(st)
 return '|'+(a or 'Tổng')+'|'+str(sum(y.values()))+'|'+''.join(str(x[z])+' → '+str(y[z])+'|' for z in ['đã tích hợp','khóa theo lệnh chủ','dừng, chờ chủ','đã duyệt','đạt kỹ thuật','chờ duyệt','chưa làm'])
table='\n'.join(tong(a) for a in [*'ABCDEFGHIJKLMN',''])
print(table)
if '--ghi' in sys.argv:
 assert not any(x['cong']=='G8-ho-so' for x in read(G))
 save(R/'kiem/pha.json',proof);save(S,st);save(G,gs)
 p=R/'BAO-CAO.md';raw=p.read_text('utf8');assert raw.count('{BANG}')==1
 write(p,raw.replace('{BANG}',table))
 capnhat('Dừng nhánh map B4 · Chân Núi U9 3/3 trượt B3a vì vân xiên lặp cả ba lần. Bãi 0, Vịnh 0. M5 0/3, chưa mở B3b hay lô map. G3 có 32 bộ đang chơi, 46 thử riêng và 3 vướng T3/T4. G6 có 8 nền tĩnh, 395 PNG cần nền đích. G7 chưa mở. G8 chưa đủ §0. Không chờ phiếu. Xem dot-codex-20261219-05/BAO-CAO.md trước khi mở lại.',[G,p,R/'kiem/pha.json',R/'kiem/ip.json',R/'kiem/mn.json',R/'kiem/san.json',R/'kiem/check-g8.log',R/'kiem/release.log',R/'kiem/e2e-r2.log',Path('docs/decisions/097-adventure-khung-va-nen.md')])