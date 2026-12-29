const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME})
try{
const p=await b.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}})
const base='http://127.0.0.1:8893/'
const errors=[]
p.on('pageerror',e=>errors.push(e.stack))
p.setDefaultTimeout(2600)
await p.goto(base+'?industry=hospitality&task=1#planner')
const [file]=await Promise.all([p.waitForEvent('download'),p.click('#planFile')])
await file.saveAs('studio/seven/plan.pdf')
await p.click('#discussPlan')
console.log('Discuss',await p.inputValue('#business'),await p.inputValue('#need'))
await p.keyboard.press('Escape')
for(const slug of ['real-estate','hospitality','medical']){
 await p.goto(base+'demo/'+slug+'/')
 for(let i=0;i<9 && await p.isVisible('[data-day=next]');i++)await p.click('[data-day=next]')
 await p.click('[data-day=approve]')
 await p.click('.dayControls .planNext')
 await p.waitForSelector('#planTask')
 console.log(slug,await p.inputValue('#planTask'))
 assert.equal(await p.inputValue('#planSector'),slug)
}
for(const path of require('fs').readdirSync('site/services').filter(s=>!s.includes('.'))){
 await p.goto(base+'services/'+path+'/?industry=medical')
 const [file]=await Promise.all([p.waitForEvent('download'),p.click('.scenarioReport button.go')])
 console.log(path,file.suggestedFilename(),await p.evaluate(()=>document.documentElement.scrollWidth))
}
console.log(errors)
}finally{await b.close()}
})()
