import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../',import.meta.url));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-gpu','--disable-gpu-vsync','--disable-frame-rate-limit','--use-angle=d3d11','--force_high_performance_gpu']});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 let injected=false;
 if(process.argv[2]==='element')await page.route('**/src/areas/farm/scene/farmView.ts*',async route=>{
   const response=await route.fetch(),source=await response.text();
   const body=source.replace('new Phaser.Game(config)','new Phaser.Game({...config,loader:{...config.loader,imageLoadType:"HTMLImageElement"}})');
   if(body===source)throw Error('config');
   injected=true;await route.fulfill({response,body});
 });
 await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview=map_mountain_foot',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.map2dGame?.state().active && !window.map2dGame.state().warmLeft,null,{timeout:60000});
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('HeapProfiler.enable');
 if(process.argv[2]==='element'&&!injected)throw Error('no injection');
 const stats=await cdp.send('Runtime.getHeapUsage');
 let parts=[];
 cdp.on('HeapProfiler.addHeapSnapshotChunk',e=>parts.push(e.chunk));
 await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});
 const after=await cdp.send('Runtime.getHeapUsage');
 const {snapshot,nodes,strings}=JSON.parse(parts.join(''));
 const {node_fields:fields,node_types:types}=snapshot.meta;
 const buckets=new Map();
 for(let i=0;i<nodes.length;i+=fields.length){
   const type=types[0][nodes[i]],size=nodes[i+fields.indexOf('self_size')];
   const name=type==='object'||type==='native'?strings[nodes[i+fields.indexOf('name')]]:type;
   const row=buckets.get(name)||{name,n:0,bytes:0};
   row.n++;row.bytes+=size;buckets.set(name,row);
 }
 const top=[...buckets.values()].sort((a,b)=>b.bytes-a.bytes).slice(0,25);
 console.log(stats,after,top.slice(0,12));
 writeFileSync(dir+(injected?'heap-element.json':'heap13.json'),JSON.stringify({stats,after,top},null,2));
}finally{await browser.close()}
