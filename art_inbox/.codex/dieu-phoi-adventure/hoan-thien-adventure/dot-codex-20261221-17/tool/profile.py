import subprocess,sys
from pathlib import Path
p=Path(__file__).resolve().parent
for mode in sys.argv[2:] or ['browser','electron']:
 with (p.parent/('gpu-'+mode+'-'+sys.argv[1]+'.csv')).open('wb') as f:
  proc=subprocess.Popen(['nvidia-smi','--query-gpu=timestamp,utilization.gpu,memory.used,clocks.gr,power.draw,temperature.gpu','--format=csv,nounits','-lms','500'],stdout=f)
  try:subprocess.run(['node',str(p/'profile.mjs'),mode,sys.argv[1]],check=True)
  finally:proc.terminate();proc.wait()
