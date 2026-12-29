// A previous theme choice and the device setting must not alter the light website.
const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try {
  const p=await browser.newPage({colorScheme:'dark',reducedMotion:'reduce'})
  await p.addInitScript(()=>localStorage.setItem('elnova-theme','night'))
  const paths=[...fs.readFileSync('site/sitemap.xml','utf8').matchAll(/<loc>[^<]+?\.com(.*?)<\/loc>/g)].map(x=>x[1])
  paths.push('/404.html')
  assert.equal(paths.length,37)
  for(const width of [390,1280]){
   await p.setViewportSize({width,height:850})
   for(const path of paths){
    await p.goto('http://127.0.0.1:8893'+path)
    const state=()=>p.evaluate(()=>[getComputedStyle(document.documentElement).colorScheme,document.querySelectorAll('html.night,.appearance').length,getComputedStyle(document.body).backgroundColor])
    const initial=await state()
    assert.match(initial[0],/only light|light only/,path)
    assert.equal(initial[1],0,path)
    if(path==='/'){
     await p.emulateMedia({colorScheme:'light'})
     assert.deepEqual(await state(),initial)
     await p.emulateMedia({colorScheme:'dark'})
     assert.deepEqual(await state(),initial)
    }
   }
   console.log(width,paths.length,'light-only checks passed')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
