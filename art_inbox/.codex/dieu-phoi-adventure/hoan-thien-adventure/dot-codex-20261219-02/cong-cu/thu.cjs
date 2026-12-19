const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--allow-file-access-from-files']})
try{
 const dir=path.resolve(__dirname,'../../duyet'),summary=[]
 for(const html of fs.readdirSync(dir).filter(n=>n.endsWith('.html'))){
 const p=await b.newPage({acceptDownloads:true}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.goto(pathToFileURL(path.join(dir,html)).href)
 const n=await p.locator('#list option').count(),evidence=[]
 for(const i of html.includes('T9')?[0,137,n-1]:[...Array(n).keys()]){
 await p.selectOption('#list',String(i))
 if(html.includes('T9')){
 await p.waitForFunction(()=>document.querySelector('canvas')?.dataset.frame==='1')
 await p.waitForFunction(()=>document.querySelector('canvas')?.dataset.frame==='3')
 if(i!==137)await p.waitForFunction(()=>!document.getElementById('ok').disabled)
 const count=await p.locator('canvas').count();assert.equal(count,i===137?2:1)
 evidence.push([i,count,await p.locator('#loops').innerText()])
 }else{
 await p.evaluate(()=>Promise.all([...document.images].map(x=>x.decode())))
 }
 }
 const pending=p.waitForEvent('download');await p.click('#save');const file=await pending
 const obj=JSON.parse(fs.readFileSync(await file.path(),'utf8'))
 assert.deepEqual(obj.results,{});assert.equal(file.suggestedFilename(),'duyet-'+obj.pack+'.json')
 const meta=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../kiem/'+obj.pack+'-goi.json'),'utf8'))
 assert.equal(obj.version,meta.version);assert.equal(n,meta.items.length);assert.deepEqual(errors,[])
 summary.push({html,n,evidence,errors,export:obj});console.log(html,n,evidence);await p.close()
 }
 fs.writeFileSync(path.resolve(__dirname,'../kiem/trang.json'),JSON.stringify(summary,null,2))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})