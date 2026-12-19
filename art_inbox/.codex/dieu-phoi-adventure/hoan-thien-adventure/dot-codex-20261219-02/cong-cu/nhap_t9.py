"""Từ gốc dự án, chạy nhap_t9.py [duyet-t9.json] [--nhap] sau khi kiểm mốc. Mặc định chạy khô."""
from chung import *
from trang import asset
def validate(payload):
 pack=payload['pack'];assert pack in ('cach-ly','t9','cp3','cp4')
 spec=read(N/'kiem'/(pack+'-goi.json'));assert payload['version']==spec['version']
 for path,value in spec['hashes'].items():assert sha(asset(path))==value,path
 by={x['id']:x for x in spec['items']};r=payload['results'];assert isinstance(r,dict) and set(r)<=set(by)
 for id,z in r.items():
  assert z['value'] in ('','Đạt','Lỗi','Chưa chắc') and isinstance(z['note'],str)
  if z['value']=='Đạt' and pack=='t9':assert all(type(z['cycles'][fps])==int and z['cycles'][fps]>=3 for fps in ['8','4'])
 return by,r
def apply(payload,proof,g):
 by,r=validate(payload);pack=payload['pack'];total=0
 for id,z in r.items():
  if not z['value']:continue
  obj=by[id];ver={'Đạt':'dat','Lỗi':'truot','Chưa chắc':'chua_kiem'}[z['value']]
  if pack=='t9':
   names={rel(J/path) if obj.get('alt') else Path(path).name for path in obj.get('alt',obj['frames'])}
   rows=[x for x in g if x['cong']=='T9' and x['id']=='F/'+id.split('/')[0] and x['tep'] in names]
   assert len(rows)==4,id
  else:
   rows=[gate(id,proof,pack.upper(),ver,{},'chỉ đúng phạm vi mục duyệt',[proof])];g.extend(rows)
  for x in rows:
   x.update(ket_qua=ver,nguoi_kiem='chủ dự án',phieu=proof,ket_luan=z,phien_ban=payload['version'])
  total+=len(rows)
 return total
if __name__=='__main__':
 args=[x for x in sys.argv[1:] if x!='--nhap'];file=Path(args[0] if args else J/'duyet-t9.json').resolve()
 assert file.parent==J and file.name.startswith('duyet-') and file.is_file()
 payload=read(file);g=read(K);count=apply(payload,rel(file),g);print(count,'dòng')
 if '--nhap' in sys.argv and count:
  assert file.name=='duyet-'+payload['pack']+'.json'
  save(K,g)
  state('Nhập '+file.name,'Đối chiếu từng ID và đủ cổng trước khi nhận. Không tự tích hợp.','Mục chưa bấm hoặc chưa chắc giữ chờ duyệt')