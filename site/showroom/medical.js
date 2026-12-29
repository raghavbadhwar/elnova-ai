studio(['After hours','Reception','Calendar','Data access','Closing report','Slot recovery'],({button:b,rows,stats,note,go,profile,select,receive=()=>{}})=>{
  const slots=['Fri 10 am','Fri 2 pm','Mon 9 am','Mon 2 pm','Tue 9 am','Tue 2 pm','Wed 10 am','Wed 2 pm','Thu 9 am','Thu 11 am','Thu 3 pm','Thu 4 pm']
  const practitioners=['Dr Rao','Dr Sen','Dr Shah']
  const schedule=['Main · Dr Rao · 20 min','North · Dr Sen · 30 min','Main · Dr Shah · 40 min']
  const provider=[0,1,2,1,0,2,0,1,2,1,0,0]
  const blocked=new Set([7,9])
  const recoverySlot=6
  let practice='Main',doctor='Dr Rao',preference='Morning',permission='Call only'
  let phase='Booked',candidate=16,reminder='Unchecked'
  const held=()=>!['Released','No match'].includes(phase)
  const steps=[]
  function move(next,entry){
    phase=next
    steps.push(entry)
    log.unshift('Recovery · '+entry)
    proposal=null
    return entry
  }
  function cancel(){return move('Review due','Cancellation verified · Ref 011 released. Matched 016 to Wednesday morning and held the slot.')}
  function confirmRecovery(){return move('Confirmed','Reception confirmed the slot for 0'+candidate+'. The hold became a booking.')}
  receive(decision=>{
    cancel()
    if(decision==='approve'){
      move('Accepted','Staff approved contact. Caller accepted the offer.')
      confirmRecovery()
    }else move('Released','Permission withdrawn · No message. Hold released.')
    go(5)
  })
  function recover(){
    const title='<small>Wednesday / Main practice</small><h3>Fill a cancellation</h3>'
    const heldByOther=tickets.some(t=>t.booked===recoverySlot)||taken.includes(recoverySlot)
    const info=rows([['Appointment','Wed 10 am · Dr Rao · 20 min'],['Status',heldByOther?'Taken in calendar':phase],['Reference',phase==='Booked'?'011':heldByOther||!held()?'Unassigned':'0'+candidate],['Reminder',reminder]])
    let actions=''
    if(offline)actions=note('Scheduler offline. Reconcile before taking action.')+b('Open calendar',()=>{current=tickets[0];go(2)})
    else if(heldByOther)actions=note('Another booking took the slot. No further offer is available.')
    else if(phase==='Booked')actions=note('The caller wants to cancel. Staff must verify identity and release the time. The system will check the waiting list.')+b('Verify and cancel appointment',cancel,'primary')
    else if(phase==='Review due')actions=note('Automatic match · Ref 0'+candidate+' requested this location, practitioner and time. Review contact preference and identity before offering.')+
      b('Checks passed · Offer slot',()=>move('Offer pending','Staff approved the offer to 0'+candidate),'primary')+
      b('Permission withdrawn',()=>move('Released','Offer suppressed. Released without contact.'))
    else if(phase==='Offer pending')actions=note('“A Wednesday appointment at 10 am has opened up. Would you like us to reserve it?”')+
      b('Caller accepts',()=>move('Accepted','Caller accepted. Awaiting reception confirmation.'))+
      b('Caller declines',()=>move('Released','Caller declined. Hold released.'))
    else if(phase==='Released')actions=candidate===16?b('Review next match',()=>{candidate=17;return move('Review due','Next waitlist match held for 017.') }):note('No further matches. Slot remains open.')
    else if(phase==='Accepted')actions=b('Reception confirms booking',confirmRecovery,'primary')
    else if(phase==='Confirmed'){
      actions=note('Only an attended appointment counts as recovered.')
      if(!paused&&reminder==='Unchecked')actions+=b('SMS permission verified',()=>{reminder='Queued';return move(phase,'Reminder queued with approval.')})
      actions+=b('Opt out',()=>{reminder='Opted out';return move(phase,'Pending reminders removed.')})+
      b('Mark attended',()=>{reminder='Closed';return move('Attended','Attendance recorded. One slot recovered.')},'primary')+
      b('Record no-show',()=>{reminder='Closed';return move('No-show','No attendance. No recovered visit.')})
    }
    return title+'<div class="duo"><div>'+info+'<div class="ops">'+actions+'</div></div><div class="thread"><h4>Waitlist activity</h4>'+note(steps.join('<br><br>')||'Two fictional requests for a Wednesday morning cancellation. No offers sent.')+b('Closing report →',()=>go(4),'plain')+'</div></div>'
  }
  const tickets=['012','013','014'].map((id,i)=>({id,booked:i,status:'Callback due',contact:'Unchecked',complete:i===1,verified:false}))
  let current=tickets[0],proposal=null,taken=[],paused=false
  let offline=false,lang='English',intent='Appointment request',log=[],request=null
  const audit=msg=>{log.unshift(current.id+' · '+msg);return msg}
  const booking=t=>slots[t.booked]||'No appointment yet'
  function afterHours(){
    const greeting={
      English:'Reception is closed. Would you like a callback?',
      Hindi:'रिसेप्शन अभी बंद है। क्या हम आपको वापस फ़ोन करें?',
      Punjabi:'ਰਿਸੈਪਸ਼ਨ ਹੁਣ ਬੰਦ ਹੈ। ਕੀ ਅਸੀਂ ਤੁਹਾਨੂੰ ਵਾਪਸ ਫ਼ੋਨ ਕਰੀਏ?'
    }
    const preferences=intent==='Appointment request'?
      select('Location',['Main','North'],practice,v=>{practice=v;doctor=v==='North'?'Dr Sen':'Dr Rao'})+
      select('Practitioner',practice==='North'?['Dr Sen']:['Dr Rao','Dr Shah'],doctor,v=>doctor=v)+
      select('Preferred time',['Morning','Afternoon'],preference,v=>preference=v)+
      select('Contact preference',['Call only','Call and SMS'],permission,v=>permission=v):''

    const send=()=>{
      if(!request){
        request={id:'015',booked:null,contact:permission==='Call only'?'Opted out':'Unchecked',complete:false,verified:false,status:intent==='Clinical question'?'Staff handoff':'Callback due',intent,lang}
        tickets.push(request)
        current=request
        proposal=null
        audit('After-hours request logged')
      }
      current=request
      proposal=null
      go(1)
    }
    return '<div class="duo clinic"><div><small>Thursday · 7.45 pm</small><h3>'+profile.name+'</h3><p>Reception has closed for the evening.</p>'+rows([['Weekdays','9 am – 6 pm'],['Saturday','9 am – 1 pm'],['Sunday','Closed']])+note('Fictional practice hours. This example accepts no personal details or medical information.')+'</div><div class="thread">'+(request?
      '<h4>Reference 015</h4>'+rows([['Request',request.intent],['Status',request.status],['Appointment',booking(request)]])+b('Open reception →',send,'primary'):
      '<h4>Request a callback</h4><small>Sample greeting · Staff language availability needs confirmation</small><p lang="'+({English:'en',Hindi:'hi',Punjabi:'pa'})[lang]+'">'+greeting[lang]+'</p><div class="options">'+select('Reason',['Appointment request','Opening hours','Clinical question'],intent,v=>intent=v)+select('Language preference',['English','Hindi','Punjabi'],lang,v=>lang=v)+preferences+'</div>'+note(intent==='Clinical question'?'Scheduling stops here. Route the enquiry to qualified staff under practice procedures. This channel cannot handle emergencies.':'Reception will check your request when the desk reopens. No appointment is reserved.')+b('See the morning queue →',send,'primary'))+'</div></div>'
  }
  function queue(){
    return tickets.map(t=>b('<span>Ref '+t.id+'</span><span>'+booking(t)+'</span><span>'+t.status+'</span><strong>'+(t.complete?'Forms checked':'Check forms')+' ↗</strong>',()=>{current=t;proposal=null;go(1)},'entry'+(t===current?' chosen':''))).join('')
  }
  const choose=(t,s)=>{t.status=s;proposal=null}
  function reception(t){
    let action=''
    if(!t.verified&&t.status!=='Staff handoff'){
      action=b('Caller verified · Open calendar',()=>{t.verified=true;choose(t,'In progress');go(2);return audit('Identity verified by reception')},'primary')+
        b('No answer',()=>choose(t,'Retry due'))+b('Clinical question',()=>choose(t,'Staff handoff'))
    }else if(t.status==='Staff handoff') action=note('Qualified staff take over under practice procedures. Scheduling stops here. Existing slots stay booked.')
    else if(t.status==='Confirmed'){
      action=b('No messages requested',()=>{t.contact='Opted out';return audit('Opted out · Pending reminder removed')})
      if(!paused&&!offline&&!['Opted out','Queued'].includes(t.contact))action+=b('Approved SMS reminder',()=>{t.contact='Queued';return audit('Staff approved reminder')})
      if(!t.complete)action+=b('Verify registration fields',()=>t.complete=true)
      if(!offline)action+=b('Reschedule',()=>{if(t.contact==='Queued')t.contact='Cancelled';choose(t,'In progress');go(2)})+b('Caller confirms cancellation',()=>{t.booked=null;t.contact='Cancelled';choose(t,'Resolved');return audit('Booking cancelled. Reminder removed.')})
      action+=b('Closing report →',()=>go(4),'plain')
    }else if(t.status==='Waitlisted') action=note('Existing bookings stay protected. Return to the calendar if another appointment is released.')+b('Review calendar',()=>go(2))
    else action=b('Choose appointment →',()=>go(2),'primary')
    if(t.intent==='Opening hours'&&t.status!=='Resolved')action=b('Staff confirmed hours · Close',()=>choose(t,'Resolved'),'primary')
    if(t.status==='Resolved')action=note(t.intent==='Opening hours'?'Opening hours confirmed by reception.':'Cancelled · Time released.')
    return '<small>Friday morning / '+(profile.source||'Phone log')+(profile.team?' · '+profile.team+' practitioners':'')+'</small><h3>Callback list</h3><div class="register">'+queue()+'</div><h4>Reception · '+t.id+'</h4>'+
      (t.intent?note(t.intent+' · '+t.lang+' preferred'+(t.intent==='Appointment request'?' · '+practice+' · '+doctor+' · '+preference+' · '+permission:'')):'')+rows([['Current booking',booking(t)],['Reminder',t.contact],['Registration',t.complete?'Complete':'Missing field']])+
      '<div class="ops">'+action+'</div>'+note('Use fictional booking references only. Reception staff verify identity and approve every change.')
  }
  function calendar(t){
    if(t.status==='Staff handoff'||t.intent==='Opening hours'){
      return '<h3>Scheduling unavailable</h3>'+note(t.status==='Staff handoff'?'Qualified staff must review this referral. The calendar cannot change this record.':'An opening hours enquiry does not need an appointment.')+b('Back to reception',()=>go(1))
    }
    const outage=b(offline?'Reconcile against scheduler':'Simulate scheduler outage',()=>{
      offline=!offline;proposal=null
      return audit(offline?'Scheduler offline · Changes blocked':'Schedule refreshed · Recheck availability')
    })
    if(offline)return '<h3>Scheduler offline</h3>'+note('Keep requests in the manual log. Confirm the current schedule before making changes. Pending proposals have been cleared.')+outage
    const busy=i=>blocked.has(i)||taken.includes(i)||(i===recoverySlot&&held())||tickets.some(r=>r.booked===i)
    const suggested=i=>t===request&&practitioners[provider[i]]===doctor&&(preference==='Morning'?slots[i].includes('am'):slots[i].includes('pm'))
    const full=slots.every((_,i)=>busy(i))
    const lock=!t.verified||['Confirmed','Resolved'].includes(t.status)
    const advice=t===request?note('Automatic check · '+doctor+' / '+practice+' / '+preference+'. '+(slots.some((_,i)=>suggested(i)&&!busy(i))?'Matching times are marked.':'No exact opening. Check alternatives with the caller.')):''
    return outage+advice+'<br><small>Ref '+t.id+(t.booked===null?' · New request':' · Current time protected until confirmation')+'</small><h3>Appointment book</h3><div class="slotGrid">'+slots.map((s,i)=>{
      const record=tickets.find(a=>a.booked===i)
      let label=blocked.has(i)?'Admin block':i===recoverySlot&&held()?('Recovery · '+phase):record?'Booked · '+record.id:taken.includes(i)?'Taken':proposal===i?'Selected':suggested(i)?'Matches preference':'Available'
      const text='<b>'+s+'</b><small>'+schedule[provider[i]]+'</small>'+label
      return busy(i)||lock?'<div class="'+(record===t?'reserved':'')+'">'+text+'</div>':b(text,()=>proposal=i,proposal===i?'chosen':'')
    }).join('')+'</div>'+
      (lock?note(t.status==='Confirmed'?'Change confirmed. Check reminder preferences in Reception.':'Verify the caller in Reception before changing a time.'):
       full?note('All slots are taken. Assign a follow-up without changing any bookings.')+b('Add to waitlist',()=>{choose(t,'Waitlisted');go(1);return 'Reception will call if a slot opens. Existing bookings retained.'},'primary'):
       proposal===null?note('Choose an available time. The existing appointment stays booked.'):
       '<div class="ops">'+(t===request&&!suggested(proposal)?note('Alternative practitioner or time. Ask the caller before changing the request.'):'')+b('Caller agrees · Confirm '+slots[proposal],()=>{t.booked=proposal;choose(t,'Confirmed');go(1);return audit('Appointment confirmed · '+booking(t))},'primary')+
       b('Simulate slot conflict',()=>{taken.push(proposal);proposal=null;return 'That slot was taken. No bookings were changed.'})+'</div>')+b('Back to reception',()=>go(1),'plain')
  }
  return role=>{
    const t=current
    if(role===5)return recover()
    if(role===0)return afterHours()
    if(role===1)return reception(t)
    if(role===2)return calendar(t)
    if(role===3)return '<h3>Scheduling boundary</h3>'+rows([['Booking reference','Reception · '+t.id],['Appointment time','Scheduler · '+booking(t)],['Contact preference','Reminder check · '+t.contact],['Clinical notes','Excluded'],['Medical history','Excluded'],['Clinical questions','Qualified staff only']])+
      note('Agree access, providers and retention before any live connection. Pausing cancels pending reminders in this demo. Resuming requires fresh staff approval.')+
      b(paused?'Resume reminders':'Pause all reminders',()=>{paused=!paused;if(paused&&reminder==='Queued')reminder='Unchecked';if(paused)tickets.forEach(r=>{if(r.contact==='Queued')r.contact='Cancelled'});return audit(paused?'Reminders paused.':'Reminders available for staff approval.')},'primary')+
      b('Try opening clinical notes',()=>audit('Access denied · Outside reception permissions'))+'<h4>Activity log</h4>'+note(log.join('<br>')||'No access events yet.')
    return '<h3>Closing report</h3>'+stats([['Unresolved',tickets.filter(r=>!['Confirmed','Resolved'].includes(r.status)).length+Number(['Review due','Offer pending','Accepted'].includes(phase))],['Confirmed',tickets.filter(r=>r.status==='Confirmed').length+Number(['Confirmed','Attended'].includes(phase))],['Check forms',tickets.filter(r=>!r.complete).length],['Reminders queued',tickets.filter(r=>r.contact==='Queued').length+Number(reminder==='Queued')]])+rows([['Cancellation recovery',phase],['Recovered visits',Number(phase==='Attended')]])+b('Review recovered slot',()=>go(5),'plain')+queue()+note('No medical content or identifying details are stored. A staff handoff stays unresolved until reviewed outside this scheduling example.')
  }
})
