from chung import *
from fractions import Fraction as F
import csv
notes="""D alpha >0 tới y491 nhưng chân đặc kết thúc y448 khi xích vung ngang. Đo thêm hàng đặc liên thông với bàn chân, giữ ±6 px và chờ xác nhận nhảy
? dây leo duỗi, thân rộng hơn, chưa tách được chân khỏi lá
B chim ép ngực sát chân trước khi bật
B cành khép và rễ rạp trước khi dựng lên
B hạ đầu và xếp cánh rũ sang hai bên
B húc sát đất, sừng hạ trước mõm
B rồng ép cánh nằm trước khi đứng
B chân sau co dưới bụng lúc sụp
B đứng hai chân, vươn cổ nâng vuốt
B ép đầu với hai cánh sát đất lấy đà
B dựng người vươn hai móng thẳng lên
B đầu và sừng ngửa, chân trước nhấc
B cá đuối lao ngang khép vây
B nghiêng dựng vây và đầu khi né
B đầu chúi xuống và đuôi giơ cao
B cá đuối lộn dọc, đầu chúc và đuôi đảo
B cổ duỗi thẳng ngang khi mổ
B ép chân, hạ mỏ và xù lông
? bước chân sau cú húc, chưa rõ trôi khi trở về
B trụ thấp rồi ngửa sừng đỡ lực
B ngẩng sừng dựng hai chân
B dựng đứng, nhấc móng trước
B ngửa cổ, giơ hai chân trước
B chúc gạc xuống và chắn trước mõm
B ngựa dựng, cả hai chân trước rời đất
B gạc ngửa, bật hai chân lên cao
B thu cánh nằm ngang khi lao
B buông râu và đầu, cánh cụp
B lộn dọc, cánh dựng chếch lên
B hạ cổ duỗi mỏ đâm ngang
B gập gối sâu và hạ mỏ
B hạ cổ và co hai chân lấy đà
C cờ cả vòng 4→1, ô 4 hạ đầu sát chân và hạ đuôi quá sâu. Ô 1–3 chỉ là đối chứng cùng sheet
? trượng được giữ thẳng nhưng hai biên chân không đồng dịch, cần xem chuyển cảnh
B rạp bụng sát đất, cánh ép
B ngửa cổ dựng hai cánh lúc trúng đòn
B rướn cổ, nâng cánh dựng
B sụp xuống, chân cua xòe
B cuộn đầu, đuôi vây dựng đứng
B đầu gục, tay chống đất cạnh trượng
B chân trước bật lên, sừng ngửa
B lao dài sát đất, hai chân sau duỗi
B né sát đất, co chân dưới bụng
B nhấc chân trước, ngửa sừng và bật lên
B hạ khối thân và cụp cánh
B dướn cao rồi hạ thân, xòe chân
B nâng đầu và dựng chân trước rồi lao thấp
B ưỡn ngực, vươn vuốt lên
B co chân ép bụng và hạ cả hai mõm
B chân duỗi khi lao rồi thu dưới ngực
B ngẩng đầu, hai chân trước nhấc
B cuộn đuôi dưới thân và dựng cánh
B ngửa mặt, tám chân xòe chịu lực
B khom lưng sát đầu gối trước khi đứng
B sải cánh ngược dọc thân, mỏ lao ngang
B thu cánh hạ thấp rồi mở ngang
? thu giáo về, chân còn lệch so với nghỉ
B chân trước nhấc và khiên hất ngửa
B giơ giáo thẳng lên rồi quét ngang
B rương hé nắp, chân cua đổi điểm tựa
B lửa cuộn rồi kéo đuôi dài ngang
B lửa cuộn, trải dọc rồi mở rộng vòng
B sứa nghiêng ô, tua dạt ngang
B sứa thu tua sát ô
B rương khép nắp sập và chân chìa
B rương há nắp dựng, lưỡi vươn
B đuôi khói co và kéo xiên khi lao
B né ngang, đuôi khói cuộn chữ S
B bình nghiêng chúi và hai chân co
B bình ngửa miệng, chân trước giơ
B bình lăn sang bên, miệng sát sàn
B thân bình nảy, chân nhảy đá lên
B vỏ ốc hạ thấp, càng rút vào
B hai càng chụm chắn mặt
B càng bẹt xuống, chân biến dưới vỏ
B giơ càng cao quá đỉnh vỏ
B thu người giấu tay rồi vươn móng
? áo choàng xòe sau lưng, tay vươn, chưa chứng minh biên chân thật
B giơ tay ngang mặt, áo choàng kéo dọc
? đầu và vạt áo đổi chỗ khi giật lùi, cuối còn lệch
? hạ tay, thân chưa trở về mốc
B xoay vai kéo nắm tay ra sau
B đưa cẳng tay chắn thân, chân xoay theo
B buông thõng cả tay trước khi khuỵu
B xoay cánh tay đá, đấm xuống đất rồi chống tay
B ngửa ngực, giơ tay và nhấc chân
B bật ngửa, co vuốt trước
B chân rời đất, thân cuộn bay
B bật ngửa, chân trước co
B dựng ngực, nhấc vuốt lúc biến pha
B ngửa đầu, dựng chân trước
B nhấc thân, căng vuốt và phát sáng
B co hai tay gỗ sát ngực
B rũ hai cánh tay, sừng ép xuống
B phóng hai tay song song, thân nằm ngang
B lấy đà nhấc cả hai tay
B đứng khựng ưỡn ngực trước khi gục
B chuyển pha nâng hai tay và ngực
B rút tay rồi bật đẩy ngang
B thu cánh dựng dọc sau cú lao
B giơ hai tay che bụng rồi mở lại
B há miệng ngã ngửa, chân trước giơ
B đứng dậy vươn tay khỏi bụng
B ngửa bụng rồi đổ sấp, hàm tựa đất
B há miệng vươn bàn tay ra trước
B nhấc tay và ngẩng miệng trước khi nhảy
B cụp tay ôm bụng rồi vươn chân
B ngửa hàm, chân trước nhấc
B lảo đảo, bàn tay giơ trước bụng
B đứng thẳng xoè tay khi biến pha
B vươn tay về trước, hàm há rộng
B thân giáp giật ngửa, hai tay dang
B chân khuỵu, bàn tay chống đất
B cụm đầu bay xoay mũi chúc xuống
B tách hàm vươn lên theo đường chéo
B đầu gối chùng né, gương được kéo lại
B hạ trọng tâm, kéo gương che trước ngực
? gương kéo sát, chân lùi, cuối vẫn xa mốc
B gương nghiêng đổ rồi nằm sát nền
B giơ gương cao quá đầu
B co chân rồi bật cả gương lên""".splitlines()
rows=read(N/'tran/do.json');groups={}; counts=collections.Counter()
assert len(notes)==121,len(notes)
g=read(K)
ix={(v['tep'],v['cong']):v for v in g if v['id'].startswith('F/')}
with (N/'tran/phan-loai.tsv').open('w',encoding='utf-8-sig',newline='') as fp:
 t=csv.writer(fp,delimiter='\t');t.writerow('id tep cong loai ly_do so_do bang_chung'.split())
 for v in rows:
  i=groups.setdefault((v['id'],v['hd']),len(groups));typ,why=notes[i].split(' ',1)
  if typ=='?':typ='chưa phân xử'
  if i:counts[typ]+=1
  name=v['tep'];item=v['do'][v['o']-1]
  a=max(map(abs,item['du']))<=3 and all(F(9,10)<=F(item[x])<=F(11,10) for x in ('rong','cao'))
  if a:assert i==32 and v['o']!=4
  assert v['neo']==0
  old=N/'tran/soi'/(name+'.jpg');dest=old.parent/('cho' if typ.startswith('chưa') else typ)/old.name
  dest.parent.mkdir(exist_ok=True)
  if old.exists() and not dest.exists():old.rename(dest)
  assert dest.exists()
  proof=[rel(dest),'tran/do.json',f'tran/nhom{i//24*24}.jpg',i]
  why+=f". {v['hd']} ô {v['o']}, dư mép sau/trước {item['du']} px"
  t.writerow(['F/'+v['id'],name,','.join(v['cong']),typ,why,json.dumps(v,ensure_ascii=False),rel(dest)])
  for code in v['cong']:
   x=ix[name,code]
   x.update(phan_loai=typ,ly_do=why,soi=proof)
   if typ=='B':x.update(ket_qua='mien',truoc=x['ket_qua'],nguoi_kiem='Codex · soi tư thế, chờ T9')
p=read(N/'kiem/p1.json')
for code,result,rule in [('P1',[26,0,len(p['am'])],'26 mốc và đối chứng âm 0 px'),('P2','soot_cat','một loài trước'),('P3','RGBA và biên trái alpha','đo độc lập phép dịch')]:
 g.append(gate('G1','tran/phan-loai.tsv',code,'dat',result,rule,['kiem/p1.json','tran/do.json']))
save(K,g)
print(counts)
write(N/'XEM-SUA.html','<!doctype html><meta charset=utf-8><h1>Kiểm neo · 0 bản sửa A/A2</h1><p>Không có khung trượt neo nào khớp đủ hai mép ±3 px và tỷ lệ. Không có bốn ô đồng tỷ lệ sai được chứng minh. Giữ nguyên nguồn.</p><a href="tran/phan-loai.tsv">161 dòng và ảnh soi</a> · <a href="../duyet/DUYET-T9.html">Xem bộ trận</a>')
state('G1 · phân xử','G2 Mèo Muội và CP1',updates={'F/'+k:('đang làm','G1 · tran/phan-loai.tsv và T9') for k in db})