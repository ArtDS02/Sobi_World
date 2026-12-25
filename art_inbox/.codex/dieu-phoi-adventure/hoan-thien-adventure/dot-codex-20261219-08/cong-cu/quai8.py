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
for k,v in cat.items():
 if not k.startswith('G/') or v['file'] or v.get('dang'):continue
 key=k[2:];q=l[k];root=R/'anh'/k;root.mkdir(exist_ok=True,parents=True)
 ground=q['can'].split('+')[0].strip()
 if ground=='C/thung_khong_ngu':ground='B/map_sleepless_gate'
 m=db[key];master=b/'sobi-monsters/ket-qua'/m['goi']/key/'cat'/m['master']
 if not master.is_file():print('missing',key);continue
 if q['nguon'][-1]['sha256']!=sha(master):print('master',key,master.name)
 fly=key in 'cliff_hawk cinder_vulture salt_gull drift_jelly brine_wraith bell_angler insomnia_bat sleepless_moth chimera_forgewing'.split()
 ex='In low calm flight, body parallel to floor and clear wing shape where applicable.' if fly else 'Settled, attentive, feet resting on the same plane where present, far feet higher than near ones in the picture.'
 if 'mimic_' in key:ex+=' Revealed chest mimic: lid ajar with teeth and feet visible.'
 examples=['gale_sparrow','ember_fox'] if fly else ['old_treant','wolf_alpha'] if q['co']=='1024' else ['bramble_boar','dew_frog']
 refs=[master,Path(cat[ground]['file'])]+[r.parent/'tham-chieu/quai-map-mau'/(n+'_map.png') for n in examples]
 assert all(f.is_file() for f in refs)
 z=dict(prompt=f"""One isolated game map cutout of the original creature in reference 1. Preserve its exact species, anatomy, proportions, signature motifs, colors and locations of embedded crystal growths. Render this same creature in a NEW POSE and CAMERA: a three-quarter overhead view from above with the back and crown visible, muzzle, head, gaze and front facing directly toward the RIGHT edge of the image. Alert idle sentry, fierce brows, clear magenta eyes, no lunging, roaring or attacking. {ex}
Image 2 is the regional ground for color balance only, do not draw the environment. Use images 3 and 4 as the style and camera examples only, never blend in their anatomy. Hand-painted gouache in large distinct masses at tiny display scale, upper left warm light, cool dark right and underside, soft dark contour, no rim light. Keep silhouette distinct against image 2. Crude jagged black crystal outcrops erupt organically through the body, broad magenta cracks. Only fissures, eyes and core glow, restrained. Real transparent RGBA PNG around every edge and gap, no floor, cast shadow, haze, pedestal, glow outside, particles, text, watermark, borders or UI. One creature, entire silhouette within the frame with small clear margins, high resolution, subject occupies at least 1100 pixels on the longer side.""",referenced_image_paths=[p.resolve().as_posix() for p in refs],transparent_background=True)
 if not (root/'prompt.json').exists():save(root/'prompt.json',z)
