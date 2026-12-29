// Keep pricing actions attached to the selected workflow, even after changing industry.
;(()=>{
  const find=q=>document.querySelector(q)
  for(const button of document.querySelectorAll('[data-proposal]'))button.onclick=()=>window.requestProposal()
  const price=find('#delivery .termsExplorer')
  if(price){
    const seen=new IntersectionObserver(([e])=>{
      if(e.isIntersecting){window.trackElnova('pricing_view');seen.disconnect()}
    })
    seen.observe(price)
    const samples=[['review','Review','2'],['audit','Audit','4'],['build','Proposal','2']]
    for(const [key,label,pages] of samples){
      const box=find('#'+key+'Terms')
      box.insertAdjacentHTML('beforeend','<div class="paperSample"><a target="_blank" rel="noopener" href="/samples/'+key+'.pdf">Hotel '+label.toLowerCase()+' ↗</a><a download href="/samples/'+key+'.pdf" aria-label="PDF · '+pages+' pages ↓ Download sample '+label+'">PDF · '+pages+' pages ↓</a></div>')
    }
    function personalise(){
      const {industry}=window.elnovaSelection()
      const name={'real-estate':'Property',hospitality:'Hotel',medical:'Clinic'}[industry]
      const prefix=industry==='hospitality'?'':industry+'-'
      for(const [key,label] of samples){
        const links=document.querySelectorAll('#'+key+'Terms .paperSample a')
        links[0].textContent=name+' '+label.toLowerCase()+' sample ↗'
        links.forEach(link=>link.href='/samples/'+prefix+key+'.pdf')
      }
      const [task,tool]=window.elnovaScenario()
      find('#buildTerms p').textContent='For '+task.toLowerCase()+', we’ll check the '+tool.toLowerCase()+' with your team and separate setup from ongoing costs.'
      find('#reviewTerms p').textContent='See your assessment for '+task.toLowerCase()+' before sharing contact details.'
      find('#auditTerms p').textContent='We agree a fee upfront, then map who handles '+task.toLowerCase()+' and where decisions wait.'
      find('#auditTerms .btn').href='/audit/'+window.elnovaQuery()
    }
    window.addEventListener('elnova-selection',personalise)
    personalise()
  }
  const audit=find('a[href="/samples/audit.pdf"]')
  if(audit&&!price){
    const open=document.createElement('a')
    open.className='go'
    open.textContent='Preview sample audit ↗'
    open.target='_blank'
    open.rel='noopener'
    open.href=audit.href
    const {industry}=window.elnovaSelection()
    if(document.body.dataset.industry&&industry!=='hospitality'){
      const sample=document.createElement('a')
      sample.href='/samples/'+industry+'-audit.pdf'
      sample.className='go'
      sample.target='_blank'
      sample.rel='noopener'
      sample.textContent=industry==='medical'?'Preview a clinic audit ↗':'Preview a property audit ↗'
      audit.after('　',sample)
    }
    audit.before(open,'　')
  }
  const pitch=find('.pitch .instantNote')
  if(pitch){
    const play=document.createElement('button')
    play.className='filmLaunch'
    play.textContent='▷  Watch the 40-second story'
    pitch.after(play)
    play.onclick=()=>{
      const screen=document.createElement('dialog')
      screen.className='fieldFilm'
      screen.setAttribute('aria-label','A day with Elnova')
      screen.innerHTML='<div><strong>A day with Elnova</strong><button aria-label="Close film">×</button></div><video controls playsinline preload="none" poster="/campaign/agent.webp" src="/samples/day.mp4"></video><details><summary>Transcript · Illustrative scenes</summary><p>A buyer asks for a Saturday viewing. The agent checks access before confirming. Room 206 asks for a late checkout. The duty manager checks the next arrival and alerts housekeeping. Reception receives a callback request and verifies the caller before changing a booking. Your team decides what happens next.</p></details>'
      document.body.append(screen)
      const video=screen.querySelector('video')
      screen.querySelector('button').onclick=()=>screen.close()
      screen.onclose=()=>{video.pause();screen.remove();play.focus({preventScroll:true})}
      screen.showModal()
      video.play().catch(()=>{})
    }
  }
  // Keep the worked example separate from the visitor's own industry.
  const note=find('.sectorNote')
  if(note&&find('.detailTitle')){
    const entry=document.createElement('section')
    entry.className='wrap serviceTrial'
    entry.innerHTML='<div><small class="label">Try an exception</small><h2></h2><p></p></div><div><div class="chapterList" role="group" aria-label="Choose a test"><button>Routine</button><button>Missing record</button><button>Staff decision</button></div><div class="storyLine" aria-live="polite"><small></small><p></p></div><button class="go" data-review>Review this workflow ↗</button></div>'
    const report=find('#sample-report')
    const anchor=report||note
    anchor.before(entry)
    const buttons=[...entry.querySelectorAll('.chapterList button')]
    function render(i){
      const [,source,problem,action,owner,decision,measure]=window.elnovaScenario()
      const name={'real-estate':'Real estate',medical:'Medical practices',hospitality:'Hospitality'}[window.elnovaSelection().industry]
      entry.querySelector('h2').textContent=source
      entry.querySelector('p').textContent=problem
      entry.querySelector('.storyLine small').textContent=name+' · '+[source,'On hold',owner][i]
      entry.querySelector('.storyLine p').textContent=[action,'Pause the update. Ask the '+owner.toLowerCase()+' to check the original entry in the '+source.toLowerCase()+' before retrying.',decision+' Track '+measure+'.'][i]
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
    }
    buttons.forEach((b,i)=>b.onclick=()=>render(i))
    render(0)
    window.addEventListener('elnova-selection',()=>render(0))
  }
  const proof=find('.people')
  if(proof&&price){
    proof.insertAdjacentHTML('beforebegin','<aside class="proofLine wrap"><div><small class="label">Before you commit</small><h2>See what we check.</h2></div><div><p></p><a class="go" target="_blank" rel="noopener">Read a sample audit ↗</a></div></aside>')
    function showTest(){
      const {industry}=window.elnovaSelection()
      const [,tool,,,owner,decision,metric]=window.elnovaScenario()
      find('.proofLine p').textContent='We track '+metric+' in the '+tool.toLowerCase()+'. '+owner+' review · '+decision
      find('.proofLine a').href='/samples/'+(industry==='hospitality'?'':industry+'-')+'audit.pdf'
    }
    showTest()
    window.addEventListener('elnova-selection',showTest)
  }
  const routes=find('#routes')
  if(!routes)return
  const slug=find('#demo').dataset.sector
  const cases={
    'real-estate':['agent','Anya at Grove Court','Follow a buyer from first enquiry to follow-up.',[
      ['Enquiry','Anya sends a WhatsApp message from a Grove Court listing. She wants to visit on Saturday.',0],
      ['Qualify','She needs three bedrooms and a study. Her budget is ₹1.8 crore. The agent checks the shortlist.',3],
      ['Viewing','Anya prefers Saturday at 11 am. The listing agent must verify access with the seller before confirming.',0],
      ['Follow-up','After the visit, record her feedback and ask permission to send comparable homes.',4]]],
    hospitality:['care','A stay in Room 206','See a guest request move between shifts.',[
      ['Reservation','Two people want a twin room. Reservations checks the rate and inventory before confirming.',0],
      ['Arrival','The front desk checks room readiness and assigns 206. The guest requests help with luggage.',5],
      ['Stay','Two extra towels for 206. Housekeeping takes the request and records delivery.',3],
      ['Checkout','The guest asks to stay until 2 pm. The duty manager checks the next arrival before approving a change.',1],
      ['Handover','The next shift checks that the room was serviced and follows up on the stay.',2]]],
    medical:['reception','A request at reception','See what staff verify before making a change.',[
      ['Callback','Collect a callback preference and a return number. Leave symptoms and clinical details out of the example.',0],
      ['Reschedule','Reception verifies identity and agrees a replacement time before releasing the original appointment.',1],
      ['Registration','Record a preferred contact window for a new appointment. Staff check availability and collect any necessary details privately.',2]]]
  }
  const [photo,heading,intro,chapters]=cases[slug]
  const section=document.createElement('section')
  section.className='fieldStory wrap'
  section.id='field-story'
  section.innerHTML='<img loading="lazy" alt="" src="/campaign/'+photo+'.webp"><div><small class="label">Illustrative journey</small><h2>'+heading+'</h2><p>'+intro+'</p><div class="chapterList" role="group" aria-label="Explore the journey"></div><div class="storyLine" aria-live="polite"><small></small><p></p></div><a class="go" href="#routes">Try this task ↑</a></div>'
  routes.after(section)
  const list=section.querySelector('.chapterList')
  function select(i){
    const [,copy,index]=chapters[i]
    Array.from(list.children).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
    section.querySelector('.storyLine small').textContent=(i+1)+' / '+chapters.length+'　'+window.elnovaRouteTasks[slug][index]
    const line=section.querySelector('.storyLine p')
    line.textContent=copy
    if(document.documentElement.dataset.motion==='running'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      line.animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:310,easing:'ease-out'})
    }
    section.querySelector('.go').onclick=()=>{
      const route=find('[data-route="'+index+'"]')
      if(route)route.click()
      else window.setElnovaSelection(slug,window.elnovaRouteTasks[slug][index])
    }
  }
  chapters.forEach(([title],i)=>{
    const b=document.createElement('button')
    b.textContent=title
    b.onclick=()=>select(i)
    list.append(b)
  })
  select(Math.max(0,chapters.findIndex(c=>window.elnovaRouteTasks[slug][c[2]]===window.elnovaSelection().task)))
  if(slug==='medical'){
    section.insertAdjacentHTML('beforeend','<details><summary>Who can change an appointment?</summary><p>In this example, the assistant records a request. Reception checks identity, confirms the replacement and records the decision. If verification fails, the appointment stays unchanged. Clinical questions go to practice staff. Use fictional details only.</p><a class="go" href="/trust/">How we handle information ↗</a></details>')
  }
  if(slug==='real-estate'){
    const calc=document.createElement('details')
    calc.innerHTML='<summary>Model a month of property leads</summary><p>Illustrative scenario in INR. Adjust the assumptions to match your pipeline.</p><div></div><output aria-live="polite"></output><p>Leads × contact rate × attendance among contacts × sales per attendee. Gross commission excludes other expenses. Fractional sales represent an average over many months.</p>'
    section.append(calc)
    const fields=['Monthly leads','Cost per lead (₹)','Contact rate (%)','Attendance (%)','Close rate (%)','Commission per sale (₹)']
    const inputs=fields.map((label,i)=>{
      const wrap=document.createElement('label')
      wrap.textContent=label
      const input=document.createElement('input')
      input.type='number'
      input.required=true
      input.min=0
      input.max=i>=2&&i<=4?100:100000000
      input.value=[250,650,84,17,8,60000][i]
      wrap.append(input)
      calc.querySelector('div').append(wrap)
      return input
    })
    calc.oninput=()=>{
      const out=calc.querySelector('output')
      if(inputs.some(e=>!e.validity.valid)){out.value='Enter non-negative whole numbers and rates from 0 to 100.';return}
      const [leads,cost,contact,attend,close,fee]=inputs.map(e=>e.valueAsNumber)
      const sales=leads*contact*attend*close/1e6
      const amount=n=>'₹'+Math.round(n).toLocaleString('en-IN')
      out.value=sales.toFixed(2)+' expected sales · '+amount(sales*fee)+' gross commission · '+amount(leads*cost)+' lead spend'
    }
    calc.oninput()
  }
})()
