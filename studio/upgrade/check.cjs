const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
 for(const width of [1366,390,320]){
 const p=await browser.newPage({viewport:{width,height:860},reducedMotion:'reduce',colorScheme:'dark'})
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 async function capture(name){
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForTimeout(160)
  await p.screenshot({path:'studio/upgrade/'+width+'-'+name+'.jpg',quality:90})
  const audit=await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary.slice(-185)]))
  if(audit.length)errors.push([name,audit])
  if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))errors.push(name+' overflow')
 }
 for(const slug of ['real-estate','hospitality','medical','']){
  await p.goto('http://127.0.0.1:8893/'+(slug?'industries/'+slug+'/':''))
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  await capture(slug||'home')
  if(slug){
   await p.click('a[href="#routes"]')
   await p.click('[data-route="1"]')
   await capture(slug+'-task')
   const choice=await p.innerText('[data-route="1"]')
   await p.click('#routeReview')
   assert.equal(await p.inputValue('#rvTask'),choice)
   await p.click('#calculateReview')
   assert.equal(await p.innerText('#rvHeading'),choice)
   if(slug==='hospitality'){
    await capture('report')
    await p.click('#rvEdit')
    await capture('inputs')
    await p.check('#rvNoTime')
    await p.click('#calculateReview')
    assert(!/hours saved/.test(await p.innerText('#rvResult')))
    await capture('unsure')
   }
   await p.keyboard.press('Escape')
  }
 }
 console.log(width,JSON.stringify(errors))
 if(errors.length)process.exitCode=1
 await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
