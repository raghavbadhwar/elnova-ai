// Use an isolated preview with a temporary ELNOVA_RECORDS folder.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const port=Number(process.env.ELNOVA_TEST_PORT)
assert(port>1024&&port!==8796,'An isolated test preview port is required')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
 for(const width of [390,1366,320]){
 const p=await browser.newPage({viewport:{width,height:844},hasTouch:width<500,reducedMotion:'reduce'})
 p.setDefaultTimeout(24000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const go=path=>p.goto('http://127.0.0.1:'+port+'/'+path)
 async function snap(key,selector){
   if(selector)await p.locator(selector).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   await p.evaluate(()=>document.fonts.ready)
   await p.waitForTimeout(180)
   assert.deepEqual(errors,[])
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key)
   if(process.env.T)await p.screenshot({path:process.env.T+'/'+key+'-'+width+'.jpg',quality:93})
 }
 await go('?industry=hospitality&task=document-intelligence#delivery')
 await p.click('[aria-controls=buildTerms]');await snap('quote','.termsExplorer');await p.click('[data-proposal]')
 assert.equal(await p.inputValue('#business'),'hospitality')
 assert.equal(await p.inputValue('#need'),'Document processing')
 assert.match(await p.inputValue('#rvBrief'),/Linen register/)
 await snap('brief')
 await p.fill('#rvBrief','Check supplier invoices, include a retry test.')
 await p.selectOption('#need','AI agents')
 await p.selectOption('#need','Document processing')
 assert.match(await p.inputValue('#rvBrief'),/retry test/)
 await p.fill('#contactName','Example buyer')
 await p.fill('#contactEmail','test@example.invalid')
 await p.click('#advance')
 assert.match(await p.innerText('#recap'),/Implementation proposal requested/)
 const calls=[]
 await p.route('**/enquiry',async r=>{
   calls.push(r.request().postDataJSON())
   const response=await r.fetch()
   assert.equal(response.status(),200)
   if(calls.length===1)await r.abort()
   else await r.fulfill({response})
 })
 await p.click('#advance')
 await p.waitForFunction(()=>document.querySelector('#advance').textContent.includes('Retry'))
 await p.click('#advance')
 await p.waitForFunction(()=>document.querySelector('#proofReceipt').textContent.includes('EN-'))
 assert.deepEqual(calls[0],calls[1])
 assert.equal(calls[0].industry,'hospitality')
 assert.equal(calls[0].topic,'Document processing')
 await p.click('#advance')
 await p.click('header [data-review]')
 await p.click('#calculateReview')
 await p.click('#rvProposal')
 assert.match(await p.inputValue('#rvBrief'),/300 invoices/)
 await p.keyboard.press('Escape')
 await p.click('.filmLaunch')
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>0)
 await p.evaluate(()=>document.querySelector('video').currentTime=21)
 await snap('film')
 await p.keyboard.press('Escape')
 await p.waitForSelector('.fieldFilm',{state:'detached'})
 for(const slug of ['real-estate','hospitality','medical']){
   await go('industries/'+slug+'/')
   const list=p.locator('.chapterList button')
   assert.equal(await list.count(),{'real-estate':4,hospitality:5,medical:3}[slug])
   for(const button of await list.all()){
     await button.click()
     assert.equal(await button.getAttribute('aria-pressed'),'true')
     await p.click('.fieldStory .go')
     const actual=await p.evaluate(()=>window.elnovaSelection().task)
     assert((await p.innerText('.storyLine small')).includes(actual),slug+' '+actual)
   }
   await snap('story-'+slug,'.fieldStory')
   if(slug==='real-estate'){
     await p.click('.fieldStory summary')
     await p.fill('.fieldStory input:first-of-type >> nth=0','0')
     assert.match(await p.innerText('.fieldStory output'),/^0.00/)
     await p.fill('.fieldStory input >> nth=2','101')
     assert.match(await p.innerText('.fieldStory output'),/non-negative/)
   }
   if(slug==='hospitality'){
     await p.click('.deskViews button:nth-child(4)')
     assert.match(await p.innerText('.guestDraft'),/requests reviewed/)
   }
 }
 console.log(width,'proposal retry, task continuity, film and 12 story steps passed')
 await p.close()
 }
 }finally{await browser.close()}
})()
