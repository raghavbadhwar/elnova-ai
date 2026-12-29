(() => {
  const $ = id => document.getElementById(id)
  const masthead = document.querySelector('header')
  const compact = () => masthead.classList.toggle('compact', scrollY > 80)
  addEventListener('scroll', compact, {passive:true})
  compact()
  const search = $('searchPages')
  const field = search.querySelector('input')
  const links = [...search.querySelectorAll('a')]
  function openSearch() {
    search.showModal()
    field.select()
  }
  document.querySelector('.finder').onclick = openSearch
  search.querySelector('button').onclick = () => search.close()
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      openSearch()
    }
  })
  field.oninput = () => {
    const term = field.value.trim().toLowerCase()
    const query = term.replace(/hotels?/, 'hospitality').replace(/clinics?/, 'medical')
    links.forEach(link => link.hidden = !(link.textContent+' '+link.pathname).toLowerCase().includes(query))
    search.querySelector('p').hidden = links.some(link => !link.hidden)
  }
  field.onkeydown = e => {
    if (e.key === 'Enter') links.find(link => !link.hidden)?.click()
  }
  const supported=['real-estate','hospitality','medical']
  const explicit=document.querySelector('#demo')?.dataset.sector || new URLSearchParams(location.search).get('industry')
  let saved
  try {saved=sessionStorage.getItem('elnova-industry')}catch{}
  const selection=supported.includes(explicit)?explicit:saved
  if(supported.includes(selection)){
    document.body.dataset.industry=selection
    for(const field of document.querySelectorAll('#vertical,#labSector,#guideSector')) field.value=selection
  }
  const vertical = $('vertical')
  if (!vertical) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const mast = document.querySelector('.mast')
  mast.onpointermove = e => {
    if (reduced.matches || e.pointerType !== 'mouse') return
    const bounds = mast.getBoundingClientRect()
    mast.style.setProperty('--rx', (e.clientX / innerWidth - .5)*14+'deg')
    mast.style.setProperty('--ry', (.5-(e.clientY-bounds.top)/bounds.height)*10+'deg')
  }
  mast.onpointerleave = () => mast.removeAttribute('style')

  const examples = {
    'real-estate': [
      ['A viewing request','“Can I see the two-bedroom apartment on Saturday?”'],
      ['Check the diary','The listing is active. The agent has two openings, at 11 am and 3 pm.'],
      ['Offer a choice','“I can show you around at 11 or 3. Which suits you?” The buyer chooses 11.'],
      ['Viewing confirmed','Saturday, 11 am · The agent receives the viewing details and the buyer gets directions.'],
      ['A buyer waits overnight while the agent is out showing homes.','The buyer picks a time and the agent sees the confirmed viewing in the diary.']
    ],
    hospitality: [
      ['A direct enquiry','“Do you have a room for two this Friday?”'],
      ['Check availability','One garden room is open. The rate includes breakfast for two.'],
      ['Request approval','The guest asks for a late arrival. The night manager approves the request.'],
      ['Reservation confirmed','Friday · Garden room · The guest accepts the rate and the night team sees the arrival note.'],
      ['A late arrival request stays in the inbox when the day shift ends.','The night manager sees the request and approves it before the guest receives a promise.']
    ],
    medical: [
      ['A callback request','“I missed your call. Could reception call me back between 9 and 11?”'],
      ['Record the window','The request goes to reception with the preferred callback window. The appointment stays unchanged.'],
      ['Assign a receptionist','A receptionist accepts the task and calls at 10 am. They verify the caller before discussing the appointment.'],
      ['Callback completed','Reception confirms the existing appointment with the caller and closes the callback task.'],
      ['A callback sits on a handwritten list while the original time remains booked.','Reception has a named callback owner and a record of the completed call.']
    ]
  }
  const deskNotes={
    'real-estate':['New lead · Saturday viewing requested','Agent diary · Two times available','Buyer selected 11 am · Check the slot again','Diary updated · Directions sent'],
    hospitality:['Reservations · Friday enquiry for two','Room inventory · Garden room available','Night manager · Late arrival approved','Front desk · Arrival note saved'],
    medical:['Callback queue · Original slot held','Callback window · 9 to 11 am','Reception · Identity checked','Callback complete · Original time held']
  }
  function workflow(){
    const [job,tool,before,step,owner,decision,measure]=window.elnovaScenario()
    const custom=window.elnovaTasks[vertical.value].indexOf(job)>0
    if(!custom)return null
    return {
      steps:[[job,before],['Prepare the record',step],[owner+' review',decision],['Record the outcome','Track '+measure+'. Keep unresolved items visible until the team verifies the result.'],[before,step+' '+decision]],
      notes:[job+' · Awaiting review',tool+' · Prepared',owner+' · Decision required','Staff log · Outcome recorded'],
      day:[[before,step],['The decision needs a second check.',owner+' · '+decision],['The next shift has to check the original record.','The record shows the decision and any work still pending.']]
    }
  }
  let manual = false
  const run = $('run')
  let step = 0, timer, after = false
  const stages = ['Receive the enquiry','Check availability','Agree the details','Confirm the booking'].map((label,i) => {
    const b = document.createElement('button')
    b.innerHTML = '<span>0'+(i+1)+'</span>'+label
    b.onclick = () => {stop(); show(i)}
    $('stages').append(b)
    return b
  })
  const choices=[...document.querySelectorAll('.parallelChoice button')]
  let currentProcess=false
  choices.forEach((button,k)=>button.onclick=()=>{
    stop()
    currentProcess=k===0
    choices.forEach((el,n)=>el.setAttribute('aria-pressed',String(n===k)))
    show(step)
  })
  function show(i) {
    step = i
    $('sceneImage').style.setProperty('--frame',1+step*.024)
    $('workflow').style.setProperty('--progress',(step+1)/stages.length)
    const selected=workflow()
    const labels=window.elnovaServiceTask()?['Identify the issue','Check the record','Ask the reviewer','Record the outcome']:selected?['Receive the request','Check the record','Ask the owner','Record the outcome']:['Receive the enquiry','Check availability','Agree the details','Confirm the booking']
    const steps=!selected&&vertical.value==='medical'?['Receive the request','Record the window','Return the call','Log the outcome']:labels
    stages.forEach((btn,i)=>{btn.lastChild.textContent=steps[i]})
    const [title,copy] = (selected?.steps||examples[vertical.value])[step]
    stages.forEach((b,n) => b.setAttribute('aria-current', n===step))
    $('story').innerHTML = '<h3>'+title+'</h3><p>'+copy+'</p>'
    $('handoff').textContent=(selected?.notes||deskNotes[vertical.value])[step]
    if(currentProcess){
      const [,tool,before,,owner,,measure]=window.elnovaScenario()
      const record=window.elnovaScenario()[8]||'request'
      const heading=[window.elnovaServiceTask()?'Current issue':'Incoming enquiry','Manual lookup','Waiting for a decision','Follow-up'][step]
      const line=[before,'A staff member looks up the '+record+' in the '+tool.toLowerCase()+'.','The '+record+' waits for a decision from the person responsible.','Someone has to match the reply to the original '+record+' and update the record.'][step]
      $('story').innerHTML='<h3>'+heading+'</h3><p>'+line+'</p>'
      $('handoff').textContent=step===3?'Check '+measure+' manually.':'Responsible team · '+owner
    }
    if(manual && (timer||step===3))window.trackElnova?.(step===3?'demo_complete':'demo_start')
    run.textContent = timer ? 'Pause' : step===3 ? 'Replay' : step ? 'Resume' : 'Play example'
  }
  function stop() {
    clearInterval(timer)
    timer = null
  }
  run.onclick = () => {
    if (timer) stop()
    else {
      if (step===3) step=0
      timer=setInterval(() => {
        if (step===2) stop()
        show(step+1)
      },4800)
    }
    show(step)
  }
  const compare = [...document.querySelectorAll('.switch button')]
  const day = {
    'real-estate':[
      ['An evening request goes to the general inbox.','The buyer receives a reply and a named agent.'],
      ['The agent needs to ask which apartment the buyer meant.','The request already includes the listing and preferred time.'],
      ['The next shift has to reread the thread.','The agent sees a viewing time and the parking question to check.']
    ],
    hospitality:[
      ['A late arrival request is buried in a reservation email.','The booking record flags the guest’s expected arrival.'],
      ['The front desk has to chase a manager by phone.','The duty manager has one clear decision in the queue.'],
      ['The night shift has no record of the decision.','The decision and arrival note are handed to the night desk.']
    ],
    medical:[
      ['A missed call is written on a paper list.','A callback task goes to a named receptionist.'],
      ['Two people may return the same call.','A single owner verifies the caller before discussing a change.'],
      ['The desk checks the diary again to see what happened.','The record shows whether the change was confirmed or still needs action.']
    ]
  }
  $('moment').oninput=()=>{
    const moment=Number($('moment').value)
    const time={'real-estate':['18:15','18:30','20:00'],hospitality:['16:15','17:30','22:00'],medical:['09:10','10:00','13:30']}
    $('clockFace').textContent=time[vertical.value][moment]
    $('moment').setAttribute('aria-valuetext',time[vertical.value][moment]+' · '+[window.elnovaServiceTask()?'Intake':'Enquiry','Review','Handover'][moment])
    const [before,after]=(workflow()?.day||day[vertical.value])[Number($('moment').value)]
    $('parallel').innerHTML='<div><strong>Before</strong><p>'+before+'</p></div><div><strong>With Elnova</strong><p>'+after+'</p></div>'
  }
  function comparison() {
    compare.forEach((b,i) => b.setAttribute('aria-pressed', Boolean(i)===after))
    $('contrast').textContent = (workflow()?.steps||examples[vertical.value])[4][Number(after)]
  }
  compare.forEach((b,i) => b.onclick = () => {after=Boolean(i); comparison()})
  function chooseIndustry() {
    stop()
    show(0)
    comparison()
    $('moment').oninput()
    const slug=vertical.value
    document.body.dataset.scene=slug
    // Each recording illustrates one specific call, regardless of the selected task.
    document.querySelector('.listen').textContent={
      'real-estate':'Hear a viewing enquiry ↓',
      hospitality:'Hear a booking enquiry ↓',
      medical:'Hear a callback request ↓'
    }[slug]
    document.querySelectorAll('[data-call]').forEach(group=>{
      group.hidden=group.dataset.call!==slug
      if(group.hidden) group.querySelector('audio').pause()
    })
    document.querySelectorAll('.scene[data-industry]').forEach(link=>link.setAttribute('aria-current',link.dataset.industry===slug))
    $('unit').textContent=({'real-estate':'possible viewings',medical:'possible appointments',hospitality:'possible reservations'})[slug]+' per month'
    $('sceneImage').style.backgroundImage='url(/campaign/'+slug+'-detail.webp)'
    document.dispatchEvent(new Event('scenario'))
    window.refreshMetric?.()
    $('workspace').textContent='Try the demo →'
    $('workspace').href = '/demo/'+vertical.value+'/'+window.elnovaQuery()
    $('worksheet').href = '/industries/'+vertical.value+'/'+window.elnovaQuery()+'#calculator'
    $('worksheet').textContent = vertical.selectedOptions[0].textContent+' calculator ↗'
  }
  vertical.onchange = () => {
    manual=true
    const {industry,task}=window.elnovaSelection()
    window.setElnovaSelection(vertical.value,industry===vertical.value||window.elnovaServiceTask()?task:null)
  }
  vertical.value=window.elnovaSelection().industry
  chooseIndustry()
  window.addEventListener('elnova-selection',({detail})=>{
    vertical.value=detail.industry
    chooseIndustry()
  })
  const scene = document.querySelector('.theatre')
  let waiting
  function playVisible() {
    manual = true
    stop()
    show(0)
    waiting?.disconnect()
    if (reduced.matches || !window.IntersectionObserver) return
    waiting = new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting) {
        waiting.disconnect()
        if(!timer) run.click()
      }
    },{threshold:.9})
    waiting.observe(run)
  }
  document.querySelectorAll('.scene[data-industry]').forEach(card=>{
    card.onclick=()=>{
      // A photo advertises a specific example, even after trying a different task.
      const slug=card.dataset.industry
      currentProcess=false
      choices.forEach((button,index)=>button.setAttribute('aria-pressed',String(index===1)))
      window.setElnovaSelection(slug,window.elnovaRouteTasks[slug][0])
      playVisible()
    }
  })
  document.querySelector('.watch').onclick = playVisible
  function takeControl(){
    manual=true
    waiting?.disconnect()
  }
  $('workflow').addEventListener('pointerdown', takeControl)
  $('workflow').addEventListener('keydown', takeControl)
  if(window.IntersectionObserver) new IntersectionObserver(([entry])=>{
    if(timer && !entry.isIntersecting){stop(); show(step)}
  }).observe(scene)
  addEventListener('scroll', () => {
    if (manual || timer || reduced.matches || innerWidth<761) return
    const center = innerHeight*.55
    const index = stages.findIndex(b => {
      const box = b.getBoundingClientRect()
      return box.top <= center && box.bottom > center
    })
    if (index>=0 && index!==step) show(index)
  }, {passive:true})
  const chart=document.querySelector('.bars')
  chart.innerHTML='<div><span></span><i></i><b></b></div>'.repeat(3)
  const estimate=$('estimate')
  let frame, displayed=Number(estimate.value)
  function updateEstimate(target){
    cancelAnimationFrame(frame)
    // Leave the live region and the calculator value exact while the visual count settles.
    estimate.value=target
    const start=performance.now(), from=displayed
    function draw(now){
      const fraction=Math.min(1,Math.max(0,(now-start)/300))
      if(fraction===1 || from===target || reduced.matches || document.documentElement.dataset.motion==='paused'){
        displayed=target
        delete estimate.dataset.count
        return
      }
      displayed=Math.round(target+(from-target)*(1-fraction)**3)
      estimate.dataset.count=displayed
      frame=requestAnimationFrame(draw)
    }
    draw(start)
  }
  $('missed').oninput = $('rate').oninput = () => {
    const count=Number($('missed').value), rate=Number($('rate').value)
    $('missCount').value = count
    $('rateCount').value = rate+'%'
    const forecast=r=>Math.round(count*r/100)
    updateEstimate(forecast(rate))
    const rates=[Math.max(0,rate-5),rate,Math.min(rate+5,100)]
    rates.forEach((r,i)=>{
      const row=chart.children[i], value=forecast(r)
      row.firstChild.textContent=r+'%'
      row.lastChild.textContent=value
      row.querySelector('i').style.setProperty('--width',100*value/Math.max(1,forecast(rates[2]))+'%')
    })
    $('sensitivity').textContent='Booking rate × missed enquiries, rounded. Try five percentage points either side of your estimate.'
    window.refreshMetric?.()

  }
  $('rate').oninput()
})()
