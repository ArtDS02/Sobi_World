from lot import *
from scipy import ndimage as nd
from nhap_t9 import validate
import csv
def verify():
 for row in csv.DictReader((n/'kiem/tep.tsv').read_text('utf-8-sig').splitlines(),delimiter='\t'):
  assert sha(n/row['tep'])==row['sha256']
 assert git('-C',str(w),'status','--porcelain')==''
 assert git('-C',str(w),'rev-parse','HEAD').startswith('bc1730b4')
 assert git('branch','--show-current')=='ui-popup-standard'
 assert len(read(L))==len(read(S))==941 and set(read(L))==set(read(S))==set(l)
 assert sum(len(v['moi']) for v in read(L).values())==4 and sum(bool(v.get('luot_bo_sung')) for v in read(L).values())==13
 for k,v in read(N/'kiem/moc.json').items():assert sha(folder(k)/'ho-so-khung.json')==v['sha']
 for row in read(N/'kiem/trang.json'):
  assert not row['errors'] and not row['export']['results'];validate(row['export'])
 paths=(n/'tran/cach-ly.txt').read_text('utf-8-sig').splitlines()
 outside=read(n/'tran/ngoai-ho-so.json')
 for p in map(Path,paths):
  k=p.relative_to(s).parts[1]
  assert sha(p)==outside[k]['ngoai_ho_so'][p.relative_to(folder(k)/'cat').as_posix()]['sha256']
 print('941 ID · 167 SHA · 81 hồ sơ · 356 ngoài · 4 lượt · 13 ngoại lệ')
def shape():
 res={}
 for folder in sorted((N/'map').glob('*/do.json')):
  z=read(folder);k=z['id'];m=world[k];base=np.asarray(Image.open(folder.parent/'truoc.png'));after=np.asarray(Image.open(folder.parent/'sau.png'))
  assert sha(folder.parent/'sau.png')==z['sau'] and sha(source(k))==z['sha']
  assert np.array_equal(np.asarray(Image.open(source(k)).convert('RGB')),base)
  yy,xx=np.nonzero((base!=after).any(-1));assert len(xx)==z['thay_px']
  center=all(np.array_equal(base[i::32,j::32],after[i::32,j::32]) for i in [15,16] for j in [15,16])
  assert center or not z['ok']
  assert not ((yy==0)|(xx==0)|(xx==base.shape[1]-1)|(yy==base.shape[0]-1)).any()
  raw=rp.tilegrid(m);assert m['terrain']==model(k)['terrain']
  assert not (raw[yy//32,xx//32]=='=').any()
  masks,cnt=nd.label(np.isin(raw,['~','w']))
  wet=np.isin(rp.decode(model(k),Image.open(folder.parent/'sau.png')),[B.ORDER.index(i) for i in WET])[16::32,16::32]
  pct=[[int(np.sum(wet&(masks==i))),int(np.sum(masks==i))] for i in range(1,cnt+1)]
  assert all(q*5>=v*3 for q,v in pct)
  deck=neck.c17_bridges(m)
  print(folder.parent.name,z['ok'],deck[0],len(pct),len(z['o_cham']))
  res[folder.parent.name]=dict(nuoc=pct,cau=deck,cam_bien='giữ mép ngoài và mặt cầu',giu_tam_2x2=center,terrain=0,ok=z['ok'])
 return res
if __name__=='__main__':
 verify();save(N/'kiem/u6.json',shape())