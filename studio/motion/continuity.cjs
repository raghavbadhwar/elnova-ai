// Playwright test on a local preview. The observer only samples values sent to WebGL.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
try{
for(const width of [1280,390]){
 const page=await browser.newPage({viewport:{width,height:width===390?844:760},hasTouch:width===390,isMobile:width===390})
 const errors=[]
 page.on('pageerror',e=>errors.push([page.url(),e.message]))
 await page.addInitScript(()=>{
   window.framesSeen=[]
   const gl=WebGL2RenderingContext.prototype,loc=gl.getUniformLocation,uni=gl.uniform1f,names=new Map()
   gl.getUniformLocation=function(p,n){const u=loc.call(this,p,n);names.set(u,n);return u}
   gl.uniform1f=function(u,v){if(names.get(u)==='trail')framesSeen.push(v);return uni.call(this,u,v)}
 })
 const home='http://127.0.0.1:'+(process.env.ELNOVA_PORT||8796)
 const shot=async id=>{if(process.env.D)await page.screenshot({path:process.env.D+'/'+width+id+'.jpg',quality:88})}
 await page.goto(home+'/')
 await page.waitForFunction(()=>framesSeen.length>1)
 await page.goto(home+'/services/')
 await page.waitForFunction(()=>framesSeen.includes(1))
 const frames=await page.evaluate(()=>framesSeen.slice())
 console.log(width,'handover',frames.slice(0,10))
 assert(frames[0]<1 && frames.some(t=>t>0&&t<1))
 const art=page.locator('.pathArt canvas')
 assert.equal(await art.count(),3)
 for(const canvas of await art.all()){
   await canvas.scrollIntoViewIfNeeded()
   const frame=()=>canvas.evaluate(c=>c.toDataURL())
   await page.waitForTimeout(180)
   const first=await frame()
   await page.waitForTimeout(300)
   assert(first!==await frame(),'Service illustration should animate')
 }
 await shot('services')
 await page.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:'instant'}))
 await page.waitForTimeout(400)
 await shot('foot')
 await page.click('.motionToggle')
 assert.equal(await art.first().isVisible(),false)
 await page.waitForSelector('.glassJourney',{state:'detached'})
 for(const slug of ['medical','hospitality','real-estate']){
   await page.goto(home+'/industries/'+slug+'/')
   if(slug==='medical'){
     assert.equal(await page.locator('.glassJourney').count(),0)
     await page.click('.motionToggle')
 assert.equal(await art.first().isVisible(),false)
     await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
   }
   await page.waitForSelector('.glassJourney')
   await page.waitForTimeout(850)
   await shot(slug)
 }
 await page.goBack()
 await page.waitForFunction(()=>!document.activeViewTransition)
 await page.waitForSelector('.glassJourney')
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.waitForSelector('.glassJourney',{state:'detached'})
 assert.deepEqual(errors,[])
 await page.close()
}
}finally{await browser.close()}
})()
