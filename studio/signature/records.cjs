// Check each contextual service record, plus the scorecard handover.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME})
try{
const url='http://127.0.0.1:'+(process.env.ELNOVA_PORT||8796)
const services=fs.readFileSync('sources.txt','utf8').trim().split('\n').map(x=>new URL(x).pathname).filter(x=>x.startsWith('/services/'))
assert.equal(services.length,11)
for(const width of [390,1366]){
 const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url+'/scorecard/')
 await p.click('#start')
 for(let i=0;i<8;i++){
   await p.click('#quiz label:last-of-type')
   await p.click('#next')
 }
 await p.click('#quiz [data-score]')
 assert.match(await p.innerText('#reviewTitle'),/24 \/ 24/)
 await p.click('#calculateReview')
 await p.click('#rvContinue')
 assert.match(await p.inputValue('#rvBrief'),/24 \/ 24/)
 for(const path of services){
   for(const slug of ['hospitality','medical','real-estate']){
     await p.goto(url+path+'/?industry='+slug)
     const states=p.locator('.serviceTrial .chapterList button')
     assert.equal(await states.count(),3,path)
     const scenario=await p.evaluate(()=>window.elnovaScenario())
     for(const i of [0,1,2]){
       await states.nth(i).click()
       const body=await p.innerText('.serviceTrial .storyLine')
       assert(body.includes([scenario[3],'Pause the update',scenario[5]][i]),body)
     }
     if(path.endsWith('document-intelligence')&&slug==='hospitality'&&process.env.T){
       await p.locator('.serviceTrial').evaluate(el=>el.scrollIntoView({block:'center'}))
       await p.screenshot({path:process.env.T+'/service-test-'+width+'.jpg'})
     }
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
     assert.deepEqual(errors,[])
   }
 }
 console.log(width,'scorecard result and 99 service states passed')
 await p.close()
}
}finally{await b.close()}
})()
