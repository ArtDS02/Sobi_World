from chung import *
import neo
def test():
 out=[]
 for item in read(c/'tran/nhan-neo.json')['ap_dung']:
  k=item['id'];src=c/'luu-tru-goc'/item['goi']/k
  prof=read(src/'ho-so-khung.json')
  for v in item['khung']:
   name=v['file'];p=src/'cat'/name;im=Image.open(p)
   e=next(x for x in prof if x['file']==name);act=e['hanh_dong']
   ref=next(x for x in prof if x.get('hanh_dong')==act[:-len(act.split('_')[-1])]+'idle' and x['o']==1)
   dx=neo.position(im,e,neo.pose(pic(k,ref['file'])))['dx']
   after=Image.new('RGBA',im.size);after.paste(im,(dx,0))
   assert v['sha256_cu']==sha(p) and dx==v['dx'] and v['sha256_moi']==sha(folder(k)/'cat'/name)
   target=pic(k,name)
   assert after.tobytes()==target.tobytes()
   assert target.getchannel('A').getbbox()[0]-im.getchannel('A').getbbox()[0]==dx
   out.append([name,dx,0])
 assert len(out)==26
 print(len(out),flush=True)
 if not sys.argv[1:]:return
 z=read(n/'tran/neo.json');ng=[]
 for k,items in z.items():
  calm=not any(i['hit'] for i in items.values())
  for name,i in items.items():
   if calm or (i['hanh_dong'].endswith('idle') and i['o']==1):
    ref=next(j for j in items.values() if j['hanh_dong']==i['hanh_dong'].rsplit('_',1)[0]+'_'+'idle' and j['o']==1) if '_' in i['hanh_dong'] else items[k+'_corr_idle_1.png']
    assert neo.position(pic(k,name),i,neo.pose(pic(k,ref['file'])))['dx']==0
    ng.append(name)
 save(N/'kiem/p1.json',dict(duong=out,am=ng));print(len(ng))
test()