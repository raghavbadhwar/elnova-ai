// Read-only checks against a local build. No form submission or external requests.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const base='http://127.0.0.1:'+(process.env.ELNOVA_PORT||8796)
async function verify(){
  const b=await chromium.launch({executablePath:process.env.CHROME})
  try{
    for(const width of [390,1366]){
      const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'})
      await p.route('**/*',r=>r.request().method()==='GET' && r.request().url().startsWith(base+'/')?r.continue():r.fulfill({status:204}))
      p.setDefaultTimeout(6000)
      const errors=[]
      p.on('pageerror',e=>errors.push(e.message))
      await p.goto(base+'/?industry=hospitality&task=1#planner')
      async function download(id,pages){
        const [file]=await Promise.all([p.waitForEvent('download'),p.click(id)])
        const bytes=fs.readFileSync(await file.path(),'latin1')
        assert(bytes.startsWith('%PDF-1.4'))
        assert.equal(bytes.match(/\/Type \/Page /g).length,pages)
        return bytes
      }
      await download('#planFile',4)
      await p.click('header [data-review]')
      await p.click('#calculateReview')
      assert.match(await download('#rvPDF',2),/4-12 h \/ month/)
      await p.click('#rvEdit')
      await p.check('#rvNoTime')
      await p.click('#calculateReview')
      const unknown=await download('#rvPDF',2)
      assert.match(unknown,/Measure first/)
      assert.doesNotMatch(unknown,/4-12 h/)
      const services=fs.readFileSync('sources.txt','utf8').trim().split('\n').map(s=>new URL(s).pathname).filter(path=>path.startsWith('/services/'))
      assert.equal(services.length,11)
      for(const path of services){
        const cases=new Set(),headings=new Set()
        for(const slug of ['hospitality','medical','real-estate']){
          await p.goto(base+path+'/?industry='+slug)
          headings.add(await p.innerText('.detailTitle h1'))
          cases.add(await p.innerText('.sectorNote p'))
          assert.equal(await p.getAttribute('.sectorNote a','href'),'/industries/'+slug+'/')
          assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
        }
        assert.equal(headings.size,1,path)
        assert.equal(cases.size,3,path)
      }
      assert.deepEqual(errors,[])
      console.log(width,'PDF, unknown workload and 33 service applications passed')
      await p.close()
    }
  }finally{await b.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
