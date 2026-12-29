studio(['Guest','Front desk','Housekeeping','Manager','Owner','Service teams'],({button:b,rows,stats,note,image,go,select,profile={},receive=()=>{}})=>{
  const rooms=['Courtyard room','Terrace suite']
  const teams=['','Front desk','Housekeeping','Duty manager','','Service teams']
  const hotel=profile.name||'The Courtyard'
  const dates=['Fri 12 Feb','Sat 13 Feb','Sun 14 Feb','Mon 15 Feb','Tue 16 Feb','Wed 17 Feb']
  let room=0, reservation='Enquiry', arrival=dates[0], nights=1, adults=2, ready=false, offline=false, reconcile=false
  let plan='Room only', extra='No extra', chosen=false, payment='Pay at the desk'
  let meal='Breakfast', portions='1', preference='Standard', event='Garden walk', slot='4 pm'
  const money=n=>'₹'+n.toLocaleString('en-IN')
  const start=()=>dates.indexOf(arrival)
  const nightly=i=>(i?12000:8000)+(adults===3?1200:0)+(plan==='With breakfast'?adults*500:0)
  const total=()=>nightly(room)*nights+(extra==='Arrival transfer'?1500:0)
  const unavailable=i=>i?(start()<=1&&start()+nights>1?'Suite sold out on Saturday':''):adults>2?'Two guests maximum':''
  let question='', section='', selected, scope='All tickets', transfer='8 am'
  const number=()=>room?'208':'204'
  const departure=()=>dates[start()+nights]
  const tasks=[]
  let minute=0, floorRoom=''
  const timestamp=()=>minute===0?'Shift start':'+'+minute+' min'
  const record=(t,event)=>t.log.push(timestamp()+' · '+event)
  function advance(){
    minute+=15
    let late=0
    for(const t of inbox()){
      if(['Assigned','Update due'].includes(t.status)&&minute>t.assigned){
        act(t,'Update missed')
        record(t,'Automatic · Flagged for supervisor review')
        late++
      }
    }
    return late+' new alerts after 15 sample minutes. Receipt checks need a person.'
  }
  const open=t=>!['Completed','Declined'].includes(t.status)
  const own=t=>t.room===number()
  const inbox=()=>tasks.filter(open)
  function add(no,type,team,brief,status='Assigned'){
    const ticket={id:tasks.length+1,room:no,type,team,brief,status,assigned:minute,log:[]}
    record(ticket,'Automatic · Routed to '+team+' · '+status)
    tasks.unshift(ticket)
    return ticket
  }
  add('203','Extra towels','Housekeeping','Deliver two bath towels before the guest leaves for the pool.')
  add('206','Late checkout','Duty manager','Guest requests a 2 pm departure.','Review due')
  add('301','Air conditioning','Maintenance','Cooling has stopped. Check the unit and update reception.','Update missed')
  add('306','Airport transfer','Front desk','Confirm the driver and the 11 am collection with the guest.')
  add('402','Room inspection','Housekeeping','Check linen and amenities before releasing the room for the next arrival.')
  add('405','Room service','Dining','One breakfast tray. Confirm delivery at the door.','Receipt confirmed')
  const departTime=()=>tasks.some(t=>own(t)&&t.decision==='Approved for 2 pm')?'2 pm':'11 am'
  const stay=()=>rows([['Direct booking',reservation],['Stay',arrival+' → '+departure()],['Room',reservation==='Enquiry'?'Unassigned':rooms[room]+' · '+number()],['Departure',departTime()],['Readiness',ready?'Cleared by staff':reservation==='Enquiry'?'Unassigned':'Awaiting inspection']])
  const view=t=>{selected=t;scope='All tickets';go(teams.indexOf(t.team)>0?teams.indexOf(t.team):5)}
  function send(type,team,brief){
    const existing=tasks.find(t=>own(t)&&t.type===type&&(open(t)||type==='Late checkout'))
    if(existing){section='My requests';return 'Already on file. Check the request below.'}
    floorRoom=''
    selected=add(number(),type,team,brief,team==='Duty manager'?'Review due':'Assigned')
    scope='All tickets'
    section='My requests'
    return type+' · Routed to '+team
  }
  function act(t,status,team=t.team){
    t.team=team
    t.status=status
    if(['Assigned','Update due'].includes(status))t.assigned=minute
    record(t, team+' · '+status)
    return 'Room '+t.room+' · '+status
  }
  function decide(t,accepted){
    t.decision=accepted?'Approved for 2 pm':'Declined · Keep 11 am'
    record(t,'Manager · '+t.decision)
    return act(t,accepted?'Update due':'Declined',accepted?'Housekeeping':'Duty manager')
  }
  receive(decision=>{
    floorRoom='206'
    selected=tasks.find(t=>t.room===floorRoom)
    if(decision==='approve'){
      selected.moved=true
      record(selected,'Reception moved the next arrival')
    }
    decide(selected,decision==='approve')
    go(4)
  })
  function schedule(t,manager){
    const conflict=['206','208'].includes(t.room)&&!t.moved
    const details=rows([['Departure requested','2 pm'],['Cleaning & inspection','2 to 3 pm'],['Next arrival',t.moved?'Moved to a checked room':conflict?'2.30 pm':'3.30 pm']])
    if(t.decision||!manager)return details
    const action=conflict?note('The next arrival needs this room 30 minutes before it will be ready. Confirm a replacement with reception or decline.')+
      b('Desk confirms replacement room',()=>{t.moved=true;record(t,'Reception moved the next arrival')})
      :b('Approve 2 pm',()=>decide(t,true),'primary')
    return '<small>Automatic · Compared departure, cleaning and arrival</small>'+details+note('Manager approval required')+action+b('Decline · Keep 11 am',()=>decide(t,false))
  }
  const managerTask=t=>t.team==='Duty manager'
  function controls(t,role){
    if(!open(t)||role===4)return ''
    if(managerTask(t))return role===3?'':b('View manager →',()=>view(t),'plain')
    if(role===3){
      const allowed=t.type==='Late checkout'||t.type==='Room inspection'?['Housekeeping']:['Front desk','Housekeeping','Dining','Maintenance']
      return allowed.filter(name=>name!==t.team).map(team=>
        b('Assign to '+team,()=>act(t,t.status==='Update missed'?'Update missed':'Assigned',team))).join('')+
        b('Open team →',()=>view(t),'plain')
    }
    if(teams[role]!==t.team&&!(role===5&&['Dining','Maintenance'].includes(t.team)))return b('View '+t.team.toLowerCase()+' →',()=>view(t),'plain')
    if(t.status==='Update missed')return b('Verify with staff',()=>act(t,'Receipt confirmed'),'primary')
    if(t.status==='Receipt confirmed')return b(t.type==='Room inspection'?'Inspected · Release room':'Confirm completion',()=>act(t,'Completed'),'primary')
    return b('Acknowledge',()=>act(t,'Receipt confirmed'),'primary')+b('Simulate missed update',()=>act(t,'Update missed'))
  }
  function ticket(t,role){
    return '<div class="hotelTicket"><small>Room '+t.room+' / Ticket '+t.id+'</small><h4>'+t.type+'</h4>'+note(t.brief)+
      (t.decision?'<b>'+t.decision+'</b>':'')+
      (t.type==='Late checkout'?schedule(t,role===3):'')+
      '<div class="ops">'+controls(t,role)+'</div><ol>'+t.log.map(line=>'<li>'+line+'</li>').join('')+'</ol></div>'
  }
  function property(){
    // Eight sample rooms, with actual queue state shared by every department.
    const floors=[['203','204','206','208'],['301','306'],['402','405']]
    const occupancy=n=>{
      if(n==='402')return tasks.find(t=>t.room===n).status==='Completed'?'Vacant · Cleared':'Vacant · Inspect'
      if(n==='204'||n==='208'){
        if(n!==number()||['Enquiry','Requested'].includes(reservation))return 'Vacant'
        if(reservation==='In house')return 'In house'
        return (reservation==='Confirmed'?'Reserved':'Vacant')+(ready?' · Cleared':' · Inspect')
      }
      return 'In house'
    }
    function roomTile(n){
      const waiting=inbox().filter(t=>t.room===n)
      const urgent=waiting.find(t=>t.status==='Update missed')
      const headline=urgent||waiting[0]
      const state=urgent?'alert':waiting.length?'pending':'clear'
      return b('<strong>'+n+'</strong><span>'+occupancy(n)+'</span><small>'+(headline?headline.type+(waiting.length>1?' +'+(waiting.length-1):''):'No open requests')+'</small>',()=>{
        floorRoom=floorRoom===n?'':n
        selected=headline||tasks.find(t=>t.room===n)
        scope='All tickets'
      },'hotelRoom '+state+(n===floorRoom?' current':''))
    }
    return '<div class="hotelHeading"><h4>Room board</h4>'+b('Advance shift 15 min',advance)+'</div>'+
      '<small>Sample clock · '+timestamp()+' · Unacknowledged assignments turn red on the next step.</small>'+
      '<div class="hotelFloors">'+floors.map((floor,i)=>'<div><small>Floor 0'+(i+2)+'</small>'+floor.map(roomTile).join('')+'</div>').join('')+'</div>'
  }
  function board(role){
    const map=role===3||role===4
    const filter=map&&floorRoom
    const visible=tasks.filter(t=>role===2?t.team==='Housekeeping':role===5?['Dining','Maintenance'].includes(t.team):true)
    const items=visible.filter(t=>!filter||t.room===filter).filter(t=>scope==='All tickets'||(scope==='Open'?open(t):scope==='Missed'?t.status==='Update missed':!open(t)))
    const active=items.includes(selected)?selected:(role===3&&items.find(managerTask))||items[0]
    const cards=items.map(t=>b('<strong>'+t.room+'</strong><span>'+t.type+'<small>'+t.team+'</small></span><em>'+t.status+'</em>',()=>{selected=t},'hotelRow'+(t===active?' picked':'')+(t.status==='Update missed'?' missed':''))).join('')
    const log='<div class="hotelHeading"><h4>Shift log · '+items.length+'</h4>'+select('Show',['All tickets','Open','Missed','Closed'],scope,v=>scope=v)+'</div>'+
      (active?'<div class="hotelBoard"><div>'+cards+'</div>'+ticket(active,role)+'</div>':note('No matching requests.'))
    if(filter)return '<div class="hotelHeading hotelFocus"><strong>Room '+filter+' · '+(active?.decision||active?.status||'No matching tickets')+'</strong>'+
      b('Show all rooms',()=>{floorRoom='';scope='All tickets'},'plain')+'</div>'+log+property()
    return (map?property():'')+log
  }
  function directory(){
    const answers={
      'Breakfast hours':'Breakfast is served in the courtyard from 7 to 10 am. Your room key opens the garden gate.',
      'Arrival information':'Check-in starts at 2 pm. Please let reception know about late arrivals.',
      'Local walks':'Try the lakeside path from the east gate. Reception can help plan a longer walk.',
      'Hotel directory':'Reception and the luggage desk are in the lobby. Find the library on level one and the pool in the garden.',
      'Ask reception':'That detail needs a staff check. Ask reception before making plans.',
      'Checkout help':'Leave your keys with reception by '+departTime()+'. The desk will review any open requests before checkout.'
    }
    function ask(){
      const text=document.querySelector('.hotelApp .askHomes input').value.toLowerCase()
      question=/breakfast/.test(text)?'Breakfast hours':/arrival|check[ -]?in/.test(text)?'Arrival information':
        /walk|lake|nearby/.test(text)?'Local walks':/pool|luggage|library/.test(text)?'Hotel directory':
        /departure|check[ -]?out/.test(text)?'Checkout help':'Ask reception'
    }
    return '<div class="assistantBar hotelChat"><small>Local guide · No personal details</small>'+
      (question?'<p aria-live="polite">'+answers[question]+'</p>':'')+
      '<div class="askHomes"><input type="text" autocomplete="off" maxlength="90" aria-label="Ask about your stay" placeholder="When is breakfast?">'+b('Ask',ask,'primary')+'</div></div>'+
      '<div class="hotelDirectory">'+Object.keys(answers).filter(q=>q!=='Ask reception').map(q=>b(q,()=>{question=q},q===question?'active':'')).join('')+'</div>'
  }
  function concierge(){
    const mine=tasks.filter(own)
    const menu={
      Breakfast:[['Masala dosa & coffee',480],['Fruit, yoghurt & granola',360]],
      'All day':[['Garden sandwich',350],['Lemon rice & curd',420]],
      Drinks:[['Fresh lime soda',180],['Filter coffee',160]]
    }
    let detail=''
    if(section==='Room service'){
      detail=(meal==='Breakfast'?image('breakfast','Masala dosa and coffee on a breakfast tray'):'')+
        '<small>In-room dining · Sample rates. Staff confirm availability and charges.</small>'+
        '<div class="hotelChoices">'+select('Menu',Object.keys(menu),meal,v=>{meal=v;preference='Standard'})+
        select('Portions',['1','2','3'],portions,v=>portions=v)+
        select('Service',['Standard','No cutlery','Separate plates'],preference,v=>preference=v)+'</div>'+
        menu[meal].map(([dish,price])=>b(dish+' · '+money(price*Number(portions))+' →',()=>send('Room service','Dining',portions+' × '+dish+' · '+preference+' · '+money(price*Number(portions))),'hotelItem')).join('')
    }
    if(section==='Experiences')detail=select('Request',['Garden walk','Spa appointment','Local craft tour'],event,v=>event=v)+select('Today',['4 pm','5 pm','6 pm'],slot,v=>slot=v)+b('Ask the desk',()=>send(event,'Front desk','Check availability and pricing for '+slot+'. No commitment yet.'),'primary')
    if(section==='My itinerary')detail=rows([['Arrival',arrival+' · 2 pm'],['Package',plan],['Extra',extra],['Departure',departure()+' · '+departTime()],['Stay estimate',money(total())]])+note('Extras ordered during your stay are settled separately. Refer billing questions to reception.')+b('Request bill review',()=>send('Bill review','Front desk','Check the itemised folio with the guest.'))
    if(section==='Airport transfer')detail=select('Departure pickup',['6 am','8 am','10 am'],transfer,v=>transfer=v)+b('Request a car',()=>send(section,'Front desk','Confirm availability and fare for '+transfer+' on '+departure()+'.'),'primary')
    if(section==='Report an issue')detail=['Air conditioning','Plumbing','Lighting'].map(issue=>b(issue,()=>send(issue,'Maintenance','Check '+issue.toLowerCase()+' and update the guest.'))).join('')
    if(section==='My requests')detail=mine.map(t=>'<div class="hotelReceipt"><b>'+t.type+'</b><span>'+t.brief+'</span><span>'+(t.decision||t.status)+' · '+t.team+'</span>'+ (open(t)?b('Follow ticket '+t.id+' →',()=>view(t),'plain'):'')+'</div>').join('')||note('There are no requests for your room.')
    return '<div class="hotelMenu">'+b('Extra towels',()=>send('Extra towels','Housekeeping','Two extra bath towels.'))+
      b('Late checkout',()=>send('Late checkout','Duty manager','Guest requests a 2 pm departure.'))+
      ['Airport transfer','Room service','Experiences','My itinerary','Report an issue','My requests'].map(s=>b(s+(s==='My requests'?' · '+mine.length:''),()=>{section=s},section===s?'active':'')).join('')+'</div>'+
      (detail?'<div class="hotelDetail">'+detail+'</div>':'')
  }
  function quote(){
    return '<small>Sample itinerary · '+adults+' adult'+(adults>1?'s':'')+'</small>'+
      rows([['Dates',arrival+' → '+departure()],[rooms[room],money(nightly(room))+' × '+nights],['Rate plan',plan],['Extra',extra==='No extra'?extra:extra+' · ₹1,500'],['Estimated stay',money(total())],['Settlement',payment]])+
      note('Illustrative terms · Cancel without charge up to 24 hours before arrival. Later cancellations may cost the first night. Confirm taxes and the final total with reception.')
  }
  function booking(){
    if(chosen)return '<div class="hotelStay"><div>'+image(4+room,rooms[room])+b('← Change dates or room',()=>{chosen=false},'plain')+'</div>'+
      '<div><small>'+hotel+'</small><h3>Review your stay</h3>'+
      '<div class="hotelChoices">'+select('Optional extra',['No extra','Arrival transfer'],extra,v=>extra=v)+
      select('Settlement',['Pay at the desk','Request payment link'],payment,v=>payment=v)+'</div>'+quote()+
      note('The desk must confirm the rate and room. No payment or reservation will be made.')+
      b('Request this stay →',()=>{
        reservation='Requested'
        return 'Automatic · Stay summary sent to the sample front desk for approval.'
      },'primary')+'</div></div>'
    const calendar=select('Arrival',dates.slice(0,3),arrival,v=>arrival=v)+
      select('Departure',dates.slice(start()+1,start()+4),departure(),v=>nights=dates.indexOf(v)-start())+
      select('Adults',['1','2','3'],String(adults),v=>adults=Number(v))+
      select('Rate plan',['Room only','With breakfast'],plan,v=>plan=v)
    const sold=unavailable(1)
    return '<div class="hotelHeading"><div><small>Direct reservations / Sample February calendar</small><h3>'+hotel+'</h3></div>'+
      b('Skip to an in-house stay →',()=>{arrival=dates[0];nights=1;adults=2;room=0;plan='Room only';extra='No extra';payment='Pay at the desk';reservation='In house';ready=true},'plain')+'</div>'+
      '<div class="hotelChoices bookingChoices">'+calendar+'</div>'+
      note('Breakfast adds ₹500 per adult per night. The suite can host a third adult for ₹1,200 per night. Sample prices before taxes.')+
      (sold?'<div class="hotelHeading hotelAlert">'+note('The suite is unavailable for Saturday night. '+(adults<3?'Try the courtyard room or move your dates.':'Move the stay to Sunday to fit three adults.'))+b('Move arrival to Sunday',()=>{arrival=dates[2]})+'</div>':'')+
      '<div class="hotelGallery">'+rooms.map((name,i)=>{
        const reason=unavailable(i)
        const tile=image(4+i,name)+'<span><b>'+name+'</b><small>'+(i?'Up to 3 adults':'Up to 2 adults')+'</small></span>'+
          (reason?'<strong>'+reason+'</strong>':'<strong>'+money(nightly(i)*nights)+' for '+nights+' night'+(nights>1?'s':'')+' · Review →</strong>')
        return reason?'<div class="hotelCard sold">'+tile+'</div>':b(tile,()=>{room=i;chosen=true},'hotelCard')
      }).join('')+'</div>'
  }
  function guest(){
    if(reservation==='Enquiry')return booking()
    const inHouse=reservation==='In house'
    const actions=inHouse?concierge():reservation==='Checked out'?note('Thank you for staying. The front desk can now reconcile the stay.')+b('See owner report',()=>go(4)):b('Go to front desk →',()=>go(1),'primary')
    return '<div class="hotelStay"><div>'+image(4+room,rooms[room])+'<small>'+hotel+' / '+rooms[room]+'</small>'+directory()+'</div><div><small>'+arrival+' → '+departure()+' · '+reservation+'</small><h3>'+(inHouse?'Welcome to '+number():rooms[room])+'</h3>'+
      (inHouse?'<small>Guest concierge · Checkout by '+departTime()+'</small>':(reservation==='Confirmed'?'<small>Confirmed · Sample reference CY-'+number()+'</small>':'')+stay()+'<details><summary>Stay summary</summary>'+quote()+'</details>')+actions+'</div></div>'
  }
  function desk(){
    let actions=''
    if(reservation==='Enquiry')actions=b('Choose a room →',()=>go(0))
    if(reservation==='Requested'){
      actions=quote()+b(offline?'Verify manually and confirm':'Guest agrees · Confirm rate and room',()=>{
        reservation='Confirmed'
        reconcile=offline
        offline=false
        if(extra==='Arrival transfer')send('Arrival transfer','Front desk','Confirm the arrival pickup for '+arrival+' and arrange a driver.')
        return 'Automatic · Itinerary updated.'+(extra==='Arrival transfer'?' Pickup assigned to reception.':'')
      },'primary')
      if(!offline)actions+=b('Booking engine offline',()=>{offline=true})
      else actions+=note('Inventory unverified. Confirm directly with the guest and log the room before checking them in.')
    }
    if(reservation==='Confirmed')actions=(ready?b('Check in and open concierge',()=>{reservation='In house';go(0)},'primary'):b('Request room clearance →',()=>go(2),'primary'))+b('View guest confirmation',()=>go(0),'plain')+
      note(payment==='Pay at the desk'?'Settlement due at the desk.':'Prepare payment link for manual review. No link sent.')
    if(reservation==='In house')actions=b('Open guest concierge',()=>go(0))+(inbox().some(own)?note('Resolve this room’s open requests before checkout.'):b('Check out',()=>{ready=false;reservation='Checked out';go(4)},'primary'))
    if(reconcile)actions+=note('Manual booking still awaiting reconciliation.')+b('Engine restored · Match manual log',()=>{reconcile=false})
    return '<div class="hotelReception"><div><small>Reservations / '+hotel+'</small><h3>Front desk</h3><div class="ops">'+actions+'</div></div>'+stay()+'</div>'+board(1)
  }
  function owner(){
    const completed=tasks.filter(t=>t.status==='Completed').length,declined=tasks.filter(t=>t.status==='Declined').length
    return '<small>'+hotel+(profile.rooms?' · '+profile.rooms+' rooms':'')+(profile.team?' · Team of '+profile.team:'')+' / Sample shift only</small><h3>Daily handover</h3>'+
      stats([['Direct stays',['Enquiry','Requested'].includes(reservation)?0:1],['Open tasks',inbox().length],['Missed updates',tasks.filter(t=>t.status==='Update missed').length],['Completed',completed]])+
      note(declined+' declined · '+tasks.length+' tickets total. Missed updates are included in open tasks.')+
      (reconcile?note('Front desk must reconcile a manual booking.'): '')+
      '<details><summary>Direct reservation · '+reservation+'</summary>'+stay()+'</details>'+board(4)
  }
  function housekeeping(){
    const inspect=['Confirmed','Checked out'].includes(reservation)&&!ready
    return '<h3>Housekeeping</h3>'+note(reservation==='Enquiry'?'Select a shift task below.':'Room '+number()+' · '+(reservation==='In house'?'Guest in house':ready?'Inspection complete':inspect?'Inspection pending':'Awaiting confirmation'))+
      (inspect?b('Staff inspected · Release room',()=>{ready=true},'primary'):'')+b('Return to desk →',()=>go(1),'plain')+board(2)
  }
  return role=>'<div class="hotelApp">'+[guest,desk,housekeeping,()=>'<h3>Duty manager</h3>'+board(3),owner,()=>'<h3>Dining & maintenance</h3>'+board(5)][role]()+'</div>'
})
