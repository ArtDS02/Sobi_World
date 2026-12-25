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
from moc7 import validate
import io,concurrent.futures
from PIL import Image
sample=['mossling','forest_wolf','old_treant','shadow_priest','salt_gull','abyss_kraken']
src=Path('public/assets/props/combat/adventure')
F=R/'nen'
def convert(p):
 raw=p.read_bytes();im=Image.open(io.BytesIO(raw));out=F/'c'/(p.stem+'.webp')
 if not out.exists():im.save(out,format='WEBP',quality=90,method=4,exact=True)
 alt=Image.open(out)
 assert im.mode==alt.mode=='RGBA' and im.size==alt.size and im.getchannel('A').tobytes()==alt.getchannel('A').tobytes()
 return dict(tep=p.name,k=p.parent.name,side=im.width,limit=im.width,sha=sha(p),webp=sha(out),bytes=[len(raw),out.stat().st_size])
if __name__=='__main__':
 validate();(F/'c').mkdir(exist_ok=True)
 paths=[p for k in sample for p in sorted((src/k).glob('*idle_[1-4].png')) if '_p2_' not in p.name]
 assert len(paths)==24
 with concurrent.futures.ThreadPoolExecutor(5) as pool:save(F/'mau.json',list(pool.map(convert,paths)))
 t=(Q/'cong-cu/thu6.mjs').read_text('utf8').replace('sobi-adv-06-','sobi-adv-07-').replace("const names=['mossling','forest_wolf','old_treant']",f'const names={sample}').replace("for(const tag of 'oabc')","for(const tag of 'oc')")
 t=t[:t.index(" if(!process.argv.includes('pilot'))")]+t[t.index("} catch(e){console.error(e.stack"):]
 (R/'cong-cu/thu7.mjs').write_bytes(t.encode())
 (R/'cong-cu/game.js').write_bytes((Q/'cong-cu/game.js').read_bytes())
 print(len(paths))