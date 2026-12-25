from chung_u9 import *
notes=[
(270,204,'Đất dốc trên trái thành cam và ô liu, mép sân cắt thẳng. Cả hai rạch nham liền.'),
(95,408,'Túi đất tây tách biệt lộ hình vuông bo, vân đá và lớp đất lặp xiên. Hai rạch nham liền.'),
(98,404,'Khối bo ở giữa trái vẫn rõ. Cả đá và sàn cùng vân xiên. Hai rạch nham liền.'),
(346,114,'Màu cam và xanh có hình ký hiệu còn ở đoạn dốc bắc, trái màu cát ấm phần giữa.'),
(1391,100,'Túi cát vuông bo phía bắc. Góc tây bắc còn dải màu cam và xanh, cát còn lại đọc rõ.'),
(1398,105,'Màu cát ấm phù hợp nhưng túi cát góc đông bắc vuông bo và sân rộng có vân xiên lặp cả vùng.'),
(502,800,'Túi cát nam vuông bo. Lối tây bắc bị thay một phần bằng đá, chênh màu cát thành vệt ranh cứng.'),
(514,824,'Khối cát bo dưới trái, vân xiên khắp cát và nước. Màu cát ấm phù hợp.'),
(516,824,'Cát ấm, thấy đường và hõm, nhưng sân cát và nước có vân đồng hướng. Khối bo ở túi phía nam.'),
(510,822,'Cát ấm, có hõm phía nam. Lặp vân xiên trên cát, nước lấn vào bờ đá đông bắc, túi nam bo vuông.'),
(208,192,'Hai vách song song ở tây bắc cắt thành trụ chữ nhật, nền đá có vân chéo lặp.'),
(1415,445,'Cát sáng tách được nước, nhưng mảng xám bên phải hình chữ nhật bo, ở giữa hồ cũng lộ khối vuông.'),
(586,779,'Túi đất chữ nhật kéo dài ở tây nam, nham trên có vai vuông rõ.'),
(1508,110,'Ô đất tách biệt góc đông bắc có bốn cạnh thẳng bo góc, đường chính và mùn còn phân biệt được.'),
(850,87,'Mảng đất vuông bo sát bắc, trục giữa có viền đất hai màu cắt thẳng.'),
(738,352,'Khe tối hai mép thẳng song song gần hết chiều cao, các sân chia khối bo. Giữ bản theo lệnh chủ.')]
out=[]
for i,(x,y,note) in enumerate(notes,1):
 root=M/'cu'/str(i);e=read(root/'so.json');key='B/'+e['ten'] if i<16 else 'C/thung_khong_ngu'
 p=getpath(e['tep']);assert sha(p)==e['sha']
 u,v=e['luoi'];sx,sy=e['co']
 e.update(nhan_xet=note,px=[x,y],o=[x*u/sx,y*v/sy],B3a='truot',B3b='chua_kiem')
 proof=[root/f for f in ('so.json','toi.jpg','sang.jpg','xam.jpg')]
 add(key,p,'B3a','truot',e,'Bổ sung 1 · B3a · không khối bo, biên thẳng, màu ký hiệu hay vân lặp',proof)
 add(key,p,'B3b','chua_kiem','Dừng từ B3a, chưa chọn tranh lập hồ sơ cảnh','Lưới chơi thật theo B3b',proof)
 out.append(e)
save(M/'cham-cu.json',out)
print(len(out))
