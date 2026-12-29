const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
 for(const width of (process.env.WIDTHS||'1366,390').split(',').map(Number)){
 const p=await browser.newPage({viewport:{width,height:width<500?844:860},reducedMotion:process.env.STILL?'reduce':'no-preference'})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto('http://127.0.0.1:'+(process.env.PORT||8793)+(process.env.ROUTE||'/'))
 async function shot(key){await p.waitForTimeout(550);await p.screenshot({path:'studio/seven/'+width+key+'.jpg',quality:88})}
 await shot('home')
 if(process.env.ALL){
 await p.locator('header [data-review]').click()
 await shot('review')
 await p.click('#calculateReview');await shot('result')
 await p.keyboard.press('Escape')
 }
 await p.close()
 }
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
