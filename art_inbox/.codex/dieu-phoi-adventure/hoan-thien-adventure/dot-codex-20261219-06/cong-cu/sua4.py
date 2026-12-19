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
sys.path.append(str(B/'cong-cu'))
from cat5 import neo,flat_regions,diff,F,np,ImageDraw
from moc6 import validate
from trang import asset
changes={'chain_censer':{'cast_3':(0,43)},'shadow_priest':{'cast_3':(10,0),'hurt_1':(44,0),'hurt_4':(45,0),'ultimate_4':(45,0)},'guard_crooked_mirror':{'hurt_1':(56,0),'hurt_3':(43,0),'hurt_4':(61,0)}}
D=R/'tran/sua4'
def convert(k,name,im,e):
 key=name.split('_corr_')[-1][:-4];dx,dy=changes.get(k,{}).get(key,(0,0))
 if not (dx or dy):return im
 arr=np.asarray(im)
 if dy:
  assert arr[452:,:,3].max()==44 and np.where(arr[:,:,3]>128)[0].max()==448
  im=im.crop((0,0,512,452))
 out=Image.new('RGBA',(arr.shape[1],arr.shape[0]));out.paste(im,(dx,dy))
 if 'diem_phat' in e:
  x,y=e['diem_phat'];e['diem_phat']=[x+dx,y+dy]
 a=np.asarray(out);assert np.array_equal(a[dy:,dx:],arr[:a.shape[0]-dy,:a.shape[1]-dx]) if not dy else np.array_equal(a[dy:dy+452],arr[:452])
 assert np.count_nonzero(a[:,:,3])==np.count_nonzero(np.asarray(im)[:,:,3])
 return out
def run(k,apply=False):
 base=folder(k);dst=D/k;plan=read(B/'tran/thu-nhan.json')['loai'][k];prof=base/'ho-so-khung.json'
 assert sha(prof)==plan['ho_so']
 raw=prof.read_bytes();rows=read(prof);spec=read(N/'kiem/t9-goi.json')
 known={asset(j).name:spec['hashes'][j] for e in spec['items'] if e['id'].startswith(k+'/') for j in e.get('alt',e['frames'])}
 assert len(known)==len(frames(k)) and all(sha(base/'cat'/f)==h for f,h in known.items())
 ref=pic(k,k+'_corr_idle_1.png');pose=neo.pose(ref)
 def ht(i):
  bb=i.getchannel('A').point([0]*17+[255]*239).getbbox();return bb[3]-bb[1]-1
 result=[];out={};viz={}
 for ac in sorted({a.rpartition('_')[0] for a in changes[k]}):
  act=sorted([e for e in rows if e.get('hanh_dong')==ac],key=lambda e:e['o']);assert len(act)==4
  ims=[];sub=[]
  for e in act:
   name=e['file'];im=pic(k,name);source=im;im=convert(k,name,im,e)
   if im is not source:out[name]=im
   ims.append(im);a=np.asarray(im);al=a[:,:,3];size=im.width;pt=e.get('diem_phat')
   x,y,r,b=im.getbbox();margin=min(x,y,size-r,size-b);yy,xx=np.where(al>128);foot=int(yy.max())
   z=neo.position(im,e,pose);ratio=F(ht(im),ht(ref));dist=int(((xx-pt[0])**2+(yy-pt[1])**2).min()) if pt else None
   flat=flat_regions(a,size**2//2500);semi=F(int(((al>16)&(al<240)).sum()),int((al>16).sum()))
   flags=[size in (512,1024) and im.height==size and im.mode=='RGBA',margin>=4,not z['hit'],abs(foot-e['chan'][1])<=6,F(72,100)<=ratio<=F(135,100),None,not pt or min(pt)>=0 and max(pt)<size and dist*10000<=(6*size)**2,not flat and semi<=F(12,100)]
   sub.append(dict(tep=name,truoc=known[name],hanh_dong=ac,dxdy=changes[k].get(ac+'_'+str(e['o']),(0,0)),margin=margin,neo=z,foot=foot,ratio=str(ratio),pt=pt,dist2=dist,flat=flat,semi=str(semi),T=flags))
  steps=[neo.diff(a,b) for a,b in zip(ims,ims[1:])];assert steps==[diff(a,b) for a,b in zip(ims,ims[1:])]
  for row in sub:
   row['steps']=list(map(str,steps));row['T'][5]=min(steps)>=1
   if not all(row['T']):print(row['tep'],row['T'],row['ratio'],row['foot'])
  result+=sub;viz[ac]=ims
 dst.mkdir(exist_ok=True,parents=True)
 print(k,len(out),len(known))
 if not apply:save(dst/'kho.json',result);return
 assert json.loads(json.dumps(result))==read(dst/'kho.json')
 (dst/'cat').mkdir(exist_ok=True)
 for name,im in out.items():
  f=dst/'cat'/name
  if not f.exists():im.save(f)
  assert Image.open(f).tobytes()==im.tobytes()
  next(x for x in result if x['tep']==name)['sau']=sha(f)
 nl='\r\n' if b'\r\n' in raw else '\n'
 enc=lambda x:(json.dumps(x,ensure_ascii=False,indent=1 if k.startswith("guard_") else 2).replace('\n',nl)+ (nl if raw.endswith(b'\n') else '')).encode()
 assert enc(read(prof))==raw
 (dst/prof.name).write_bytes(enc(rows))
 save(dst/'do.json',result)
 for ac,ims in viz.items():
  panel([(str(i+1),im) for i,im in enumerate(ims)]+[('1+3',Image.blend(ims[0],ims[2],.5))],5,dst/(ac+'.jpg'),155,('#ac1837','#fff7ea'))
if __name__=='__main__':
 validate()
 for f in read(N/'kiem/p1.json')['am']:assert not any(x[a][0] and f==k+'_corr_'+a+'.png' for k,x in changes.items() for a in x)
 for f,*_ in read(N/'kiem/p1.json')['duong']:assert not any(f==k+'_corr_'+a+'.png' for k,x in changes.items() for a in x)
 for k in sys.argv[1].split(','):run(k,'--ghi' in sys.argv)