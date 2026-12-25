from chung import *
def verify(keys):
 neo=read(n/'tran/neo.json');m=read(n/'kiem/moc-nhan.json')['tep'];out={}
 for k in keys:
  p=folder(k)/'ho-so-khung.json'
  assert sha(p)==m.get(str(p),q['bo'][k]['ho_so']['sha256']),k
  xs=frames(k)
  assert {x['file'] for x in xs}==set(neo[k])
  for x in xs:
   name=x['file'];z=neo[k][name]
   assert all(x[a]==z[a] for a in x) and sha(folder(k)/'cat'/name)==z['sha'],name
  out[k]=dict(sha=sha(p),khung=len(xs),diem=sum('diem_phat'in x for x in xs))
 return out
assert git('status','--porcelain')=='?? -1.json' and git('branch','--show-current')=='ui-popup-standard'
assert git('rev-parse','HEAD').startswith('98a687a7') and git('rev-parse','HEAD^').startswith('93f44533')
assert not git('-C',str(w),'status','--porcelain') and git('-C',str(w),'rev-parse','HEAD').startswith('bc1730b4')
assert len(l)==941 and all(v['id']==k for k,v in l.items())
print(verify(['soot_cat']),flush=True)
if not sys.argv[1:]:sys.exit()
data=verify(db)
assert (len(data),sum(x['khung'] for x in data.values()),sum(x['diem'] for x in data.values()))==(81,3848,1312)
assert not S.exists() and not L.exists()
save(N/'kiem/moc.json',data)
st={};log={}
for k,v in l.items():
 z=v['trang_thai'];e=[rel(f,H)+'#'+k,z,v.get('loi'),v.get('tiep')]
 current='đã duyệt' if z=='Đã duyệt' and v['chu_duyet'] else 'chưa làm'
 if z=='Khóa' or k in ['A/map_mountain_peak','B/map_mountain_peak','B/map_forest_edge','B/map_forest_marsh','B/map_ruins_gate','E/chung/wood__loi_rung_duong_khoa_doc']:
  current='khóa theo lệnh chủ';e.append('PROMPT-CODEX-HOAN-THIEN §1A/B và khóa kế thừa '+k)
 if z=='Hết lượt':current='dừng, chờ chủ';e.append('§1A hết lượt')
 st[k]=dict(ten=v['ten'],trang_thai=current,ban_dau=current,bang_chung=[x for x in e if x])
 log[k]={i:v.get(i) for i in ['luot','con','con_tung_anh','luot_bo_sung','con_bo_sung','goc','prompt','nguon']};log[k].update(lich_su=rel(f,H)+'#'+k,moi=[])
save(S,st);save(L,log)
g=read(n/'kiem/cong-kiem.json')
for x in g:x['dot_nguon']=rel(n)
g.append(gate('G0','kiem/moc.json','P2','dat',[941,81,3848,1312],'đủ ID, hồ sơ, SHA, khung và điểm phát',['kiem/moc.json',rel(n/'tran/neo.json')]))
save(K,g)
state('G0','G1 · kiểm P1 rồi phân xử 160 + 1')