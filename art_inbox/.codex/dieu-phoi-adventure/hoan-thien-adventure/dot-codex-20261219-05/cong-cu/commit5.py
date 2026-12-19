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
def publish(paths,title,do=False):
 assert git('branch','--show-current')=='ui-popup-standard' and not git('diff','--cached','--no-renames','--name-only')
 names=sorted({rel(Path(x).resolve(),Path.cwd()) for x in paths})
 moved={x for x in git('ls-files','public/assets/props/adventure/battle').splitlines() if not Path(x).exists() and Path(x.replace('props/adventure/battle/','props/combat/adventure/')).is_file()}
 assert all((Path(x).is_file() or x in moved) and not x.startswith('../') and x!='-1.json' for x in names)
 data=('\0'.join(names)+'\0').encode()
 def run(*args):
  v=subprocess.run(['git','--literal-pathspecs',*args,'--pathspec-from-file=-','--pathspec-file-nul'],input=data,capture_output=True)
  if v.returncode:raise RuntimeError(v.stderr.decode('utf8','replace')[-2000:])
  return v.stdout.decode('utf8')
 dry=run('add','--dry-run','-f')
 files=[x.split("'",2)[1] for x in dry.splitlines()]
 assert set(files)<=set(names) and files
 print(len(files),'tệp',collections.Counter(str(Path(x).parent).split(R.name)[-1] for x in files).most_common(12))
 if not do:
  print([Path(x).name for x in files if Path(x).suffix not in ['.png','.jpg']][:70]);return
 run('add','-f')
 staged=git('diff','--cached','--no-renames','--name-only').splitlines()
 assert sorted(files)==sorted(staged)
 print(run('commit','--only','-m',title).splitlines()[:2])