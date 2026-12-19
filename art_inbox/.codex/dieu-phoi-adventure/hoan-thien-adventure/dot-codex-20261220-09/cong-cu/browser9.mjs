import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../',import.meta.url));
const user = mkdtempSync(join(tmpdir(), 'adv-browser09-'));
process.env.UNIN_USER_DATA = user;
const server = await createServer({ envDir:false,cacheDir:join(root,'kiem/browser-cache'),server:{port:5197,host:'localhost',strictPort:true,watch:null,open:false} });
try {
  await server.listen();
  const args = ['node_modules/tsx/dist/cli.mjs',join(root,'cong-cu/map2dDeep9.ts'),'--gpu','--out',join(root,'kiem','browser-'+process.env.ANIM_GPU),'--userData',user,'--steps',process.argv[2]||'perf,perf,perf,perf,perf,water,fall,state'];
  const child = spawn(process.execPath,args,{ stdio:'inherit' });
  process.exitCode = await new Promise(r => child.once('exit', v=>r(v??1)));
} finally { await server.close(); }
