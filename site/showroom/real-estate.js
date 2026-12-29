studio(['Property finder','Agent desk','Owner pipeline','Lead inbox','Visit calendar'],({button:b,select,rows,stats,note,image,go,safe,profile,receive=()=>{}})=>{
  const homes=[
    ['Park Row','Sector 53',3,1.8,'Walk to the metro','Sunlit living room overlooking the skyline'],
    ['Grove Court','Sector 57',3,1.6,'Separate study','Home office overlooking a garden'],
    ['The Gardens','Sector 57',2,1.2,'Garden outlook','Tree-lined apartment terraces'],
    ['Sky House','Sector 53',4,2.8,'Private terrace','Penthouse dining terrace']
  ]
  // Each lead keeps its source, appointment, assignment and outcome across role changes.
  const leads=[
    [0,'Mira','Website','Today','Attended'],[2,'Dev','Portal','Today','Overdue'],
    [1,'Mira','Referral','Earlier','Missed'],[3,'Dev','Website','Earlier','Confirmed'],
    [0,'Unassigned','Portal','Today','New'],[2,'Dev','Referral','Earlier','Attended']
  ].map(([home,agent,source,day,status],i)=>({home,agent,source,day,status,time:i%2?'Sat 11 am':'Sun 3 pm'}))
  let home=null, lead=null, plan=false, time='Sat 11 am', area='Any area', beds='Any size', budget='Any price'
  let excluded=null, needsReview=false, history=[], wantStudy=false, wantMetro=false
  let who='All agents', origin='All sources', when='All dates', state='All stages'
  const channels=[
    ['Meta ad','Park Row · Campaign A',0,'Is the metro within walking distance? Can we see it this weekend?','Share the listing and check the preferred day.'],
    ['WhatsApp','After hours · 9.45 pm',1,'I need a separate office. Can I visit Grove Court on Sunday?','The listing includes a study. Confirm Sunday with the seller.'],
    ['Portal','The Gardens · New enquiry',2,'Do the two bedrooms include fitted wardrobes?','Ask the seller. Wardrobes are missing from the listing.'],
    ['Referral','Returning buyer · Existing agent',3,'Dev arranged my visit. Can you check the time?','Keep the original agent and appointment.']
  ]
  let channel=Math.max(0,channels.findIndex(c=>c[0]===profile.source))
  const sources=['Website','Portal','Referral','Meta ad','WhatsApp']
  const stages=['New','Overdue','Verify listing','Confirmed','Missed','Attended','Negotiating','Booked','Closed','Lost','Withdrawn','Cancelled']
  function inbox(){
    const [source,title,index,message,reply]=channels[channel]
    const existing=channel===3?leads[3]:leads.find(l=>l.event===channel)
    const accept=()=>{
      if(existing)return viewLead(existing)
      const l={home:index,agent:'Unassigned',source,day:'Today',status:'New',time:channel===1?'Sun 3 pm':'Sat 11 am',event:channel}
      leads.push(l);viewLead(l)
      return routeLead(l)
    }
    const replyText=[
      'Park Row is listed within walking distance of the metro. Would Saturday work for you?',
      'Grove Court has a separate study. May we check Sunday at 3 with the seller?',
      'The listing doesn’t specify wardrobes. We can ask the seller before you arrange a visit.',
      'I’ll ask Dev to check your appointment before giving you a time.'
    ][channel]
    const exchange=existing?.silent&&existing.status==='Overdue'?note('No response. Follow-up added to the original agent’s queue. No automatic re-contact.')+b('Buyer returns',()=>{existing.silent=false;existing.returned=true;existing.status='New';viewLead(existing);return 'Matched the previous enquiry and kept the assigned agent.'}):
      existing?.returned?note('Buyer returned · Original conversation linked.'):
      existing&&existing.status==='New'?b('Simulate no reply',()=>{existing.silent=true;existing.status='Overdue';return 'Follow-up due. Original record retained.'}):''
    return '<small>Inbound / Today</small><h3>Conversations</h3><div class="duo"><div class="inbox">'+channels.map(([src,subject],i)=>b('<b>'+src+'</b><span>'+subject+'</span>',()=>{channel=i},i===channel?'chosen':'')).join('')+'</div><div class="thread"><small>'+title+'</small><blockquote>'+message+'</blockquote><b>Automatic draft · Review before sending</b>'+note(replyText)+'<b>Agent brief</b>'+note(reply)+exchange+(existing?note('Matched '+id(existing)+' · '+existing.agent+' · '+existing.status):'')+(withdrawn.has(index)?note('Withdrawn. Ask before offering alternatives.'):b(existing?'Open existing enquiry →':'Add to agent queue →',accept,'primary'))+'</div></div>'
  }
  const withdrawn=new Set()
  const booking = l => ['New','Overdue','Confirmed','Verify listing','Missed'].includes(l.status)
  const viewLead = l=>{lead=l;go(1)}
  const id=l=>'RE '+(28+leads.indexOf(l))
  function list(items){
    return items.length?'<div class="register">'+items.map(l=>b('<span>'+id(l)+' · '+homes[l.home][0]+'</span><span>'+l.source+' · '+l.day+'</span><span>'+l.agent+'</span><strong>'+l.status+' ↗</strong>',()=>viewLead(l),'entry')).join('')+'</div>':note('No enquiries match these filters.')
  }
  // Integer minutes from Saturday midnight. Each viewing takes 45 minutes.
  const times=['Sat 10 am','Sat 11 am','Sat noon','Sat 2 pm','Sat 4 pm','Sun 11 am','Sun 3 pm','Sun 5 pm']
  const minute=[600,660,720,840,960,2100,2340,2460]
  const agents=['Mira','Dev']
  function conflict(l,agent,slot){
    if(withdrawn.has(l.home))return 'Listing withdrawn'
    if(slot==='Sun 5 pm'||agent==='Mira'&&slot==='Sat 10 am')return 'Outside shift'
    if(l.home===1&&slot==='Sat 2 pm'||l.home===2&&slot==='Sun 11 am')return 'Seller unavailable'
    for(const other of leads){
      if(other===l||other.status!=='Confirmed')continue
      if(other.home===l.home&&other.time===slot)return 'Seller booked'
      if(other.agent!==agent)continue
      const gap=Math.abs(minute[times.indexOf(other.time)]-minute[times.indexOf(slot)])
      if(!gap)return homes[other.home][0]+' · booked'
      if(gap<75&&l.home!==other.home)return 'Travel buffer'
    }
    return ''
  }
  function schedule(l){
    const editable=l&&['New','Overdue','Confirmed','Missed'].includes(l.status)
    return '<small>Weekend rota · Local time</small><h3>Viewing calendar</h3>'+note('45 minutes per visit plus 30 minutes between properties. Mira starts at 11 on Saturday. Both agents finish by 5.')+
      (editable?note(id(l)+' · '+homes[l.home][0]+' · '+l.time+'. Choose an available time. An existing visit stays booked until everyone agrees.'):
       note('Open an enquiry in the agent desk to arrange a visit.'))+
      '<div class="rota"><b>Start</b><b>Mira</b><b>Dev</b>'+times.map(slot=>'<span>'+slot+'</span>'+agents.map(agent=>{
        const booked=leads.find(r=>r.status==='Confirmed'&&r.agent===agent&&r.time===slot)
        const reason=booked?homes[booked.home][0]:conflict(editable?l:{home:-1},agent,slot)
        if(booked)return b(reason,()=>viewLead(booked),'reserved')
        if(reason||!editable)return '<span>'+(reason||'Free')+'</span>'
        return b('Offer '+slot+' · '+agent,()=>{l.offer={agent,slot};go(1);return 'Proposed time only. Check with the buyer and seller.'})
      }).join('')).join('')+'</div>'+b('Back to agent desk',()=>go(1),'plain')
  }
  function confirm(l,agent,slot){
    const reason=conflict(l,agent,slot)
    if(reason)return reason+'. Choose another time.'
    Object.assign(l,{time:slot,agent,status:'Confirmed',offer:null})
    return id(l)+' · Confirmed · Calendar and follow-up updated.'
  }
  function routeLead(l){
    const agent=agents.find(a=>!conflict(l,a,l.time))
    l.agent=agent||'Unassigned'
    return agent?'Automatically routed to '+agent+'. Visit pending approval.':'No free agent. Check the calendar.'
  }
  receive(decision=>{
    const record={home:1,agent:'Mira',source:'WhatsApp',day:'Today',status:'New',time:'Sun 3 pm',event:1,budget:'₹1.7 crore'}
    leads.push(record)
    if(decision==='approve')confirm(record,'Mira',record.time)
    else record.status='Verify listing'
    viewLead(record)
  })
  const price=h=>'₹'+h[3]+' crore'
  function floor(h){
    const rooms=Array.from({length:h[2]},(_,i)=>'<span>Bed '+(i+1)+'</span>').join('')
    return '<div class="floor"><span>Living / Dining</span><span>Kitchen</span>'+rooms+'<span>Bath</span></div><small>Illustrative layout · Not to scale</small>'
  }
  function detail(){
    const h=homes[home]
    const active=leads.find(l=>l.user&&l.home===home&&(booking(l)||['Negotiating','Booked'].includes(l.status)))
    const actions=active?note('Your request · '+active.time+' · '+active.status)+b('Open agent record →',()=>viewLead(active),'primary'):
      '<div class="options">'+select('Preferred visit',['Sat 11 am','Sun 3 pm'],time,v=>time=v)+b('Request viewing →',()=>{
        const record={home,agent:'Unassigned',source:profile.source||'Website',day:'Today',status:'New',time,user:true,budget}
        leads.push(record)
        viewLead(record)
        return routeLead(record)
      },'primary')+'</div>'
    return b('← All homes',()=>{home=null;plan=false;excluded=null},'plain')+
      b('Show alternatives',()=>{excluded=h;home=null;area='Any area';wantMetro=wantStudy=false;history=[];return 'Showing other listings within your bedroom and budget filters.'})+
      '<div class="duo"><div>'+(plan?floor(h):image(home,h[5]))+b(plan?'View photograph':'View floor plan',()=>plan=!plan,'plain')+'</div><div><small>Gurugram / '+h[1]+'</small><h3>'+h[0]+'</h3>'+rows([['Asking price',price(h)],['Bedrooms',h[2]],['Highlight',h[4]]])+actions+note('A request needs a seller and agent check before it is confirmed.')+'</div></div>'
  }
  function ask(message){
    const text=message.trim()
    if(!text)return 'Try “3 bedrooms under 2 crore” or “show homes with a study”.'
    const query=text.toLowerCase().replaceAll(',','').replace(/sector\s*(53|57)\b/g,'sector $1')
    needsReview=false
    const rooms=query.match(/([234])\s*(?:beds?|bedrooms?|bhk)/)
    const ceiling=query.match(/(\d+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|l)\b/)
    const exact=query.match(/(?:under|up to|below|maximum|budget(?: of)?|₹)\s*₹?\s*(\d{5,})\b/)
    const study=/study|home office/.test(query)
    const metro=/metro/.test(query)
    let answer='I can filter by sector, bedroom count, study, metro and budget in lakh or crore. Try “3 BHK near the metro”.'
    // Unrecognised requirements must never silently become listing matches.
    const extra=query.replace(/\b[234]\s*(?:beds?|bedrooms?|bhk)\b/g,'')
      .replace(/\bsector\s+(?:53|57)\b/g,'')
      .replace(/\d+(?:\.\d+)?\s*(?:crores?|cr|lakhs?|lacs?|l)\b/g,'')
      .replace(/\b\d{5,}\b/g,'').replace(/[₹.?!]/g,'')
      .replace(/\b(?:i|please|want|would|like|need|looking|find|show|me|for|a|an|the|in|and|with|near|by|under|below|up|to|maximum|my|budget|of|is|flat|apartment|homes?|property|space|study|office|metro|can|we|visit|on|sunday|saturday|instead|another|different|something|else|alternatives)\b/g,'').trim()
    if(/^(reset|clear filters|clear|all homes)$/.test(query)){
      excluded=null
      area='Any area';beds='Any size';budget='Any price';wantMetro=wantStudy=false
      answer='Here are all available sample homes.'
    }else if(extra||((query.match(/\d+(?:\.\d+)?\s*(?:crores?|cr|lakhs?|lacs?|l)\b/g)||[]).length>1)||(!ceiling&&!exact&&/under|below|budget|₹|maximum|up to/.test(query))||(/office/.test(query)&&!study)){
      history=[[text,'I can’t verify every requirement from the listing. Flag this for an agent before arranging a visit.']]
      needsReview=true
      return
    }else if(/another|different|something else|alternatives/.test(query)){
      const last=matching()
      if(last.length===1){
        excluded=last[0]
        area='Any area';wantStudy=wantMetro=false
        answer='I’ve kept your bedroom and budget filters and widened the area. '+(matching().length?'Here are the alternatives.':'There are no other matches.')
      }else answer='Open a listing and choose “Show alternatives” to exclude that property.'
    }else if(rooms||ceiling||exact||study||metro||/sector (53|57)/.test(query)){
      excluded=null
      if(study||metro||query.includes('sector')){wantStudy=study;wantMetro=metro}
      if(exact)budget='₹'+Number(exact[1])/10000000+' crore'
      if(rooms)beds=rooms[1]+' beds'
      if(ceiling)budget='₹'+(Number(ceiling[1])/(ceiling[2][0]==='l'?100:1))+' crore'
      if(study||metro)area=study?'Sector 57':'Sector 53'
      if(query.includes('sector 53'))area='Sector 53'
      if(query.includes('sector 57'))area='Sector 57'
      const result=matching()
      answer=result.length?'I found '+result.map(h=>h[0]+' ('+price(h)+')').join(' and ')+'. Open a listing to request a visit.':'No exact match for those preferences. Try changing the budget or location.'
    }else if(/visit|saturday|sunday/.test(query)){
      time=query.includes('sun')?'Sun 3 pm':'Sat 11 am'
      answer='I’ve selected '+time+' as your preference. Open a home to request that time. The agent still needs to confirm.'
    }
    if(answer.startsWith('I can filter'))needsReview=true
    history=[...history.slice(-2),[text,answer]]
  }
  function matching(){
    return homes.filter((h,i)=>h!==excluded&&!withdrawn.has(i)&&(!wantStudy||h===homes[1])&&(!wantMetro||h===homes[0])&&(area==='Any area'||h[1]===area)&&(beds==='Any size'||h[2]===parseInt(beds))&&(budget==='Any price'||h[3]<=parseFloat(budget.slice(1))))
  }
  function catalogue(){
    const matches=needsReview?[]:matching()
    const ceilings=[...new Set(['Any price','₹1 crore','₹1.5 crore','₹2 crore','₹3 crore',budget])]
    return '<div class="estateTop"><div><small>Gurugram / Fictional listings</small><h3>Homes for sale</h3></div><div class="options">'+
      select('Location',['Any area','Sector 53','Sector 57'],area,v=>{area=v;excluded=null;history=[];needsReview=false;wantStudy=wantMetro=false})+
      select('Bedrooms',['Any size','2 beds','3 beds','4 beds'],beds,v=>{beds=v;excluded=null;history=[];needsReview=false;wantStudy=wantMetro=false})+
      select('Budget ceiling',ceilings,budget,v=>{budget=v;excluded=null;history=[];needsReview=false;wantStudy=wantMetro=false})+'</div></div>'+
      '<div class="gallery">'+matches.map(h=>b(image(homes.indexOf(h),h[5])+'<b>'+h[0]+' ↗</b><span>'+h[1]+' · '+h[2]+' beds</span><strong>'+price(h)+'</strong>',()=>{home=homes.indexOf(h);plan=false},'listingCard')).join('')+'</div>'+
      (needsReview?b('Flag for agent review',()=>{ review=history.at(-1)[0];sellerCheck=false;go(1);lead=null },'primary'):!matches.length?note('No current match. Broaden your criteria or clear filters.'):'')+
      '<div class="assistantBar"><small>Listing assistant · Local rules · No personal details</small>'+
      (history.length?history.map(([question,reply])=>'<p class="buyerText">'+safe(question)+'</p><p>'+safe(reply)+'</p>').join(''):'<p>What would you like to see?</p>')+
      '<div class="askHomes"><input aria-label="Describe your property preferences" maxlength="100" autocomplete="off" placeholder="Try 3 BHK under 2 crore">'+b('Ask',()=>ask(document.querySelector('.askHomes input').value),'primary')+'</div>'+
      b('3 beds near the metro',()=>ask('3 beds near the metro'))+
      b('Space for a home office',()=>ask('Space for a home office'))+
      b('Clear filters',()=>{area='Any area';beds='Any size';budget='Any price';excluded=null;history=[];needsReview=false;wantStudy=wantMetro=false},'plain')+'</div>'
  }
  let review=null,sellerCheck=false
  function activity(l){
    const messages=['Matched the '+l.source+' enquiry to '+homes[l.home][0]+'.']
    if(l.returned)messages.push('Returning buyer linked to '+id(l)+'.')
    if(l.agent!=='Unassigned')messages.push('Ownership recorded for '+l.agent+'.')
    if(l.status==='Confirmed')messages.push('Blocked '+l.time+' and created an attendance check.')
    if(l.status==='Verify listing')messages.push('Confirmation stopped. Seller verification is outstanding.')
    if(l.status==='Overdue')messages.push('Added to the branch follow-up list.')
    if(l.status==='Closed')messages.push('Updated the sale count for '+l.source+'.')
    return '<div class="activity"><b>Automatic updates</b><ul>'+messages.map(m=>'<li>'+m+'</li>').join('')+'</ul></div>'
  }
  function agent(){
    if(!lead)return '<h3>Enquiry queue</h3>'+(review?'<div class="thread"><b>Unverified buyer question</b>'+note(safe(review))+(sellerCheck?note('Awaiting seller verification. No answer has been sent.'):b('Mark for seller check',()=>{sellerCheck=true}))+'</div>':'')+note('Open a record to assign a follow-up, verify the listing or record attendance.')+list([...leads].reverse())
    const l=lead,h=homes[l.home]
    const set=s=>{l.status=s;return id(l)+' · '+s}
    let actions=''
    if(booking(l)&&!['Confirmed','Missed'].includes(l.status)){
      actions+=b('Assign Mira',()=>l.agent='Mira')+b('Assign Dev',()=>l.agent='Dev')
      if(l.status==='Verify listing')actions+=b('Seller verifies listing',()=>set('New'))+b('Withdraw listing',()=>{
        withdrawn.add(l.home)
        for(const other of leads) if(other.home===l.home&&(booking(other)||other.status==='Negotiating')) other.status='Withdrawn'
        home=null
        history=[]
        return h[0]+' withdrawn. Contact affected buyers about alternatives.'
      })
      else {
        if(l.agent!=='Unassigned'){
          const reason=conflict(l,l.agent,l.time)
          actions+=reason?note(reason+' · Confirmation blocked. Choose another agent or time.'):b('Both agree · Confirm',()=>confirm(l,l.agent,l.time),'primary')
        }
        actions+=b('Flag stale listing',()=>set('Verify listing'))
      }
      if(l.agent!=='Unassigned')actions+=b('Agent away',()=>{l.agent='Unassigned';return 'Returned to branch queue.'})
    } else if(l.status==='Confirmed')actions=b('Mark attended',()=>set('Attended'),'primary')+b('Missed visit',()=>set('Missed'))
    if(booking(l)&&l.status!=='Verify listing'){
      actions+=b('Find another slot',()=>go(4))
      if(l.status==='Confirmed')actions+=b('Cancel visit',()=>{l.offer=null;return set('Cancelled')})
      if(l.offer){
        const {agent,slot}=l.offer
        actions=note('Proposed · '+slot+' with '+agent)+b('Buyer and seller agree',()=>confirm(l,agent,slot),'primary')+b('Discard proposal',()=>{l.offer=null})
      }
    }
    const follow={Cancelled:'Visit released. Check before rebooking.','New':'Arrange a time with buyer and seller','Overdue':'Call buyer today','Confirmed':'Check attendance after the visit','Attended':'Collect buyer feedback','Missed':'Agree a new time','Verify listing':'Check with seller before booking','Withdrawn':'Ask before sending alternatives'}
    if(withdrawn.has(l.home)&&['Attended','Booked'].includes(l.status))return note('The listing was withdrawn. Keep the visit history and review any agreements with the branch lead.')+b('← Enquiry queue',()=>lead=null)
    const next={Attended:['Start negotiation','Negotiating'],Negotiating:['Record booking','Booked'],Booked:['Record completed sale','Closed']}
    if(next[l.status]){
      const [label,status]=next[l.status]
      actions=b(label,()=>set(status),'primary')+b('Buyer declined',()=>set('Lost'))
    }
    Object.assign(follow,{Negotiating:'Check terms with the seller',Booked:'Verify final paperwork',Closed:'Sale completed',Lost:'No further contact'})
    if(l.status==='Missed'&&!l.offer)actions+=b('Offer another time',()=>{l.time=l.time==='Sat 11 am'?'Sun 3 pm':'Sat 11 am';return set('New')})
    return b('← Enquiry queue',()=>lead=null,'plain')+'<div class="duo"><div>'+image(l.home,h[5])+activity(l)+'</div><div><small>'+id(l)+' / '+l.source+'</small><h3>'+h[0]+'</h3>'+(l.event!=null?note(channels[l.event][3]):'')+rows([['Visit',l.time],['Budget',l.budget||'Check with buyer'],['Agent',l.agent],['Status',l.status],['Next action',follow[l.status]]])+'<div class="ops">'+actions+'</div>'+b('View pipeline →',()=>{state='All stages';who='All agents';origin='All sources';when='All dates';go(2)},'plain')+'</div></div>'
  }
  return role=>{
    if(role===4)return schedule(lead)
    if(role===3)return inbox()
    if(!role)return home===null?catalogue():detail()
    if(role===1)return agent()
    const result=leads.filter(l=>(who==='All agents'||l.agent===who)&&(origin==='All sources'||l.source===origin)&&(when==='All dates'||l.day===when)&&(state==='All stages'||l.status===state))
    const count=status=>result.filter(l=>l.status===status).length
    const overdue=result.filter(l=>['Overdue','Missed','New','Verify listing'].includes(l.status))
    const breakdown=(title,items,key)=>'<h4>'+title+'</h4><div class="ledger"><div><b>Group</b><b>Open leads</b><b>Visited</b><b>Sold</b></div>'+items.map((label,i)=>{
      const group=result.filter(l=>l[key]===(key==='home'?i:label))
      return '<div><span>'+label+'</span><span>'+group.filter(l=>!['Closed','Lost','Withdrawn','Cancelled'].includes(l.status)).length+'</span><span>'+group.filter(l=>['Attended','Negotiating','Booked','Closed','Lost'].includes(l.status)).length+'</span><span>'+group.filter(l=>l.status==='Closed').length+'</span></div>'
    }).join('')+'</div>'
    return '<h3>Branch pipeline</h3><div class="options">'+select('Owner',['All agents','Dev','Mira','Unassigned'],who,v=>who=v)+select('Source',['All sources',...sources],origin,v=>origin=v)+select('Received',['All dates','Today','Earlier'],when,v=>when=v)+select('Stage',['All stages',...stages],state,v=>state=v)+'</div>'+stats([['Enquiries',result.length],['Overdue',count('Overdue')],['Confirmed',count('Confirmed')],['Closed',count('Closed')]])+'<h4>Follow up today · '+overdue.length+'</h4>'+list(overdue)+breakdown('Acquisition',sources,'source')+breakdown('Listings',homes.map(h=>h[0]),'home')+breakdown('Agent workload',['Mira','Dev','Unassigned'],'agent')+'<h4>All matching records</h4>'+list(result)
  }
})
