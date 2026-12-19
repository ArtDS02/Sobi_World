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
from thietke import *
import objects
src=R/'xuat/kho'
zone=dict(forest='rung',coast='bien',ruins='tan_tich',mountain='nui',sleepless='thung_khong_ngu',darklamp='thanh_den_tat',storm='dinh_giong',turtle='dao_mai_rua')
zone.update(sunken='thanh_chim',whirl='hang_xoay_nuoc',workshop='xuong_tuong')
names='thap_dong_ho dai_phun_can cong_thanh_lon cua_thu_vien chan_thap_den cong_thanh_chim vom_xoay_oc tuong_dang_do mong_1 mong_2 mong_3 mong_4 mong_5 thu_loi_lon neo_xich chim_gio to_may vong_dong mai_nut dau_rua cay_co_mai_than hoa_thach cot_nghieng'.split()
extra=dict(zip(marks,names))
def region(k):
 return zone.get(k.split('_')[-1],zone[k.split('_')[1]])
def code(k,m):return extra[k] if k in extra else m['props'][0]['prop'].split('_')[-1]
def assets(z):
 files={}
 for p in src.glob('*.png'):
  if '__'+z+'__' in p.name or '__chung__' in p.name or '__mau__' in p.name:
   files[p.stem.split('__')[-1]]=p.name
 return files
def make(k,m):
 z=region(k);files=assets(z);looks={};use={};sources={}
 things={v['id']:v for n,_ in objects.LISTS for v in m.get(n,[])}
 for kind,oid,(x,y,w,h) in objects.things_of(m):
  g=things.get(oid,{});axis='ngang' if w>=h else 'doc'
  n=oid;parts=[];size=1.65
  if kind=='prop':use[oid]={'piece':'moc'};continue
  if kind=='node':parts=['diem_thao_moc' if g['kind']=='herb' else 'diem_quang'];size=1.12
  if kind=='chest':
   a='ruong_'+dict(gold='vang',silver='bac',wood='go',hidden='an')[g['type']]
   parts=[a,a+'_mo'];size=1.42
  if kind=='gate':
   e=dict(WATER='nuoc',LIGHTNING='sam',LIGHT='anh_sang',DARK='bong_toi',NATURE='thien_nhien',EARTH='dat',METAL='kim_loai',FIRE='lua')[g['element']]
   parts=['cong_'+e+'_'+st+'_'+axis for st in ('doan','mo')];size=max(1.35,w+.25)
  if kind=='portal':parts=['cong_dich_chuyen_tat','cong_dich_chuyen_bat'];size=2.7
  if kind=='puzzle':
   parts=dict(FIRE='lo_lua_tat lo_lua_chay',WATER='guong_nuoc_dung guong_nuoc_quay',METAL='banh_rang_dung banh_rang_chay',LIGHTNING='cot_thu_loi_tat cot_thu_loi_sang',LIGHT='phien_sang_tat phien_sang_bat',DARK='phien_sang_tat phien_sang_bat',EARTH='banh_rang_dung banh_rang_chay')[g['element']].split()
   if 'clam' in oid:parts=['trai_dong','trai_mo']
   size=1.25
  if kind=='exit':
   e=next(t for t in m['exits'] if t['id']==oid)
   a='mong' if z=='thung_khong_ngu' else z
   prefix=next(p for p in ['loi_'+a+s for s in (['_ham'] if e.get('kind') in ('cave','tunnel') else [])+['_duong','','_ham','_ben']] if p+'_mo_'+axis in files)
   parts=[prefix+'_'+st+'_'+axis for st in ('khoa','mo')];size=max(2.7,min(w+.3,5))
  if kind=='spring':parts=['suoi_hoi_'+z];size=2
  if kind=='lore':parts=['bia_'+z];size=1.05
  if kind=='npc':parts=['traveler'];size=1.15
  if kind=='shrine':parts=['shrine'];size=2.2
  assert len(parts)==len(objects.STATES[kind]),oid
  states={}
  for state,nm in zip(objects.STATES[kind],parts):
   fname=files[nm]
   layers=[dict(file=fname,tiles=size)]
   if kind=='exit' and 'mong_khoa' in nm:layers.extend(dict(file=files['cong_lua_doan_ngang'],tiles=.9,dy=-.1,dx=x0) for x0 in (-.86,0,.86))
   if kind=='gate':
    # Source is a single modular panel. Preserve relative scale of its open remnant.
    with Image.open(src/fname) as im:
     box=im.getchannel('A').getbbox()
     width=(box[2]-box[0])/80
    if w>=h:layers=[dict(file=fname,tiles=width,dx=i-(w-1)/2) for i in range(w)]
    else:layers=[dict(file=fname,tiles=width,dy=-i,dx=j-(w-1)/2) for i in range(h) for j in range(w)]
   states[state]=layers
   for t in layers:sources[t['file']]=[Path(t['file']).stem]
  looks[n]=dict(states=states);use[oid]=n
 return dict(map=k,looks=looks,sources=sources,use=use,contact=130)
def stock():
 for t in read(Path('public/assets/manifest/assets.json'))['props']:
  if t['id'] in ('adv_npc_traveler','adv_shrine'):
   p=src/('character__chung__traveler.png' if 'npc' in t['id'] else 'magic__chung__shrine.png')
   orig=Path('public/assets')/t['asset']
   if not p.exists():shutil.copyfile(orig,p)
   assert sha(p)==sha(orig)
if __name__=='__main__':
 stock()
 for k,m in areas.items():
  if k=='map_forest_deep':continue
  try:make(k,m)
  except Exception as e:print(k,repr(e))
