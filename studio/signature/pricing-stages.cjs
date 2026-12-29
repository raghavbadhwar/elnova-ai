const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
  for(const width of [1040,390]){
   const p=await browser.newPage({viewport:{width,height:width===390?844:708},isMobile:width===390,hasTouch:width===390})
   await p.route('**/*',r=>r.request().method()==='GET'?r.continue():r.abort())
   await p.goto('http://127.0.0.1:'+(process.env.ELNOVA_PORT||8796)+'/?industry=hospitality&task=document-intelligence')
   await p.evaluate(()=>document.fonts.ready)
   const tabs=p.locator('.termGrid button')
   async function check(fraction,id){
    await p.locator('.termsExplorer').evaluate((el,y)=>{
     scrollBy({top:el.getBoundingClientRect().top+el.querySelector('.termPaper').offsetTop-y*innerHeight,behavior:'instant'})
    },fraction)
    await p.waitForTimeout(300)
    const active=await p.locator('.termGrid button[aria-pressed=true]').getAttribute('aria-controls')
    console.log(width,fraction,active)
    assert.equal(active,id+'Terms')
    assert.equal(await p.locator('.termPaper > div:visible').count(),1)
   }
   const mid=width===390 ? .37 : .25
   await check(.62,'review')
   await check(mid,'audit')
   await check(.13,'build')
   await check(mid,'audit')
   await check(.62,'review')
   await tabs.nth(1).click()
   await check(.13,'audit')
   await p.close()
  }
 }finally{await browser.close()}
})()
