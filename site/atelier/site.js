(() => {
  const $ = id=>document.getElementById(id)
  const all = query=>Array.from(document.querySelectorAll(query))
  const industry = ()=> $('vertical')?.value || $('demo')?.dataset.sector || $('labSector')?.value || document.body.dataset.industry || 'other'
  const topics={
    'real-estate':['Viewing requests','Lead follow-up','Property marketing'],
    hospitality:['Direct bookings','Guest requests','Room readiness'],
    medical:['Reception callbacks','Appointment changes','Registration'],
    other:['Workflow review','Systems integration','Reporting']
  }
  const rememberIndustry=()=>{
    const slug=industry()
    if(!Object.hasOwn(topics,slug) || slug==='other') return
    if($('demo') || document.body.dataset.industry || new URLSearchParams(location.search).get('industry')===slug){
      document.body.dataset.industry=slug
      try{sessionStorage.setItem('elnova-industry',slug)}catch{}
    }
    for(const link of all('header a, footer a, .before a')){
      if(link.origin===location.origin && link.pathname==='/' && document.body.dataset.industry) link.search='?industry='+slug
    }
  }
  rememberIndustry()
  document.addEventListener('scenario',rememberIndustry)
  const dialog=$('consult')
  const move=$('advance')
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone
  const steps=all('#consult .step')
  const progress=$('reviewProgress')
  const receiptKey='elnova-last-review'
  let latest
  function saveReceipt(data){
    latest=data
    $('lastReview').hidden=!latest
    try{
      if(data) sessionStorage.setItem(receiptKey,JSON.stringify(data))
      else sessionStorage.removeItem(receiptKey)
    }catch{}
  }
  try{saveReceipt(JSON.parse(sessionStorage.getItem(receiptKey)))}catch{}
  async function checkStatus(){
    const current=latest
    $('progressRef').textContent=current.reference
    $('statusDetail').textContent='Checking the local inbox…'
    const steps=progress.querySelectorAll('li')
    steps.forEach(step=>step.removeAttribute('aria-current'))
    $('refreshStatus').disabled=true
    try{
      const response=await fetch('/review-status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(current),signal:AbortSignal.timeout(6000)})
      if(!response.ok)throw Error()
      const {status}=await response.json()
      if(current!==latest)return
      const active=['received','reviewing','approved'].indexOf(status)
      if(active>=0)steps[active].setAttribute('aria-current','step')
      $('statusDetail').textContent=({received:'Your request is in the local inbox.',reviewing:'Your plan is under review.',approved:'Approved internally. Email delivery is simulated.',closed:'The request has been closed.'})[status]
    }catch{
      $('statusDetail').textContent='Status unavailable. Keep your reference and retry later.'
    }finally{$('refreshStatus').disabled=false}
  }
  $('showProgress').onclick=$('lastReview').onclick=()=>{progress.showModal();checkStatus()}
  $('closeProgress').onclick=()=>progress.close()
  $('refreshStatus').onclick=checkStatus
  $('forgetStatus').onclick=()=>{saveReceipt(null);progress.close();$('showProgress').hidden=true}
  let index=0, busy=false, requestId, lastPayload, context
  const business=$('business'),need=$('need')
  function fillTopics(preferred=''){
    const slug=business.value
    const options=[...new Set([preferred,...(window.elnovaTasks[slug]||[]),...(topics[slug]||[]),'Document processing','Data controls','Workflow audit','Discuss a pilot'].filter(Boolean))]
    need.replaceChildren(new Option('Choose a focus',''),...options.map(t=>new Option(t,t)))
    need.value=preferred
    $('include').checked=false
    dialog.querySelector('.include').hidden=!!dialog.dataset.plan || !$('estimate') || slug!==industry() || !slug
  }
  const proposalDrafts=new Map()
  let priorFocus
  const updateProposal=()=>{
    if(!dialog.dataset.proposal)return
    proposalDrafts.set(priorFocus,$('rvBrief').value)
    priorFocus=business.value+'/'+need.value
    if(proposalDrafts.has(priorFocus)){
      $('rvBrief').value=proposalDrafts.get(priorFocus)
      return
    }
    const row=window.elnovaScenario({industry:business.value,task:need.value})
    $('rvBrief').value=row?[row[0]+' · '+row[1],row[3],row[4]+' · '+row[5]].join('\n'):''
  }
  business.onchange=()=>{context=null;fillTopics();updateProposal()}
  need.onchange=()=>{
    updateProposal()
    context=null
    $('include').checked=false
    dialog.querySelector('.include').hidden=business.value!==industry()||need.value!==$('planTask')?.value
  }
  function timeText(){
    if(!$('preferred').value)return ''
    return new Date($('preferred').value+'T'+$('clock').value).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})+' ('+zone+')'
  }
  function payload(){
    const brief=dialog.dataset.proposal?'Implementation proposal requested\n'+$('rvBrief').value.trim():dialog.dataset.expert?('Expert review requested\n'+$('rvBrief').value.trim()):[dialog.dataset.plan,context?.summary,$('include').checked?(window.pilotEstimate?.()||''):null].filter(Boolean).join('\n')
    return {name:$('contactName').value.trim(),company:$('leadCompany').value.trim(),email:$('contactEmail').value.trim(),industry:business.value,topic:need.value,preferred:timeText(),brief,source:location.pathname}
  }
  let written,plainRequest=''
  const notes=document.createElement('details')
  notes.className='attachedNotes'
  notes.innerHTML='<summary>Review and edit attached notes</summary>'
  $('rvBriefLabel').before(notes)
  notes.append($('rvBriefLabel'))
  notes.hidden=true
  const previewNotice=document.createElement('p')
  previewNotice.textContent='Local preview · Use fictional contact details only.'
  previewNotice.hidden=true
  notes.before(previewNotice)
  function recap(d){
    const industry=business.selectedOptions[0].textContent
    const preference=d.preferred?'Preferred time · '+d.preferred:dialog.dataset.proposal?'Proposal by email':dialog.dataset.expert?'Written review · No call requested':'Time to be arranged by email'
    plainRequest=[industry+' · '+d.topic,d.company,d.name+' · '+d.email,preference,d.brief].filter(Boolean).join('\n')
    const box=$('recap')
    box.replaceChildren()
    function line(tag,text,parent=box){
      const el=document.createElement(tag)
      el.textContent=text
      parent.append(el)
      return el
    }
    const unchanged=written&&written.brief.trim()===$('rvBrief').value.trim()
    line('small',unchanged?written.context:industry)
    line('strong',d.topic)
    if(unchanged)line('b',written.result)
    const contact=line('dl','')
    line('dt','Contact',contact)
    line('dd',[d.name,d.company].filter(Boolean).join(' · '),contact)
    line('dd',d.email,contact)
    line('dt','Next step',contact)
    line('dd',preference,contact)
    if(d.brief){
      if(written){
        const more=line('details','')
        line('summary','View attached notes',more)
        line('div',d.brief,more)
      }else line('div',d.brief)
    }
  }
  function display(n){
    index=n
    steps.forEach((s,i)=>s.hidden=i!==n)
    $('progress').textContent=n===3?'Enquiry receipt':dialog.dataset.proposal?'Implementation proposal · '+n+' / 2':dialog.dataset.expert?'Expert review   ·   '+n+' / 2':'Free consultation   ·   30 min   ·   '+(n+1)+' / 3'
    $('meetingTitle').textContent=[dialog.dataset.plan?'Discuss your plan':'What should we discuss?','How can we reach you?','Review your request','Enquiry received'][n]
    $('previous').hidden=n===0||n===3||(n===1&&(!!dialog.dataset.expert||!!dialog.dataset.proposal))
    $('feedback').textContent=''
    move.textContent=['Contact details →','Review request →','Send to local inbox →','Done'][n]
    if(n===2){
      const d=payload()
      recap(d)
      $('mailBrief').href='mailto:elnova@elnovaai.com?subject='+encodeURIComponent((dialog.dataset.proposal?'Proposal request · ':dialog.dataset.expert?'Free AI Opportunity Review · ':'Consultation request · ')+d.topic)+'&body='+encodeURIComponent(plainRequest)
    }
    dialog.scrollTop=0
    $('meetingTitle').focus({preventScroll:true})
  }
  all('a[href^="https://docs.google.com/forms/"]').filter(link=>link.id!=='alternate').forEach(link=>{
    link.setAttribute('aria-haspopup','dialog')
    link.onclick=e=>{
      if(!dialog.showModal || e.metaKey || e.ctrlKey)return
      e.preventDefault()
      const plan=!!dialog.dataset.plan
      const slug=document.body.dataset.industry||''
      context=plan?null:window.elnovaChoice
      business.value=plan?industry():slug
      const scoped=link.closest('.package')?.querySelector('summary')?.textContent.trim()
      const task=$('planTask')?.value
      const topic=plan?task:scoped||context?.topic||document.body.dataset.topic||(slug&&task?task:'')
      if(topic!==context?.topic||plan)context=null
      fillTopics(topic)
      if(topic!==task)dialog.querySelector('.include').hidden=true
      $('callTopics').hidden=plan
      $('callHint').textContent=plan?'Your pilot plan will be included for review.':'We’ll identify one test and the tools it needs. Use fictional details in this local preview.'
      const now=new Date()
      $('preferred').min=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
      $('timezone').textContent='Time zone · '+zone+'. Leave both date and time empty to arrange by email.'
      dialog.showModal()
      dialog.dispatchEvent(new Event('consultation'))
      window.trackElnova?.('consult')
      display(0)
    }
  })
  window.requestProposal=(selection=window.elnovaSelection(),extra='')=>{
    const {industry:slug,task}=selection
    const [,tool,,step,owner,decision]=window.elnovaScenario(selection)
    context=null
    business.value=slug
    fillTopics(task)
    previewNotice.hidden=notes.hidden=$('rvBriefLabel').hidden=false
    notes.open=true
    priorFocus=slug+'/'+task
    dialog.dataset.proposal='yes'
    $('callTopics').hidden=false
    notes.before($('callTopics'))
    notes.querySelector('summary').textContent='Edit your project brief'
    $('rvBriefLabel').firstChild.textContent='Scope and requirements · each focus keeps its own draft'
    $('rvBrief').value=[task+' · '+tool, step, owner+' · '+decision,extra || (window.elnovaChoice?.topic===task?window.elnovaChoice.summary:'')].filter(Boolean).join('\n')
    $('timezone').textContent='We’ll review your brief and reply by email. A call is optional. '+zone
    $('preferred').min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
    dialog.showModal()
    window.trackElnova?.('proposal_start',slug)
    display(1)
    $('meetingTitle').textContent='Request a proposal'
  }
  window.openReviewContact=(slug,label,brief,report)=>{
    written={brief,...report}
    previewNotice.hidden=false
    notes.hidden=false
    notes.open=false
    context=null
    business.value=slug
    fillTopics(label)
    dialog.dataset.expert='yes'
    $('rvBriefLabel').hidden=false
    $('rvBrief').value=brief
    const now=new Date()
    $('preferred').min=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
    $('timezone').textContent='Optional call · '+zone+'. Leave both fields blank for a written plan only.'
    dialog.showModal()
    display(1)
  }
  $('dismiss').onclick=()=>{discard();dialog.close()}
  $('previous').onclick=()=>display(index-1)
  dialog.oncancel=e=>{if(busy)e.preventDefault();else discard()}
  dialog.onclose=()=>{if(!dialog.open)discard()}
  function discard(){
    dialog.querySelectorAll('input').forEach(input=>{if(input.type==='checkbox')input.checked=false;else input.value=''})
    $('contactEmail').setCustomValidity('')
    written=null
    plainRequest=''
    previewNotice.hidden=true
    notes.hidden=true
    if(dialog.dataset.proposal)$('callHint').after($('callTopics'))
    proposalDrafts.clear()
    delete dialog.dataset.proposal
    $('rvBriefLabel').firstChild.textContent='Review notes'
    notes.querySelector('summary').textContent='Review and edit attached notes'
    delete dialog.dataset.expert
    $('rvBriefLabel').hidden=true
    $('rvBrief').value=''
    delete dialog.dataset.plan
    $('recap').textContent=$('proofReceipt').textContent=''
    $('mailBrief').removeAttribute('href')
    requestId=lastPayload=null
  }
  move.onclick=async()=>{
    if(busy)return
    if(index===3)return dialog.close()
    if(index===0){
      if(!business.reportValidity()||!need.reportValidity())return
      return display(1)
    }
    $('contactName').value=$('contactName').value.trim()
    if(index===1){
      if(dialog.dataset.proposal&&!$('rvBrief').value.trim()){
        notes.open=true
        $('feedback').textContent='Describe the work you need before reviewing your proposal request.'
        $('rvBrief').focus()
        return
      }
      if(dialog.dataset.proposal&&(!business.reportValidity()||!need.reportValidity()))return
      const email=$('contactEmail')
      email.setCustomValidity(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())?'':'Enter a complete email address.')
      email.oninput=()=>email.setCustomValidity('')
      if(!all('#consult input[required]').every(el=>el.reportValidity()))return
    }
    const date=$('preferred'),clock=$('clock')
    if(date.value||clock.value||date.validity.badInput||clock.validity.badInput){
      if(!date.value||!clock.value||!(new Date(date.value+'T'+clock.value)>new Date())){
        display(1)
        $('feedback').textContent='Choose both a future date and time, or clear both.'
        return
      }
    }
    if(index===1)return display(2)
    const data=payload(), signature=JSON.stringify(data)
    if(lastPayload!==signature){requestId=crypto.randomUUID();lastPayload=signature}
    busy=true
    move.disabled=$('previous').disabled=$('dismiss').disabled=true
    move.textContent='Saving…'
    try{
      const response=await fetch('/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,requestId}),signal:AbortSignal.timeout(9000)})
      if(!response.ok)throw Error()
      const receipt=await response.json()
      if(!receipt.reference)throw Error()
      $('showProgress').hidden=!dialog.dataset.expert
      if(dialog.dataset.expert)saveReceipt({requestId,reference:receipt.reference})
      $('proofReceipt').textContent=business.selectedOptions[0].textContent+' · '+data.topic
      const reference=document.createElement('strong')
      reference.textContent='Reference '+receipt.reference
      $('proofReceipt').append(reference)
      if(dialog.dataset.proposal)window.trackElnova?.('proposal_saved',data.industry)
      $('receiptNext').textContent=dialog.dataset.proposal?'Your project brief is in the local inbox. The next step is a scope and cost review. This preview does not send email.':dialog.dataset.expert
        ? 'Your request is saved. An Elnova consultant can check the figures and prepare a written pilot recommendation. Keep this reference and use the status link below to follow the review.'
        : 'Your call preferences are ready for the team to review. Wait for confirmation before adding a meeting to your calendar.'
      $('afterDemo').href=data.industry==='other'?'/services/':'/demo/'+data.industry+'/'
      display(3)
    }catch{
      move.textContent='Retry →'
      $('feedback').textContent='Receipt unconfirmed. Retry with the same details, or copy your request and email Elnova.'
    }finally{
      busy=false
      move.disabled=$('previous').disabled=$('dismiss').disabled=false
    }
  }
  $('copyBrief').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(plainRequest)
      $('feedback').textContent='Copied. Email the request to elnova@elnovaai.com.'
    }catch{
      $('feedback').textContent='Select the text above and copy it into an email to elnova@elnovaai.com.'
    }
  }

  if($('connections')){
    const nodes=all('.nodes button')
    const toggle=$('fault')
    let failed=false, active=0
    function refresh(){
      const [subject,system,,action,reviewer,approval]=window.elnovaScenario()
      const tailored=window.elnovaServiceTask()
      const [source,check,owner]=tailored?[subject,system,reviewer]:{
        'real-estate':['Viewing request','Agent calendar','Listing agent'],
        hospitality:['Guest enquiry','Room inventory','Duty manager'],
        medical:['Callback request','Reception diary','Reception lead'],
        other:['Customer request','Availability record','Assigned staff member']
      }[industry()]
      const records=[
        [source,'Keep the contact preference and request reference together. Exclude unrelated information.'],
        [check,failed?'The availability check timed out. No booking is written and no confirmation is sent.':'Read the current opening with approved access. Check again before making a change.'],
        [owner,failed?'Review the original reference before retrying. Reconcile any earlier update so the customer receives only one confirmation.':'Approve exceptions and record the outcome against the original request.']
      ]
      if(tailored){
        records[0][1]=action
        records[1][1]=failed?'The '+system.toLowerCase()+' did not respond. Pause the update. Check for a prior entry before retrying.':'Read the matching record. Keep its identifier with the task.'
        records[2][1]=approval
      }
      $('connections').querySelector('.statusBar strong').textContent=tailored?subject:'Follow an enquiry'
      all('#connections .mapInput span').forEach((e,i)=>e.textContent=(tailored?['Source','Record','Rules']:['Calls','Messages','Web forms'])[i])
      nodes.forEach((b,i)=>{
        b.textContent=(tailored?['Task','System','Owner']:['Enquiry','Check','Team'])[i]
        b.setAttribute('aria-pressed',active===i)
      })
      toggle.setAttribute('aria-pressed',failed)
      toggle.textContent=failed?'Restore connection':'Simulate outage'
      $('routeDetail').innerHTML='<h3>'+records[active][0]+'</h3><p>'+records[active][1]+'</p>'
    }
    nodes.forEach((b,i)=>b.onclick=()=>{active=i;refresh()})
    window.addEventListener('elnova-selection',()=>{failed=false;active=0;refresh()})
    toggle.onclick=()=>{failed=!failed;active=1;refresh()}
    document.addEventListener('scenario',()=>{failed=false;active=0;refresh()})
    refresh()
  }

  if($('faqSearch')){
    $('faqSearch').oninput=()=>{
      const q=$('faqSearch').value.trim().toLowerCase()
      const items=all('main details')
      items.forEach(d=>d.hidden=!d.textContent.toLowerCase().includes(q))
      all('main .split').forEach(s=>s.hidden=!s.querySelector('details:not([hidden])'))
      $('matches').textContent=q ? items.filter(d=>!d.hidden).length+' matching questions' : ''
      document.querySelector('.topics').hidden=!!q
    }
  }
  if($('constraint')){
    $('constraint').onchange=()=>{
      const [name,why,url]=[
        ['Test your existing tools','Try one simple rule first. Check for missed or duplicate records before adding software.','elnova-vs-no-code-automation-tools'],
        ['Map the handovers','A short audit can show which team owns each decision and what a delay costs.','elnova-vs-traditional-ai-consultancy'],
        ['Compare ownership costs','Include maintenance, integration testing and incident response in the internal estimate.','elnova-audit-vs-building-ai-in-house'],
        ['Request a scoped build','Bring an example and a measurable acceptance test. Ask whether a direct quote is possible.','elnova-audit-vs-building-ai-in-house']
      ][$('constraint').selectedIndex]
      $('choice').innerHTML='<h3>'+name+'</h3><p>'+why+'</p><a href="/compare/'+url+'/">Explore the trade-offs ↗</a>'
    }
    $('constraint').onchange()
  }

  if($('labSector')){
    const list=all('.labLinks a')
    $('labSector').onchange=()=>{
      const slug=$('labSector').value
      rememberIndustry()
      list[0].href='/?industry='+slug+'#voice'
      list[1].href='/demo/'+slug+'/'
      list[2].href='/?industry='+slug+'#connections'
      list[3].href='/industries/'+slug+'/#calculator'
      const examples={
        'real-estate':[['Qualify a property buyer',3],['Plan a viewing follow-up',4]],
        hospitality:[['Handle a late checkout',1],['Route a room repair',4]],
        medical:[['Move an appointment safely',1],['Request a new appointment',2]]
      }
      examples[slug].forEach(([title,task],index)=>{
        const link=list[4+index]
        link.firstChild.textContent=title+' '
        link.href='/?industry='+slug+'&task='+task+'#workflow'
      })
    }
    $('labSector').addEventListener('change',()=>{
      document.body.dataset.industry=$('labSector').value
      rememberIndustry()
      $('guideSector').value=$('labSector').value
    })
    $('labSector').onchange()
  }
  if($('vertical')){
    const nav=document.createElement('nav')
    nav.className='mobileTools'
    nav.setAttribute('aria-label','Explore the example')
    const sections=['voice','impact','connections','planner']
    const tabs=sections.map((id,i)=>{
      const link=document.createElement('a')
      link.textContent=['Sample call','Impact','Systems','Pilot plan'][i]
      link.href='#'+id
      link.setAttribute('aria-controls',id)
      nav.append(link)
      return link
    })
    nav.insertAdjacentHTML('beforeend','<span class="toolCaption">Explore this workflow</span>')
    $('voice').before(nav)
    function switchTool(hash,jump){
      const active=sections.includes(hash.slice(1))?hash.slice(1):null
      sections.forEach((id,i)=>{
        $(id).hidden=id!==active
        tabs[i].setAttribute('aria-current',String(id===active))
      })
      nav.classList.toggle('toolOpen',!!active)
      if($('voice').hidden)all('#voice audio').forEach(player=>player.pause())
      if(jump)requestAnimationFrame(()=>nav.scrollIntoView({behavior:'instant'}))
    }
    function followHash(){
      if(sections.includes(location.hash.slice(1)))switchTool(location.hash,true)
    }
    addEventListener('popstate',()=>{
      if(!sections.includes(location.hash.slice(1)))switchTool('',false)
    })
    addEventListener('hashchange',followHash)
    addEventListener('pageshow',followHash)
    document.addEventListener('click',e=>{
      const a=e.target.closest('a')
      if(!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || a.origin!==location.origin || a.pathname!=='/' || !sections.includes(a.hash.slice(1)))return
      e.preventDefault()
      if(location.hash!==a.hash)history.pushState(null,'',location.search+a.hash)
      switchTool(a.hash,true)
      if(!nav.contains(a))tabs[sections.indexOf(a.hash.slice(1))].focus({preventScroll:true})
    })
    switchTool(location.hash,sections.includes(location.hash.slice(1)))
  }
  {
    const compact=matchMedia('(max-width: 650px)').matches
    for(const [id,title] of [['firstPilot','What goes into a pilot?'],['demo','Continue this simulation']]){
      const section=$(id)
      if(!section || (id==='demo'&&(!compact||!$('routes'))))continue
      const fold=document.createElement('details')
      fold.className='fold'
      fold.innerHTML='<summary class="wrap">'+title+'</summary>'
      section.before(fold)
      fold.append(section)
      const reveal=()=>{if(location.hash==='#'+id)fold.open=true}
      reveal()
      addEventListener('hashchange',reveal)
      document.addEventListener('click',e=>{
        if(e.target.closest('a')?.hash==='#'+id)fold.open=true
      })
    }
  }
  const menu=document.querySelector('.localMenu')
  if(menu){
    const parts=[[$('calculator'),'Estimate the impact'],[$('pilot'),'Plan a pilot'],[$('scope'),'Deliverables and costs'],[$('answers'),'Connections and ownership'],[$('answers').nextElementSibling,'Getting started']]
    for(const [section,title] of parts){
      const details=document.createElement('details')
      details.className='fold'
      details.innerHTML='<summary class="wrap">'+title+'</summary>'
      section.before(details)
      details.append(section)
    }
    for(const panel of all('.fold')){
      panel.addEventListener('toggle',()=>{
        if(!panel.open && panel.contains($(location.hash.slice(1)))) history.replaceState(null,'',location.pathname+location.search)
      })
    }
    function reveal(hash){
      const target=$(hash.slice(1))
      if(!target)return
      for(let el=target;el;el=el.parentElement) if(el.tagName==='DETAILS') el.open=true
      menu.querySelectorAll('a').forEach(a=>a.setAttribute('aria-current',a.hash===hash?'location':'false'))
      requestAnimationFrame(()=>target.scrollIntoView())
    }
    document.addEventListener('click',event=>{
      const a=event.target.closest('a')
      if(a?.hash && a.pathname===location.pathname && a.origin===location.origin)reveal(a.hash)
    })
    addEventListener('hashchange',()=>reveal(location.hash))
    if(location.hash)reveal(location.hash)
  }
})()

// Keep the desktop link columns and use native disclosures on phones.
;(() => {
  const phone=matchMedia('(max-width: 650px)')
  const groups=document.querySelectorAll('.footGrid > div:not(.footIdentity)')
  function layout(){
    groups.forEach(group=>{
      const fold=group.querySelector('details')
      if(phone.matches && !fold){
        const details=document.createElement('details')
        const summary=document.createElement('summary')
        summary.append(group.querySelector('strong'))
        details.append(summary,...group.children)
        group.append(details)
      }else if(!phone.matches && fold){
        group.replaceChildren(fold.querySelector('strong'),...fold.querySelectorAll('a'))
      }
    })
  }
  layout()
  phone.addEventListener('change',layout)
})()
