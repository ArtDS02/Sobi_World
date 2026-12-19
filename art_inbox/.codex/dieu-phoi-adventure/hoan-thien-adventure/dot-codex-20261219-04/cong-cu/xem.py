from dot4 import *
import hashlib
spec=[];paths={};log=read(L)
def pic(title,p):
 name=rel(p,J);paths[name]=sha(p)
 return [title,name]
for k in ['map_mountain_foot','map_coast_cove']:
 key='B/'+k
 a,b=log[key]['moi']
 root=R/'map'/k;old=N/'map'/k
 assert sha(H/b['tep'])==b['sha'] and sha(H/a['tep'])==a['sha']
 pics=[pic('Mới · lượt '+str(b['lan']),H/b['tep']),pic('Trước · lượt '+str(a['lan']),H/a['tep']),pic('Xám · biên theo sơ đồ',root/'va-cham.png'),pic('Trước nới',old/'truoc.png'),pic('Sau nới',root/'sau.png'),pic('Hướng dẫn vật liệu',old/'vat-lieu.png'),pic('Kiểm nền tối',root/'soi-toi.jpg'),pic('Kiểm nền sáng',root/'soi-sang.jpg')]
 spec.append(dict(id=key,title=l[key]['ten']+' · lượt '+str(b['lan']),desc=b['doi']+' '+b['soi'],pics=pics))
raw=json.dumps(spec,ensure_ascii=False,separators=(',',':'))
digest=hashlib.sha256((raw+json.dumps(paths,sort_keys=True)).encode()).hexdigest()
pack='cp3-04'
save(R/'kiem'/(pack+'-goi.json'),dict(version=digest,hashes=paths,items=spec))
tpl=(N/'cong-cu/duyet.html').read_text('utf8')
for pat,val in [('TITLE','CP3 · Hai bản thử mới'),('KEY',pack),('HASH',digest),('DESC','2–4 phút · Chỉ đánh giá bản mới. Ghi riêng ý kiến màu cát ở Vịnh và vị trí hõm. Cả hai bản vướng M4. Ý kiến thẩm mỹ không thay thế kiểm kỹ thuật. Chưa tích hợp vào game.'),('DATA',raw)]:tpl=tpl.replace('@'+pat,val)
page=J/'DUYET-CP3-04.html'
assert not page.exists()
write(page,tpl)
print(digest,len(paths))