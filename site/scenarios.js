// A task is independent of its industry. Only stable keys cross a page boundary.
(() => {
  const names={'real-estate':'Real estate',hospitality:'Hospitality',medical:'Medical practices'}
  // Task, source, friction, assisted step, reviewer, controlled action, test measure.
  const paths={
    'real-estate':[
      ['Viewing requests','Property calendar','A buyer waits while the agent is showing a home.','Record the listing and preferred time.','Listing agent','Verify seller access before confirming the visit.','viewings confirmed'],
      ['After-hours leads','Lead inbox','An evening enquiry waits until the office opens.','Capture the listing and the buyer’s preferred callback window.','Duty agent','Check permission to call and assign the morning follow-up.','leads reached next morning'],
      ['Visit changes','Agent diary','The new time is agreed before the seller has confirmed.','Keep the original visit and record the proposed change.','Listing agent','Check both diaries before releasing the original slot.','changes confirmed']
    ],
    hospitality:[
      ['Direct bookings','Room inventory','After-hours booking messages wait in a shared inbox.','Capture the dates, room type and party size.','Reservations','Verify the room and rate before confirming the booking.','reservations confirmed'],
      ['Late checkouts','Room schedule','A late checkout request can get lost between shifts.','Record the requested departure time and check the next arrival.','Duty manager','Check availability and fees, then relay the decision to housekeeping.','decisions relayed to housekeeping'],
      ['Overnight requests','Night log','An overnight guest request is missed during shift change.','Log the request, assign a department and flag unresolved work.','Night manager','Confirm completion or assign the next shift.','requests closed before handover']
    ],
    medical:[
      ['Missed calls','Reception queue','A callback sits on a handwritten list.','Capture a callback window without clinical information.','Reception','Verify identity and call back before making changes.','callbacks completed'],
      ['Visit changes','Reception diary','An appointment might be released before a replacement is agreed.','Keep the original slot while staff check the new time.','Reception','Verify the caller and confirm availability before making the change.','changes confirmed'],
      ['New appointments','Practice calendar','Appointment requests are mixed in with general messages.','Capture a preferred day for a callback. Keep clinical questions with staff.','Reception','Verify identity and appointment type before offering a slot.','appointments confirmed']
    ]
  }
  paths.hospitality.push(
    ['Towel deliveries','Housekeeping log','A towel request gets lost at shift change.','Record the room, quantity and delivery window.','Housekeeping','Confirm delivery or pass the open request to the next shift.','deliveries verified on time'],
    ['Room repairs','Maintenance queue','A guest reports a fault twice before a technician arrives.','Create one ticket and alert the engineer on duty.','Engineering','Verify the repair and update reception before closing.','repairs verified before handover'],
    ['Luggage storage','Luggage register','A bag count is missing at collection.','Log the collection time and number of bags.','Concierge','Check the receipt and bag count before release.','collections reconciled'],
    ['Airport transfers','Transport desk','A booking lacks driver confirmation.','Record the pickup time and ask the driver to confirm.','Concierge','Verify driver availability before notifying the guest.','pickups confirmed on time']
  )
  paths['real-estate'].push(
    ['Buyer qualification','Property shortlist','The buyer has a budget but no verified shortlist.','Match the budget and bedroom count against the listings.','Buyer agent','Verify current inventory and permission to share a shortlist.','shortlists approved'],
    ['Viewing follow-up','Visit log','A completed visit has no feedback record.','Record attendance and the requested next step.','Listing agent','Confirm the buyer wants a follow-up.','visits with feedback'],
    ['Offer review','Offer register','An offer is waiting for an agent.','Collect the written terms and flag missing details.','Sales agent','Review terms with the seller before responding.','offers reviewed'],
    ['Sale handover','Closing register','A closed sale still has open sales reminders.','Reconcile the signed record and flag outstanding tasks.','Sales manager','Verify completion before stopping follow-ups.','sales reconciled']
  )
  const trials={
    'Viewing requests':'Try a property with no seller approval. Check that the viewing stays pending.',
    'After-hours leads':'Leave two messages for one listing overnight. Check who owns each morning callback.',
    'Direct bookings':'Request the last room twice. Check that reservations confirms only one stay.',
    'Late checkouts':'Try a departure that overlaps the next arrival. Check that housekeeping gets the final decision.',
    'Overnight requests':'Leave a request open at shift change. Ask the morning team to find its owner.',
    'Missed calls':'Leave two messages from one number. Verify who called before combining requests.',
    'New appointments':'Try a request without an appointment type. Check that reception reviews it before offering a time.',
    'Towel deliveries':'Split a delivery across shifts. Verify the outstanding quantity stays visible.',
    'Room repairs':'Report a leaking tap twice. Check that engineering receives one open ticket.',
    'Luggage storage':'Present a receipt for two bags when only one is logged. Hold collection for a count.',
    'Airport transfers':'Leave the driver unconfirmed. Check that the guest receives no pickup promise.',
    'Buyer qualification':'Include a withdrawn listing within budget. Check that the buyer never sees it.',
    'Viewing follow-up':'Mark a visitor as declining follow-up. Verify that no reminder goes out.',
    'Offer review':'Omit the completion date. Check that the agent sees the gap before replying.',
    'Sale handover':'Leave a signature missing. Verify the open tasks stay on the sales desk.'
  }
  for(const [industry,rows] of Object.entries(paths)){
    for(const row of rows){
      row.push(row[0]==='Visit changes'
        ?industry==='medical'?'Ask for an appointment change without verifying the caller. Check the original slot stays booked.':'Move a viewing while the seller is unavailable. Check the original visit stays in both diaries.'
        :trials[row[0]])
    }
  }
  window.elnovaRouteTasks=Object.fromEntries(Object.entries(paths).map(([key,rows])=>[key,rows.map(row=>row[0])]))
  const services={
    'workflow-automation':['Workflow automation','Purchase queue','Purchases stall when the approver is away.','Check required fields and identify an authorised delegate.','Operations lead','Verify the approval rule and record the decision.','requests reviewed'],
    'ai-agents':['AI agents','Support inbox','A refund request is buried in a booking change.','Separate the change request from the refund decision.','Support lead','Resolve conflicting policies before making a commitment.','exceptions resolved'],
    'document-intelligence':['Document processing','Invoice register','Finance retypes supplier invoices and chases missing references.','Extract each field and flag an absent purchase order.','Finance reviewer','Verify the buyer’s reference before posting the invoice.','invoices verified'],
    'embedded-ai-delivery':['Embedded AI delivery','Integration log','Two systems interpret a completed order differently.','Map service and payment status separately.','Technical lead','Test both statuses with staff before release.','checks completed'],
    'revenue-operations':['Lead follow-up','Customer queue','A lead goes unanswered after a staff change.','Route open follow-ups to a shared queue.','Team lead','Assign the next action and confirm ownership.','follow-ups completed'],
    'reporting-analytics':['Reporting','Reporting feed','A missing source looks like a zero.','Show the latest update and pause the incomplete report.','Analyst','Check source dates before releasing the report.','reports checked'],
    'systems-integration':['Systems integration','Sync log','A failed update leads to duplicate entries.','Match incoming changes to the existing record.','Systems lead','Check the destination before retrying a failed update.','updates reconciled'],
    'compliance-automation':['Compliance automation','Approval log','An exception has no traceable reason.','Link the request to the current rule and named reviewer.','Compliance lead','Check that the recorded approval covers the exception.','exceptions reviewed'],
    'ai-trust-privacy':['Data controls','Access log','A summary may expose restricted notes.','Exclude unapproved fields and flag sensitive text.','Data owner','Check the recipient and access rights before release.','requests checked'],
    'team-enablement':['Team enablement','Operator guide','A new teammate cannot tell whether a stalled order was saved.','Show the last confirmed action and the escalation route.','Shift lead','Check the destination before allowing a retry.','rehearsals completed'],
    'ai-search-analytics':['AI search analytics','Source register','A mention is mistaken for a customer referral.','Keep cited pages and observed enquiries separate.','Marketing lead','Verify the source before assigning credit.','sources verified']
  }
  // Source, friction, assisted step, reviewer, decision, measure, pilot and singular workload unit.
  const applications={
    'real-estate':{
      'workflow-automation':["Key register", "A viewing is booked before anyone collects the keys.", "When a viewing needs keys, send the request to the listing agent. Ask the branch manager if the agent is away.", "Branch manager", "Check the access record before releasing keys.", "key collections confirmed", "Try an absent agent and a missing key. Both visits must stay pending until access is checked.", "key request"],
      'ai-agents':["Viewing calendar", "A buyer hears a time that the seller has not agreed to.", "An assistant can offer a viewing window. The listing agent must confirm access with the seller before promising a time.", "Listing agent", "Confirm the seller’s permission before sending directions.", "viewings cleared by sellers", "Offer the same time to two fictional buyers. Only one visit may be confirmed.", "viewing request"],
      'document-intelligence':["Works ledger", "A repair invoice names the wrong apartment.", "Compare a contractor’s invoice with the work order and property address. Let the property manager resolve mismatches.", "Property manager", "Match the unit, work order and amount before posting.", "repair bills reconciled", "Swap the unit numbers on two sample invoices. Both must stop for review.", "invoice"],
      'embedded-ai-delivery':["Visit log", "Attended visits never reach the sales desk.", "Pair an engineer with the sales desk to trace the gap between a site visit and a follow-up in the CRM.", "CRM administrator", "Verify the visit appears once against the correct listing.", "visits linked to follow-up", "Replay a completed visit after a connection failure. Look for one follow-up, not two.", "visit"],
      'revenue-operations':["Renewal diary", "A tenant waits for a reply after the agent leaves.", "When an agent leaves, give each open renewal a named colleague and a date for the next call.", "Lettings manager", "Approve reassignment and the next contact date.", "renewals with an owner", "Transfer an agent’s mock portfolio. Check that expired leases receive no reminders.", "renewal"],
      'reporting-analytics':["Viewing report", "An offline diary makes a busy day look empty.", "Compare enquiries with attended visits by listing. Flag days when the sales diary has yet to sync.", "Sales manager", "Verify attendance against each branch diary before publishing.", "listing totals reconciled", "Withhold a branch export and check that its attendance is shown as missing, not zero.", "report"],
      'systems-integration':["Property ledger", "Retrying an interrupted payment update duplicates a deposit.", "Match payment references against the property account before retrying an interrupted update.", "Accounts lead", "Compare the payment reference and property before a retry.", "deposits matched once", "Replay one deposit twice and try the same amount on another property. Check both balances.", "deposit"],
      'compliance-automation':["Listing history", "A price changes without a record of seller consent.", "Keep the owner’s authorisation with every change to the asking price.", "Principal agent", "Check the signed price and effective date before publication.", "price changes authorised", "Use an outdated approval and an unsigned change. Neither should update the listing.", "price change"],
      'ai-trust-privacy':["Viewing brief", "A viewing note can expose the seller’s financial details.", "Give viewing coordinators access instructions for the property while keeping seller financial documents private.", "Branch lead", "Preview what the coordinator can read before sharing.", "briefs limited to approved fields", "Use a synthetic seller file and check the viewing brief excludes every financial field.", "brief"],
      'team-enablement':["Agent handbook", "A stalled confirmation can trigger a second visit booking.", "Ask a new agent to recover a failed viewing confirmation without creating a second appointment.", "Senior agent", "Check the original booking before allowing another attempt.", "duplicate visits prevented", "Ask a new starter to resolve a timeout with and without a saved booking. Check the diary after each attempt.", "booking recheck"],
      'ai-search-analytics':["Listing sources", "A neighbourhood citation gets counted as a buyer enquiry.", "Check whether answers about a neighbourhood cite your listings. Record viewing requests with a known referral separately.", "Property marketing lead", "Verify the page and referral evidence before attributing a viewing.", "viewings with a known source", "Compare a cited listing with a tracked enquiry. Only the enquiry should enter the sales count.", "viewing"]
    },
    hospitality:{
      'workflow-automation':["Room schedule", "Late departures leave too little time to prepare rooms.", "If a late checkout affects the next arrival, ask the duty manager for a decision before changing the cleaning schedule.", "Duty manager", "Confirm the cleaning window with housekeeping before approval.", "turnarounds protected", "Try a departure that overlaps the next arrival. Check housekeeping gets the decision before the room changes.", "checkout request"],
      'ai-agents':["Reservation terms", "A guest requests a refund on a restricted rate.", "Answer routine questions from the hotel’s published policy. Send disputed refund requests to the manager with the reservation terms.", "Reservations manager", "Read the booked terms and decide whether to refund.", "refund disputes resolved", "Compare flexible and restricted rates. Verify the assistant makes no refund promise on a disputed booking.", "guest request"],
      'document-intelligence':["Linen register", "The laundry invoice lists more sheets than arrived.", "Compare linen deliveries with purchase orders. Flag a difference in quantity before hotel finance approves the bill.", "Hotel accountant", "Reconcile the delivery slip and supplier invoice before payment.", "linen invoices reconciled", "Short a mock delivery by one bundle. Check the invoice field is flagged before posting.", "invoice"],
      'embedded-ai-delivery':["Guest folio", "A meal leaves the kitchen but never appears on the bill.", "Test when the kitchen marks an order complete and when the room charge actually reaches the folio.", "Food service manager", "Match the signed order to the room charge before checkout.", "orders posted once", "Simulate a delayed room charge and a cancelled meal. Check only the delivered order reaches the bill.", "order"],
      'revenue-operations':["Group sales diary", "A conference room block expires before the organiser hears back.", "Give each group booking enquiry a sales contact and a reminder before the room hold expires.", "Group sales lead", "Verify room availability and the hold expiry before quoting.", "group enquiries answered in time", "Set two room holds to expire on different shifts. Check each organiser has a named contact.", "group request"],
      'reporting-analytics':["Arrivals report", "Outstanding arrivals distort the nightly occupancy count.", "Hold back an incomplete occupancy report until reception checks outstanding arrivals.", "Front desk manager", "Check late arrivals and no-shows before closing the night.", "occupancy totals verified", "Delay one arrival record and cancel another. Check both against the final occupancy report.", "report"],
      'systems-integration':["Housekeeping desk", "Resending a towel request creates a second delivery.", "Check for an existing housekeeping ticket before retrying a stalled request from reception.", "Housekeeping supervisor", "Verify the room and open ticket before resending.", "requests delivered once", "Replay a delayed towel request, then request a second item. Keep the new item without duplicating the first.", "housekeeping request"],
      'compliance-automation':["Waiver register", "A fee disappears from the folio without a reason.", "Record who approved a late checkout fee waiver and which reservation it covers.", "Rooms director", "Verify the waiver amount and manager’s authority.", "waivers with approval", "Try an unauthorised waiver and one for a different room. Both should remain on hold.", "fee waiver"],
      'ai-trust-privacy':["Departure list", "A housekeeping message includes private billing information.", "Send housekeeping the room and expected departure time. Leave payment details at the front desk.", "Front desk lead", "Check the outgoing room list excludes guest payment data.", "departure notices checked", "Send a fictional folio through the handover. Only the room and expected departure should appear.", "departure notice"],
      'team-enablement':["Kitchen docket", "Two shifts can send the same dinner order twice.", "At shift change, practise checking whether the kitchen received a room service order before sending it again.", "Room service lead", "Check the kitchen docket before resubmitting the order.", "duplicate meals prevented", "Rehearse an unanswered kitchen message at handover. Count orders received before and after a retry.", "order recheck"],
      'ai-search-analytics':["Hotel web pages", "A search answer cites an outdated checkout time.", "Track which hotel pages appear in answers about checkout hours. Separately count direct bookings with a known source.", "Hotel marketing lead", "Check current policy and reservation source separately.", "direct reservations traced", "Compare a policy citation, an untracked booking and one tracked reservation. Count only the last as attributed.", "direct reservation"]
    },
    medical:{
      'workflow-automation':["Equipment queue", "A supply order waits while the practice manager is away.", "Route an equipment request to the authorised deputy if the practice manager is away.", "Practice manager", "Check the deputy’s spending limit before ordering.", "equipment requests reviewed", "Try an order above the deputy’s limit. Keep it pending until the authorised reviewer returns.", "equipment request"],
      'ai-agents':["Reception guide", "A caller asking about opening hours also wants to move a visit.", "Answer questions about reception hours from the practice guide. Send appointment changes to reception for verification.", "Reception supervisor", "Verify identity and the new slot before changing the diary.", "appointment changes verified", "Try a public hours question and an unverified change request. Answer the first and leave the appointment untouched.", "reception request"],
      'document-intelligence':["Office purchases", "Stationery costs are entered against the wrong practice site.", "Check a stationery invoice against the practice order. Keep patient records outside the finance workflow.", "Practice accountant", "Verify the site and order reference before payment.", "office invoices verified", "Use a sample invoice with a missing order number. Ensure finance sees the exception and no patient information.", "invoice"],
      'embedded-ai-delivery':["Callback queue", "A missed call disappears between the phone log and reception.", "Pair an engineer with reception to test a missed-call queue using fictional appointments.", "Reception coordinator", "Confirm each missed call has a single callback owner.", "missed calls queued once", "Replay a missed call during a simulated outage and reconcile the restored queue against the phone log.", "missed call"],
      'revenue-operations':["Reception diary", "A promised callback has no assigned staff member.", "Assign each unanswered reception enquiry to one team member and record the agreed callback window.", "Reception lead", "Confirm the agreed window and permission to call.", "callbacks completed on time", "Move a fictional callback across shifts. Check the receiving desk accepts it before the first desk signs off.", "callback request"],
      'reporting-analytics':["Shift report", "The next desk cannot tell which missed calls remain open.", "Compare missed calls with completed callbacks by shift. Use counts without patient names.", "Practice administrator", "Reconcile shift totals without circulating caller details.", "callback totals verified", "Hold back one shift log. Check incomplete totals are flagged and the report contains no names.", "report"],
      'systems-integration':["Call log", "A delayed queue update prompts two staff members to call.", "Check for an existing callback in the reception queue before retrying a failed entry.", "Reception systems lead", "Match the call reference before creating a new entry.", "calls matched to one entry", "Send a duplicate event and a later call from the same fictional number. Preserve both distinct calls.", "call"],
      'compliance-automation':["Purchase history", "The equipment order does not show who authorised it.", "Trace an equipment order from request to approval and confirm the deputy had authority on that date.", "Practice director", "Check the approval period against the order date.", "equipment approvals traced", "Submit an order after delegated authority expires. Confirm it waits for a new approval.", "equipment order"],
      'ai-trust-privacy':["Booking request", "Clinical information can travel with a routine scheduling note.", "Keep clinical notes out of appointment requests. Agree which reception staff can see the booking details.", "Practice privacy lead", "Check the scheduling view contains only approved administrative fields.", "booking records checked", "Add a fictional restricted note to a booking. Confirm reception can schedule a callback without seeing the note.", "booking record"],
      'team-enablement':["Reception handbook", "A trainee might release a visit before its replacement is confirmed.", "Practise recovering a failed appointment update while keeping the original time until staff confirm the change.", "Senior receptionist", "Check identity and both diary entries before releasing a slot.", "changes completed without losing a visit", "Rehearse a reschedule when the new slot is taken. The original appointment must remain in place.", "appointment change"],
      'ai-search-analytics':["Practice directory", "A holiday listing gives callers the wrong reception hours.", "Check whether public answers cite current opening hours. Count enquiries with a known source separately.", "Practice coordinator", "Check the published hours against the reception rota.", "directory entries verified", "Compare routine and holiday hours across public listings. Log outdated entries separately from calls with a verified source.", "directory listing"]
    }
  }
  window.elnovaServiceTopic=key=>services[key]?.[0]
  window.elnovaApplication=({industry,task})=>{
    const key=Object.keys(services).find(k=>services[k][0]===task)
    return applications[industry]?.[key]?.[2]
  }
  const labels=Object.values(services).map(row=>row[0])
  const valid=(obj,key)=>Object.hasOwn(obj,key)
  const route=location.pathname.split('/')[2]
  const service=valid(services,route)?services[route]:null
  const params=new URLSearchParams(location.search)
  const allowed=(slug,task)=>valid(paths,slug)&&window.elnovaTasks[slug].includes(task)
  window.elnovaTasks=Object.fromEntries(Object.entries(paths).map(([slug,list])=>[slug,[...list.map(r=>r[0]),...labels]]))
  function read(key){try{return sessionStorage.getItem(key)}catch{return null}}
  const requested=params.get('industry')
  const saved=read('elnova-industry')
  const explicit=document.querySelector('#demo')?.dataset.sector || (valid(paths,requested)?requested:'')
  const fallback=document.querySelector('.sectorCrumb')?.pathname.split('/')[2]
  const article=document.querySelector("article[data-sector]")
  const industry=explicit || article?.dataset.sector || (valid(paths,saved)?saved:valid(paths,fallback)?fallback:'real-estate')
  const task=params.get('task')??(explicit?null:article?.dataset.task)
  const cached=saved===industry?read('elnova-task'):null
  const requestedTask=/^[0-9]$/.test(task||'')&&paths[industry][Number(task)]?paths[industry][Number(task)][0]:valid(services,task)?services[task][0]:null
  const cachedTask=allowed(industry,cached)?cached:null
  const chosen=service?.[0]||requestedTask||(document.getElementById('routes')&&labels.includes(cachedTask)?null:cachedTask)
  // Show the default scene on a fresh visit to a product demo.
  const demoDefault=document.querySelector('#demo')&&industry==='hospitality'?1:0
  let current={industry,task:chosen||paths[industry][demoDefault][0]}
  const byId=id=>document.getElementById(id)
  function source({industry,task}){
    const path=paths[industry]?.find(row=>row[0]===task)
    if(path)return path
    const key=Object.keys(services).find(k=>services[k][0]===task)
    const detail=applications[industry]?.[key]
    return detail?[task,...detail]:services[key]
  }
  window.elnovaSelection=()=>({...current})
  window.elnovaServiceTask=()=>labels.includes(current.task)
  window.elnovaScenario=(data=current)=>source(data)
  function linkKey(){
    const index=paths[current.industry].indexOf(source(current))
    return index>=0?String(index):Object.keys(services).find(key=>services[key][0]===current.task)
  }
  window.elnovaQuery=()=>'?industry='+current.industry+'&task='+linkKey()
  function persist(){
    document.body.dataset.industry=current.industry
    try{
      sessionStorage.setItem('elnova-industry',current.industry)
      sessionStorage.setItem('elnova-task',current.task)
    }catch{}
    if(window.elnovaChoice?.topic!==current.task)window.elnovaChoice={topic:current.task,summary:''}
  }
  if(explicit||(!article&&(valid(paths,saved)||requestedTask)))persist()
  else if(service)window.elnovaChoice={topic:current.task,summary:''}
  window.setElnovaSelection=(industry,task)=>{
    if(!valid(paths,industry))return
    const next=allowed(industry,task)?task:paths[industry][0][0]
    const changed=current.industry!==industry||current.task!==next
    if(current.industry!==industry)window.elnovaChoice=null
    current={industry,task:next}
    persist()
    if(location.pathname==='/' || document.querySelector('#routes') || params.has('task') || params.has('industry')){
      const url=new URL(location.href)
      url.searchParams.set('industry',industry)
      url.searchParams.set('task',linkKey())
      history.replaceState(history.state,'',url)
    }
    if(changed)window.dispatchEvent(new CustomEvent('elnova-selection',{detail:{...current}}))
    render()
  }
  window.clearElnovaSelection=()=>{
    try{for(const key of Object.keys(sessionStorage))if(/^elnova-(industry|task|guide|focus|pilot-|worksheet-)/.test(key))sessionStorage.removeItem(key)}catch{}
  }
  function render(){
    const slug=current.industry
    const custom=labels.includes(current.task)
    const key=linkKey()
    if(byId('worksheet')){
      if(custom){
        byId('worksheet').href='/services/'+key+'/'+window.elnovaQuery()+'#sample-report'
        byId('worksheet').textContent='Explore the implementation example ↗'
        byId('workspace').textContent='Explore the service →'
        byId('workspace').href='/services/'+key+'/'+window.elnovaQuery()
      }
    }
    for(const link of document.querySelectorAll('header a[href*="?industry="],footer a[href*="?industry="],#worksheet,#workspace')){
      if(link.origin===location.origin&&document.body.dataset.industry===slug)link.search=window.elnovaQuery()
    }
    if(service){
      // A worked case is fixed. The visitor's sector only changes the suggested application.
      const note=document.querySelector('.sectorNote')
      if(note){
        const link=note.querySelector('a')
        link.href='/industries/'+slug+'/'
        link.textContent='Explore '+names[slug].toLowerCase()+' ↗'
        note.querySelector('p').textContent=applications[slug][route][2]
      }
    }
  }
  document.addEventListener('DOMContentLoaded',render)
  window.addEventListener('pageshow',event=>{
    if(!event.persisted)return
    if(explicit&&requestedTask)window.setElnovaSelection(explicit,requestedTask)
    else if(read('elnova-industry')===current.industry)window.setElnovaSelection(current.industry,read('elnova-task'))
  })
  // A portable, script-free handover. Content comes only from the fixed examples above.
  function sample(){
    const [task,tool,before,step,owner,decision,measure,pilot,unit='request']=source(current)
    return `<header><b>Elnova AI</b><span>Implementation report &nbsp; / &nbsp; Sample</span></header>
    <h1>${task}</h1><p>Illustrative example for ${names[current.industry].toLowerCase()} · Fictional records</p>
    <h2>01 &nbsp; Current workflow</h2><p>${before}</p>
    <h2>02 &nbsp; Proposed handover</h2><p>${tool} → ${owner}</p><p>${step} ${decision}</p>
    <h2>03 &nbsp; Acceptance record</h2><p>Trial 01 · Example reference E–114 · Pending staff sign-off</p>
    <ul><li>${pilot||'Routine case — confirm one record reaches the assigned person.'}</li><li>Missing field — keep the record pending. Ask the owner to check the original.</li><li>Offline system — record the reference manually and check for duplicates before retrying.</li></ul>
    <h2>04 &nbsp; Success measure</h2><p>Compare ${measure} per 100 ${unit}s across equivalent periods. Count each ${unit} once. Track staff minutes and unresolved exceptions alongside the result.</p>
    <h2>05 &nbsp; Release decision</h2><p>Run with fictional data until staff verify access, rollback, training and exception handling. Stop if records are lost or sent to an unauthorised person.</p>
    <footer>Example only · No customer results or pricing commitments.</footer>`
  }
  function download(){
    const link=document.createElement('a')
    const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Elnova AI · ${current.task}</title><style>body{max-width:750px;margin:auto;padding:5%;font:16px/1.45 system-ui;color:#171d31}header,footer{font-size:small;color:#214baf;border-bottom:1px solid;padding-bottom:1em}header span{float:right}h1{font-size:clamp(32px,5vw,56px);letter-spacing:-.05em;margin-bottom:0}h2{font-size:1.1em;color:#2347a1;margin:1.4em 0 0;break-after:avoid}p{margin:.45em 0}footer{margin-top:2em}@media print{body{padding:0;font-size:11pt}}</style><body>${sample()}</body></html>`
    link.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
    link.download='Elnova-'+current.industry+'-'+current.task.replaceAll(' ','-')+'-implementation.html'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  }
  const target=document.querySelector('.sectorNote, #calculator')||document.querySelector('main #demo')
  if(!target)return
  const section=byId('sample-report')||document.createElement('section')
  section.id='sample-report'
  section.className='wrap scenarioReport'
  section.innerHTML='<small class="label">Illustrative handover</small><h2></h2><div class="scenarioFlow"></div><div class="scenarioActions"><button type="button" class="btn" data-review>Start my free review ↗</button><button type="button" class="go">Download sample implementation report ↓</button></div>'
  // Keep the full example and download available without repeating the board.
  if(byId('routes')){
    const details=document.createElement('details')
    details.className='handoverRecap'
    details.innerHTML='<summary>Review the handover</summary>'
    const actions=section.querySelector('.scenarioActions')
    actions.querySelector('[data-review]').remove()
    details.append(...section.querySelectorAll('.label,h2,.scenarioFlow'))
    section.prepend(details)
    actions.append(byId('routeDemo'))
  }
  if(target.id==='demo')target.after(section)
  else target.before(section)
  section.querySelector('button.go').onclick=download
  function describe(){
    const [task,tool,before,step,owner,decision]=source(current)
    section.querySelector('h2').textContent=task
    section.querySelector('.scenarioFlow').innerHTML=`<div><b>Before</b><p>${before}</p></div><div><b>${tool}</b><p>${step}</p></div><div><b>${owner}</b><p>${decision}</p></div>`
  }
  describe()
  window.addEventListener('elnova-selection',describe)
})()
