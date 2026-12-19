from chung import *
import neo,numpy as np,csv
from scipy.signal import correlate
from fractions import Fraction
Z=read(n/'tran/neo.json')
flags={}
for x in csv.DictReader((n/'kiem/can-soi.tsv').read_text('utf8-sig'.replace('utf8','utf-8')).splitlines(),delimiter='\t'):
 if not x['cong'].startswith('T'):continue
 flags.setdefault((x['id'][2:],x['tep']),[]).append(x['cong'])
assert len(flags)==161
def strip(im):
 m=np.asarray(im)[:,:,3]>128
 y,x=np.nonzero(m);h=int(y.max()-y.min());a=m[y.max()-(12*h+99)//100:y.max()+1];j=np.nonzero(a)[1]
 return a,int(j.min()),int(j.max()),int(x.max()-x.min()),h
def compare(im,base):
 a,u,v,w,h=strip(im);b,x,y,W,T=strip(base)
 m=correlate(a.astype(float),b.astype(float),method='fft')
 i,j=np.unravel_index(m.argmax(),m.shape)
 return dict(corr=float(m[i,j]/math.sqrt(a.sum()*b.sum())),dx=int(b.shape[1]-1-j),dy=int(len(a)-1-i),mep=[u,x,v,y],du=[int(u-x+b.shape[1]-1-j),int(v-y+b.shape[1]-1-j)],rong=str(Fraction(w,W)),cao=str(Fraction(h,T)))
def check(k,f):
 z=Z[k][f];hd=z['hanh_dong'];ph=hd.rpartition('_')[0];idx=z['o']-1
 names=[next(name for name,item in Z[k].items() if item['hanh_dong']==ac and item['o']==i) for ac,i in [(ph+'_' if ph else '') and (ph+'_idle',1) or ('idle',1)]+[(hd,i) for i in range(1,5)]]
 ims=[pic(k,t).convert('RGBA') for t in names];base=ims[0]
 res=[compare(t,base) for t in ims[1:]]
 cur=ims[idx+1]
 def blend(t):
  bg=Image.new('RGBA',cur.size,'#251c30')
  return Image.blend(Image.alpha_composite(bg,t),Image.alpha_composite(bg,cur),0.5)
 panel([(f,cur),('idle 1',base),('onion idle 1',blend(base)),('onion '+str((idx-1)%4+1),blend(ims[1+(idx-1)%4])),('onion '+str((idx+1)%4+1),blend(ims[1+(idx+1)%4]))],5,N/'tran/soi'/(f+'.jpg'),300,('#a81530','#fffadb'))
 return dict(id=k,tep=f,cong=flags[k,f],hd=hd,o=idx+1,xy=z['xy'],dr=z['rear']-z['ref'],dc=z['dc'],neo=z['dx'],moc=names,do=res)
if __name__=='__main__':
 rows=[];seen={}
 for k,f in flags:
  if not sys.argv[1:] and k!='soot_cat':continue
  v=check(k,f);rows.append(v)
  seen[k,v['hd']]=v['moc']
 for idx in range(0,len(seen),24):
  col=[]
  for i,((k,act),names) in enumerate(list(seen.items())[idx:idx+24]):
   for j,name in enumerate(names):
    col.append((str(i+idx)+' '+(k if j==0 else act+str(j)+','.join(flags.get((k,name),[]))),pic(k,name)))
  panel(col,10,N/'tran'/('nhom'+str(idx)+'.jpg'),121,('#d9bea5',))
 save(N/'tran/do.json',rows)
 print(len(seen),len(rows),collections.Counter(v['neo'] for v in rows))