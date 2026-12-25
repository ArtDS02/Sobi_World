import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../',import.meta.url));
const user = mkdtempSync(join(tmpdir(), 'adv-browser09-'));
process.env.UNIN_USER_DATA = user;
const low=process.env.ANIM_GPU==="low";
const server = await createServer({ envDir:false,cacheDir:join(root,low?'kiem/browser-cache-low':'kiem/browser-cache2'),server:{port:low?5195:5198,hmr:false,host:'localhost',strictPort:true,watch:null,open:false} });
try {
  await server.listen();
  const args = ['node_modules/tsx/dist/cli.mjs',join(root,'cong-cu/map2dDeep9.ts'),'--base',low?'http://localhost:5195/?dev&m2d':'http://localhost:5198/?dev&m2d','--gpu','--out',join(root,'kiem','browser-'+process.env.ANIM_GPU),'--userData',user,'--steps',process.argv[2]||'perf,perf,perf,perf,perf,water,fall,state'];
  const child = spawn(process.execPath,args,{ stdio:'inherit' });
  process.exitCode = await new Promise(r => child.once('exit', v=>r(v??1)));
} finally { await server.close(); }
