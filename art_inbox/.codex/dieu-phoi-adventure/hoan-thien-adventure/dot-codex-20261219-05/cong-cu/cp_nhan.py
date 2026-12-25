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
from commit5 import publish
k='dark_lamp_knight';q=R/'tran';current=q/k/'sacrifice-2';orig=folder(k)
assert '2899 passed' in (R/'kiem/check-nhan5.log').read_text('utf8')
files=[S,L,T,G,R/'kiem/check-nhan5.log',q/'duyet.json',q/'thu-nhan.json',q/'chan-thay-te.png',orig/'ho-so-khung.json']
files.extend(orig/'cat'/e['tep'] for e in read(current/'da-nhan.json')['doi'])
files.extend(q.glob('master-*.*'))
files.extend((R/'cong-cu').glob('*.py'))
files.extend(v for d1 in [current,q/'luu-tru-goc/08'/k] for v in d1.rglob('*') if v.is_file())
publish(files,'art(adventure): nhận động tác hi sinh Kỵ Sĩ và đối chiếu 1.312 điểm phát','--commit' in sys.argv)