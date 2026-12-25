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
Q=R;R=H/'dot-codex-20261219-07';G=R/'kiem/cong-kiem.json'
sys.path.insert(0,str(R/'cong-cu'))
V=R;R=H/'dot-codex-20261219-08';G=R/'kiem/cong-kiem.json';sys.path.insert(0,str(R/'cong-cu'))
I=R/'danh-muc.json';P8=d/'PROMPT-CODEX-HOAN-THIEN-TOAN-BO.txt'
from so8 import *
D9=H/'dot-codex-20261220-09'
sys.path.insert(0,str(D9/'cong-cu'))
from lot import world,marks,rp
import numpy as np
sys.path.insert(0,str(Path('scripts/art/map2d').resolve()))
for module9 in ('profiles','tone','shadows','dress','shade','light'):
 if 'worktrees' in str(getattr(sys.modules.get(module9),'__file__','')):sys.modules.pop(module9)
import profiles
assert profiles.ROOT.resolve()==Path.cwd().resolve()
from objects9 import *
from grid9 import *
import profiles,random
art=Path('scripts/art/map2d')
base=read(art/'scenes/forest_deep.json')
def configure():
 stock()
 profile=read(art/'assets/forest.json')
 rules=profile['assets'][:2]
 for pattern,shade,shadow in [('character__*','friend','none'),('*__phu*',None,'none'),('*__*_tan','crown','crown'),('*__*_tan.png','crown','crown'),('*__co_tan_*','crown','crown'),('*__vat_moc*','marker','mound'),('bark__*','young','mound'),('sapling__*','young','mound'),('stone__*','stone','mound'),('foliage__*','plant','mound'),('wood__*','young','mound'),('accent__*','plant','mound'),('magic__*','marker','mound')]:
  rules.append(dict(match=pattern,shade=shade,shadow=dict(group=shadow),crown=shadow=='crown'))
 profile.update(assets=rules,note='Adventure · khối và bóng theo vật liệu. Chân cảnh đặt trên ô chặn đã khoanh trong walk.areas.')
 save(art/'assets/adventure.json',profile)
 style=read(art/'styles/kit.json')
 style['files']=[['quai/*treant*','wood_creature'],['quai/*','creature']]+style['files']
 save(art/'styles/adventure.json',style)
 save(D9/'drafts.json',dict(maps=[v for k,v in areas.items() if k in marks]))
