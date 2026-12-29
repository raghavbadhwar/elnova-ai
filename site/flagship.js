// Fictional single-record simulations. Only predefined choices can change the record.
const simulation = document.querySelector('.simulation')
if (simulation) {
  const get = selector => simulation.querySelector(selector)
  const sector = simulation.dataset.sector
  const fields = rows => rows.map(([key,value]) =>
    '<div><dt>'+key+'</dt><dd>'+value+'</dd></div>').join('')
  const quote = (speaker,words) => '<small>'+speaker+'</small><blockquote>“'+words+'”</blockquote>'
  const slip = (title,rows) => '<div class="slip"><strong>'+title+'</strong><dl>'+fields(rows)+'</dl></div>'
  let data
  function screen(stage,title,description,surface,report,actions) {
    get('.workSurface').innerHTML = surface
    get('.phase').textContent = stage
    get('.desk h3').textContent = title
    get('.cue').textContent = description
    get('.ownerView dl').innerHTML = fields(report)
    const choices = get('.decide')
    choices.replaceChildren()
    for (const [label,next,patch] of actions) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = label
      button.onclick = () => transition(next,patch)
      choices.append(button)
    }
    if (!actions.length) {
      const link = document.createElement('a')
      link.href = '#scope'
      link.textContent = 'See what’s included ↓'
      choices.append(link)
      const retry = document.createElement('button')
      retry.textContent = 'Try another path ↺'
      retry.onclick = () => transition('start')
      choices.append(retry)
    }
  }

  function property(step) {
    const {home,agent,visit} = data
    let art = quote('Website enquiry · 10:42 pm','We need three bedrooms in Gurugram, near the metro if possible. Can we view one this weekend?')
    const show = (stage,title,copy,choices) => screen(stage,title,copy,art,
      [['Source','Website'],['Assigned to',agent || 'Branch queue'],['Viewing',visit || 'Pending']],choices)
    if (step === 'start') return show('01 / Buyer','What matters most?',
      'Choose the buyer’s priority. The available listings and the agent brief will follow that choice.',
      [['Walking distance to metro','match',{home:'Park Row'}],['Room for a home office','match',{home:'Grove Court'}]])
    const feature = home === 'Park Row' ? 'Near metro · 3 bedrooms' : 'Separate study · 3 bedrooms'
    if (step==='match') {
      art=quote('Agent inbox · Buyer reply','We’re buying this quarter. Please share homes within our budget.')
      return show('02 / Qualification','Which homes fit the budget?',
        'Choose a sample budget. Keep the area, timing and buyer preference attached to the enquiry.',
        [['Up to ₹2 crore','listing',{budget:'₹2 crore'}],['Up to ₹1 crore','budget',{budget:'₹1 crore',visit:'No match'}]])
    }
    if (step==='budget') {
      art=slip('No current match',[['Location','Gurugram'],['Bedrooms','3'],['Budget','₹1 crore'],['Timeline','This quarter']])
      return show('02 / Branch review','No suitable listing',
        'Both sample homes are above budget. The branch can offer a wider search with permission. No viewing has been scheduled.',[])
    }
    const listing = '<div class="listing"><img alt="" src="/editions/real-estate.webp"><div><small>Gurugram · Sample listing</small><b>'+home+'</b>'+feature+' · '+(home==='Park Row'?'₹1.8 crore':'₹1.6 crore')+'</div></div>'
    art = listing
    if (step === 'listing') return show('03 / Listing match','Request a Saturday visit',
      'The buyer likes '+home+'. Check the listing and find an agent before offering a time.',
      [['Listing current · Assign agent','agent',{agent:'Mira'}],['Agent is away','away'],['Listing needs updating','stale']])
    if (step === 'stale') return show('03 / Listing on hold','Availability needs checking',
      'The listing is out of date. The branch must verify it with the seller before the buyer gets a time.',
      [['Seller confirms availability','agent',{agent:'Mira'}],['Seller withdraws listing','lost',{visit:'Withdrawn'}]])
    if (step === 'lost') return show('Closed / No visit','Ask before sending alternatives',
      'The record keeps the buyer’s preference. No visit was booked or counted.',[])
    if (step === 'away') return show('04 / Reassignment','The branch lead takes over',
      'The original agent is away. The enquiry stays in the shared queue until a colleague accepts it.',
      [['Reassign to Dev','agent',{agent:'Dev'}]])
    art = slip('Agent brief · RE 028',[['Property',home],['Requirements',feature],['Budget',data.budget],['Owner',agent],['Visit','Saturday · 11 am'],['Next step',step==='agent'?'Confirm both parties':step==='booked'?'Check attendance':step==='attended'?'Collect buyer feedback':'Offer new times']])
    if (step === 'agent') return show('04 / Agent','Confirm with both parties',
      agent+' checks the proposed time with buyer and seller. A request alone does not count as a booking.',
      [['Both agree · Book visit','booked',{visit:'Confirmed'}],['Seller unavailable','pending',{visit:'On hold'}]])
    if(step==='pending'){
      art=slip('Viewing on hold',[['Property',home],['Owner',agent],['Buyer','Awaiting update'],['Seller','Confirmation needed']])
      return show('04 / Access check','Keep the viewing pending',
        agent+' follows up with the seller before offering Saturday. The visit stays out of the confirmed total.',
        [['Seller and buyer confirm','booked',{visit:'Confirmed'}],['Seller withdraws listing','lost',{visit:'Withdrawn'}]])
    }
    if (step === 'booked') return show('05 / Branch report','Did the buyer attend?',
      'The appointment is confirmed. Record the outcome separately so a booking cannot inflate attendance.',
      [['Buyer attended','attended',{visit:'Attended'}],['Buyer missed visit','missed',{visit:'Missed'}]])
    show('06 / Follow-up',step==='attended'?'Visit recorded':'Follow-up due',
      agent+(step==='attended'?' can now collect feedback. The visit is attributed to the website.':' owns the next call. This enquiry stays out of the attended total.'),[])
  }

  function hotel(step) {
    const {request,booking,room,task} = data
    const show = (stage,title,copy,choices) => screen(stage,title,copy,art,
      [['Direct booking',booking || 'Enquiry'],['Room',room || 'Unassigned'],['Guest request',task || 'None']],choices)
    let art = quote('Hotel website · Direct enquiry','Can we book a double room for Friday? We’re arriving late.')
    if (step==='start') return show('01 / Reservations','Check the direct enquiry',
      'Reservations reviews the approved rate and room inventory before replying.',
      [['Guest accepts verified rate','arrival',{booking:'Confirmed',room:'204'}],['Inventory unavailable','hold']])
    if (step==='hold') return show('01 / On hold','Keep the booking open',
      'The booking engine did not respond. The desk has a follow-up task. No room has been promised.',
      [['Staff verify room and guest agrees','arrival',{booking:'Confirmed',room:'204'}]])
    const towels = request==='Extra towels'
    const dept = towels ? 'Housekeeping' : 'Duty manager'
    const ticket = (desk,house,front) => '<div class="room"><b>204</b><span>Friday · Direct stay</span></div>'+slip(request || 'Arrival checklist',[['Reservations',desk],['Housekeeping',house],['Front desk',front]])
    art=ticket('Confirmed','Room inspected','Ready for arrival')
    if(step==='arrival') return show('02 / Check-in','Welcome the guest',
      'Staff have cleared room 204. Check in the guest and choose the request that arrives during the stay.',
      [['Request extra towels','request',{request:'Extra towels',task:'Assigned'}],['Ask for late checkout','request',{request:'Late checkout',task:'Pending approval'}],['Air conditioning fault','repair',{request:'Cooling fault',task:'Engineering assigned'}]])
    if(step==='repair'){
      art=quote('Guest · Room 204','The air conditioning has stopped. Can someone take a look?')+slip('Repair ticket 204',[['Owner','Engineering'],['Guest update','Request received']])
      return show('03 / Engineering','Check the repair',
        'Reception logs one ticket. Engineering checks the fault and reports back before the desk updates the guest.',
        [['Engineer verifies repair','repaired',{task:'Repair verified'}],['Repair delayed','escalate',{task:'Manager review'}]])
    }
    if(step==='escalate'){
      art=slip('Open at handover',[['Owner','Duty manager'],['Engineering','Repair delayed'],['Guest update','Reception to call']])
      return show('04 / Shift handover','Keep the fault visible',
        'The duty manager checks alternatives with the guest. The next shift checks the repair before releasing the room.',
        [['Repair verified next shift','repaired',{task:'Repair verified'}]])
    }
    if(step==='repaired'){
      art=quote('Reception · Draft','Our engineer has checked the air conditioning. Is the room comfortable now?')
      return show('05 / Front desk','Check with the guest',
        'The desk waits for the guest to confirm before closing the ticket.',
        [['Guest confirms · Check out','out',{booking:'Stay complete',room:'204 · To clean',task:'Repair closed'}]])
    }
    art=ticket('Checked in',towels?'Deliver towels':'Await decision',dept+' to confirm')
    if(step==='request' && !towels) return show('03 / Duty manager','Can the guest stay until 2 pm?',
      'Check the next arrival and cleaning window before offering a time.',
      [['Manager approves 2 pm','notify',{task:'Approved'}],['Early arrival · Decline','declined',{task:'Declined'}]])
    if(step==='declined'){
      art=ticket('Checked in','Original departure','Guest informed')
      return show('04 / Front desk','Original departure kept','The manager declined the change and the desk told the guest. Housekeeping keeps the original time.',
        [['Complete checkout','out',{booking:'Stay complete',room:'204 · To clean',declined:true}]])
    }
    if(step==='notify') art=ticket('2 pm approved','Awaiting update','Confirmation due')
    if(step==='request'||step==='notify') return show('04 / Housekeeping',request,
      towels?'Housekeeping accepts the task. Wait for delivery confirmation before closing it.':'The manager approved 2 pm. Check that housekeeping has the new time before closing the task.',
      [[towels?'Confirm delivery':'Acknowledge 2 pm checkout','done',{task:'Completed'}],['Simulate a missed update','handover',{task:'Unresolved'}]])
    if(step==='handover'){
      art=ticket(towels?'Checked in':'2 pm approved','No confirmation','Morning shift to verify')
      return show('04 / Shift handover','Keep the request open',
        'The update failed. The next shift checks directly with housekeeping before retrying, so staff avoid duplicate work.',
        [[towels?'Verify delivery with staff':'Housekeeping confirms 2 pm','done',{task:'Completed'}]])
    }
    art=ticket(step==='out'?'Checked out':'Checked in',request==='Cooling fault'?'Inspect room':data.declined?'Original departure':towels?'Delivered':'New time received',step==='out'?'Stay closed':'Guest informed')
    if(step==='done')return show('05 / Front desk','Guest request resolved',
      'The desk has confirmation and can close the request. The direct booking remains linked to the stay.',
      [['Complete checkout','out',{booking:'Stay complete',room:'204 · To clean'}]])
    show('06 / Daily handover','Ready for housekeeping',
      'The request is closed. Room 204 still needs cleaning and inspection before staff can release it.',[])
  }

  function clinic(step) {
    const {next,slot,reminder,queue} = data
    let art = quote('Callback 012 · Fictional request','Could I move my Friday appointment to Monday?')
    const show = (stage,title,copy,choices) => screen(stage,title,copy,art,
      [['Reception',queue || 'Callback due'],['Booking',slot || 'Fri · 10 am'],['Reminder',reminder || 'None']],choices)
    if(step==='start') return show('01 / Missed call','Return the call',
      'Reception sees a booking reference and a callback task. No clinical notes enter this queue.',
      [['Caller verifies booking','schedule',{queue:'In progress'}],['No answer','retry'],['Clinical question','staff',{queue:'Staff handoff'}]])
    if(step==='staff') return show('Practice procedure','Hand over to qualified staff',
      'Reception follows the practice’s escalation procedure. The scheduling workflow stops without providing advice or changing the booking.',[])
    if(step==='retry') return show('01 / Callback list','Keep the callback visible',
      'The original slot stays reserved. Reception checks the practice’s contact rules before trying again.',
      [['Caller returns and verifies booking','schedule',{queue:'In progress'}]])
    const booked = Boolean(slot)
    art = '<div class="calendar">'+[['Fri','10 am'],['Mon','9 am'],['Mon','2 pm']].map(([day,time],k)=>{
      const label=day+' · '+time
      const active=(slot || 'Fri · 10 am')===label
      return '<div class="'+(active?'reserved':'')+'"><small>'+day+'</small><b>'+time+'</b>'+(active?'Booked':k===0?'Released':k===1&&data.taken?'Taken':next===label?'Proposed':'Free')+'</div>'
    }).join('')+'</div>'+slip('Reception · 012',[['Existing slot',booked?'Released':'Protected'],['Selected time',next || 'Pending'],['Contact',reminder || 'Check preference']])
    if(step==='schedule')return show('02 / Calendar','Offer a new time',
      'Choose a proposed slot. The original stays reserved until staff confirm the change with the caller.',
      [['Offer Monday at 9','confirm',{next:'Mon · 9 am'}],['Offer Monday at 2','confirm',{next:'Mon · 2 pm'}]])
    if(step==='taken')return show('02 / Schedule conflict','The morning slot was taken',
      'Friday remains booked. Reception checks another time with the caller.',
      [['Offer Monday at 2','confirm',{next:'Mon · 2 pm'}]])
    if(step==='confirm'){
      const choices=[['Caller agrees · Staff confirm','contact',{slot:next,queue:'Confirmed'}]]
      if(next==='Mon · 9 am')choices.push(['Simulate a slot conflict','taken',{taken:true,next:null}])
      return show('03 / Reception review','Confirm the change',
        'Check availability again and get the caller’s agreement before releasing Friday.',choices)
    }
    if(step==='contact')return show('04 / Contact preferences','Check the reminder preference',
      'The new appointment is confirmed. Follow the practice’s contact rules for this booking.',
      [['Approved SMS reminder','end',{reminder:'SMS queued'}],['No messages requested','end',{reminder:'Opted out'}]])
    show('05 / Reception list','Appointment updated',
      'The callback is resolved. Reception can review missing registration fields separately. No message was sent.',[])
  }

  function transition(step,patch,initial=false) {
    if(step==='start') data={}
    Object.assign(data,patch)
    const render = {'real-estate':property,hospitality:hotel,medical:clinic}[sector]
    render(step)
    if (!initial) {
      const heading=get('.desk h3')
      heading.focus({preventScroll:true})
      const panel=get('.console')
      const align = () => {
        const box=panel.getBoundingClientRect()
        if(box.top < document.querySelector('header').offsetHeight || box.bottom > innerHeight)
          panel.scrollIntoView({behavior:'instant',block:'start'})
      }
      align()
      requestAnimationFrame(align)
    }
  }
  get('.startOver').onclick = () => transition('start')
  transition('start',{},true)
  get('.console').hidden=false
}
