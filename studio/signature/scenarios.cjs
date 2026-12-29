const base='http://127.0.0.1:'+(process.env.ELNOVA_PORT||8796)
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME});try{
for(const width of [320,390,1366]){
 const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'})
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 for(const [slug,task] of [['real-estate',6],['medical',1],['hospitality',3]]){
 await p.goto(base+'/industries/'+slug+'/?industry='+slug+'&task='+task)
 const state=await p.evaluate(()=>[window.elnovaSelection().task,document.querySelector('.sectorPitch').innerText,document.documentElement.scrollWidth])
 assert.match(state[1],{'real-estate':/after closing/,hospitality:/fresh towels/,medical:/without losing the slot/}[slug])
 assert.equal(state[2],width)
 await p.click('.sectorPitch [data-review]')
 assert.equal(await p.inputValue('#rvTask'),state[0])
 await p.keyboard.press('Escape')
 if(slug==='real-estate'){await p.click('.floorPlan button');await p.click('.roomZones path:nth-child(2)');assert.equal(await p.getAttribute('.floorPlan button:nth-child(2)','aria-pressed'),'true');if(process.env.T)await p.screenshot({path:process.env.T+'/plan'+width+'.jpg'})}
 if(slug==='medical'){await p.locator('.slotTransfer').scrollIntoViewIfNeeded();assert(await p.isVisible('.slotTransfer'))}
 }
 console.log(width,'passed')
 await p.close()
}
}finally{await b.close()}})()
