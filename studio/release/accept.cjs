const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME})
const base='http://127.0.0.1:'+(process.env.ELNOVA_PORT||8796)
try{
for(const width of [390,1366,320]){
const p=await browser.newPage({viewport:{width,height:width===1366?840:844},reducedMotion:'reduce'})
p.setDefaultTimeout(6000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
async function shot(name){
  await p.waitForTimeout(260)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name)
  assert.deepEqual(errors,[])
  if(process.env.R)await p.screenshot({path:process.env.R+'/'+name+width+'.jpg',quality:92})
}
const go=path=>p.goto(base+path)
await go('/')
await p.click('#quickListen')
await p.waitForSelector('#voice:visible')
await p.click('.mobileTools a[href="#impact"]')
await p.waitForSelector('#impact:visible')
await go('/services/')
for(const slug of ['medical','real-estate','hospitality']){
 await p.selectOption('#labSector',slug)
 const last=p.locator('.labLinks a').last()
 assert((await last.getAttribute('href')).includes(slug))
 await last.click()
 await p.waitForURL(url=>url.pathname==='/' && url.hash==='#workflow')
 assert.equal(await p.inputValue('#vertical'),slug)
 assert.equal(await p.inputValue('#taskPreview'),{medical:'New appointments',hospitality:'Room repairs','real-estate':'Viewing follow-up'}[slug])
 await go('/services/')
}
for(const i of [0,1,2]){
 await p.locator('.pathCard').nth(i).click()
 const pane=p.locator('#group'+i+' .walk')
 await pane.locator('button').last().click()
 assert.equal(await pane.locator('p').innerText(),await pane.locator('button').last().getAttribute('data-copy'))
 await shot('walk'+i)
}
await go('/services/')
await p.click('.finderGuide summary')
await p.selectOption('#guideSector','medical')
await p.selectOption('#guideTask','2')
await shot('finder')
await go('/careers/')
await p.selectOption('#careerArea','AI systems')
assert(decodeURIComponent(await p.getAttribute('#careerEmail','href')).includes('AI systems'))
await shot('career')
await go('/blog/manual-process-audit-you-can-run-yourself/')
const [file]=await Promise.all([p.waitForEvent('download'),p.click('[data-sheet]')])
assert(file.suggestedFilename().endsWith('.csv'))
await shot('article')
await go('/industries/medical/?task=0')
await p.click('.sectorPitch [data-review]')
assert.equal(await p.inputValue('#rvTask'),'Missed calls')
await shot('review')
await p.close()
console.log(width,'passed')
}
}finally{await browser.close()}
})()
