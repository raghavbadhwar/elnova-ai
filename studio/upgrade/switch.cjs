const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
 const p=await b.newPage({viewport:{width:1366,height:860},reducedMotion:'reduce'})
 p.setDefaultTimeout(4500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const base='http://127.0.0.1:8893/'
 for(const slug of ['real-estate','medical','hospitality']){
  await p.goto(base+'industries/'+slug+'/#routes')
  for(const i of [0,1,2]){
   const button=p.locator('[data-route="'+i+'"]')
   await button.click()
   assert.equal(await p.locator('.dayNews h3').innerText().then(t=>!!t),true)
   const task=await button.innerText()
   const demo=await p.getAttribute('#routeDemo','href')
   assert(demo.includes('task='+i))
   await p.click('#routeReview')
   assert.equal(await p.inputValue('#rvTask'),task)
   if(i===2){
    const other=slug==='hospitality'?'medical':'hospitality'
    await p.selectOption('#rvSector',other)
    await p.selectOption('#rvTask',{index:1})
    await p.click('#calculateReview')
    await p.click('#rvContinue')
    assert.equal(await p.inputValue('#business'),other)
    await p.fill('#contactName','Fictional Tester')
    await p.fill('#contactEmail','test@example.invalid')
    await p.fill('#leadCompany','Example')
    await p.click('#advance')
    assert.match(await p.innerText('#recap'),/No call requested/)
    await p.click('#dismiss')
    assert.equal(await p.getAttribute('#routeDemo','href'),demo)
    assert.equal(await p.innerText('#demo-heading'),task)
   }else await p.keyboard.press('Escape')
  }
 }
 await p.goto(base)
 await p.click('#talk')
 await p.selectOption('#deskIndustry','real-estate')
 await p.getByRole('button',{name:'Free AI review ↗',exact:true}).click()
 assert.equal(await p.inputValue('#rvSector'),'real-estate')
 await p.keyboard.press('Escape')
 await p.goto(base+'#delivery')
 await p.waitForTimeout(400)
 await p.screenshot({path:'studio/upgrade/pricing.jpg',quality:90})
 assert.deepEqual(errors,[])
 console.log('All nine request handoffs, independent industry changes, no-call recap and assistant checked.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