def plant(k,m,files,grid):
 rng=random.Random(k);pieces=[];decks=[];z=region(k);co=code(k,m)
 W=m['cols'];Y=m['rows']
 def add(n,x,y,tiles,level=2,**kwargs):
  with Image.open(src/files[n]) as im:w,h=im.size
  ratio=min(tiles*80/w,(y*80-3)/h if level==2 else 2)
  wi=max(1,round(w*ratio));hi=max(1,round(h*ratio))
  ax=wi//2;ay=hi-3 if level==2 else hi//2
  cx=max(ax,min(W*80-wi+ax,round(x*80)));cy=max(ay,min(Y*80-hi+ay,round(y*80)))
  item=dict(file=files[n],chan=[cx,cy],lop=level,co_px=[wi,hi],neo_px=[ax,ay],**kwargs)
  pieces.append(item);return item
 lm=landmark(k,m);ln='vat_moc_'+co
 x=lm['x']+lm['w']/2;y=lm['y']+lm['h']
 lm0=add(ln,x,y,lm['w']+1.2,id='moc',nhom='landmark')
 if k not in marks:lm0['prop']=lm['prop']
 if co in ('f1','cay_co_mai_than'):
  add(ln.replace('_than','')+'_tan',x,y-lm0['co_px'][1]/88,lm['w']+2.6,3,nhom='landmark')
 hidden=[n for n in files if n.startswith('phu_'+co+'_') or n in ['phu_'+z,'phu_mong']]
 if not hidden:hidden=['phu_khu_an']
 for j,c in enumerate(m['covers']):
  w=c['w'];h=c['h'];n=hidden[j%len(hidden)]
  item=add(n,c['x']+w/2,c['y']+h/2,w+.6,4,nhom=c['id'],an_khi=c['id'])
  item.update(co_px=[80*w,80*h],neo_px=[40*w,40*h],chan=[c['x']*80+40*w,c['y']*80+40*h])
 # Islands of deck tiles are joined to the nearest banks, with no change to collision.
 ids,count=nd.label(cells(m)=='=')
 for i in range(1,count+1):
  ys,xs=np.where(ids==i);w=int(xs.ptp()+1) if hasattr(xs,'ptp') else int(np.ptp(xs)+1);h=int(np.ptp(ys)+1)
  shape='ngang' if w>=h else 'doc'
  n=next(t for t in ('cau_van_'+shape,'cau_cong_c_doc_mat' if w<h else 'cau_cong_a_mat','cau_da_mat','cau_mong_a_mat','cau_day_a_mat','cau_mai_a_mat','cau_mat') if t in files)
  deck=dict(base['decks'][0]);deck.pop('end_blend',None)
  deck.update(file=files[n],at=[int(xs.min())*80-28,int(ys.min())*80-22],co_px=[80*w+56,80*h+44])
  decks.append(deck)
 # Clear the full monster silhouette before scattering clusters beside the trails.
 protected=np.zeros((Y,W),bool)
 for kind,oid,(x,y,w,h) in objects.things_of(m):
  protected[max(0,y-2):y+h+1,max(0,x-1):x+w+1]=True
 for ob in [*m['groups'],*m['covers'],lm,m['spawn']]:
  x,y=ob['x'],ob['y'];protected[max(0,y-2):y+ob.get('h',1)+1,max(0,x-2):x+ob.get('w',1)+2]=True
 go=grid['go'];wet=grid['wet'].reshape(Y,4,W,4).mean((1,3))>.3
 free=~(protected|wet|go)
 options=[n for n,f in files.items() if ('__'+z+'__' in f or z=='rung' and '__mau__' in f) and re.search('_[abcd](_than)?$',n) and not n.startswith(('phu','cau','loi','vat_moc','co_tan','re_troi','la_sen','vach','tuong_doan','nha_ngoi','bac_them'))]
 stems={'cay_lon_a_than':'cay_lon_a_tan','cay_lon_b_than':'cay_lon_b_tan','cay_lon_c_than':'cay_lon_c_tan','co_than_a':'co_tan_a','co_than_b':'co_tan_b','cay_mong_a_than':'cay_mong_a_tan','cay_mong_b_than':'cay_mong_b_tan'}
 options=[n for n in options if n not in stems or stems[n] in files]
 spots=np.argwhere(free & nd.binary_dilation(go,iterations=4)).tolist();rng.shuffle(spots)
 taken=np.zeros((Y,W),bool)
 for y,x in spots:
  if not options or y<2 or taken[y,x]:continue
  n=rng.choice(options);pair=stems.get(n)
  broad=pair or n.startswith(('cot','thong','cay','bach','tuong','khoi','nha','go_da','nam_cao','nhu_ru'))
  big=bool(broad) and y>=5
  if pair and not big:continue
  wide=2 if big else 1
  if protected[max(0,y-(5 if big else 2)):y+1,max(0,x-wide):x+wide+1].any():continue
  if big and (x<2 or x>=W-2 or not free[y,x-1:x+2].all()):continue
  tw=(rng.uniform(2.2,3.0) if big else rng.uniform(.85,1.75))
  group='grove'+str(len(pieces))
  part=add(n,x+.5,y+.85,tw,lat=bool(rng.getrandbits(1)),nhom=group)
  if pair:add(pair,x+.5,y+.85-part['co_px'][1]/95,tw*1.85,3,nhom=group)
  taken[y-wide:y+wide+1,max(0,x-wide):x+wide+1]=True
  if len(pieces)>105:break
 return pieces,decks
def write_scene(k):
 m=areas[k];cat=read(I);ground=cat['B/'+k]['file'];wt=build(k,m,ground)
 z=region(k);pieces,decks=plant(k,m,assets(z),np.load(D9/k/'mask.npz'))
 creatures={v['id']:v for v in read(src/'ho-so-quai.json')}
 monsters=[]
 for g in m['groups']:
  species=g['pool'][0]['enemies'][0][6:]
  tiles=dict(boss=2.5,elite=1.85,subboss=2.1).get(g['kind'],1.38)
  monsters.append(dict(id=g['id'],species=species,picture=creatures[species]['file'],record=ref(src/'ho-so-quai.json'),feet=[g['x']*80+40,g['y']*80+40],tiles=tiles))
 light=read(art/'scenes/forest_deep.json')['light']
 light['glows']=[];light['vignette']['strength']=42;light['water_blue_over_red']=8
 if z not in ['rung','thung_khong_ngu']:light['shafts']['beams']=[];light['dapple']['count']=0
 data=dict(note=m['nameVi'],size=[m['cols']*80,m['rows']*80],tile_px=80,style='adventure',asset_profile='adventure',sources=dict(assets=ref(src),ground=ground),objects=make(k,m),walk=wt,light=light,monsters=monsters,pieces=pieces,decks=decks,corruption=dict(base['corruption'],stains=[[t['feet'][0],t['feet'][1],120,44] for t in monsters if t['tiles']>1.8]))
 path=art/'scenes'/(k+'.json')
 write(path,json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
 return path
if __name__=='__main__':
 configure()
 for k in sys.argv[1:]:print(write_scene(k))
