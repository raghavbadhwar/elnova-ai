// The boards own each request. Read their displayed state so edits, conflicts
// and reset actions always reach the accompanying visual explanation.
(() => {
  const board=document.querySelector('.visualBoard')
  if(!board)return
  const find=selector=>board.querySelector(selector)
  // The handover stays alongside the controls even when a case expands.
  const steps=document.querySelector('.routeStage .routeSteps')
  if(steps && window.ResizeObserver){
    new ResizeObserver(()=>{
      steps.style.setProperty('--handover-height',steps.offsetHeight+'px')
    }).observe(steps)
  }

  const plan=document.querySelector('#environment .homePlan')
  if(plan){
    const views=[...document.querySelectorAll('#environment .floorPlan button')]
    const note=document.getElementById('placeNote')
    const image=document.querySelector('#environment > img')
    note.setAttribute('aria-live','polite')
    plan.setAttribute('aria-hidden','true')
    plan.innerHTML=`
      <g class="roomZones">
        <path d="M3 3h122v52H3z"/><path d="M126 3h79v52h-79z"/><path d="M206 3h81v52h-81z"/>
      </g>
      <g stroke="currentColor" fill="none" stroke-width="1.45" stroke-linejoin="round">
        <path d="M3 3H287V55H3ZM126 3V22M126 38V55M206 3V19M206 40V55"/>
        <path d="M16 12v33h52V34H27V12ZM16 24h11M40 34v11M54 34v11M76 21h28v17H76Z"/>
        <path d="M144 11h44v12h-44ZM157 28h18v11h-18ZM161 43h10"/>
        <g stroke-width=".8"><path d="M126 38h16Q142 22 126 22M206 40h21Q227 19 206 19"/>
        <path d="M36 3v4h63V3M9 9v39M150 55v-4h32v4"/></g>
        <circle cx="236" cy="16" r="8"/><circle cx="268" cy="20" r="12"/><circle cx="252" cy="40" r="9"/>
        <path d="M231 16h10M236 11v10M261 20h14M268 13v14M247 40h10M252 35v10"/>
      </g>`
    const zones=[...plan.querySelectorAll('.roomZones path')]
    const highlight=i=>zones.forEach((shape,k)=>shape.classList.toggle('selected',i===k))
    const selected=()=>views.findIndex(b=>b.getAttribute('aria-pressed')==='true')
    views.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===selected()))
      b.setAttribute('aria-controls','placeNote')
      b.addEventListener('click',()=>{
        highlight(i)
        image.alt='Grove Court example · '+b.textContent.trim()
      })
      b.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return
        e.preventDefault()
        const next=views[(i+views.length+(e.key==='ArrowLeft'?-1:1))%views.length]
        next.focus({preventScroll:true})
        next.click()
      })
      b.addEventListener('focus',()=>highlight(i))
      b.addEventListener('blur',()=>highlight(selected()))
      zones[i].addEventListener('pointerenter',()=>highlight(i))
    })
    const gallery=document.getElementById('environment')
    let start
    gallery.addEventListener('touchstart',e=>{
      start=e.touches.length===1&&!e.target.closest('button')?e.touches[0]:null
    },{passive:true})
    gallery.addEventListener('touchend',e=>{
      if(!start || e.touches.length)return
      const dx=e.changedTouches[0].clientX-start.clientX
      if(Math.abs(dx)<55||Math.abs(e.changedTouches[0].clientY-start.clientY)>32)return
      views[selected()<0?0:(selected()+views.length-Math.sign(dx))%views.length].click()
    },{passive:true})
    plan.addEventListener('pointerleave',()=>highlight(selected()))
    plan.onclick=e=>{
      const i=zones.indexOf(e.target)
      if(i>=0)views[i].click()
    }
  }

  const pipeline=find('.funnel')
  if(pipeline){
    const stages=[...pipeline.querySelectorAll('button')]
    const readout=document.createElement('span')
    readout.className='stageYield'
    const note=find('.stageNote')
    function updateYield(){
      const index=stages.findIndex(b=>b.getAttribute('aria-pressed')==='true')
      if(index<0)return
      const previous=stages[index-1]
      const count=Number(stages[index].querySelector('b').textContent)
      const source=previous?Number(previous.querySelector('b').textContent):count
      readout.textContent=previous
        ?count+' of '+source+' from '+previous.firstChild.textContent+' · '+(count/source*100).toFixed(1)+'%'
        :count+' enquiries · Starting cohort'
      note.prepend(readout)
    }
    updateYield()
    new MutationObserver(updateYield).observe(pipeline,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})

    const budget=find('#limit'), home=find('#homeType'), gap=find('#priceGap')
    const scale=document.createElement('div')
    scale.className='buyerScale'
    scale.innerHTML='<div><span></span><span></span></div><i aria-hidden="true"></i>'
    find('.matchResult').after(scale)
    function compare(){
      const price=Number(find('.boardDetail strong').textContent.match(/₹([\d.]+)/)?.[1])
      const cap=Number(budget.value)
      if(!price||!cap){scale.hidden=true;return}
      scale.hidden=false
      scale.firstChild.firstChild.textContent='Home ₹'+price+' cr'
      scale.firstChild.lastChild.textContent='Limit ₹'+cap+' cr'
      const peak=Math.max(price,cap)*1.06
      scale.style.setProperty('--cost',price/peak*100+'%')
      scale.style.setProperty('--limit',cap/peak*100+'%')
      scale.dataset.fit=gap.dataset.fit
      find('#listingImage').alt=home.selectedOptions[0].textContent+' · illustrative property'
    }
    compare()
    new MutationObserver(compare).observe(gap,{childList:true})
  }

  const total=find('#shiftTotals')
  if(total){
    const rooms=[...board.querySelectorAll('.roomGrid button')]
    const meter=document.createElement('div')
    meter.className='shiftMeter'
    meter.setAttribute('aria-hidden','true')
    const bars=rooms.map(()=>document.createElement('i'))
    meter.append(...bars)
    total.before(meter)
    const summary=find('.shiftReport')
    const manager=document.createElement('div')
    manager.className='managerBrief'
    manager.innerHTML='<small>Today · Floor 2</small><strong></strong><p></p>'
    find('.deskViews').after(manager)
    const managerTab=find('.deskViews button:last-child')
    const toggleBrief=()=>manager.hidden=managerTab.getAttribute('aria-pressed')!=='true'
    toggleBrief()
    new MutationObserver(toggleBrief).observe(managerTab,{attributes:true,attributeFilter:['aria-pressed']})
    const roomNumbers=rooms.map(b=>b.firstChild.textContent.trim())
    const corridor=find('.hallway i')
    corridor.innerHTML='<svg viewBox="0 0 240 20" preserveAspectRatio="none"><path d="M0 10H240"/>'+rooms.map((_,i)=>{
      const x=30+60*(i%4)
      return '<path d="M'+x+' 10v'+(i<4?'-10':'10')+'"/>'
    }).join('')+'</svg>'
    const next=document.createElement('button')
    next.className='nextRoom'
    next.type='button'
    summary.querySelector('summary').after(next)
    function refresh(){
      const states=rooms.map(b=>Number(b.dataset.state))
      bars.forEach((bar,i)=>bar.dataset.state=states[i])
      const current=rooms.findIndex(b=>b.getAttribute('aria-pressed')==='true')
      corridor.querySelectorAll('path').forEach((path,i)=>path.classList.toggle('active',i===current+1))
      const reviewed=states.filter(s=>s===2).length
      const pending=roomNumbers.filter((_,i)=>states[i]===1)
      const escalated=[...summary.querySelectorAll('li strong')].filter(el=>el.textContent.endsWith('Duty manager')&&el.nextSibling.textContent.startsWith('Check alternatives')).map(el=>el.textContent.split(' · ')[0])
      manager.querySelector('strong').textContent=reviewed+' of '+states.length+' requests reviewed'
      manager.querySelector('p').textContent=escalated.length?'Manager approval needed · '+escalated.join(', '):
        pending.length?'Awaiting staff checks · '+pending.join(', '):
        reviewed===states.length?'All reviews complete. Check the handover for follow-up tasks.':'Assign the next open request to a department.'
      // Check requests already in review before starting another room.
      const nextIndex=[escalated.map(n=>roomNumbers.indexOf(n)).find(i=>i!==current),...[1,0].map(state=>states.findIndex((s,i)=>s===state&&i!==current))].find(i=>i>=0)
      next.hidden=nextIndex===undefined
      if(!next.hidden){
        const room=rooms[nextIndex]
        const number=room.firstChild.textContent.trim()
        next.textContent=(states[nextIndex]?'Continue review':'Next open request')+' · Room '+number+' →'
        next.onclick=()=>{
          room.click()
          room.focus({preventScroll:true})
          room.scrollIntoView({block:'center',behavior:'instant'})
        }
      }
    }
    refresh()
    new MutationObserver(refresh).observe(total,{childList:true})
  }

  const result=find('#diaryResult')
  if(result){
    const change=document.createElement('div')
    change.className='slotTransfer'
    change.innerHTML='<div><small>Original · held</small><strong>Tue 11:00</strong></div><span aria-hidden="true">→</span><div><small>Requested</small><strong></strong></div>'
    find('.keyDots').after(change)
    const [original,requested]=change.querySelectorAll('small')
    const target=change.lastElementChild.querySelector('strong')
    const notes=find('.miniForm')
    const check=find('.verifySlot')
    const hint=document.createElement('p')
    hint.className='identityHint'
    check.before(hint)
    const boundaries=document.createElement('dl')
    boundaries.className='deskBoundaries'
    boundaries.innerHTML=`
      <div><dt>Assistant</dt><dd>Request reference and preferred time</dd></div>
      <div><dt>Reception</dt><dd>Identity check and booking approval</dd></div>
      <div><dt>Clinical team</dt><dd>Care questions and medical records</dd></div>`
    notes.querySelector('summary').after(boundaries)
    function refresh(){
      const task=Number(document.querySelector('[data-route][aria-pressed=true]')?.dataset.route)
      const slot=find('.diary [aria-pressed=true]')
      const confirmed=!!find('#patientPath span:last-child[aria-current=step]')
      const checked=find('#verified').checked
      const state=confirmed?(task===0?'Assigned':'Confirmed'):checked?'Verified':'Requested'
      for(const button of board.querySelectorAll('.diary button')){
        if(button===slot)button.dataset.selection=state
        else delete button.dataset.selection
      }
      if(slot){
        const key=document.createElement('span')
        key.className='selectionKey'
        key.textContent=' · '+state
        find('.keyDots').append(key)
      }
      hint.textContent=confirmed?(task===0?'Callback assigned. Appointment unchanged.':'Staff approval recorded in this example.'):
        !slot?'Choose another opening before verifying.':task===0?'Check permission and callback time. Confirm identity on the call.':'Reception checks identity and availability before approving a time.'
      change.hidden=task!==1
      if(change.hidden)return
      original.textContent=confirmed?'Released':'Original · held'
      requested.textContent=confirmed?'Confirmed':!slot?'Conflict':find('#verified').checked?'Verified':'Requested'
      target.textContent=slot?.getAttribute('aria-label')||'Choose again'
      change.dataset.state=confirmed?'confirmed':slot?'pending':'conflict'
    }
    refresh()
    new MutationObserver(refresh).observe(result,{childList:true})
  }
})();

