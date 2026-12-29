const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
fs.mkdirSync('studio/seven/ribbon',{recursive:true})
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
try{
for(const width of [1280,390]){
 const height=width===390?844:760
 const p=await b.newPage({viewport:{width,height},hasTouch:width===390,isMobile:width===390})
 p.on('pageerror',err=>console.log('ERROR',err.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
 await p.goto('http://127.0.0.1:8893/')
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(800)
 await p.waitForSelector('.glassJourney',{timeout:4000})
 const sections=await p.evaluate(()=>Object.fromEntries(['.mast','.object','#industries','#workflow','#voice','#impact','#connections','#planner','#delivery','.contact'].map(n=>{
 let {y,height,width,x}=document.querySelector(n).getBoundingClientRect()
 return [n,[Math.round(y+height*.5),Math.round(height),Math.round(x),Math.round(width)]]
 })))
 console.log(width,JSON.stringify(sections))
 const end=sections['.contact'][0]+(width<1120?sections['.contact'][1]*.5-66:0)
 const stops=[0,...(width===390?[215,300,350,410]:[100,192,260,320]),...['#industries','#workflow','#voice','#impact','#connections','#planner'].map(n=>Math.round(sections[n][0]-height*.5)),end-height+115,end-height+210,end-height+290,end-height*.5,0]
 const el=await p.locator('canvas.glassJourney').elementHandle()
 for(let i=0;i<stops.length;i++){
   await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),stops[i])
   await p.waitForTimeout(160)
   assert(await el.evaluate(c=>c.isConnected && c===document.querySelector('canvas.glassJourney') && c.getBoundingClientRect().y===0))
   await p.screenshot({path:'studio/seven/ribbon/'+width+'-'+i+'.jpg',quality:92})
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForSelector('.glassJourney',{state:'detached'})
 assert(await p.isVisible('.object img'))
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.waitForSelector('.glassJourney')
 await p.evaluate(()=>document.querySelector('.glassJourney').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
 await p.waitForSelector('.glassJourney',{state:'detached',timeout:3500})
 assert(await p.isVisible('.object img'))
 await p.close()
}
}finally{await b.close()}
})()
