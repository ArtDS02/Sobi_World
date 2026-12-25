# Independent of the warm-up profiler. Keep each completed run, including all failures.
import os,json,subprocess,sys
from pathlib import Path
p=Path(__file__).resolve().parent
root=p.parent
def run(*args):
    subprocess.run(args,check=True)
def ready(path):
    if not path.is_file():return False
    old=root/'145d94a9'/path.name
    if old.is_file() and old.read_bytes()==path.read_bytes():return False
    x=json.loads(path.read_text(encoding='utf8'))
    return len(x['rows'])==41 and sum(len(m['rows'][0]) for m in x['rows'])==1347
os.environ.update(GC14='0',ANIM_GPU='high')
for i in range(1,6):
    for mode in ('browser','electron'):
        out=root/f'frames-{mode}-high-{i}.json'
        if ready(out):continue
        print('start',mode,i,flush=True)
        run('node',str(p/'fps17.mjs'),mode,str(i))
        assert ready(out)
os.environ.update(M2D_TRACE='1')
for mode in ('browser','electron'):
    run('node',str(p/'trace17.mjs'),mode)
run('node',str(p/'trace17.mjs'),'browser','interrupted')
run('node',str(p/'cycles17.mjs'))
run('node',str(p/'memory17.mjs'),'final')
for mode in ('electron','browser'):
    out=root/f'profile-{mode}-high-final.json'
    if ready(out) and sum(b['count'] for b in json.loads(out.read_text(encoding='utf8'))['blocks'])==35022:continue
    run(sys.executable,str(p/'profile.py'),'final',mode)
run(sys.executable,str(p/'diagnose.py'))
run('node',str(p/'continuous.mjs'),'electron')
