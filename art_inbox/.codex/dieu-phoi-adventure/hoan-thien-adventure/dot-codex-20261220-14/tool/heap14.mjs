import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../',import.meta.url));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-gpu','--disable-gpu-vsync','--disable-frame-rate-limit','--use-angle=d3d11','--force_high_performance_gpu']});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview=map_mountain_foot',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.map2dGame?.state().active && !window.map2dGame.state().warmLeft,null,{timeout:60000});
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('HeapProfiler.enable');

 const stats=await cdp.send('Runtime.getHeapUsage');
 let parts=[];
 cdp.on('HeapProfiler.addHeapSnapshotChunk',e=>parts.push(e.chunk));
 await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});
 const after=await cdp.send('Runtime.getHeapUsage');
 const {snapshot,nodes,strings,edges}=JSON.parse(parts.join(''));
 const {node_fields:fields,node_types:types}=snapshot.meta;
 const buckets=new Map();
 for(let i=0;i<nodes.length;i+=fields.length){
   const type=types[0][nodes[i]],size=nodes[i+fields.indexOf('self_size')];
   const name=type==='object'||type==='native'?strings[nodes[i+fields.indexOf('name')]]:type;
   const row=buckets.get(name)||{name,n:0,bytes:0};
   row.n++;row.bytes+=size;buckets.set(name,row);
 }
 const top=[...buckets.values()].sort((a,b)=>b.bytes-a.bytes).slice(0,25);
 const count=fields.indexOf('edge_count'),name_i=fields.indexOf('name'),stride=fields.length;
 const sizes=new Map();
 const name=i=>strings[nodes[i+name_i]],typ=i=>types[0][nodes[i]];
 const grouped=new Map();
 const parent=new Int32Array(nodes.length/stride).fill(-1),labels=new Int32Array(parent.length);
 for(let i=0,k=0;i<nodes.length;i+=stride){
    for(let j=0;j<nodes[i+count];j++,k+=3){
      const n=edges[k+2]/stride;
      if(edges[k]===6||typ(i)==='synthetic')continue;
      if(parent[n]<0||edges[k]===2){parent[n]=i;labels[n]=edges[k]===2?edges[k+1]:0}
    }
 }
 for(let i=0;i<nodes.length;i+=stride){
   if(typ(i)!=='native'||!name(i).endsWith('JSArrayBufferData'))continue;
   const size=nodes[i+fields.indexOf('self_size')];
   sizes.set(size,1+(sizes.get(size)||0));
   let path='',p=i;
   for(let n=0;n<5&&parent[p/stride]>=0;n++){
     const key=labels[p/stride]?strings[labels[p/stride]]:'';
     p=parent[p/stride];path=(typ(p)==='object'?name(p):typ(p))+'.'+key+'/'+path;
   }
   const row=grouped.get(path)||{path,n:0,bytes:0};row.bytes+=size;row.n++;grouped.set(path,row)
 }
 const groups=[...grouped.values()].sort((a,b)=>b.bytes-a.bytes).slice(0,12);
 const largest=[...sizes].sort((a,b)=>b[0]-a[0]).slice(0,10);
 const render=await page.evaluate(()=>Object.values(window.qa.scene().game.renderer.pipelines.pipelines.entries).map(p=>[p.name,p.vertexData?.byteLength,p.vertexCapacity]));
 writeFileSync(dir+process.argv[2]+'.json',JSON.stringify({stats,after,top,groups,largest,render},null,2));
 console.log(after,largest);
}finally{await browser.close()}
