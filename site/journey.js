(() => {
  const $=id=>document.getElementById(id)
  const all=q=>[...document.querySelectorAll(q)]
  const names={'real-estate':'Real estate',hospitality:'Hospitality',medical:'Medical practices'}
  const sent=new Set()
  const track=window.trackElnova=(event,industry=document.body.dataset.industry||'other')=>{
    const key=event+industry
    if(sent.has(key)&&!['pdf','consult'].includes(event))return
    sent.add(key)
    fetch('/event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,industry}),keepalive:true}).then(response=>response.text()).catch(()=>{})
  }
  track('visit')
  document.addEventListener('scenario',()=>track('industry'))
  document.addEventListener('play',e=>{if(e.target.closest('#voice'))track('call_play')},true)
  document.addEventListener('change',e=>{
    if(e.target.closest('.estimate,#calculator'))track('estimate')
    if(e.target.closest('#planner'))track('plan')
  })
  $('planFile')?.addEventListener('click',()=>track('pdf'))
  const sector=$('vertical')
  const reset=document.createElement('button')
  reset.className='resetSector'
  $('libraryMenu').append(reset)
  function showContext(){
    const slug=document.body.dataset.industry
    reset.hidden=!slug
    reset.textContent='Clear '+(names[slug]||'industry')+' selection'
  }
  reset.onclick=()=>{
    window.clearElnovaSelection()
    location.assign('/')
  }
  showContext()
  document.addEventListener('scenario',showContext)
  if(sector){
    const titles={'real-estate':['Turn enquiries','into site visits.'],hospitality:['Turn enquiries','into stays.'],medical:['Stay on top of','patient calls.']}
    const head=document.querySelector('.pitch h1'),quick=$('quickListen')
    const player=()=>document.querySelector('#voice [data-call]:not([hidden]) audio')
    const recordings={'real-estate':'a viewing enquiry',hospitality:'a booking enquiry',medical:'a callback request'}
    function playback(){
      const audio=player()
      const live=!audio.paused
      quick.classList.toggle('playing',live)
      quick.querySelector('span').textContent=(live?'Pause sample':'Hear '+recordings[sector.value])+' · '+Math.ceil(+audio.closest('[data-call]').dataset.duration)+'s'
      document.body.classList.toggle('hearing',live)
    }
    const messages={
      'real-estate':'We answer property enquiries, check buyer preferences and propose viewing times. Your agent confirms access with the seller.',
      hospitality:'We answer booking enquiries and route guest requests to the right desk. Your team approves rate changes and late checkouts.',
      medical:'We organise callback and appointment requests so your reception team can verify details and confirm changes. Clinical decisions stay with your staff.'
    }
    const picks=all('[data-pick]')
    function cycleSample(direction){
      const keys=Object.keys(names)
      const next=(keys.indexOf(sector.value)+direction+keys.length)%keys.length
      window.setElnovaSelection(keys[next],window.elnovaTasks[keys[next]][0])
    }
    $('sampleBack').onclick=()=>cycleSample(-1)
    $('sampleNext').onclick=()=>cycleSample(1)
    function personalise(){
      const slug=document.body.dataset.industry
      picks.forEach(b=>b.setAttribute('aria-pressed',String(slug===b.dataset.pick)))
      if(slug){
        const [line,em]=titles[slug]
        document.querySelector('.pitch p').textContent=messages[slug]
        head.firstChild.textContent=line
        head.querySelector('em').textContent=em
      }
      const [name,,before,after,owner,decision]=window.elnovaScenario()
      const approval=owner+' · '+decision
      $('currentExample').textContent=name
      $('currentProcess').textContent=before
      $('proposedProcess').textContent=after
      $('humanCheck').textContent=approval
      playback()
    }
    picks.forEach(b=>b.onclick=()=>{
      sector.value=b.dataset.pick
      sector.dispatchEvent(new Event('change',{bubbles:true}))
    })
    for(const audio of all('#voice audio')){
      for(const event of ['play','pause','ended','error'])audio.addEventListener(event,playback)
    }
    quick.onclick=()=>{
      const card=player().closest('.callCard')
      if($('voice').hidden)document.querySelector('.mobileTools a[href="#voice"]').click()
      card.querySelector('.callControls button').click()
    }
    document.addEventListener('scenario',personalise)
    window.addEventListener('elnova-selection',personalise)
    personalise()
    const next=document.createElement('a')
    next.href='#planner'
    next.className='go planNext'
    next.textContent='Build a proposal with these figures →'
    $('worksheet').after(next)
    const phases=all('.phaseTabs button')
    function stage(i){
      phases.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
      all('.phaseCards>div').forEach((p,j)=>p.hidden=i!==j)
    }
    phases.forEach((b,i)=>b.onclick=()=>stage(i))
    stage(0)
  }
  const guide=document.querySelector('.finderGuide')
  if(guide){
    // Make the recommended example the first reachable action on small screens.
    $('guideGo').before($('guideExample'))
    $('guideExample').after($('guideRequest'))
    const rows=[
      [0,'Answer enquiries','an after-hours enquiry','time to first reply',''],
      [1,'Document processing','an invoice with a missing field','minutes per verified invoice','document-intelligence'],
      [2,'Data controls','a restricted record','blocked unauthorised lookups','ai-trust-privacy'],
      [0,'Lead follow-up','an unanswered request','completed follow-ups','revenue-operations'],
      [1,'Reporting','a recurring report','time per report','reporting-analytics'],
      [1,'Systems integration','a duplicate record','manual corrections','systems-integration']
    ]
    function recommend(commit){
      const slug=$('guideSector').value
      const [group,label,sample,metric,path]=rows[$('guideTask').selectedIndex]
      const topic=path?label:window.elnovaTasks[slug][0]
      const system=$('guideSystem').value
      const approach=['Test one example using','Check the manual process first with','Run a shift trial with'][$('guideVolume').selectedIndex]
      const connection=['Route replies to one owner.','Map the required columns.','Verify read and write permissions.','Start with a manual handover.'][$('guideSystem').selectedIndex]
      const summary=names[slug]+' · '+system+' · '+$('guideVolume').value+'. '+approach+' '+sample+'. '+connection+' Measure '+metric+'.'
      $('guideChoice').textContent=summary
      $('guideGo').href='#group'+group
      const category=['AI receptionists','Business automation','Custom AI systems'][group]
      const partner=['Workflow automation','Systems integration','Team enablement','Workflow automation','Systems integration','Reporting'][$('guideTask').selectedIndex]
      $('guideGo').textContent='Explore '+category.toLowerCase()+' ↓'
      $('guidePair').textContent=category+' · Also consider '+partner.toLowerCase()
      $('guideExample').textContent='Try '+topic.toLowerCase()+' ↗'
      $('guideRequest').textContent='Start my free review ↗'
      $('guideExample').href=path?'/services/'+path+'/':'/demo/'+slug+'/'
      if(commit){
        $('labSector').value=slug
        $('labSector').dispatchEvent(new Event('change'))
        window.setElnovaSelection(slug,topic)
        window.elnovaChoice={topic,summary}
        try{sessionStorage.setItem('elnova-guide',JSON.stringify({slug,topic,system:$('guideSystem').selectedIndex,volume:$('guideVolume').selectedIndex,summary}))}catch{}
        $('guideExample').search=window.elnovaQuery()
        track('industry')
        showContext()
      }
    }
    guide.addEventListener('change',()=>recommend(true))
    $('guideExample').addEventListener('click',()=>recommend(true))
    $('guideRequest').onclick=()=>{recommend(true);document.querySelector('header .btn').click()}
    $('labSector').addEventListener('change',()=>{
      const slug=$('labSector').value
      if(slug!==window.elnovaSelection().industry)window.setElnovaSelection(slug)
      recommend(false)
      showContext()
    })
    const index=rows.findIndex(row=>row[1]===window.elnovaSelection().task)
    if(index>=0)$('guideTask').selectedIndex=index
    try{
      const saved=JSON.parse(sessionStorage.getItem('elnova-guide'))
      if(saved?.slug===$('guideSector').value&&saved.topic===window.elnovaSelection().task){
        $('guideSystem').selectedIndex=saved.system
        $('guideVolume').selectedIndex=saved.volume
      }
    }catch{}
    recommend(false)

  }
  try{
    const saved=JSON.parse(sessionStorage.getItem('elnova-guide'))
    const {industry,task}=window.elnovaSelection()
    if(saved?.slug===industry && saved.topic===task && typeof saved.summary==='string'){
      window.elnovaChoice={topic:task,summary:saved.summary}
    }
  }catch{}
  const contextLink=document.querySelector('.follow')
  if(contextLink){
    const more=document.createElement('a')
    more.href='/services/'
    more.className='go nextRead'
    more.textContent='Find a solution for your workflow ↗'
    contextLink.after(more)
  }
})()

// Keep the highlight aligned when web fonts load, or the phone rotates.
;(() => {
  const switcher=document.querySelector('.sectorSwitch')
  if(!switcher || !window.ResizeObserver)return
  function position(){
    const button=switcher.querySelector('[aria-pressed=true]')
    switcher.classList.toggle('hasChoice',!!button)
    if(!button)return
    switcher.style.setProperty('--choice-left',button.offsetLeft+'px')
    switcher.style.setProperty('--choice-width',button.offsetWidth+'px')
  }
  const resize=new ResizeObserver(position)
  for(const button of switcher.querySelectorAll('button'))resize.observe(button)
  new MutationObserver(position).observe(switcher,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
  position()
})()

;(() => {
  const tabs=[...document.querySelectorAll('#delivery .termGrid button')]
  if(!tabs.length)return
  const explorer=tabs[0].closest('.termsExplorer')
  const paper=explorer.querySelector('.termPaper')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let manual=false
  function select(tab,byUser=true){
    if(byUser)manual=true
    if(tab.getAttribute('aria-pressed')==='true')return
    for(const item of tabs){
      item.setAttribute('aria-pressed',String(tab===item))
      document.getElementById(item.getAttribute('aria-controls')).hidden=tab!==item
    }
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>select(tab))
    tab.addEventListener('keydown',e=>{
      const delta={ArrowDown:1,ArrowRight:1,ArrowLeft:-1,ArrowUp:-1}[e.key]
      if(!delta)return
      e.preventDefault()
      const next=tabs[(i+delta+tabs.length)%tabs.length]
      next.focus()
      select(next)
    })
  })

  // Read the stationary container so the reveal never feeds back into scroll position.
  let frame=0
  function update(){
    frame=0
    const box=explorer.getBoundingClientRect()
    if(box.bottom<=0 || box.top>=innerHeight){
      if(!explorer.contains(document.activeElement))manual=false
      return
    }
    if(reduced.matches || document.documentElement.dataset.motion==='paused')return
    const top=box.top+paper.offsetTop
    const stacked=getComputedStyle(explorer).flexDirection==='column'
    const position=top/innerHeight
    const index=position>(stacked ? .48 : .34)?0:position>(stacked ? .26 : .16)?1:2
    if(!manual && !explorer.contains(document.activeElement))select(tabs[index],false)
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(update)
  }
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  document.addEventListener('elnova-motion',schedule)
  reduced.addEventListener('change',schedule)
  schedule()
})()
