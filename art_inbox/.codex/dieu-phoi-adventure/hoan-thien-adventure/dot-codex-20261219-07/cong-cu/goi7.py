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
from moc7 import validate
from made7 import convert,src,F
import concurrent.futures
manifest=Path('public/assets/manifest/assets.json')
stage=F/'goi.json'
def plan():
 validate();meta=read(Path('src/areas/adventure/ui/battleDrawings.json'))
 tracked=set(git('ls-files','art_inbox/.codex/sobi-monsters/ket-qua').splitlines())
 known={v['id']:v['asset'] for v in read(manifest)['props'] if v['id'].startswith('adv_enemy_')}
 orig={v['tep'][:-4]:v['sha'] for v in read(Q/'nen/mau.json')+read(Q/'nen/khac.json')}
 orig.update({Path(t).stem:h for _,t,h in read(Q/'tran/bo4/plan.json')['files']})
 paths={}
 for k in db:
  for e in frames(k):
   phase,_,a=e['hanh_dong'].rpartition('_')
   art='enemy_'+k+('_'+phase if phase and phase!='p1' else '')
   uid=meta[art]['clips'][a][e['o']-1][0]
   dst=Path('public/assets')/known[uid];f=folder(k)/'cat'/e['file']
   assert dst.parent==src/k and dst.stem==uid and dst.suffix=='.png' and sha(dst)==orig[uid]==sha(f),uid
   assert not dst.with_suffix('.webp').exists()
   paths[uid]=[dst.as_posix(),rel(f,Path.cwd()),orig[uid]]
 assert len(paths)==len(known)==3848 and len(db)==81
 print('PNG canonical tracked',sum(f in tracked for p,f,h in paths.values()),flush=True)
 save(F/'nguon.json',dict(manifest=sha(manifest),png=paths))
 if '--nen' in sys.argv:
  with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
   result=[]
   for z in pool.map(convert,[Path(v[0]) for v in paths.values()]):
    result.append(z)
    if len(result)%500==0:print(len(result),flush=True)
  assert all(v['sha']==paths[v['tep'][:-4]][2] for v in result)
  save(stage,result)
  print('Tổng',[sum(v['bytes'][i] for v in result) for i in (0,1)])
if __name__=='__main__':plan()