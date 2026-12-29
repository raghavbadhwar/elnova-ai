const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
 try{
   for(const [width,height,dpr] of [[1280,708,2],[390,844,3]]){
     const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr})
     await page.goto('http://127.0.0.1:'+(process.env.ELNOVA_PORT||8796)+'/?industry=real-estate&task=0#delivery')
     const session=await page.context().newCDPSession(page)
     for(const scale of [1,2,1]){
       await session.send('Emulation.setPageScaleFactor',{pageScaleFactor:scale})
       await page.waitForFunction(([w,h,zoom])=>{
         const canvas=document.querySelector('.glassJourney')
         if(!canvas||visualViewport.scale!==zoom)return false
         const gl=canvas.getContext('webgl2')
         return Math.abs(canvas.clientWidth-visualViewport.width)<1 &&
           gl.drawingBufferWidth===w && gl.drawingBufferHeight===h
       },[width*dpr,height*dpr,scale])
     }
     await page.setViewportSize({width:height,height:width})
     await page.waitForFunction(w=>document.querySelector('.glassJourney')?.width===w,height*dpr)
     assert.equal(await page.locator('.glassJourney').count(),1)
     console.log(width,'zoom and orientation passed')
     await page.close()
   }
 }finally{await browser.close()}
})()
