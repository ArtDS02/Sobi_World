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
from commit5 import publish
from goi import manifest,meta
import numpy as np
batch,test=sys.argv[1:3];directory=R/'tran'/batch
pk=read(directory/'plan.json');summary=read(directory/'nhan.json')
gs=read(G);st=read(S)
active={e['art'] for e in read(Path('content/adventure/enemies.json'))['enemies']}
if batch=='mo-rong':
 move=read(directory/'doi-duong.json')
 assert summary['sha_manifest']==move['truoc']
 summary['sha_manifest']=move['sau']
assert sha(manifest)==summary['sha_manifest'] and sha(meta)==summary['sha_data']
assert read(R/f'kiem/e2e-{test}/.last-run.json')['status']=='passed'
assert '2 passed' in (R/f'kiem/e2e-{test}.log').read_text('utf8')
assert '2899 passed' in (R/f'kiem/check-{test}.log').read_text('utf8')
files=[S,T,G,L,manifest,meta,Path('docs/maps/MAP_2D_LESSONS.md')]
files.extend(Path(x) for x in ['src/areas/adventure/ui/battleFrames.ts',*['src/areas/adventure/scene/battle/'+z+'.ts' for z in ['BattleScene','battlePuppets','battleUnits','fxLines','fxPlayer','fxProps']]])
files.extend(x for sub in [R/'cong-cu',R/'map',directory] for x in sub.rglob('*') if x.is_file() and x.suffix in ['.png','.jpg','.json','.py','.md','.txt','.js','.mjs'])
files.extend(R/('kiem/'+kind+'-'+test+'.log') for kind in ['check','e2e','build'])
if batch=='mo-rong':
 files.extend(R/'kiem'/x for x in ['san.json','san.jpg','chup-mo-rong.log'])
 files.extend(Path(x) for x in git('ls-files','public/assets/props/adventure/battle').splitlines())
 files.extend(R/f'kiem/{x}-mo-rong.log' for x in ['check','e2e','build'])
 copies=[z for b in ['mau','chinh',batch] for z in read(R/f'tran/{b}/plan.json')['files']]
else:copies=pk['files']
for src,dest,digest in copies:
 if batch=='mo-rong':dest=dest.replace(move['cu'],move['moi'])
 assert sha(Path(src))==sha(Path(dest))==digest
 files.append(Path(dest))
files.extend(R/'tran'/i for i in ['chan-0.jpg','chan-1.jpg','chan.json','duyet.json','thu-nhan.json','doi-chieu-9.jpg'])
if batch=='chinh':
 files.extend(x for x in (R/'tran/dark_lamp_knight').rglob('*') if x.is_file() and x.suffix in ['.png','.txt','.md','.json'])
def validate():
 results={}
 for art,profile in pk['profiles'].items():
  report=read(directory/(art+'.json'));image=Image.open(directory/(art+'.jpg'));data=np.asarray(image,dtype=np.int16)
  ids=[c[0] for clip in profile['clips'].values() for c in clip]
  assert ids==[f['id'] for f in report['frames']] and report['maxError']<.001
  assert report['points']==sum(len(c)==3 for clip in profile['clips'].values() for c in clip)
  # Independent screenshot check: non-background ink in each cell, plus a cyan outline at every recorded point.
  cover=[]
  for f1 in report['frames']:
   x,y=f1['feet'].values()
   region=data[y-240:y-12,x-118:x+118]
   n=int(np.sum(np.max(abs(region-[48,64,83]),axis=2)>26));assert n>350,(art,f1['id'],n)
   cover.append(n)
   if f1['pt']:
    x,y=map(round,f1['pt'].values());area=data[y-7:y+8,x-7:x+8]
    assert np.any((area[:,:,1]-area[:,:,0]>38)&(area[:,:,2]-area[:,:,0]>38)),(art,f1['id'])
  results[art]=dict(khung=len(ids),it_nhat=min(cover),diem=report['points'],sai_so=report['maxError'],fps=report['fps'],anh=rel(directory/(art+'.jpg'),R),sha=sha(directory/(art+'.jpg')))
 assert sum(v['khung'] for v in results.values())==summary['so_khung']
 save(directory/'kiem-anh.json',results)
 if batch=='mau':
  assert sha(R/'map/cong-kiem.json')=='ff632410b0d8b435a2b05471b04453b74472e43a44735590eb3308b386be1218'
  gs.extend(dict(v,dot_nguon='map') for v in read(R/'map/cong-kiem.json'))
  gs.append(gate('F/mossling','tran/mau/kiem-anh.json','P2','dat',summary,'Thử 1 loài, đủ 11 hành động, e2e và kiểm ảnh',['tran/mau/enemy_mossling.jpg','tran/mau/enemy_mossling.json']))
 for k in pk['species']:
  art='enemy_'+k;key='F/'+k
  checked={a:v for a,v in results.items() if a==art or a.startswith(art+'_p')}
  assert sum(x['khung'] for x in checked.values())==len(frames(k))
  proofs=[f'tran/{batch}/kiem-anh.json',f'kiem/check-{test}.log',f'kiem/e2e-{test}.log',*[v['anh'] for v in checked.values()]]
  g=gate(key,'battleDrawings.json','G3','dat',dict(kiem=checked,trong_danh_sach_dich=art in active),'SHA nguồn, tất cả ô hiện trên sân, sai số biến đổi <0,001 px, điểm phát kiểm lại trên ảnh',proofs)
  g['nguon_duyet']=AUTH;gs.append(g)
  e=st[key];assert e.get('nguon_duyet')==AUTH
  e['trang_thai']='đã tích hợp' if art in active else 'đã duyệt'
  e['bang_chung'].append(R.name+'/'+proofs[0]+' · '+('Có trong enemies.json, nối theo mã art' if art in active else 'Có bộ hiển thị, thử cô lập, thiếu đối tượng gameplay'))
 save(G,gs);save(S,st)
 capnhat('Dừng nhánh map B4 · Chân Núi U9 3/3 trượt B3a vì vân xiên lặp cả ba lần. Bãi 0, Vịnh 0. M5 0/3, chưa mở B3b hay lô map. G3 · Đã kiểm '+batch+' trong BattleScene, xem tran/'+batch+'/kiem-anh.json. '+sys.argv[4],[G,R/'map/B4.md',R/'map/cong-kiem.json',directory/'kiem-anh.json',manifest,meta])
 print(summary,len(results))
if sys.argv[3]=='kiem':validate()
else:
 assert (directory/'kiem-anh.json').is_file()
 files.append(directory/'kiem-anh.json') if directory/'kiem-anh.json' not in files else None
 publish(files,sys.argv[4],sys.argv[3]=='commit')