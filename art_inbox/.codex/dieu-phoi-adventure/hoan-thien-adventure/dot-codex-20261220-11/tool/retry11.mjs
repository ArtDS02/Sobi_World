// Preserve all ten raw sessions. Recheck the whole map in a fresh process if a walk stalled or hit a portal.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const dir=fileURLToPath(new URL('../',import.meta.url));
const bad = row => row.rows[0].some(t=>t[4]===0 || t[4]>120);
const ledger=[];
for(const mode of ['browser','electron']){
  for(let i=1;i<=5;i++){
    const original=JSON.parse(readFileSync(dir+'points-'+mode+'-high-'+i+'.json'));
    if(original.rows.length!==41)throw Error('incomplete '+mode+i);
    const need=original.rows.filter(bad).map(row=>row.id);
    if(!need.length)continue;
    const file='points-'+mode+'-high-retry-'+i+'.json';
    execFileSync(process.execPath,[dir+'tool/fps11.mjs',mode,'retry-'+i,...need],{stdio:'inherit',env:{...process.env,ANIM_GPU:'high'}});
    const retried=JSON.parse(readFileSync(dir+file));
    ledger.push({mode,i,file,need,failed:retried.rows.filter(bad).map(row=>row.id)});
  }
}
writeFileSync(dir+'retry.json',JSON.stringify(ledger));
