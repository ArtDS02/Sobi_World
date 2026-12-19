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
cat=read(I)
def prompt(k):
 item=l[k];n=k.split('/')[-1];zone=item['khu'];can=item['can']
 ground=Path(cat[can if can.startswith('C/') else 'B/'+can]['file'])
 spec=Path(item['nguon'][0]['path']).read_text('utf-8-sig')
 rows=[x.strip('| ').split('|') for x in spec.splitlines() if x.startswith('|')]
 rows=[[s.strip(' `') for s in row] for row in rows]
 parts=[row for row in rows if any(n in el or n[-2:] in ('_b','_c') and n[:-1]+'a..c' in el for el in row)]
 style='da_b';ex='';pair=None
 if n.startswith('bark__'):style='cay_lon_a_than'
 elif 'foliage' in n:style='bui_a'
 elif 'sapling' in n:style='cay_nho_a'
 elif 'accent' in n:style='hoa_thap_b'
 elif n.startswith('wood__'):style='cong_cot_trai'
 if '_phu_' in n or n=='phu':
  style='phu_khu_an'
  ex='A single dense contiguous overhead occlusion, opaque center with natural ragged outer edge, no windows, no walls, no trunk, no hole. Fill 92 percent of long dimension.'
  desc=(parts[0][2]+', '+parts[0][3]+' tiles') if n!="phu" else dict(dao_mai_rua='mái đá nhô vảy mai cổ',dinh_giong='khối mây giông dày',thung_khong_ngu='tán lá rừng mộng tím xám')[zone]+', 8 × 6 tiles'
 elif 'vat_moc' in n or n.startswith('moc-'):
  desc='Large landmark: '+(parts[0][1]+', base footprint '+parts[0][3]+' tiles' if parts else item['ten'])+'. Distinct monumental silhouette, at least 3 tiles tall, no plinth.'
 elif n.startswith('vat-'):desc=item['ten']
 elif n.startswith(('wood__loi','stone__loi','loi_')):
  style='cong_vom'
  typ,state,direction=n.rsplit('_',2)
  row=next((row for row in rows if typ in row),None)
  desc=row[3] if row else {'dao_mai_rua':'hai trụ đá vảy mai cổ','dinh_giong':'cổng đồng trụ thu lôi neo xích','thung_khong_ngu':'vòm rễ cây tím rủ lá bạc'}[zone]
  if state=='khoa':
   pair=k.replace('_khoa_','_mo_')
   desc+=', now LOCKED AND PHYSICALLY IMPASSABLE. Fill the center of the passage between the two sides down to the ground with a solid barrier of '+(row[4] if row else {'dao_mai_rua':'đá vảy bít lối','dinh_giong':'xích chắn ngang','thung_khong_ngu':'gai quấn kín'}[zone])
  else:desc+=', OPEN with unobstructed passage'
  ex='Front view from above, spans left to right across a vertical pathway.' if direction=='ngang' else 'Side view from above, spans top to bottom across a horizontal path, near post lower and far post higher, visible thickness.'
 elif any(t in n for t in ['suoi_hoi','bia_','goi_y_loi']):
  desc=('Small circular healing spring with clear softly luminous water, low natural stone rim' if 'suoi' in n else 'Short local rock stele with a carved leaf (no lettering)' if 'bia_' in n else 'Cluster of three unusual balanced stones, warm bright hairline crack hinting a secret passage')
  desc+=' '+dict(nui='steaming volcanic rock',bien='seashell limestone',dao_mai_rua='amber shell scutes',dinh_giong='dark slate and aged copper',thung_khong_ngu='violet stone with silver dry leaves')[(n.split('_')[-1] if zone=='chung' else zone)]
 else:
  assert parts,k
  row=parts[0];desc=row[3]+', '+row[2]+' tiles.'
  for token,label in {'vo_so':'scalloped seashell','rong_kho':'curl of dried seaweed','neo':'rusted anchor','phao':'mooring float','thung_hang':'wooden cargo crate','ray_mo_ngang':'horizontal mine rail track, no cart','ray_mo_doc':'vertical mine rail track, no cart','xe_gooong':'mine cart only, no tracks','co_than':'curved palm trunk alone without fronds','co_tan':'spread palm frond canopy alone, no trunk','cau_da_mat':'stone bridge walkable deck alone, no rails','lan_can_sau':'rear stone bridge railing alone, no deck','lan_can_truoc':'front stone bridge railing alone, no deck','vach_dau_trai':'left cliff end cap','vach_dau_phai':'right cliff end cap','vach_doan':'repeatable center section of a horizontal cliff'}.items():
   if '__'+token in n or '_'+token in n:desc=label+' only. Use no other objects. '+row[2]+' tiles.'
  if 'co_than' in n:style='cay_lon_b_than'
  if 'co_tan' in n:style='cay_lon_b_tan'
  if 'cau_da' in n:style='cau_'+n.split('cau_da_')[1]
  if n.endswith(('_chay','_sang','_bat','_tat')):
   on=not n.endswith('_tat')
   desc=row[3].split('/')[int(on)].strip()+' '+row[2]
   if on:pair=k.rsplit('_',1)[0].replace('magic__phien','stone__phien')+'_tat'
   ex='Activated, glowing only inside the object.' if on else 'Inactive and unlit, no emission.'
 if 're_troi' in n:ex+=' Only a low arching mass of gnarled roots, no tree above.'
 if 'nam_cao' in n:ex+=' One tall umbrella mushroom, sturdy stalk and visible curved gills, muted turquoise cap.'
 if 'vat_moc_f3' in n:ex+=' Entire giant bare tree, with a wide forked crown and a dark hollow at its base.'
 if n[-2:] in ['_a','_b','_c'] and '_phu_' not in n:
  ex+=' '+dict(a='Broad asymmetrical form with one longer projection to the left.',b='Distinct slender angular shape with a strong rightward sweep and stepped silhouette.',c='Low and wide silhouette in three unequal lobes.')[n[-1]]
 if 'cay_chet' in n:ex+=' Twisted upright leafless dead tree in its entirety. All bare branch tips visible. Thick weathered grey bark, splayed clawlike roots, no foliage.'
 refs=[ground,r.parent/'tham-chieu/vat-mau'/(style+'.png')]
 if pair:
  if not cat[pair]['file']:return None
  refs.append(Path(cat[pair]['file']))
  ex+=' Image 3 is the same item in its other state. Preserve its camera, proportions, base contacts, materials and design. Change only the indicated state.'
 assert all(p.is_file() for p in refs),refs
 return dict(prompt=f"""Create one original standalone hand-painted fantasy exploration game prop on true transparent alpha, isolated and centered with clear margin all around. Subject (Vietnamese art brief, do not write it): {desc} {ex}
Use image 1 only for the local palette and light. Image 2 only for brushwork and oblique three-quarter overhead camera, do not copy its subject. Show top and front surfaces. Quiet, tactile, soft gouache scumbling with grouped shapes readable small. Warm sunlight from upper left, muted cool plum shade into the right flank and deep foot. Natural edges, no heavy outlines or white rim. No surrounding scenery, dirt base, floor, drop shadow, contact shadow, halo, particles, characters, text, numbers, watermark, grid, border, logo or sheet. All enclosed gaps are transparent. Keep the entire object including extremities within frame. High resolution RGBA PNG.""",referenced_image_paths=[p.resolve().as_posix() for p in refs],transparent_background=True)
if __name__=='__main__':
 for k,v in cat.items():
  if k[0] not in 'DE' or v['file'] or v.get('dang') or v.get('nhom') or v.get('cha'):continue
  (R/"anh"/k).mkdir(exist_ok=True,parents=True)
  z=prompt(k)
  if z and not (R/"anh"/k/"prompt.json").exists():save(R/'anh'/k/'prompt.json',z)
  elif not z:print('pair',k)
