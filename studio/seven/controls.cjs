const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:850},reducedMotion:'reduce',colorScheme:'dark'})
 p.setDefaultTimeout(3000)
 const base='http://127.0.0.1:8893/'
 for(const path of ['services/systems-integration/','','#impact','#connections','#planner','services/','industries/hospitality/#calculator']){
 await p.goto(base+path)
 await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
 async function audit(label){
 await p.waitForTimeout(160)
 const errors=await p.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.slice(0,7).map(n=>[n.target[0],n.any[0]?.data?.fgColor,n.any[0]?.data?.bgColor])]))
 console.log(width,label,JSON.stringify(errors))}
 await audit(path)
 if(!path){
 await p.click('header [data-review]');await audit('review')
 await p.click('#calculateReview');await audit('output')
 await p.click('#rvContinue');await audit('contact')
 await p.keyboard.press('Escape')
 }
 }
 await p.close()
 }
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
