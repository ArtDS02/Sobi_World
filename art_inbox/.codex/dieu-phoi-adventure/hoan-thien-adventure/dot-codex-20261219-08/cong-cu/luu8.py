import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-06').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
R=H/'dot-codex-20261219-06';B=H/'dot-codex-20261219-05';G=R/'kiem/cong-kiem.json'
Q=R;R=H/'dot-codex-20261219-07';G=R/'kiem/cong-kiem.json'
sys.path.insert(0,str(R/'cong-cu'))
V=R;R=H/'dot-codex-20261219-08';G=R/'kiem/cong-kiem.json';sys.path.insert(0,str(R/'cong-cu'))
I=R/'danh-muc.json';P8=d/'PROMPT-CODEX-HOAN-THIEN-TOAN-BO.txt'
from so8 import *
def selected_A():
 files=[S,L,T,G,I,R/'kiem/moc.json',Path('docs/maps/MAP_2D_LESSONS.md')]
 for folder,pattern in [('cong-cu','*.py'),('kiem','*.json'),('kiem','cat-*.jpg'),('kiem','cap-*.jpg'),('xuat','**/ho-so*.json'),('xuat','**/tach/*.png'),('xuat','**/xuat.json')]:
  files+=list((R/folder).glob(pattern))
 for v in read(L).values():
  for record in v.get('toan_bo',[]):
   p=Path(record['prompt']);assert sha(p)==record['sha']
   files.append(p)
 for k,v in read(I).items():
  if v['nguon']=='mới':
   if k.startswith('B/'):files.extend([R/'anh'/k/'so.json',Path(v['file'])])
   else:files.append(Path(v['xuat']))
 return sorted(set(ref(f.resolve()) for f in files))
def check_index():
 assert git('branch','--show-current')=='ui-popup-standard'
 assert not git('diff','--cached','--name-only')
 if sys.argv[1]=='A':assert git('rev-parse','HEAD').startswith('93111487')
def run(names,*args):
 data=('\0'.join(names)+'\0').encode()
 v=subprocess.run(['git','-c','core.quotePath=false','--literal-pathspecs',*args,'--pathspec-from-file=-','--pathspec-file-nul'],input=data,capture_output=True)
 if v.returncode:raise RuntimeError(v.stderr.decode('utf8','replace')[-1500:])
 return v.stdout.decode('utf8')
def main(phase,mode='dry'):
 verify();check_index()
 out=R/'git';out.mkdir(exist_ok=True)
 if phase=='A':names=selected_A();msg='art(adventure): hoàn thiện nguồn nền, vật, dáng map và ký hiệu hệ'
 else:
  cfg=read(out/(phase+'.json'));msg=cfg['msg'];names=sorted(set(cfg['files']))
  assert git('rev-parse','HEAD')==cfg['base']
 assert all(re.fullmatch('[a-zA-Z0-9_./-]+',x) and '..' not in x and not x.startswith(('/', 'src/areas/aquarium/','-')) and Path(x).is_file() and Path(x).resolve().is_relative_to(Path.cwd()) for x in names)
 dry=run(names,'add','--dry-run','-f')
 assert all(x.startswith("add '") for x in dry.splitlines())
 files=[x.split("'")[1] for x in dry.splitlines()]
 assert set(files)<=set(names) and files
 snap=out/(phase+'-dry.json')
 state=dict(commit=git('rev-parse','HEAD'),files={f:sha(Path(f)) for f in files})
 print('Số tệp',len(files),'MiB',round(sum(Path(f).stat().st_size for f in files)/1048576,2))
 print([x for x in files if R.name not in x][:42])
 print(collections.Counter((x.split(R.name+'/')[1].split('/')[0],Path(x).suffix) for x in files if R.name in x))
 if mode=='dry':save(snap,state);return
 assert mode=='commit' and state==read(snap)
 assert read(out/(phase+'-check.json'))=={'dry':sha(snap),'exit':0}
 check_index();run(files,'add','-f')
 assert sorted(git('diff','--cached','--name-only').splitlines())==sorted(files)
 print(run(files,'commit','--only','-m',msg).splitlines()[:2])
 print(git('rev-parse','HEAD'))
if __name__=='__main__':main(*sys.argv[1:])
