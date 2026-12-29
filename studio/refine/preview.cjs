const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
 const p=await b.newPage({viewport:{width:1366,height:1100},reducedMotion:'reduce'})
 const root='http://127.0.0.1:8893/'
 for(const [slug,task] of [['hospitality',4],['medical',1]]){
   await p.goto(root+'industries/'+slug+'/?task='+task+'#routes')
   if(slug==='medical'){
    await p.click('#conflict')
    await p.click('#retryDiary')
    await p.check('#verified')
   }else await p.click('#roomAct')
   await p.evaluate(()=>scrollBy(0,document.getElementById('routeTitle').getBoundingClientRect().top-170))
   await p.waitForTimeout(250)
   await p.screenshot({path:'studio/refine/'+slug+'.jpg',quality:95})
 }
 await p.setViewportSize({width:390,height:844})
 await p.goto(root+'?industry=hospitality&task=4')
 let found=false
 for(let y=730;y<3600;y+=110){
   await p.evaluate(y=>scrollTo(0,y),y)
   await p.waitForTimeout(65)
   if(await p.isVisible('.reviewDock')){
    await p.click('.reviewDock')
    assert.equal(await p.inputValue('#rvTask'),'Room repairs')
    await p.keyboard.press('Escape')
    found=true
    break
   }
 }
 assert(found)
 await p.goto(root+'mobile.html')
 await p.frameLocator('iframe').locator('#menu').waitFor()
 console.log('Mobile CTA preserved task and mobile preview loaded')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
