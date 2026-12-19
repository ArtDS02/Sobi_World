from chung import *
from urllib.parse import unquote
def asset(path):return Path(unquote(path[8:])) if path.startswith('file:///') else J/path
def page(key,title,desc,data):
 hashes={}
 for row in data:
  for path in row.get('frames',[])+row.get('alt',[])+[v for _,v in row.get('pics',[])]:
   assert (asset(path)).is_file(),path
   hashes[path]=sha(asset(path))
 assert len(set(x['id'] for x in data))==len(data)
 raw=json.dumps(data,ensure_ascii=False,separators=(',',':'))
 digest=hashlib.sha256((raw+json.dumps(hashes,sort_keys=True)).encode()).hexdigest()
 save(N/'kiem'/(key+'-goi.json'),dict(version=digest,hashes=hashes,items=data))
 t=(N/'cong-cu/duyet.html').read_text('utf8')
 for pat,val in [('TITLE',title),('KEY',key),('HASH',digest),('DESC',desc),('DATA',raw)]:t=t.replace('@'+pat,val)
 write(J/('DUYET-'+key.upper()+'.html'),t)
 print(key,len(data),len(hashes),digest)
def frames_page():
 pri='umbra_vessel rooted_colossus blind_stormbird sleepless_moth lamp_eater guard_hollow_armor guard_one_voice guard_crooked_mirror'.split()
 z=read(n/'tran/neo.json')
 out=[]
 for k in db:
  for act in sorted(set(v['hanh_dong'] for v in z[k].values()),key=lambda a:(a.split('_')[-1]!='idle',a)):
   rows=sorted((v for v in z[k].values() if v['hanh_dong']==act),key=lambda v:v['o'])
   assert len(rows)==4
   priority=pri.index(k) if k in pri else 8 if k=='soot_cat' and act=='idle' else 9 if k=='bell_angler' and act=='victory' else 10
   desc=('D0'+str(priority+2)+' · ' if priority<8 else '')+l['F/'+k]['ten']+' · '+act+' · '+k
   entry=dict(id=k+'/'+act,title=desc,frames=[rel(folder(k)/'cat'/v['file'],J) for v in rows],size=rows[0]['shape'][1],y=rows[0]['chan'][1],rank=priority)
   blocked=[x for x in read_flags if x['id']==k and x['hd']==act]
   if blocked:entry['desc']='Kiểm kỹ ô '+', '.join(str(x['o']) for x in blocked)+' · '+', '.join(sorted(set(code for x in blocked for code in x['cong'])))
   if priority==8:entry.update(alt=[rel(N/'tran/soot_cat/cat'/v['file'],J) for v in rows],desc='CP2 · kết luận cho bản mới bên phải. So chân, đuôi, chớp ô 3 và chuyển 4 → 1.')
   out.append(entry)
 out.sort(key=lambda x:x['rank'])
 assert len(out)==962 and out[137]['id']=='soot_cat/idle'
 page('t9','CP1 + CP2 · Bộ trận','81 bộ · 962 hành động. Nhóm ưu tiên 1–139 khoảng 16–22 phút. Toàn bộ khoảng 110–145 phút, có thể chia phiên. Kết luận T9 chỉ xét chuyển động.',out)
 paths=(n/'tran/cach-ly.txt').read_text('utf-8-sig').splitlines()
 assert len(set(paths))==356 and all(Path(p).exists() for p in paths)
 page('cach-ly','CP1 · Ngoài hồ sơ','Khoảng 3–5 phút. Đạt xác nhận cách ly cả danh sách. Nếu có ngoại lệ, chọn Lỗi và ghi đường dẫn cần xem.',[dict(id='cach-ly',title='Giữ ngoài tích hợp 356 tệp',paths=paths)])
if __name__=='__main__':
 read_flags=read(N/'tran/do.json');frames_page()
 state('CP1 + CP2 · đã dựng trang','Thử trang và chuẩn bị gói map','T9 và cách ly',{'F/'+k:('chờ duyệt','duyet/DUYET-T9.html · F/'+k) for k in db})