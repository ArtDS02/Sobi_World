from pathlib import Path
import json,sys,re,os
D=Path(__file__).resolve().parents[1];H=D.parent; R=H/'dot-codex-20261219-08'
def read(p):return json.loads(Path(p).read_text('utf-8-sig'))
def save(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((json.dumps(s,ensure_ascii=False,indent=1)+'\n').encode())
# Hạ sáng ngoài lối đi bằng lớp tối rìa của gói, giữ nguyên nền gốc.
from PIL import Image,ImageFilter

levels={'map_ruins_sanctum':.19,'map_forest_hollow':.115,'map_coast_reef':.13,'map_storm_landing':.22,'map_storm_isles':.29,'map_storm_nest':.24}
def grade(k):
 src=D/k/'pack'/'toi-ria.png'
 web=D/k/'web';m=read(web/'map.json')
 layer=Image.open(src).convert('RGBA')
 t=layer.width/m['cols']
 # filter the coverage field over a width of several tiles to avoid hard square borders
 mask=Image.new('L',(m['cols'],m['rows']))
 mask.putdata([0 if c in '.,=^sc' else round(255*levels[k]) for row in m['terrain'] for c in row])
 shade=Image.new('RGBA',layer.size,(17,15,32,0))
 shade.putalpha(mask.resize(layer.size,Image.Resampling.BILINEAR).filter(ImageFilter.GaussianBlur(.83*t)))
 Image.alpha_composite(shade,layer).save(web/'toi-ria.webp',quality=90)
if __name__=='__main__':
 for k in sys.argv[1:] or levels:grade(k)