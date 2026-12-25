import shutil,os,subprocess,sys
from pathlib import Path
D=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(D.parent/'dot-codex-20261219-08/cong-cu'))
from so8 import *
v=Path(os.environ['TEMP'])/'sobi-adv23-ci-a1cfe15a'
phase=sys.argv[1];out=R/'git';snap=out/(phase+'-dry.json')
dry=read(snap);assert git('rev-parse','HEAD')==dry['commit']
p=set(git('ls-files').splitlines())|set(dry['files'])
outside=set(git('diff','--name-only','HEAD').splitlines())-set(dry['files'])
for x in p:
 f=Path(x)
 if f.parts[0] in ('asset','public','art_inbox','build','.claude') or not f.is_file():continue
 dest=v/f
 if x in outside:
  dest.parent.mkdir(parents=True,exist_ok=True)
  dest.write_bytes(subprocess.check_output(['git','show','HEAD:'+x]))
  continue
 if dest.exists() and dest.stat().st_mtime_ns==f.stat().st_mtime_ns:continue
 dest.parent.mkdir(parents=True,exist_ok=True)
 if x.startswith(('docs/ADVENTURE_STORY','docs/PROGRESS','docs/ASSET_TODO','docs/THIRD_PARTY')):dest.write_bytes(subprocess.check_output(['git','show','HEAD:'+x]))
 else:shutil.copy2(f,dest)
with (out/(phase+'-check.txt')).open('wb') as f:
 result=subprocess.run(['npm.cmd','run','check'],cwd=v,stdout=f,stderr=subprocess.STDOUT)
save(out/(phase+'-check.json'),dict(dry=sha(snap),exit=result.returncode))
print((out/(phase+'-check.txt')).read_text('utf8',errors='replace')[-1000:])
sys.exit(result.returncode)
