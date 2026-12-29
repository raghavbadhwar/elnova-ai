// All records in these teaching examples are fictional and remain in the page.
(() => {
  const $=id=>document.getElementById(id)
  const board=document.querySelector('.visualBoard')
  const sector=$('demo').dataset.sector
  const tasks=window.elnovaTasks[sector]
  const selected=()=>Number(document.querySelector('[data-route][aria-pressed=true]')?.dataset.route ?? 0)
  const setTask=i=>{if(window.elnovaSelection().task!==tasks[i])window.setElnovaSelection(sector,tasks[i])}
  const make=(label,fn)=>{
    const b=document.createElement('button')
    b.type='button'
    b.textContent=label
    b.onclick=fn
    return b
  }
  function pilot(){
    const [task,system,before,step,owner,decision,measure]=window.elnovaScenario()
    const fail=[
      ['If the seller has not replied, hold the visit.','If permission is missing, keep the lead in the agent queue.','If the seller declines, keep the original visit.'],
      ['If the rate changes, return the request to reservations.','If the room is needed, keep the original checkout and notify reception.','If an item is unavailable, assign the next shift to follow up.'],
      ['If verification fails, disclose no appointment information.','If a slot is taken, preserve the original appointment.','If there is no capacity, keep the request open for staff.']
    ][['real-estate','hospitality','medical'].indexOf(sector)][tasks.indexOf(task)]
    const root=$('pilot')
    root.querySelector('h2').textContent=task+' pilot'
    root.querySelector('h2+p').textContent=step+' Test one team’s workflow with fictional records in the '+system.toLowerCase()+'.'
    const [test,expand]=root.querySelectorAll('.trialSteps p')
    test.textContent=owner+' · '+decision+' '+(fail||'If the source is unavailable, stop and request staff review.')
    expand.textContent='Compare '+measure+' across two similar periods. Check errors and staff time before expanding.'
    document.querySelector('.pilotIntro strong').textContent='First pilot · '+task
    const title=$('calc-title')
    let tag=$('caseFocus')
    if(!tag){
      tag=document.createElement('small')
      tag.className='label'
      tag.id='caseFocus'
      title.before(tag)
    }
    tag.textContent='Selected task · '+task
  }
  pilot()
  window.addEventListener('elnova-selection',pilot)
  if(!board)return
  function progress(id,stage){
    $(id).querySelectorAll('span').forEach((node,k)=>{
      node.dataset.done=k<=stage
      if(k===stage)node.setAttribute('aria-current','step')
      else node.removeAttribute('aria-current')
    })
  }
  const records=[...document.querySelectorAll('.routeRecord')]
  const tabButtons=[...document.querySelectorAll('[data-route]')]
  const showNote=(i,text)=>records[i].querySelector('.routeSlip span').textContent=text
  const question=(i,text)=>records[i].querySelector('blockquote').textContent='“'+text+'”'
  if(sector==='real-estate'){
    const stages=[
      ['Enquiries',250,'Flag duplicates before assigning one agent to each buyer.'],
      ['Contacted',210,'40 buyers still need a first response. Check the oldest enquiry first.'],
      ['Qualified',96,'Check location, budget, timing and consent before suggesting a property.'],
      ['Scheduled',48,'Ask the listing agent to verify access before the visit.'],
      ['Attended',35,'13 visits did not take place. Offer another time where requested.'],
      ['Negotiating',12,'An agent owns pricing, offers and negotiations.'],
      ['Sold',3,'3 of 250 enquiries closed in this fictional cohort. Confirm sales in the CRM.']
    ]
    const cases=[
      [1,'Can I get details after work?','NEW','18:30','Enquiry received','Check for duplicates'],
      [1,'Could you call tomorrow morning?','MON','09:00','Callback requested','Permission to check'],
      [3,'Which homes fit my budget?','FIT','3 beds','Shortlist','Agent review pending'],
      [0,'Can we see Grove Court on Saturday?','SAT','11:00','Viewing requested','Access pending'],
      [4,'Could you send the floor plan from today’s visit?','LOG','Visited','Visit complete','Feedback requested'],
      [5,'Can my agent submit a written offer?','BID','Offer','Terms received','Agent review pending'],
      [6,'Who handles the paperwork after closing?','CRM','Sold','Sale recorded','Verify handover']
    ]
    function ticket(i){
      const [task,text,...labels]=cases[i]
      const row=task===1?1:0
      question(row,text)
      const slip=records[row].querySelector('.routeSlip')
      ;['small','b','strong','span'].forEach((selector,k)=>slip.querySelector(selector).textContent=labels[k])
      if(i===2)match()
    }
    const buttons=stages.map(([title,n],i)=>{
      const b=make(title,()=>{setTask(cases[i][0]);select(i);ticket(i)})
      const bar=document.createElement('i')
      bar.style.setProperty('--fill',n/250*100+'%')
      const amount=document.createElement('b')
      amount.textContent=n
      b.append(bar,amount)
      return b
    })
    board.querySelector('.funnel').append(...buttons)
    function select(i){
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
      board.querySelector('.stageNote').textContent=stages[i][2]
    }
    function focusStage(){
      const index=tasks.indexOf(window.elnovaSelection().task)
      const stage=[3,1,4,2,4,5,6][index]??3
      select(stage)
      if(index!==2)ticket(stage)
    }
    const filters=[...board.querySelectorAll('.buyerFields select')]
    try{
      const choices=JSON.parse(sessionStorage.getItem('elnova-worksheet-buyer'))
      filters.forEach((field,i)=>{
        if(choices && field.options[choices[i]])field.selectedIndex=choices[i]
      })
    }catch{}
    const homes=[['The Gardens',1.2],['Grove Court',1.6],['Sky House',2.8]]
    const brief=document.createElement('div')
    brief.className='buyerBrief'
    brief.innerHTML='<small>Buyer brief · Gurugram</small><strong>Anya Sharma</strong><p></p>'
    const properties=document.createElement('div')
    properties.className='homeCompare'
    properties.setAttribute('role','group')
    properties.setAttribute('aria-label','Compare illustrative homes')
    const listings=homes.map(([name,price],i)=>{
      const button=make('',()=>{
        $('homeType').selectedIndex=i
        $('homeType').dispatchEvent(new Event('change',{bubbles:true}))
      })
      button.innerHTML='<img loading="lazy" alt="" src="/showroom/'+[2,1,3][i]+'.webp"><strong>'+name+'</strong><span>'+(i+2)+' beds</span><span>₹'+price+' cr</span><small></small>'
      return button
    })
    properties.append(...listings)
    board.querySelector('.buyerFields').before(brief)
    board.querySelector('.buyerFields').after(properties)
    const alternatives=document.createElement('div')
    alternatives.className='otherHomes'
    board.querySelector('.matchResult').after(alternatives)
    const visit=document.createElement('div')
    visit.className='boardDetail'
    visit.innerHTML=`<small>Anya · Gurugram · Agent Mira</small><strong></strong>
      <div class="visitSlots" role="group" aria-label="Propose a viewing time"></div>
      <p role="status"></p><div class="boardButtons"></div>`
    alternatives.after(visit)
    const times=['Sat 11:00','Sat 15:00','Sun 10:00']
    let slot=0
    const slots=times.map((time,i)=>make(time,()=>{slot=i;match()}))
    visit.querySelector('.visitSlots').append(...slots)
    focusStage()
    window.addEventListener('elnova-selection',focusStage)
    function match(){
      const budget=Number($('limit').value)
      const index=$('homeType').selectedIndex
      brief.querySelector('p').textContent='Looking for a '+(index+2)+'-bedroom home within ₹'+budget+' crore. '+$('move').value+' · '+$('contactWay').value+' preferred.'
      listings.forEach((option,i)=>{
        option.setAttribute('aria-pressed',i===index)
        option.querySelector('small').textContent=homes[i][1]<=budget?'Within budget':'Over budget'
      })
      alternatives.replaceChildren()
      homes.forEach(([label,cost],i)=>{
        if(i===index||cost>budget)return
        const option=make(label+' · '+(i+2)+' beds · ₹'+cost+' cr →',()=>{
          $('homeType').selectedIndex=i
          $('homeType').dispatchEvent(new Event('change',{bubbles:true}))
          visit.querySelector('button').focus()
        })
        if(!alternatives.childElementCount){
          const caption=document.createElement('small')
          caption.textContent='Other sizes within budget'
          alternatives.append(caption)
        }
        alternatives.append(option)
      })
      const [name,price]=homes[index]
      const gap=Math.round((budget-price)*100)
      const fit=gap>=0
      $('listingImage').src='/showroom/'+[2,1,3][$('homeType').selectedIndex]+'.webp'
      const difference=Math.abs(gap)>=100?Math.abs(gap)/100+' crore':Math.abs(gap)+' lakh'
      $('priceGap').textContent=gap===0?'At budget':'₹'+difference+' '+(fit?'under':'over')+' budget'
      $('priceGap').dataset.fit=fit
      visit.querySelector('strong').textContent=name+' · '+(index+2)+' beds · ₹'+price+' crore'
      const status=visit.querySelector('p')
      const actions=visit.querySelector('.boardButtons')
      const choices=visit.querySelector('.visitSlots')
      choices.hidden=!fit
      actions.hidden=!fit
      slots.forEach((button,i)=>button.setAttribute('aria-pressed',i===slot))
      status.textContent=fit?'Mira checks access with the seller and time with the buyer.':'Viewing on hold. Select a smaller home or revise the budget.'
      const propose=make('Both agree · Confirm visit',()=>{
        setTask(3)
        choices.hidden=true
        const slip=records[0].querySelector('.routeSlip')
        question(0,'Can I see '+name+' on '+times[slot]+'?')
        slip.querySelector('small').textContent=times[slot].split(' ')[0]
        slip.querySelector('b').textContent=times[slot].split(' ')[1]
        slip.querySelector('strong').textContent=name+' · Confirmed'
        showNote(0,'Anya and the seller confirmed access')
        $('routeDecision').textContent='Mira records attendance separately from the booking.'
        status.textContent=name+' · '+times[slot]+' confirmed. Did the buyer attend?'
        const record=attended=>{
          slip.querySelector('strong').textContent=name+(attended?' · Attended':' · Missed')
          showNote(0,attended?'Mira to send the floor plan':'Mira to check permission to reschedule')
          $('routeDecision').textContent=attended?'Mira requests feedback on '+name+'.':'Mira follows up before proposing a new visit.'
          status.textContent=times[slot]+(attended?' · Attended. Mira sends the floor plan and asks for feedback.':' · Missed. Mira checks permission to offer another time.')
          actions.replaceChildren(make('Try another time ↺',match))
        }
        actions.replaceChildren(make('Attended',()=>record(true)),make('Missed visit',()=>record(false)))
      })
      actions.replaceChildren(propose,make('Seller unavailable',()=>{
        setTask(3)
        status.textContent='Access pending. Mira must confirm another time with both parties.'
        showNote(0,name+' · No booking made')
        $('routeDecision').textContent='Wait for the seller to confirm access before offering another visit.'
        actions.replaceChildren(make('Try another time ↺',match))
      }))
      if(window.elnovaSelection().task===tasks[3]){
        question(0,'Can I find a '+(2+$('homeType').selectedIndex)+' bedroom home within ₹'+$('limit').value+' crore?')
        const slip=records[0].querySelector('.routeSlip')
        slip.querySelector('small').textContent='FIT'
        slip.querySelector('b').textContent=(2+$('homeType').selectedIndex)+' beds'
        slip.querySelector('strong').textContent=fit?name:'No match'
        showNote(0,fit?'Agent to verify listing':'Ask agent for alternatives')
        $('routeDecision').textContent=fit?'Check availability before sharing '+name+'.':'Hold the viewing. Ask the agent for alternatives within budget.'
      }
      $('buyerMatch').textContent=(fit?'':'No match · ')+$('move').value+' · '+$('contactWay').value+' with permission.'
    }
    board.querySelector('.buyerFields').onchange=()=>{
      try{sessionStorage.setItem('elnova-worksheet-buyer',JSON.stringify(filters.map(field=>field.selectedIndex)))}catch{}
      setTask(3)
      match()
    }
    match()
    const adFields=['adSpend','qualifiedBuyers','visitsHeld'].map($)
    function unitCosts(){
      const [spend,buyers,visits]=adFields.map(field=>field.valueAsNumber)
      const cost=n=>n?'₹'+(spend/n).toLocaleString('en-IN',{maximumFractionDigits:2}):'Unavailable'
      $('visitCosts').textContent=adFields.some(field=>!field.value||!field.checkValidity())||visits>buyers
        ?'Enter non-negative figures. First visits cannot exceed qualified buyers.'
        :'Per qualified buyer · '+cost(buyers)+' / Per attended visit · '+cost(visits)
    }
    adFields.forEach(field=>field.oninput=unitCosts)
    unitCosts()
    const views=document.querySelectorAll('.floorPlan button')
    views.forEach((button,i)=>{
      const thumb=new Image()
      thumb.src='/showroom/'+i+'.webp'
      thumb.alt=''
      button.prepend(thumb)
      button.addEventListener('click',()=>setTask(0))
    })
    const plan=document.querySelector('.homePlan')
    if(plan)plan.onclick=event=>{
      const box=plan.getBoundingClientRect()
      const x=(event.clientX-box.left)/box.width
      views[x<.435?0:x<.71?1:2].click()
    }
  }
  if(sector==='hospitality'){
    $('routeTitle').textContent='Follow a guest request through the hotel'
    const rooms=[
      [201,0,'Twin room','Reservations','Check inventory and the rate.','Rate verified · send booking link'],
      [202,2,'Fresh towels','Housekeeping','Confirm delivery on the night log.','Towels delivered · shift notified'],
      [203,2,'Maintenance','Engineering','Check the repair before closing the ticket.','Repair verified · reception notified'],
      [204,0,'Garden suite','Reservations','Confirm the room category and rate.','Category verified · send booking link'],
      [205,2,'Luggage','Concierge','Verify the bag count and collection time.','Bags logged · collection pending'],
      [206,1,'Late checkout','Duty manager','Check the next arrival and any fee first.','14:00 approved · housekeeping notified'],
      [207,2,'Airport car','Concierge','Confirm the time with the driver.','Pickup confirmed · night log updated'],
      [208,2,'Extra towels','Housekeeping','Check availability with the morning team.','Towels delivered · guest notified']
    ]
    const requests=['Is a twin room available for two nights?','Can we have fresh towels tonight?','Could you check our air conditioning?','Is a garden suite available for two nights?','Could you store two bags until 5 pm?','Our flight is late. Could we stay until two?','Can you arrange an airport car for 6 am?','Could we have extra towels before breakfast?']
    const times=['2 nights','Tonight','Now','2 nights','17:00','14:00','06:00','07:00']
    const replies=[
      'We’ve checked the twin room rate. We can now share the booking link.',
      'Your fresh towels have been delivered.',
      'Our engineer has checked the repair. Please let us know if you need anything else.',
      'We’ve checked the garden suite and rate. We can now share the booking link.',
      'We’ve logged your two bags for collection at 5 pm.',
      'Your 2 pm checkout is approved. We’ve let housekeeping know.',
      'Your airport car is confirmed for 6 am.',
      'Your extra towels have been delivered.'
    ]
    const handover=document.createElement('div')
    handover.className='boardDetail'
    handover.innerHTML='<small>Next shift</small><p></p>'
    board.querySelector('.guestDraft').append(handover)
    const nextShift=[
      'Reservations checks for a completed booking before releasing inventory.',
      'Housekeeping records the delivery in the night log.',
      'Reception checks guest comfort after the repair.',
      'Reservations checks for a completed booking before releasing inventory.',
      'Concierge checks the luggage tags at collection.',
      'Housekeeping starts after 14:00. Reception checks readiness before the next arrival.',
      'Concierge verifies the pickup at 06:00.',
      'Housekeeping closes the morning request.'
    ]
    // A single request drives all views and the shift record.
    const views=document.createElement('div')
    views.className='deskViews'
    views.setAttribute('role','group')
    views.setAttribute('aria-label','View this request as')
    const draft=board.querySelector('.guestDraft')
    const log=$('roomLog')
    const reply=$('guestMessage')
    const housekeeping=document.createElement('div')
    housekeeping.className='housekeeping'
    housekeeping.innerHTML='<small>Room care</small><p></p>'
    draft.append(housekeeping)
    const ownerPanel=document.createElement('p')
    ownerPanel.hidden=true
    draft.append(ownerPanel)
    const perspectives=['Front desk','Guest','Housekeeping','Owner','Manager'].map((name,i)=>make(name,()=>view(i)))
    views.append(...perspectives)
    draft.prepend(views)
    function view(i){
      perspectives.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
      log.hidden=i===1
      reply.hidden=reply.previousElementSibling.hidden=i>=2
      handover.hidden=i===1
      housekeeping.hidden=i!==2
      ownerPanel.hidden=i!==3
    }
    view(0)
    const report=document.createElement('details')
    report.className='miniForm shiftReport'
    report.innerHTML='<summary>End-of-shift summary</summary><ul></ul>'
    draft.after(report)
    const overnight=make('Return to overnight requests',()=>setTask(2))
    overnight.className='nightReturn'
    board.querySelector('.roomGrid').parentElement.after(overnight)
    const jobs=[0,3,4,0,5,1,6,3]
    const states=rooms.map(()=>0)
    const delayed=new Set()
    let nightJob=false
    let current=5
    const buttons=rooms.map(([number,,label],i)=>{
      const b=make(number+" ",()=>pick(i))
      const small=document.createElement('span')
      small.textContent=label
      b.append(small)
      return b
    })
    board.querySelector('.roomGrid').append(...buttons)
    function updateSummary(){
      const rows=[]
      const lines=['Elnova AI · Fictional hotel shift', $('shiftTotals').textContent]
      rooms.forEach(([number,,label,owner],i)=>{
        if(states[i]===0)return
        if(i===7&&nightJob){
          label='Overnight requests'
          owner='Night manager'
        }
        const pending=delayed.has(i)
        const who=pending?'Duty manager':owner
        const note=pending
          ?states[i]===1?'Check alternatives before replying.':'Reception to confirm the alternative with the guest.'
          :states[i]===1?'Review remains open. '+rooms[i][4]:nextShift[i]
        const heading=number+' · '+label+' · '+who
        const row=document.createElement('li')
        const title=document.createElement('strong')
        title.textContent=heading
        row.append(title,note)
        rows.push(row)
        lines.push(heading,note)
      })
      report.querySelector('ul').replaceChildren(...rows)
      shiftNote.textContent=rows.length?'Requests touched this shift. Unassigned rooms remain on the board.':'Assign a request to start your shift summary.'
      download.hidden=!rows.length
      download.href='data:text/plain;charset=utf-8,'+encodeURIComponent(lines.join('\n'))
    }
    const shiftNote=document.createElement('p')
    const download=document.createElement('a')
    download.className='go'
    download.textContent='Download shift notes ↓'
    download.download='Elnova-sample-shift.txt'
    report.querySelector('ul').before(shiftNote)
    report.append(download)
    function draw(){
      const night=window.elnovaSelection().task===tasks[2]
      if(current===7)nightJob=night
      const [number,task,label,owner,check,result]=night
        ?[208,2,'Overnight requests','Night manager','Confirm delivery with housekeeping before shift change.','Night log checked · delivery verified']
        :rooms[current]
      const stage=states[current]
      const care=housekeeping.querySelector('p')
      housekeeping.querySelector('small').textContent='Room '+number+' · Housekeeping'
      if(delayed.has(current))care.textContent='Keep the current room plan until reception confirms an alternative with the guest.'
      else if(current===5)care.textContent=stage===2?'Move cleaning to after 2 pm. Check readiness with the desk before the next arrival.':'Keep the original cleaning time until the manager approves late checkout.'
      else if(owner==='Housekeeping'||night)care.textContent=['Wait for a front desk assignment.','Deliver towels and record the time on the room log.','Delivery recorded. Review the shift handover.'][stage]
      else care.textContent='No room change required. '+owner+' handles this request.'
      overnight.hidden=task!==2||night
      tabButtons[2].textContent=task===2?window.elnovaSelection().task:tasks[2]
      buttons.forEach((b,i)=>{
        b.setAttribute('aria-pressed',current===i)
        b.dataset.state=states[i]
        b.setAttribute('aria-description',['Open','Assigned','Reviewed'][states[i]])
      })
      $('roomOwner').textContent='Room '+number+' / '+(delayed.has(current)?'Duty manager':owner)
      const card=document.querySelector('.keyCard')
      if(card){
        const preview=current===4||current===5
        card.querySelector('h2').textContent=preview?'Room '+number:'Choose a request'
        card.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',current===(i?4:5)))
        $('placeNote').textContent=preview?label+' · '+(stage===2?'Reviewed':stage===1?'Under review':'Awaiting assignment'):'Try a late checkout in 206 or luggage storage in 205.'
      }
      $('roomJob').textContent=label
      $('roomCheck').textContent=delayed.has(current)?'Check alternatives before updating the guest.':check
      $('roomDelay').disabled=stage===2||delayed.has(current)
      progress('roomProgress',stage)
      $('shiftTotals').textContent=['open','in review','reviewed'].map((label,i)=>states.filter(s=>s===i).length+' '+label).join('   ·   ')
      updateSummary()
      $('guestMessage').textContent=delayed.has(current)
        ?stage===2?'We have an alternative ready. Please contact reception for the details.':'We’re sorry for the delay. The duty manager is checking alternatives.'
        :['We’ve received your request and will update you here.',owner+' is checking your request.',replies[current]][stage]
      $('roomProgress').children[1].textContent=delayed.has(current)?'Escalated':'Assigned'
      $('roomAct').textContent=['Assign request →','Simulate staff approval ✓','Reviewed ✓'][stage]
      $('roomAct').disabled=stage===2
      ownerPanel.textContent=states.filter(v=>v===2).length+' of '+rooms.length+' requests reviewed · '+states.filter(v=>v===1).length+' awaiting a decision. '+(delayed.has(current)&&stage!==2?'Check the delayed request before shift change.':'Review outstanding requests before shift change.')
      $('roomLog').textContent=['Awaiting assignment',owner+' reviewing',result][stage]
      if(delayed.has(current))$('roomLog').textContent=stage===2?'Alternative verified · reception notified':'Waiting for manager approval'
      const shift=delayed.has(current)
        ?['','Duty manager checks alternatives. Keep the request open.','Reception confirms the alternative with the guest before closing.']
        :['Front desk to assign this request to '+owner+'.',owner+' to confirm the outcome before closing.',nextShift[current]]
      handover.querySelector('p').textContent=shift[stage]
      question(task,requests[current])
      const slip=records[task].querySelector('.routeSlip')
      slip.querySelector('small').textContent=number
      slip.querySelector('b').textContent=times[current]
      slip.querySelector('strong').textContent=label
      showNote(task,$('roomLog').textContent)
      $('routeOwner').textContent=(delayed.has(current)?'Duty manager':owner)+' review'
      $('routeDecision').textContent=stage===2?shift[stage]:$('roomCheck').textContent
    }
    function pick(i){
      if(i===7 && window.elnovaSelection().task===tasks[2]){
        states[i]=0
        delayed.delete(i)
      }
      setTask(jobs[i])
      current=i
      draw()
    }
    $('roomAct').onclick=()=>{states[current]=Math.min(2,states[current]+1);draw()}
    $('roomDelay').onclick=()=>{delayed.add(current);states[current]=1;draw()}
    $('roomReset').onclick=()=>{delayed.delete(current);states[current]=0;draw()}
    function sync(){
      current=[0,5,7,1,2,4,6][tasks.indexOf(window.elnovaSelection().task)]??5
      draw()
    }
    sync()
    window.addEventListener('elnova-selection',sync)
    tabButtons.forEach(b=>b.addEventListener('click',draw))
    document.querySelectorAll('.keyCard button').forEach((b,i)=>b.addEventListener('click',()=>pick(i?4:5)))
  }
  if(sector==='medical'){
    const grid=board.querySelector('.diary')
    let chosen,blocked,done,conflict
    const windows=[...document.querySelectorAll('.clinicDesk button')]
    const heroTitle=document.querySelector('.clinicDesk h2')
    if(heroTitle)heroTitle.textContent='When should we call?'
    const clinicTitle=$('routeTitle')
    if(clinicTitle)clinicTitle.textContent='How reception handles a request'
    const desk=board.querySelector('.boardTop strong')
    const next=document.createElement('div')
    next.className='boardDetail'
    next.innerHTML='<small>Reception handover</small><p></p>'
    $('retryDiary').after(next)
    const day=['Mon','Tue','Wed','Thu','Fri']
    const hour=['09:00','11:00','14:00','16:00']
    const name=i=>day[i%5]+' '+hour[Math.floor(i/5)]
    const buttons=Array.from({length:20},(_,i)=>make(hour[Math.floor(i/5)],()=>{
      chosen=i
      $('verified').checked=false
      draw()
    }))
    for(const label of day){
      const cell=document.createElement('b')
      cell.textContent=label
      grid.append(cell)
    }
    grid.append(...buttons)
    const load=day.map((label,d)=>make(label,()=>{
      const first=buttons.findIndex((button,i)=>i%5===d&&!button.disabled)
      if(first>=0)buttons[first].click()
    }))
    $('weekLoad').append(...load)
    function patientProgress(){
      progress('patientPath',done?2:$('verified').checked?1:0)
      $('patientPath').lastElementChild.textContent=selected()===0?'Assigned':'Confirmed'
    }
    $('verified').onchange=()=>draw()
    function draw(message){
      const task=selected()
      if(task<0||task>2)return
      const change=task===1
      const callback=task===0
      const windowIndex=callback&&chosen!==null?[0,0,1,1][Math.floor(chosen/5)]:null
      windows.forEach((button,i)=>button.setAttribute('aria-pressed',i===windowIndex))
      if(windows.length)$('placeNote').textContent=windowIndex===null
        ?'Select a preferred callback window. The existing appointment stays in place.'
        :windows[windowIndex].textContent+' selected for a call only. No appointment changes.'
      desk.textContent=callback?'Callback queue':change?'Move an appointment':'New appointment'
      board.querySelector('.boardTop small').textContent=callback?'Call only':'Visit time'
      board.querySelector('.workload p').textContent=callback?'Choose when reception should call. This leaves the appointment calendar unchanged.':'Choose a day to propose its first available appointment. Staff must confirm the change.'
      board.querySelector('.keyDots').innerHTML=change?'Available · <b>Held</b> · <s>Unavailable</s>':'Available · <s>Unavailable</s>'
      grid.setAttribute('aria-label',callback?'Choose a callback time':'Choose an appointment time')
      $('confirmDiary').textContent=callback?'Assign callback':'Confirm request'
      next.querySelector('p').textContent=callback
        ?done?'Call assigned. Confirm identity on the call before discussing a visit. The booking stays in place.':'Choose a time for reception to call. This queue is separate from the appointment calendar.'
        :done?'Check the caller’s reminder preference before sending a confirmation. No message was sent.':'Reception verifies identity and availability. Clinical questions go to qualified staff.'
      const original=change&&!done?' Original appointment held for Tue 11:00.':''
      const activeDay=(chosen??conflict??0)%5
      buttons.forEach((b,i)=>{
        b.classList.toggle('daySlot',i%5===activeDay)
        const held=change&&i===6&&!done
        b.disabled=held||blocked.has(i)||done
        b.dataset.kind=held?'held':blocked.has(i)?'busy':'free'
        b.setAttribute('aria-pressed',i===chosen)
        b.setAttribute('aria-label',name(i)+(held?' original slot':blocked.has(i)?' unavailable':''))
      })
      let openings=0
      load.forEach((button,d)=>{
        const free=buttons.filter((b,i)=>i%5===d && b.dataset.kind==='free' && !(done&&i===chosen)).length
        openings+=free
        button.style.setProperty('--load',free*25+'%')
        button.setAttribute('aria-pressed',activeDay===d)
        button.textContent=day[d]+' '+free
        button.setAttribute('aria-label',day[d]+' · '+free+' open times. Select first available')
        button.disabled=done||!free
      })
      $('capacity').textContent=openings+' of 20 times open'
      patientProgress()
      const retry=$('retryDiary')
      retry.hidden=chosen!==null||!openings
      if(!retry.hidden){
        const options=buttons.map((b,i)=>i).filter(i=>!buttons[i].disabled)
        const minutes=i=>i%5*1440+parseInt(hour[Math.floor(i/5)])*60
        options.sort((a,b)=>Math.abs(minutes(a)-minutes(conflict))-Math.abs(minutes(b)-minutes(conflict)))
        retry.textContent='Try nearest opening · '+name(options[0])+' →'
        retry.onclick=()=>buttons[options[0]].click()
      }
      $('diaryResult').textContent=(!openings&&!done?'No openings left. Refer to reception.':message||($('verified').checked?'Verified for ':'Requested ')+name(chosen)+'.')+original
      $('confirmDiary').disabled=done||chosen===null
      $('verified').disabled=done||chosen===null
      $('conflict').disabled=done||chosen===null
      const slip=records[task].querySelector('.routeSlip')
      slip.querySelector('small').textContent=chosen===null?'STAFF':day[chosen%5]
      slip.querySelector('b').textContent=chosen===null?'Retry':hour[Math.floor(chosen/5)]
      if(chosen!==null)question(task,['Could reception call me back on ','Could I move my visit to ','Can I request a first visit on '][task]+name(chosen)+'?')
      slip.querySelector('strong').textContent=callback?(done?'Callback assigned':'Callback requested'):change?(done?'Visit moved':'Change requested'):(done?'Visit confirmed':'Visit requested')
      showNote(task,done?(callback?'Booking unchanged':'Staff confirmed'):chosen===null?'Choose another time':change?'Original slot held':'Staff verification pending')
    }
    function reset(time){
      chosen=Number.isInteger(time)?time:[0,14,13][selected()]??0
      done=false
      blocked=new Set([2,5,8,11,15,18])
      $('verified').checked=false
      draw()
    }
    $('resetDiary').onclick=reset
    $('conflict').onclick=()=>{
      conflict=chosen
      blocked.add(chosen)
      chosen=null
      $('verified').checked=false
      draw('Time taken. Select another slot.')
    }
    $('confirmDiary').onclick=()=>{
      if(!$('verified').checked)return draw('Reception must verify the request first.')
      done=true
      draw((selected()===0?'Callback assigned for ':'Staff confirmed ')+name(chosen)+(selected()===1?'. Original slot released.':'.'))
    }
    reset()
    window.addEventListener('elnova-selection',reset)
    document.querySelectorAll('.clinicDesk button').forEach((b,i)=>b.addEventListener('click',()=>{
      setTask(0)
      reset(i?14:4)
      draw('Callback requested for Friday, '+b.textContent+'. Booking unchanged.')
    }))
  }
})()
