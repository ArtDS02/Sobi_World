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
from trang import asset
import shutil
from moc6 import validate
validate()
manifest=Path('public/assets/manifest/assets.json')
meta=Path('src/areas/adventure/ui/battleDrawings.json')
assert sha(manifest)=='819e212fdcf7a659fc7830e8d4d6060ed5edbb70a957d2a13870f2e9820538df'
assert sha(meta)=='959636b000a00d5e0441c9774c02dc0f13515a8172e3cff5615b89e46b02bb17'
plan=read(R/'tran/thu-nhan.json')
st=read(S)
known=read(meta) if meta.exists() else {}
ids=set(x['id'] for lst in read(manifest).values() if type(lst)==list for x in lst)
spec=read(N/'kiem/t9-goi.json')
expected={asset(j).name:spec['hashes'][j] for e in spec['items'] for j in e.get('alt',e['frames'])}
assert len(expected)==3848
for item in plan['loai'].values():
 for alt in item['thay']:
  assert sha(R/alt['nguon'])==alt['sau']
  expected[alt['tep']]=alt['sau']
def build(group,species,apply):
 rows=[];copies=[];new={}
 for k in species:
  assert k in plan['du_cong'] and st['F/'+k].get('nguon_duyet')==AUTH
  assert sha(folder(k)/'ho-so-khung.json')==plan['loai'][k]['ho_so']
  for r in frames(k):
   name=r['file'];src=folder(k)/'cat'/name;assert sha(src)==expected[name]
   action=r['hanh_dong'];phase,_,a=action.rpartition('_')
   art='enemy_'+k+('_'+phase if phase and phase!='p1' else '')
   assert art not in known
   id='adv_'+art+'_'+a+'_'+str(r['o'])
   assert id not in ids;ids.add(id)
   target='props/combat/adventure/'+k+'/'+id+'.png'
   dest=Path('public/assets')/target;assert not dest.exists(),dest
   copies.append([str(src),dest.as_posix(),expected[name]])
   rows.append(dict(id=id,status='production',asset=target))
   entry=new.setdefault(art,dict(foot=r['chan'],clips={}))
   # The victory jump is already drawn above the ground. Keep the idle baseline as display origin.
   if entry['foot']!=r['chan']:
    assert k in ('mushroom_lurker','bell_angler') and a=='victory' and r['o'] in (2,3)
    assert entry['foot']==[256,492] and r['chan']==[256,462 if r['o']==2 else 434]
    entry.setdefault('airFeet',{})[id]=r['chan']
   clip=entry['clips'].setdefault(a,[None]*4)
   assert clip[r['o']-1] is None
   clip[r['o']-1]=[id,*r.get('diem_phat',[])]
 assert all(all(seq) for e in new.values() for seq in e['clips'].values())
 assert all('idle' in e['clips'] for e in new.values())
 print(group,len(species),len(new),len(rows),sum(Path(i).stat().st_size for i,_,_ in copies)//1024**2,'MiB')
 out=R/'tran'/group;out.mkdir(exist_ok=True)
 data=dict(species=species,profiles=new,files=copies)
 if not apply:
  save(out/'plan.json',data);return
 assert data==read(out/'plan.json')
 raw=manifest.read_bytes();nl='\r\n' if b'\r\n' in raw else '\n'
 marker=nl+'  ],'+nl+'  "buildings":'
 assert raw.decode().count(marker)==1
 additions=','.join([nl+nl.join('    '+s for s in json.dumps(row,indent=2).splitlines()) for row in rows])
 result=raw.decode().replace(marker,','+additions+marker)
 assert json.loads(result)['props']==read(manifest)['props']+rows
 for src,target,digest in copies:
  dest=Path(target);dest.parent.mkdir(parents=True,exist_ok=True)
  with dest.open('xb') as dst,Path(src).open('rb') as x:shutil.copyfileobj(x,dst)
  assert sha(dest)==digest
 assert raw==manifest.read_bytes()
 manifest.write_bytes(result.encode())
 merged={**known,**new}
 meta.write_bytes(('{\n'+',\n'.join('  '+json.dumps(k)+': '+json.dumps(v) for k,v in merged.items())+'\n}\n').encode())
 assert read(meta)==merged
 save(out/'nhan.json',{'sha_manifest':sha(manifest),'sha_data':sha(meta),'so_khung':len(rows),'diem_phat':sum(len(i)==3 for v in new.values() for seq in v['clips'].values() for i in seq)})
if __name__=='__main__':
 batch=sys.argv[1]
 build(batch,sys.argv[2].split(','),'--nhan' in sys.argv)