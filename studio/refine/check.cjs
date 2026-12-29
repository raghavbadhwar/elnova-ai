const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME})
try{
for(const width of [390,1366,320]){
 const p=await browser.newPage({viewport:{width,height:width<500?844:950},hasTouch:width<500,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.setDefaultTimeout(10000)
 const go=path=>p.goto('http://127.0.0.1:8893/'+path)
 async function shot(name,id){
   if(id)await p.locator(id).evaluate(el=>{
     if(el.matches('.visualBoard,#workflow,#environment')){
       const top=el.matches('#workflow')?85:el.matches('.visualBoard')&&innerWidth>800?222:148
       window.scrollBy(0,el.getBoundingClientRect().top-top)
     }else el.scrollIntoView({block:'center'})
   })
   await p.evaluate(()=>document.fonts.ready)
   await p.waitForTimeout(200)
   await p.screenshot({path:'studio/refine/'+width+'-'+name+'.jpg',quality:91})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 await go('')
 await shot('home')
 if(width<500){
  await p.click('.swipeNav button:last-child')
  await p.waitForFunction(()=>document.querySelector('.swipeNav output').textContent==='2 / 3')
  await shot('swipe','#industries')
 }
 await p.selectOption('#vertical','hospitality')
 await p.selectOption('#taskPreview','Room repairs')
 await shot('workflow','#workflow')
 await p.click('header [data-review]')
 assert.equal(await p.inputValue('#rvTask'),'Room repairs')
 await p.fill('#rvCount','300')
 await p.fill('#rvTime','6')
 await p.click('#calculateReview')
 await shot('report')
 async function save(){
   const [download]=await Promise.all([p.waitForEvent('download'),p.click('#rvDownload')])
   return fs.readFileSync(await download.path(),'utf8')
 }
 const report=await save()
 assert.match(report,/12 potential hours/)
 assert.match(report,/Engineering/)
 assert(!report.includes('<script'))
 await p.click('#rvEdit')
 await p.check('#rvNoTime')
 await p.click('#calculateReview')
 const unknown=await save()
 assert.match(unknown,/Measure first/)
 assert(!unknown.includes('potential hours')&&!unknown.includes('Hours today'))
 await p.keyboard.press('Escape')
 await go('services/ai-agents/')
 await p.click('.flowSketch button:last-child')
 assert.match(await p.innerText('.flowSketch p'),/Support lead/)
 await shot('service','.flowSketch')
 for(const sector of ['real-estate','hospitality','medical']){
  await go('industries/'+sector+'/?task=1#routes')
  if(sector==='real-estate'){
   await p.click('.floorPlan button:nth-child(2)')
   await shot('tour','#environment')
   await p.click('.funnel + p + details summary')
   await p.selectOption('#homeType',{index:2})
   await shot('match','.matchResult')
  }else if(sector==='hospitality'){
   await p.click('.roomGrid button:nth-child(3)')
   await p.click('#roomAct')
   assert.match(await p.innerText('#guestMessage'),/Engineering/)
   await shot('hotel','.visualBoard')
  }else{
   await p.click('#conflict')
   await p.click('#retryDiary')
   assert.match(await p.innerText('#diaryResult'),/Original appointment held/)
   await p.check('#verified')
   await shot('medical','.visualBoard')
  }
 }
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await p.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
