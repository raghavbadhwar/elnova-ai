const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
 for(const width of [390,1366]){
 const p=await b.newPage({viewport:{width,height:860},deviceScaleFactor:1,reducedMotion:'reduce',colorScheme:'dark'})
 const base='http://127.0.0.1:8893/'
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const cases=['','services/','industries/hospitality/','services/document-intelligence/','about/','audit/','faq/','blog/','compare/','scorecard/','trust/','demo/medical/','#voice','#connections','industries/hospitality/#calculator','services/#experience','services/embedded-ai-delivery/','services/compliance-automation/','#planner','#impact','#delivery']
 const subset=process.env.SUBSET
 for(const [i,path] of cases.entries()){
  if(subset&&!subset.split(',').includes(String(i)))continue
  await p.goto(base+path)
  await p.evaluate(()=>document.fonts.ready)
  if(path==='#connections'){
   await p.waitForTimeout(350)
   await p.click('#fault')
   await p.locator('#fault[aria-pressed=true]').waitFor({timeout:2000})
  }
  await p.waitForTimeout(230)
  const result=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('h1').textContent,getComputedStyle(document.querySelector('h1')).fontFamily])
  assert(result[0]<=width+1,JSON.stringify(result))
  assert(result[2].includes('Geist'),JSON.stringify(result))
  await p.screenshot({path:'studio/sync/'+width+'-'+i+'.jpg',quality:90})
 }
 assert.deepEqual(errors,[])
 console.log(width,'checked')
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
