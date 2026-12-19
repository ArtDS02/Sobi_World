from pathlib import Path
import sys, re, hashlib, json, os
M=Path(__file__).resolve().parent
sys.path.insert(0,str(M.parents[1]/"dot-codex-20261219-02/cong-cu"))
from lot import *
P=H/'dot-codex-20261219-04'
docs=Path('docs/maps/MAP_2D_LESSONS.md').resolve()
def lesson(row):
 raw=docs.read_bytes()
 nl='\r\n' if b'\r\n' in raw else '\n'
 sep=(nl*2+'## 6b.').encode()
 assert raw.count(sep)==1
 if row.encode() not in raw:docs.write_bytes(raw.replace(sep,(nl+row).encode()+sep))
G=M/'cong-kiem.json'
def add(key,p,tag,res,meas,req,proof,**kwargs):
 g=read(G) if G.exists() else []
 row=gate(key,pathstr(p),tag,res,meas,req,[pathstr(t) for t in proof],'Codex')
 row.update(kwargs)
 g=[x for x in g if not(x['id']==key and x['tep']==row['tep'] and x['cong']==tag)]
 g.append(row);save(G,g)
def pathstr(p):
 p=Path(p).resolve()
 return rel(p,M) if p.drive==M.drive else p.as_posix()
def getpath(p):return M/Path(p)
