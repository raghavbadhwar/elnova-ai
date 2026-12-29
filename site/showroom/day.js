// The narrative is a local simulation. A completed run can seed the interactive workspace.
const ownerStories={
 'real-estate':{
  title:'A viewing after hours',ref:'WhatsApp · Grove Court',person:'Buyer',image:'/showroom/1.webp',
  opening:'We need a three-bedroom home with a study. Can we see it on Sunday?',
  events:[
   ['Match the enquiry','A returning WhatsApp message matches the same enquiry. The branch keeps one record.','What’s your maximum asking price?','₹1.7 crore. Is there a separate office?'],
   ['Check approved details','The listing confirms three bedrooms and a separate study. Unlisted amenities still need an agent.','Grove Court is listed at ₹1.6 crore and has a study. Would Sunday at 3 work?','Yes, please confirm with the seller.'],
   ['Check the rota','The proposed visit fits Mira’s shift and travel buffer. The system drafts a reply and asks her to check the seller’s availability.']
  ],
  gate:'Can Mira confirm the visit?',detail:'The seller must verify the listing and time before the branch promises a visit.',
  options:['Seller confirms Sunday','Seller hasn’t replied'],
  outcomes:[
   ['Calendar updated','The system reserves Sunday at 3 with Mira, blocks conflicts and adds an attendance check.','Your visit is confirmed for Sunday at 3 pm. Mira will meet you at Grove Court.'],
   ['Visit held for review','No slot was booked. Mira owns the seller check. The enquiry stays open in the agent queue.','We’re still checking with the seller. Your visit hasn’t been confirmed.']
  ],
  manual:'Mira verifies availability, conducts the visit and records attendance.',handoff:'Open Mira’s enquiry'
 },
 hospitality:{
  title:'A late checkout',ref:'Room 206 · Saturday',person:'Guest',image:'/showroom/5.webp',
  opening:'Our flight is tonight. Could we stay until 2 pm?',
  events:[
   ['Route the request','The guest request is attached to Room 206. The system identifies a change that requires a duty manager.','I’ll check the next arrival and ask the desk before confirming.'],
   ['Find the collision','Cleaning and inspection take the room to 3 pm. The next guest is due at 2.30 pm, leaving a 30-minute conflict.'],
   ['Prepare alternatives','The system flags the conflict and prepares two replies. A room change still needs confirmation from the desk.','Would you like to keep the original 11 am departure if there’s no room available?','Yes. Please let us know.']
  ],
  gate:'Has reception secured a replacement?',detail:'As duty manager, only approve a 2 pm departure if the next arrival can move to another room.',
  options:['Replacement secured · Approve','No room · Keep 11 am'],
  outcomes:[
   ['Housekeeping notified','The updated departure is linked to the room ticket. The shift log keeps the task open until staff acknowledge it.','Your 2 pm departure is approved.'],
   ['Original departure retained','The room plan stays unchanged. The desk’s decision and guest response are recorded together.','We can’t extend your stay today. Checkout remains at 11 am.']
  ],
  manual:'Reception verifies the replacement. Housekeeping still inspects the room.',handoff:'Inspect the shift log'
 },
 medical:{
  title:'A cancellation at the clinic',ref:'Reception · Ref 016',person:'Caller',image:'/campaign/medical-hall.webp',
  opening:'Could I come in on Wednesday if a morning appointment opens up?',
  events:[
   ['Record the preference','The callback queue keeps the requested time and contact permission. Clinical information stays outside this example.','Reception can check the waiting list. May we contact you about a Wednesday opening?','Yes, please.'],
   ['Detect a cancellation','A verified cancellation frees Wednesday at 10 am. The system checks the appointment length and flags a matching waitlist entry.'],
   ['Prepare the offer','Reception gets a draft and an availability check. The slot is held for review. No appointment has changed.']
  ],
  gate:'May reception offer the slot?',detail:'Check identity, current contact permission and the appointment type. The caller still decides whether to accept.',
  options:['Checks passed · Offer slot','Contact permission withdrawn'],
  outcomes:[
   ['Appointment confirmed','In this example the caller accepts. Reception confirms and the schedule updates. Attendance still needs to be recorded.','Would Wednesday at 10 am work for you?','Yes, I’ll take it.'],
   ['Offer stopped','The system suppresses the message and releases the hold. Reception can review the next eligible entry.']
  ],
  manual:'Staff verify the caller and confirm bookings. An empty slot only counts as recovered after attendance.',handoff:'Open the recovery desk'
 }
}
function ownerDay(root,openRecord){
  const base=ownerStories[root.dataset.sector]
  const heading=root.querySelector('#demo-heading').textContent
  const guide=root.querySelector('.demoHead p').textContent
  let story
  function chooseStory(){
    const [task,tool,before,step,owner,decisionText,measure]=window.elnovaScenario()
    const same=task===({'real-estate':'Viewing requests',hospitality:'Late checkouts',medical:'Visit changes'})[root.dataset.sector]
    story=same?base:{
      ...base,title:task,ref:tool+' · Request 18',person:'Team',opening:before,
      events:[
        ['Capture the request',step,'I’ll prepare a record for the team to check.'],
        ['Verify the source',tool+' shows one matching entry. A final check is still needed.'],
        ['Prepare a decision',decisionText,'The request is ready for '+owner.toLowerCase()+' review.']
      ],
      gate:'Is the record complete?',detail:decisionText,options:['Checks complete','Missing information'],
      outcomes:[
        ['Outcome recorded',owner+' confirms the decision against the original reference.','The outcome is recorded.'],
        ['Review pending','The original record stays open with '+owner.toLowerCase()+'.','We’ll check the missing information before making a change.']
      ],
      manual:'Track '+measure+' and check for duplicate requests.',handoff:'Explore another example'
    }
    if(same){
      root.querySelector('#demo-heading').textContent=heading
      root.querySelector('.demoHead p').textContent=guide
      root.querySelector('.tryDay').textContent='Try it yourself'
    }else{
      root.querySelector('#demo-heading').textContent=task
      root.querySelector('.demoHead p').textContent=step+' '+decisionText
      root.querySelector('.tryDay').textContent='Explore the full workspace'
    }
  }
  chooseStory()
  const box=root.querySelector('.day')
  const workspace=root.querySelector('#studio')
  const watch=root.querySelector('.watchDay'),tryIt=root.querySelector('.tryDay')
  const control=box.querySelector('.dayControls'),news=box.querySelector('.dayNews')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let index=0,timer,decision
  let gate=story.events.length+1
  const button=(action,label)=>'<button type="button" data-day="'+action+'">'+label+'</button>'
  function pause(){clearTimeout(timer);timer=null}
  const perspectives=root.querySelector('.perspectives')
  const options=[...perspectives.querySelectorAll('button')]
  options.forEach((btn,n)=>btn.onclick=()=>{
    options.forEach((option,i)=>option.setAttribute('aria-pressed',i===n))
    box.dataset.lens=['both','customer','team'][n]
  })
  function switchMode(watching){
    perspectives.hidden=!watching
    pause()
    box.hidden=!watching
    workspace.hidden=watching
    watch.setAttribute('aria-pressed',watching)
    tryIt.setAttribute('aria-pressed',!watching)
    if(watching)draw()
  }
  function draw(){
    const steps=story.events.slice(0,index)
    const waiting=index===gate,done=index>gate
    if(index>=gate)steps.push([story.gate,story.detail])
    if(done)steps.push(story.outcomes[decision])
    const latest=steps.at(-1)
    const messages=[[story.person,story.opening]]
    for(const [, ,reply,answer] of steps){
      if(reply)messages.push(['Desk',reply])
      if(answer)messages.push([story.person,answer])
    }
    box.querySelector('.dayChat').innerHTML='<small>'+story.ref+'</small>'+messages.slice(-3).map(([who,message])=>'<p class="'+(who==='Desk'?'reply':'')+'"><b>'+who+'</b>'+message+'</p>').join('')
    box.querySelector('.dayPhoto').style.backgroundImage='url('+story.image+')'
    box.querySelector('.dayRail').innerHTML=Array.from({length:gate+1},(_,i)=>'<i class="'+(index>i?'filled':'')+'"></i>').join('')
    const label=waiting?'Approval required':done?'Human responsibility':index?'Automatic':'Owner walkthrough'
    news.innerHTML='<small>'+label+' · '+index+' / '+(gate+1)+'</small><h3>'+(latest?latest[0]:story.title)+'</h3><p>'+(latest?latest[1]:'Follow one request. Watch the routine steps run, then take the decision that belongs to your team.')+'</p>'+(done?'<p class="staffNote">'+story.manual+'</p>':'')
    control.innerHTML=(done?button('open',story.handoff+' →'):waiting?button('approve',story.options[0])+button('decline',story.options[1]):
      button('play',timer?'Pause':index?'Resume ▶':'Play walkthrough ▶')+button('next','Next step →'))+(index?button('restart','Replay ↺'):'')
    if(done){
      const sector=root.dataset.sector
      const plan=document.createElement('a')
      plan.className='go planNext'
      plan.textContent='Plan this workflow ↗'
      plan.href='/'+window.elnovaQuery()+'#planner'
      control.append(plan)
    }
    box.querySelector('.dayFoot').textContent=done?'Opening this example restarts the fictional workspace. Your calculator stays intact.':'Fictional conversation · Playback timing is illustrative. Nothing is sent.'
  }
  function advance(auto){
    pause()
    index++
    if(index===1)window.trackElnova?.('demo_start')
    if(index>gate)window.trackElnova?.('demo_complete')
    if(auto&&index<gate)timer=setTimeout(()=>advance(true),4600)
    const inside=control.contains(document.activeElement)
    draw()
    if(inside)control.querySelector('button').focus({preventScroll:true})
  }
  control.onclick=e=>{
    const action=e.target.closest('button')?.dataset.day
    if(!action)return
    if(action==='open'){
      switchMode(false)
      openRecord(decision?'decline':'approve')
      return
    }
    if(action==='play'&&!timer)return advance(true)
    if(action==='restart'){index=0;decision=null}
    if(action==='approve'||action==='decline')decision=Number(action==='decline')
    if(['next','approve','decline'].includes(action))return advance(false)
    pause();draw()
    control.querySelector('button').focus({preventScroll:true})
  }
  watch.onclick=()=>switchMode(true)
  tryIt.onclick=()=>switchMode(false)
  function stop(){if(timer){pause();draw()}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  root.querySelector('.caseDay').addEventListener('click',stop)
  reduced.addEventListener('change',stop)
  window.addEventListener('elnova-selection',()=>{
    chooseStory()
    gate=story.events.length+1
    index=0
    decision=null
    switchMode(true)
  })
  switchMode(location.hash!=='#studio')
}
