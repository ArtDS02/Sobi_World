from dot4 import *
from nhap_t9 import validate as old_validate,apply as old_apply
from trang import asset
def validate(payload):
 if payload['pack']!='cp3-04':return old_validate(payload)
 spec=read(R/'kiem/cp3-04-goi.json')
 assert payload['version']==spec['version']
 for p,sig in spec['hashes'].items():assert sha(asset(p))==sig
 ids={v['id']:v for v in spec['items']}
 assert set(payload['results'])<=set(ids)
 for v in payload['results'].values():
  assert v['value'] in ['','Đạt','Lỗi','Chưa chắc'] and isinstance(v['note'],str)
 return ids,payload['results']
def apply(data,proof,g):
 if data['pack']!='cp3-04':return old_apply(data,proof,g)
 spec,results=validate(data);count=0
 for k,v in results.items():
  if not v['value']:continue
  art=asset(spec[k]['pics'][0][1])
  x=gate(k,rel(art,R),'CP3',{'Đạt':'dat','Lỗi':'truot','Chưa chắc':'chua_kiem'}[v['value']],v,'phạm vi tranh mới, không thay M4',[proof],'chủ dự án')
  x.update(phieu=proof,ket_luan=v,phien_ban=data['version']);g.append(x);count+=1
 return count
sys.path.insert(1,str(P/'cong-cu'))
import tiep
tiep.validate=validate
def run():
 inputs=tiep.collect()
 summary=read(R/'kiem/phieu.json') if (R/'kiem/phieu.json').exists() else {}
 g=read(G);updates={}
 for name,(p,data) in inputs.items():
  if name in summary:
   assert sha(p)==summary[name]['sha']
   continue
  spec,results=validate(data)
  count=apply(data,rel(p,R),g)
  summary[name]=dict(tep=p.name,sha=sha(p),dong=count,ket_qua=dict(collections.Counter(v['value'] for v in results.values())),ghi_chu={k:v for k,v in results.items() if v['note'] or v['value']!='Đạt'})
  for k,v in results.items():
   if not v['value']:continue
   key='F/'+k.split('/')[0] if name=='t9' else k
   if key in read(S):updates[key]=(read(S)[key]['trang_thai'],rel(p,H)+' · '+name+' · đối chiếu từng dòng với gói 02')
 save(R/'kiem/phieu.json',summary)
 if inputs:save(G,g)
 print(list(inputs),[(k,v['dong']) for k,v in summary.items()])
 checkpoint('G3 · đối chiếu phiếu · G5 thử riêng',updates)
if __name__=='__main__':run()