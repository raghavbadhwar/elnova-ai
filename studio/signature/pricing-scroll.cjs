// Scroll beyond the pricing cards, where a sticky section can cover the FAQ.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const p=await browser.newPage({viewport:{width:1040,height:708}})
  await p.route('**/*',r=>r.request().method()==='GET'?r.continue():r.abort())
  await p.goto('http://127.0.0.1:'+(process.env.ELNOVA_PORT||8796)+'/?industry=hospitality&task=document-intelligence')
  await p.evaluate(()=>document.fonts.ready)
  for(const width of [1040,1001,1000,1366,851,850,768,390,320]){
   await p.setViewportSize({width,height:width>850?708:844})
   const tabs=p.locator('#delivery .termGrid button')
   for(let i=0;i<3;i++){
    await tabs.nth(i).click()
    for(const offset of [0,260,480]){
     const gaps=await p.evaluate(offset=>{
       const rect=q=>document.querySelector('#delivery '+q).getBoundingClientRect()
       scrollBy({top:rect('.priceIntro').top-100+offset,behavior:'instant'})
       return [rect('.termGrid').top-rect('h2').bottom,rect('.engageCompare').top-rect('.termPaper').bottom]
     },offset)
     assert(gaps.every(g=>g>0),JSON.stringify({width,i,offset,gaps}))
    }
   }
   for(const item of await p.locator('#delivery > details').all()){
    const trigger=item.locator('summary').first()
    await trigger.click({timeout:4000})
    assert(await item.evaluate(e=>e.open))
    await trigger.click()
   }
   console.log(width,'passed')
  }
 }finally{await browser.close()}
})()