// Match the introduction to the active example. The industry overview stays
// intact on first entry and when the visitor returns to the default task.
(() => {
  const pitch=document.querySelector('.sectorPitch')
  if(!pitch)return
  const title=pitch.querySelector('h1'),intro=pitch.querySelector('p')
  const original=title.innerHTML,lead=intro.textContent
  const captions={
    'real-estate':{
      'After-hours leads':['Catch enquiries','after hours.'],
      'Visit changes':['Reschedule a viewing','with the seller.'],
      'Buyer qualification':['Match buyers','to a shortlist.'],
      'Viewing follow-up':['Follow up','after the viewing.'],
      'Offer review':['Bring each offer','to the agent.'],
      'Sale handover':['Keep the paperwork','moving after closing.']
    },
    hospitality:{
      'Direct bookings':['Answer a guest’s','booking enquiry.'],
      'Overnight requests':['Carry requests','into the next shift.'],
      'Towel deliveries':['Get fresh towels','to the right room.'],
      'Room repairs':['Keep repairs','on the shift log.'],
      'Luggage storage':['Track each bag','until collection.'],
      'Airport transfers':['Arrange a pickup','with the driver.']
    },
    medical:{
      'Visit changes':['Move a visit','without losing the slot.'],
      'New appointments':['Pass booking requests','to reception.']
    }
  }
  function sync(){
    const {industry,task}=window.elnovaSelection()
    const words=captions[industry]?.[task]
    if(!words){
      title.innerHTML=original
      intro.textContent=lead
      return
    }
    const [, , ,step, ,check]=window.elnovaScenario()
    const emphasis=document.createElement('em')
    emphasis.textContent=words[1]
    title.replaceChildren(words[0]+' ',emphasis)
    intro.textContent=step+' '+check
  }
  window.addEventListener('elnova-selection',sync)
  sync()
})();

