const {chromium}=require('playwright-core'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 const paths=fs.readFileSync('sources.txt','utf8').trim().split('\n').map(s=>new URL(s).pathname)
 for(const s of ['real-estate','hospitality','medical']) paths.push('/industries/'+s+'/','/demo/'+s+'/')
 paths.push('/404.html','/careers/')
 const results=[]
 for(const width of [320,390,768,1024,1366,1440]){
 const p=await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'})
 p.on('requestfailed',r=>console.log('fail',r.url(),r.failure()))
 p.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 for(const [i,path] of paths.entries()){
 await p.goto('http://127.0.0.1:'+(process.env.ELNOVA_PORT||8893)+path)
 await p.waitForTimeout(45)
 await p.evaluate(()=>Promise.all([...document.images].filter(x=>x.loading!=='lazy').map(x=>x.decode().catch(()=>{}))))
 await p.evaluate(()=>document.fonts.ready)
 if(width===390 || width===1366){
 await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
 const issues=await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]))
 console.log(width,i,JSON.stringify(issues)); if(issues.length)process.exitCode=1
 }
 results.push(await p.evaluate(([width,i,path])=>({width,i,path,height:document.body.scrollHeight,overflow:document.documentElement.scrollWidth-width,words:document.querySelector('main').innerText.split(/\s+/).length,links:document.querySelectorAll('main a').length,buttons:document.querySelectorAll('main button').length,canonical:!!document.querySelector('link[rel=canonical]'),og:!!document.querySelector('meta[property="og:image"]'),broken:[...document.images].filter(x=>x.complete&&!x.naturalWidth).length}),[width,i,path]))
 }
 }
 fs.writeFileSync('studio/seven/all-pages.json',JSON.stringify(results))
 if(results.some(r=>r.broken || r.overflow>1))process.exitCode=1
 await browser.close()
})()
