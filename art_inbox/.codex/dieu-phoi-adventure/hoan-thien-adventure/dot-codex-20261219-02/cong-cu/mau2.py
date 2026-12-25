from lot import *
import ast
def prep(k):
 root=N/'map'/k
 pal=read((c/'map'/k if 'foot' in k else n/'map'/(k+('-phu' if 'beach' in k else '')))/'so-do-vat-lieu.json')
 assert pal['guide_sha256']==sha(source(k)) and pal['painting_sha256']==sha(Path(l['B/'+k]['ket_qua']))
 prv=read(root/'do.json');assert prv['ok']
 im=Image.open(root/'sau.png');orig=np.asarray(im)
 out=np.zeros_like(orig);inverse={};marks=[]
 for name,color in pal['remap'].items():
  old=ast.literal_eval(name[name.index('('):]);out[(orig==old).all(2)]=color;inverse[tuple(color)]=old
 def tint(box,ratio,why,keep=None):
  x,y,r,b=box;sl=np.s_[y:b,x:r];count=0
  for v,old in list(inverse.items()):
   if keep and old not in keep:continue
   m=(out[sl]==v).all(2)
   if not m.any():continue
   u=tuple(int(round(t*ratio)) for t in v)
   while u in inverse:u=(*u[:2],u[2]+1)
   inverse[u]=old;out[sl][m]=u;count+=int(m.sum())
  assert count,box
  marks.append([why,box,count])
 if 'cove' in k:
  tint((384,992,448,1024),.89,'cát dưới bóng tại ô kích hoạt (12–13,31)',[(158,134,104),(206,178,140)])
  tint((384,1064,448,1096),.55,'đá tối ở vách đầu tiên ngay dưới bãi y=33,25 theo A1',[(60,96,92)])
 if 'foot' in k:
  for x,y in [(39,6),(26,23)]:tint((32*x,32*y,32*(x+1),32*(y+5)),.96,'nham liên tục dưới vị trí cầu tương lai',[(214,84,40)])
 op=root/'vat-lieu.png';Image.fromarray(out).save(op)
 back=np.asarray(Image.open(op));rev=np.zeros_like(orig)
 for u,v in inverse.items():rev[(back==u).all(2)]=v
 diff=int((rev!=orig).any(2).sum());assert not diff
 assert np.array_equal(rp.decode(model(k),Image.fromarray(rev)),rp.decode(model(k),im))
 extra=[]
 if 'beach' in k:
  pts=[x['at'] for x in read(o/'A1/map_coast_beach/kiem/U82-2/day-ao.json')]
  vals=rp.widths(surface(k,im),32,pts);assert min(vals)>=4.8
  extra=[[*pt,float(z)]for pt,z in zip(pts,vals)]
 data=dict(sha=sha(op),nguon=pal['painting_sha256'],giai_ma={str(u):v for u,v in inverse.items()},khac=diff,moc=marks,cua=world[k]['exits'],ao=extra)
 save(root/'vat-lieu.json',data);print(k,diff,marks)
 home=o/'A1'/k/'prompt'
 if 'cove' in k:
  txt=(home/'U82-2.txt').read_text('utf-8-sig').strip();refs=(home/'U82-2-tham-chieu.txt').read_text('utf-8-sig').splitlines()
  prompt='One original continuous hand-painted 2D game background. 2048 × 1152, exact 16:9 landscape. Use the natural material layout in image 1 for the proportions, corners and openings. No crop, zoom or compositional change.\n'+txt.split('\n',1)[1]
  prompt=prompt.replace('Dark blue-green =','Charcoal grey =').replace(' (#9E8668 and #CEB28C)','').replace('brown area','sand area').replace('brown teardrop','sandy teardrop').replace('A hint of dark recess inside the rock below that landing.','A hint of dark recess at the shaded rock face immediately below that landing as indicated by the darker stone in image 1.').replace('Trace all','Include all')
 else:
  src=read(home/('U82-1.json' if 'foot' in k else 'U82-2.json'));refs=src['referenced_image_paths'];txt=src['prompt']
  if 'foot' in k:
   prompt='One continuous original hand-painted 2D volcanic mountain foothills game background, exact 16:9 landscape 2048 × 1152. Use the natural layout of materials in image 1 for the landforms and openings. No camera'+txt.split('No camera',1)[1]
   prompt=prompt[:prompt.index('Both tan')]+'Image 1 colours are already the material colours: dark brown = cliff, grey-violet = rock, warm earth = walkable ground and slopes, orange-red = lava. Do not repaint any of them as orange, olive or tan. Treat even the small separate patch at left center and all the lower center pocket as empty smooth soil. Raised earth and broad walkable slopes have very low worn steps connecting those levels. Blend across all four soil colors,'+prompt.split('Blend across all four soil colors,')[1]
   prompt=prompt.replace('ONLY vermilion #D65428 is molten lava. Trace every red shape at its exact narrow width','Keep the narrow widths of molten lava').replace('Trace the other','Keep the other')
  else:
   prompt='A single original hand-painted coastal 2D game terrain, wide landscape 72 by 40, exact 1.8:1. Use the natural material layout in image 1, keeping all openings, without cropping or zooming. Overhead view'+txt.split('Overhead view')[1]
   prompt=prompt.replace('Blue #426CA0','Deep blue').replace('dark green #3C605C','dark moss-brown').replace('Both tan tones #9E8668 and #CEB28C','Both sandy tones').replace('Upper left olive regions','The lightest upper left sand regions').replace('Orange patches','Intermediate pale sand tones')
 assert Path(refs[0]).read_bytes()==source(k).read_bytes()
 refs[0]=op.resolve().as_posix();assert len(refs)==5
 save(root/'prompt.json',dict(prompt=prompt,referenced_image_paths=refs,transparent_background=False,sha=[sha(Path(p)) for p in refs],ancien=txt))
if __name__=='__main__':
 for k in sys.argv[1:] or trials[:1]:prep(k)