// Keep one live set of controls. Closing the sheet returns it to its exact place.
;(() => {
  const stage=document.querySelector('#routes .routeStage')
  const options=document.querySelector('#routes .routeOptions')
  if(!stage || !options || !window.HTMLDialogElement)return
  const trigger=document.createElement('button')
  trigger.type='button'
  trigger.className='openWorkspace'
  trigger.setAttribute('aria-haspopup','dialog')
  trigger.textContent='Open focused demo ↗'
  const sheet=document.createElement('dialog')
  sheet.className='boardSheet'
  sheet.setAttribute('aria-label','Interactive industry example')
  sheet.innerHTML='<div class="boardSheetTop"><span>Interactive example</span><button type="button" autofocus>Close ×</button></div>'
  options.before(trigger)
  stage.after(sheet)
  trigger.onclick=()=>{
    sheet.append(options,stage)
    sheet.showModal()
    sheet.scrollTop=0
  }
  sheet.querySelector('button').onclick=()=>sheet.close()
  sheet.addEventListener('close',()=>{
    if(!sheet.contains(stage))return
    sheet.before(options,stage)
    trigger.scrollIntoView({block:'center',behavior:'instant'})
  })
  // Restore in-page navigation before launching the review or following a link.
  sheet.addEventListener('click',event=>{
    if(!event.target.closest('a,[data-review]'))return
    sheet.before(options,stage)
    sheet.close()
  },true)
})()
