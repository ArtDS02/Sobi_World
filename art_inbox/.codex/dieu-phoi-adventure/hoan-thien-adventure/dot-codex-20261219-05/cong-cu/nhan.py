from pathlib import Path
import sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'

from trang import asset
import copy
def main():
 gates=read(G)
 by=collections.defaultdict(dict)
 for row in gates:
  if row['id'].startswith('F/') and row['cong'] in {'T'+str(i) for i in range(1,10)}:
   by[row['tep']][row['cong']]=row
 isolated=any(x['cong']=='CACH-LY' and x['ket_qua']=='dat' and x.get('nguon_duyet')==AUTH for x in gates)
 avoid={Path(v).resolve() for v in (n/'tran/cach-ly.txt').read_text('utf-8-sig').splitlines()}
 assert len(avoid)==356
 spec=read(N/'kiem/t9-goi.json')
 baseline=read(N/'kiem/moc.json')
 rows=collections.defaultdict(list)
 for item in spec['items']:rows[item['id'].split('/')[0]].append(item)
 def plan(k):
  root=folder(k);file=root/'ho-so-khung.json';src=file.read_bytes();profile=read(file)
  assert sha(file)==baseline[k]['sha']
  target=copy.deepcopy(profile)
  ds=target['khung'] if isinstance(target,dict) else target
  index={r['file']:r for r in ds}
  seen=set();actions=[];repl=[]
  for entry in rows[k]:
   errors=[]
   for path,chosen in zip(entry['frames'],entry.get('alt',entry['frames'])):
    orig,new=asset(path).resolve(),asset(chosen).resolve()
    assert orig.parent==root/'cat' and orig not in avoid and new not in avoid and orig.name==new.name
    assert sha(orig)==spec['hashes'][path] and sha(new)==spec['hashes'][chosen]
    name=orig.name;assert name not in seen and name in index;seen.add(name)
    if orig!=new:
     assert k=='soot_cat' and index[name]['hanh_dong']=='idle'
     rec=next(x for x in read(new.parents[1]/'ho-so-khung.json') if x['file']==name)
     assert rec.keys()==index[name].keys()
     index[name].update(rec)
     repl.append(dict(tep=name,truoc=sha(orig),sau=sha(new),nguon=rel(new,R)))
    checks=by[name if orig==new else rel(new,N)]
    assert len(checks)==9 and all(x['id']=='F/'+k for x in checks.values())
    for tag,x in checks.items():
     ok=(x['ket_qua']=='dat' and x['nguoi_kiem']=='Codex (chủ ủy quyền)' and x.get('nguon_duyet')==AUTH) if tag=='T9' else x['ket_qua'] in ('dat','mien')
     if not ok:errors.append([name,tag,x['ket_qua']])
   actions.append(dict(id=entry['id'],con_thieu=errors))
  extra=set(index)-seen
  assert seen=={e['file'] for e in frames(k)} and len(index)==len(ds) and extra<=set(other(k))
  for name in extra:assert sha(root/'cat'/name)==other(k)[name]
  assert target==profile and src==file.read_bytes()
  dc=root/'kiem/doi-chieu.json'
  return dict(so_khung=len(seen),ngoai_tran=sorted(extra),ho_so=sha(file),giu_nguyen_json=True,doi_chieu=sha(dc) if dc.exists() else None,thay=repl,hanh_dong=actions,du_cong=isolated and all(not a['con_thieu'] for a in actions))
 first=plan('soot_cat');assert len(first['thay'])==4 and first['so_khung']==44
 if '--du' not in sys.argv:
  save(R/'tran/thu-meo.json',first);print(first['so_khung'],first['du_cong'],first['doi_chieu']);return
 assert first==read(R/'tran/thu-meo.json')
 full={k:plan(k) if k!='soot_cat' else first for k in db}
 assert len(full)==81 and sum(x['so_khung'] for x in full.values())==3848
 elig=[k for k,v in full.items() if v['du_cong']]
 save(R/'tran/thu-nhan.json',dict(cach_ly=isolated,du_cong=elig,loai=full))
 print(len(full),len(avoid),elig)
if __name__=='__main__':main()