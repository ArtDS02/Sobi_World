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
def book(k,act,turn,reason,change):
 key='F/'+k;sheet='corr_'+act+'_sheet'
 log=read(L);item=log[key];st=read(S);gs=read(G)
 assert item['luot'][sheet]==turn-1 and 1<=turn<=3 and item['con_tung_anh'][sheet]==4-turn
 assert st[key]['trang_thai']=='đang làm' and not l[key]['chu_duyet']
 assert k in ['dark_lamp_knight','shadow_priest']
 assert git('branch','--show-current')=='ui-popup-standard' and git('-C',str(w),'status','--porcelain')==''
 assert any(v['id']==key and v['cong']=='T3' and v['ket_qua']=='truot' and v['so_do']['pha']==act for v in gs)
 doc=(folder(k)/'prompt-da-dung.txt').read_text('utf-8-sig').splitlines()
 j=next(i for i,t in enumerate(doc) if t.startswith(k+'_'+sheet+'.png |'))
 refs=[Path(x).resolve() for x in doc[j].split(' | ')[1:]];assert len(refs)==3
 assert sha(refs[0])==l['H/'+k]['sha256']
 prev=next((e for e in reversed(item['moi']) if e['sheet']==sheet),None)
 if prev:
  assert prev['ket_qua']=='truot'
  previous=(H/prev['prompt']).read_text('utf8')
 else:
  previous='\n'.join(doc[j+1:j+4]) if k=='dark_lamp_knight' else doc[j+1+(turn-2)*2]
 assert 'FACING RIGHT' in previous and 'C8C8C8' in previous
 prompt=previous+' '+change
 dest=R/'tran'/k/(act+'-'+str(turn))
 dest.mkdir(parents=True,exist_ok=False)
 name=dest/(k+'_'+sheet+'-'+str(turn)+'.png')
 write(dest/'prompt.txt',prompt)
 write(dest/'BRIEF.md',f"""# {key} · {sheet} · lượt {turn}/3
Loại C. {reason} Xem [hai nền](../../chan-0.jpg), [nền sáng](../../chan-1.jpg), [tọa độ](../../chan.json) và [nghỉ]({rel(folder(k)/'cat'/(k+'_corr_idle_1.png'),dest)}).
1 sheet 2×2, 1 lượt. {name.name}. [Nhận diện]({rel(refs[0],dest)}), [nhịp]({rel(refs[1],dest)}), [nét]({rel(refs[2],dest)}). Giữ thiết kế gốc, không chữ. Chỉ đổi một điểm.
{change}
T1 RGBA 512², T2 lề ≥4, T3 6% cùng dấu, T4 chân y492 ±6, T5 cao 0,72–1,35, T6 các bước ≥1, T7 trong khung ≤6% cạnh, T8 viền và nền trên hai màu. T9 dải 4 ô và onion, ba điều theo bổ sung, kiểm chéo P3.
## Prompt
{prompt}
""")
 entry=dict(id=key,sheet=sheet,lan=turn,brief=rel(dest/'BRIEF.md',H),prompt=rel(dest/'prompt.txt',H),nguon={x.as_posix():sha(x) for x in refs},doi=change,tep=rel(name,H),ket_qua='đã ghi trước, không gửi lại')
 item['moi'].append(entry);item['luot'][sheet]=turn;item['con_tung_anh'][sheet]=3-turn
 gs.append(gate(key,rel(dest/'BRIEF.md',R),'G2-brief','dat',reason,'C · không thể căn toàn bộ bằng dịch nguyên pixel, kiểm số lượt và nguồn',[rel(dest/'prompt.txt',R),'tran/chan.json','tran/chan-0.jpg','tran/chan-1.jpg']))
 st[key]['bang_chung'].append(entry['brief'])
 save(G,gs);save(S,st);save(L,log)
 capnhat('Dừng nhánh map B4 · Chân Núi U9 3/3 trượt B3a vì vân xiên lặp cả ba lần. Bãi 0, Vịnh 0. M5 0/3, chưa mở B3b hay lô map. G3 · 84863339 Rêu Con. Đang kiểm gói chinh. G2 '+key+' '+sheet+' đã ghi trước lượt '+str(turn)+'/3. Không gửi lại nếu chưa đối chiếu đầu ra.')
 print(name,sha(L))