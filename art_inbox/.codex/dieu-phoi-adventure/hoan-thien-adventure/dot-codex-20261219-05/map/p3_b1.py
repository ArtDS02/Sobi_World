from chung_u9 import *
from skimage.measure import label, euler_number
from itertools import groupby
k='map_mountain_foot'; key='B/'+k
root=M/k; guide=root/'so-do.png';old_im=root/'truoc.png'
a1=read(root/'b1.json')
assert a1['ok'] and sha(guide)==a1['guide'] and sha(Path(a1['source']))==a1['sha']
model9=world[k]
assert a1['vat']=={z:model9[z] for z in a1['vat']}
def decode(path):
 img=np.asarray(Image.open(path))
 r=img[:,:,0]; floor=np.isin(r,[156,162,168])
 for x,y in [(39,6),(26,23)]: 
  band=r[y*32:y*32+160,x*32:x*32+32]
  assert (band[:,16]==204).all()
  floor[y*32:y*32+160,x*32:x*32+32]=1
 return img,floor,r==204
before,orig,wet=decode(old_im);after,wide,hot=decode(guide)
diffs=[]
for xx,yy in [(0,slice(None)),(-1,slice(None)),(slice(None),0),(slice(None),-1)]:
 for prev,nxt in [(orig,wide),(wet,hot)]:
  diffs.append(int((prev[yy,xx]!=nxt[yy,xx]).sum()))
assert not any(diffs)
for u0,u1 in [(orig,wide),(wet,hot)]:
 lab1=label(u0,connectivity=1);lab2=label(u1,connectivity=1)
 assert lab1.max()==lab2.max() and euler_number(u0,connectivity=1)==euler_number(u1,connectivity=1)
 assert all(len(set(lab2[lab1==n])-{0})==1 for n in range(1,lab1.max()+1))
 assert all(len(set(lab1[lab2==n])-{0})==1 for n in range(1,lab2.max()+1))
assert not (orig&~wide).any()
actual=np.isin(np.array([list(row) for row in model9['terrain']]),list('^c,s.='))
assert np.array_equal(orig[16::32,16::32],actual)
assert (wide[16::32,16::32][actual]).all()
streaks=[]
for v in [after,after.transpose(1,0,2)]:
 mask=np.any(v[1:]!=v[:-1],axis=-1)
 streaks.append(max(len(list(group)) for row in mask for value,group in groupby(row) if value))
assert max(streaks)<=96
p3=dict(dry=[int(orig.sum()),int(wide.sum())],them=int(wide.sum()-orig.sum()),tam_cu=int(actual.sum()),doi_mep=diffs,duong_thang=streaks,nham=int(lab2.max()),atlas=borders(k),loi=0)
assert p3['them']==a1['them_px'] and not any(e[-1] for e in p3['atlas'])
save(root/'b1-p3.json',p3)
add(key,guide,'B1','dat',a1,'Nới 0,4 ô, lượn dưới một ô, giữ vùng đi, liên thông, vật, ô mép. Biên ≤96 px, chính ≥4,8 ô.',[old_im,guide,root/'b1.json',M/'so_do.py'])
add(key,guide,'P3','dat',p3,'Giải lại theo kênh R, tâm terrain, so Euler và ghép vùng hai chiều, nhóm chuỗi biên, kiểm atlas.',[root/'b1-p3.json',M/'p3_b1.py',M/'atlas.png'])
print(p3)
