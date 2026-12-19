from dot4 import *
from noi import ray,surface,source,rp,model,world,marks,np,ast,neck
import shutil
k=sys.argv[1];key='B/'+k;old=N/'map'/k;root=R/'map'/k
assert git('rev-parse','HEAD')==read(R/'kiem/moc.json')['git'] and git('-C',str(w),'status','--porcelain')==''
assert git('-C',str(w),'rev-parse','HEAD')==read(R/'kiem/moc.json')['u82']
for sig,path in re.findall(r'^([a-f0-9]{64})  (.+)$',T.read_text('utf8'),re.M):
 assert sha(H/path)==sig,path
z=read(L);item=z[key];prev=item['moi'][-1]
assert sha(H/prev['tep'])==prev['sha'] and len(item['moi'])==1
p=read(old/'prompt.json');v=read(old/'do.json');m=read(old/'vat-lieu.json')
assert v['ok'] and all(v['checks']) and not v['khac_P3'] and sha(source(k))==v['sha'] and sha(old/'sau.png')==v['sau']
assert [sha(Path(x)) for x in p['referenced_image_paths']]==p['sha'] and m['sha']==p['sha'][0] and prev['nguon']==dict(zip(p['referenced_image_paths'],p['sha']))
assert not any(s in p['prompt'].lower() for s in ['in place','strict segmentation','exactly aligned','paint over'])
guide=Image.open(old/'sau.png');material=np.asarray(Image.open(old/'vat-lieu.png'))
back=np.zeros_like(material)
for col,sourcecolor in m['giai_ma'].items():back[(material==ast.literal_eval(col)).all(2)]=sourcecolor
diff=int((back!=np.asarray(guide)).any(2).sum());assert diff==0 and m['cua']==world[k]['exits']
assert rp.measure(model(k),guide,marks.get(k))==v['metrics'] or json.dumps(rp.measure(model(k),guide,marks.get(k)),sort_keys=True)==json.dumps(v['metrics'],sort_keys=True)
mask=surface(k,guide)
cuts=[x[:3] for x in v['lat']]+[x[:3] for x in m['ao']]
limits=[x[3] for x in v['lat']]+[4.5]*len(m['ao'])
widths=rp.widths(mask,32,cuts)
assert list(widths)==[x[4] for x in v['lat']]+[x[3] for x in m['ao']]
for pt,width in zip(cuts,widths):
 a,b=ray(mask,pt);assert (a[0]+b[0])/64==width
gap=float(min(widths-limits));assert gap>=.3 and neck.c16_main(world[k],neck.core(world[k]['terrain'],5))[0]
if k=='map_mountain_foot':
 assert item['luot']==2 and item['con']==1 and len(m['moc'])==2
 change='Chỉ đổi bờ đá để gờ và bóng nằm trọn về phía đá, giữ đủ sàn.'
 anchor='No ledges, outcrops or heavy shadow across the open ground.'
 extra='Recess the entire rock rim into the rock side: paint the chipped lip, bevel, contact shadow and dark flecks wholly within the stone. Let clean evenly lit soil reach the foot of the rock at full breadth, especially on the southeast bend around 89% across and 91% down and at the south and east exits.'
 lan=3
elif k=='map_coast_cove':
 assert len(m['moc'])==2 and v['lat'][-1][:3]==[1.25,10.5,90]
 change='Chỉ giữ đủ bề rộng cát ở đầu túi tây bằng cách thu gờ đá về phía đá. Giữ nguyên hõm và tuyến.'
 anchor='No cliff or ridge across any sand.'
 extra='Keep the far western sandy pocket broad right to its blunt tip near x=2%, y=29% of the picture. At this tip leave uninterrupted pale sand from 22.4% to 34.4% of image height. The low rock rim folds back into the rock side above and below the sand without tapering this landing.'
 lan=4
else:
 assert k=='map_coast_beach'
 vote=read(R/'kiem/phieu.json')['cp3'];assert sha(J/vote['tep'])==vote['sha']
 cp=read(J/vote['tep'])['results'][key];assert cp['value']=='Lỗi' and 'xiên' in cp['note'].lower()
 change='Chỉ thay nhịp nét cát để bỏ vân xiên lặp, giữ lối.'
 anchor=p['prompt'].splitlines()[0]
 extra='Vary the rhythm of sand brushwork locally, with widely spaced irregular flecks and soft overlapping patches of different sizes and orientations, so no run of parallel diagonal strokes crosses the beach.'
 lan=4
if lan==4:
 assert item['luot']==3 and item['con']==0 and 'ngoai_le_1912' not in item
 item['ngoai_le_1912']=dict(cap=1,dung=1,con=0,ly_do=change)
else:item.update(luot=3,con=0)
assert p['prompt'].count(anchor)==1
p['ancien']=p['prompt'];p['prompt']=p['prompt'].replace(anchor,anchor+' '+extra)
assert p['prompt'].replace(' '+extra,'')==p['ancien']
p['ajout']=extra
assert not root.exists()
(root/'goc').mkdir(parents=True)
for file in ['sau.png','vat-lieu.json','do.json']:
 shutil.copyfile(old/file,root/file)
dest=root/'goc'/f'U82-{lan}.png'
save(root/'prompt.json',p)
check=dict(source=sha(old/'prompt.json'),guide=m['sha'],sau=v['sau'],khac=diff,lat=len(cuts),du=gap,tia_doc_lap=len(cuts),kiem=v['checks'],moc=m['moc'],cua=m['cua'],doi=extra)
save(root/'truoc.json',check)
intro=f"""# {l[key]['ten']} · {key} · lượt {lan} · 19/12/2026
{change} Theo quyết định chủ dự án cho từng ca ở [M5](../../../{P.name}/map/M5.md). [Prompt nguyên văn và 5 nguồn](prompt.json). Công cụ imagegen tích hợp, tệp {dest.name}.

Đoạn thêm duy nhất

> {extra}

[Kiểm lại](truoc.json) bằng giải mã ngược và tia độc lập. Dư tối thiểu {gap} ô. Chỉ đất đá chịu trần cam 1%, cát do chủ duyệt trong CP3.

"""
body=(old/'BRIEF.md').read_text('utf8').split('## Đối chiếu',1)[1].replace('](vat-lieu.png)',']('+rel(old/'vat-lieu.png',root)+')')
write(root/'BRIEF.md',intro+'## Đối chiếu'+body)
g=read(G)
for j,res in enumerate([change,diff,gap],1):
 g.append(gate(key,rel(root/'prompt.json',R),'M'+str(j),'dat',res,['Bảng tick hai tài liệu, chỉ một thay đổi','0 pixel khác, mốc và cửa giữ nguyên','dư ≥0,3 ô, hai phép đo'][j-1],[rel(root/x,R) for x in ('BRIEF.md','truoc.json','do.json','prompt.json')]+[rel(old/'vat-lieu.png',R)]))
save(G,g)
item['moi'].append(dict(id=key,lan=lan,brief=rel(root/'BRIEF.md',H),nguon=prev['nguon'],doi=change,them=extra,tep=rel(dest,H),ket_qua='đã dành, không gửi lại',cong='M1–3 đạt trước lượt',prompt_sha=sha(root/'prompt.json')))
save(L,z);checkpoint('G5 · '+key+' lượt '+str(lan),{key:('đang làm',rel(root/'BRIEF.md',H))})
print(check)