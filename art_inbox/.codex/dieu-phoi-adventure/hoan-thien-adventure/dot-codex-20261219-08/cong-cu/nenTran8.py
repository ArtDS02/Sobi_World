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
text0=(b/'sobi-monsters/PROMPT-NEN-TRAN.md').read_text('utf8')
framework=text0.split('## 6. Prompt khung')[1].split('text\n')[1].split('Scene:')[0]
for k,v in read(I).items():
 if k[0]!='I' or v['file']:continue
 root=R/'anh'/k;root.mkdir(exist_ok=True,parents=True)
 src=[Path(x['path']).resolve() for x in l[k]['nguon']]
 assert all(f.is_file() for f in src)
 def board(f,source):
  proof=root/f;sheet=Image.new('RGB',(1200,640),'#352d41')
  for i,p in enumerate(source):
   im=Image.open(p).convert('RGBA');im.thumbnail((600,640));sheet.paste(im,(600*i+(600-im.width)//2,(640-im.height)//2),im)
  sheet.save(proof);return proof
 refs=[src[5],src[0],board('nhan-dang.png',src[1:3]),board('nen-mau.png',src[3:5]),src[-1]]
 prompt=framework+"""Scene: Sleepless valley. An old woodland suspended in grey-violet dusk, shredded nets of silver thread snagged on twisted trees, flickering amber dream lanterns in the side branches, dry silver leaves, deep indigo moss, soft purple rose light coming through hazy smoke. Keep the middle 70 percent of the frame horizontally from 46 to 76 percent of height clear flat soft mauve earth at middle value. 16:9 full bleed, at least 1600 by 900. No UI or creatures from references! The first image is for camera angle and horizon only. Second for staging and empty space only. Third for corruption material and brushwork only. Fourth shows approved painted backgrounds for style. Fifth is the local palette only."""
 if k.endswith('trum'):prompt+=' BOSS ARENA: corruption twice as strong, darker sky, one large corruption landmark in the far left background: a towering snapped loom of black wood pulling silver filaments into a violet rift. The right side behind arena stays bright with haze.'
 save(root/'prompt.json',dict(prompt=prompt,referenced_image_paths=[f.as_posix() for f in refs],transparent_background=False))
