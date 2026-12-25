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
symbols={
 'water':'a plump upright water droplet with a tiny crescent negative-space glint near its lower left',
 'fire':'one flowing flame tongue bending right with a smaller curled flame carved out at the base',
 'nature':'one plump leaf tapering diagonally up and right, broad negative-space curved vein opening at the base',
 'earth':'one squat angular stone block, irregular pentagonal rock with a single diagonal notch suggesting a facet',
 'metal':'a thick equal-armed cross with chiseled outside corners and a small diamond-shaped cutout in the center',
 'thunder':'a single chunky angular lightning bolt descending toward the lower left, two sharp bends',
 'dark':'a round swirling ink vortex with three broad curled brush tips sweeping into a small transparent central eye',
 'light':'a four-point sparkle star, elongated vertical points, soft concave sides and compact center',
 'void':'an empty round ring of uniform thickness about one sixth of its diameter, perfectly transparent empty center'}
for n,desc in symbols.items():
 folder=R/'anh/A3'/n;folder.mkdir(parents=True,exist_ok=True)
 p=folder/'prompt.json'
 if not p.exists():save(p,dict(prompt=f"Create a single original white stencil glyph for a hand-painted fantasy spell UI: {desc}. A bold, solid pure white silhouette on real transparent RGBA background. Beautifully balanced handcrafted contour. Center it within a square, about 76 percent of the canvas, clear margins. It must read instantly at 18 pixels. Pure flat opaque white body, unbroken simple silhouette. Negative spaces are fully transparent. No outline, lettering, extra marks, shading, glow, drop shadow, decoration, watermark, backdrop or enclosing badge. Return isolated PNG.",transparent_background=True))
