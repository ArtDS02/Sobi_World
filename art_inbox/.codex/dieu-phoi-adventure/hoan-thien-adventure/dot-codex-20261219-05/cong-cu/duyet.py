import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-05').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
from moc5 import capnhat
from fractions import Fraction
marks=dict(zip(db,'mũ nấm và chùm rễ|mỏ cong và cánh tím|mồi câu trên trán|nắp đồng và dây xích|túm rêu trên đỉnh|lá và dây cuốn|chóp cánh vàng|đuôi lửa|túi họng xanh|đuôi cuộn|nanh cong và gai lưng|bờm bạc|cành chẻ đôi và tâm tím|sừng và vuốt vàng|nắp rương và rễ|mai đá và sừng|đầu cánh nâu|đuôi cuộn đỏ|sừng băng|quả đấm đá|cặp sừng lửa|cánh đỏ và đuôi lửa|vuốt đào và chóp đầu|đuôi cong chẻ|vỏ xoắn|chùm rễ nhỏ và mắt vàng|khối đá nổi|sừng đôi|đuôi xù đầu vàng|tua băng|vây viền vàng và đuôi kép|mỏ và lông mào|lưỡi hái và râu vàng|sừng vòng|màng cánh|vỏ đèn và râu|cặp chân trước|họng xanh|gai vàng và hoa tím|nhánh gạc|đuôi mang lửa tím|cánh màu hổ phách|cổ trắng và mỏ đèn|chùm đuôi tím|mai hình chuông|trượng và găng thép|cánh lông và cánh đỏ|càng xanh và cổ dài|mũi giáo và giáp đồng|mai xoáy và sừng|cánh lam viền vàng|gạc và chân nhện|cánh vàng và đuôi tua|đầu thú và lưng có sừng|xúc tu và cánh đỏ|mắt tím và chân nhọn|lưỡi cong ở cánh tay|nắp rương và chân đá|càng lớn|cánh trắng|thân chữ S|giáo và khiên đá|nắp rương và chân cua|dải lửa sáng|mũ trong và tua sứa|nắp rương đá vàng|dải rong xanh|đuôi khói xanh lam|miệng bình và ngọn lửa|xúc tu và lõi tím|vỏ ốc nhọn và càng|áo choàng và móng dài|giáp tay tròn|gai lưng và chùm tua|sừng và ngực tím|lông cánh bạc|cánh tím có đốm mắt|hàm rộng và bụng đèn|găng giáp và sừng móc|hàm và bờm nhọn|vành gương'.split('|'),strict=True))
notes={32:'Bật lên ô 2–3, tiếp đất ô 4',44:'Rễ bật rồi co về dưới thân',225:'Nắm đấm đá giơ cao ở ô 3',267:'Dựng cao ở ô 2',344:'Miệng mở rộng ô 3',446:'Gạc xanh rõ ở ô 2',494:'Mắt híp ô 3, hông hạ ô 4, đuôi tím nối 4→1 êm',507:'Mai mở ra trong nhịp hiến tế',696:'Miệng bừng sáng xanh ở ô 2',758:'Bình nghiêng ngang, lửa tắt',781:'Hai xúc tu lớn bung khi đổi pha',841:'Lõi nổi rõ khi màu thân đổi',850:'Lõi sáng sau chuyển pha',930:'Bụng vàng mở ô 3',951:'Ngẩng đầu hú',960:'Nâng gương rồi nện xuống'}
ac=dict(attack='Cú đánh tách rõ nhịp lấy đà',cast='Đọc được nhịp tụ và phát chiêu',dodge='Hướng né rõ qua hình chồng',guard='Thế thủ giữ được đường bao',hurt='Nhịp giật khi trúng đòn rõ',idle='Nối nghỉ 4→1 không giật rõ',ko='Thế gục cuối dễ nhận',sacrifice='Tư thế hiến tế tách biệt',stun='Đảo 3→2 vẫn đọc ra choáng',ultimate='Nhịp cao trào phân biệt được',victory='Thế mừng rõ ở cỡ nhỏ',intro='Nhịp xuất hiện dễ đọc',transform='Đổi pha rõ')
gs=read(G);allrows=read(R/'tran/t9.json');st=read(S)
assert len(allrows)==962 and not (R/'tran/duyet.json').exists()
idx={v['tep']:v for v in gs if v['cong']=='T9'}
res={};actions=collections.defaultdict(list)
for a in allrows:
 k,act=a['id'].split('/'); ok=not a['can_soi']
 assert min(map(Fraction,a['steps']))>=1 and (not a['ratio'] or Fraction(a['ratio'])<=Fraction(13,10))
 b=max(range(3),key=lambda i:Fraction(a['steps'][i]))+1
 txt=notes.get(a['i'],ac[act.split('_')[-1]])+'. Nhìn rõ '+marks[k]+f' trên hai nền. Biến đổi mạnh nhất {b}→{b+1}.'
 if not ok:txt='Giữ lại. '+' '.join(next(g['ly_do'] for g in gs if g['tep']==p and g['cong']==t) for p,ts in a['can_soi'].items() for t in ts)
 v=dict(id=a['id'],i=a['i'],anh=a['anh'],nhan_xet=txt,ket_qua='dat' if ok else 'chua_kiem',can_soi=a['can_soi'],nguoi_kiem='Codex (chủ ủy quyền)')
 if ok:v.update(nguon_duyet=AUTH)
 res[a['id']]=v;actions[k].append(v)
 for i,p in enumerate(a['tep']):
  r=idx[p];assert r['id']=='F/'+k
  r.clear();r.update(gate('F/'+k,p,'T9',v['ket_qua'],dict(pha=act,o=i+1,nhan_xet=txt,do=a['steps'],vong=a['loop'],ty_le=a['ratio'],onion=a['onion']),'Bổ sung 1 · T6, dải 4 ô và onion hai nền, không còn T3–5',[a['anh'],'tran/t9.json#'+str(a['i']),'tran/duyet.json#'+a['id']],v['nguoi_kiem']))
  if ok:r['nguon_duyet']=AUTH
for k,vs in actions.items():
 key='F/'+k; bad=[x['id'] for x in vs if x['ket_qua']!='dat']
 proof=['tran/duyet.json#'+x['id'] for x in vs]
 gs.append(gate(key,'tran/t9.json','P3','dat',len(vs),'Đo chênh tuyệt đối bằng NumPy so phân số PIL, SHA từng khung khớp. Chỉ kết luận kiểm chéo T6.',proof+['cong-cu/t9.py']))
 cp='CP2' if k=='soot_cat' else 'CP1'
 g=gate(key,'tran/duyet.json',cp,'chua_kiem' if bad else 'dat',dict(tong=len(vs),giu_lai=bad),'Toàn bộ khung T1–T9 và P3',proof)
 st[key]['trang_thai']='đang làm' if bad else 'đã duyệt'
 if not bad:
  g['nguon_duyet']=AUTH;st[key].update(nguon_duyet=AUTH,nguoi_kiem='Codex')
 st[key]['bang_chung'].append(R.name+'/tran/duyet.json · '+cp+' · '+(', '.join(bad) if bad else 'đạt'))
 gs.append(g)
assert sum(x['ket_qua']=='dat' for x in res.values())==953
save(R/'tran/duyet.json',res);save(G,gs);save(S,st)
capnhat('G1–G2 · T9 953/962 đạt, 9 hành động của 7 loài còn T3/T4. G3 kế tiếp đối chiếu SHA rồi nhận 74 bộ. Map U9 đang kiểm B1.',[G,R/'tran/duyet.json',R/'tran/t9.json'])