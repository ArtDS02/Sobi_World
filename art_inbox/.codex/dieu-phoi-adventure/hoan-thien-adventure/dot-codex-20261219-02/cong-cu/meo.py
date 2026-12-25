from chung import *
k='F/soot_cat';root=folder('soot_cat')
t=(root/'prompt-da-dung.txt').read_text('utf-8-sig').splitlines();j=next(i for i,x in enumerate(t) if x.startswith('soot_cat_corr_idle_sheet.png |'))
refs=[Path(x) for x in t[j].split(' | ')[1:]]
change='Make the exhale in frame 4 slight, with the open-eyed head almost back to frame 1, ears up, all three tails almost back to frame 1. No deep crouch.'
prompt='\n'.join(t[j+1:j+4]).split('Make the exhale')[0]+change
log=read(L);a=log[k];assert a['luot']['corr_idle_sheet']==2 and not a['moi']
dest=N/'tran/soot_cat/goc/soot_cat_corr_idle_sheet-3.png'
dest.parent.mkdir(parents=True,exist_ok=True)
write(N/'BRIEF.md',f"""# G2 · Mèo Muội · F/soot_cat · idle 1–4
Một sheet 2×2 cần 1 lượt (lần 3/3). Ô 4 ép đầu xuống chân, 4→1 giật, cờ T6 trên bốn ô. Không sửa ba ô đối chứng bằng tay. Xem [idle_1]({rel(root/'cat/soot_cat_corr_idle_1.png')}) và [MASTER]({rel(refs[0])}).
Đầu ra {rel(dest)}. Ảnh 1 nhận diện, 2 nhịp, 3 nét. Chỉ thay nhịp thở ra ô 4.
T1 hồ sơ 512² RGBA, T2 mép 2 px và lề ≥4, T3 neo 6%, T4 y492 ±6, T5 chiều cao 0,72–1,35, T6 4→1 ≤1,3 lần trung bình và mỗi bước ≥1, T7 không điểm phát idle, T8 mảng phẳng và viền trên đỏ/sáng. T9 chủ xem 8 và 4 fps ≥3 vòng. Giữ bản nhận diện và kiểm đủ ba đuôi, bốn chân, chớp ô 3.
## Prompt
{prompt}
""")
write(N/'tran/soot_cat/prompt.txt',prompt)
a['moi'].append(dict(id=k,sheet='corr_idle_sheet',lan=3,brief=rel(N/'BRIEF.md',H),nguon={str(x):sha(x) for x in refs},doi=change,tep=rel(dest,H),ket_qua='đã dành lượt, không gửi lặp'))
a['luot']['corr_idle_sheet']=3;a['con_tung_anh']['corr_idle_sheet']=0;save(L,log)
state('G2 · đã ghi trước lượt 3/3 Mèo Muội','Kiểm đầu ra, không gửi lại. CP1 và G4 song song')
