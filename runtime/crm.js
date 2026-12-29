'use strict'
const $=id=>document.getElementById(id)
const app=$('app'), nav=$('nav'), modal=$('modal')
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const button=(label,action,id='',style='secondary')=>`<button type="button" class="${style}" data-action="${action}" data-id="${esc(id)}">${esc(label)}</button>`
const input=(key,label,value='',type='text',attrs='required')=>`<label>${label}<input name="${key}" type="${type}" value="${esc(value)}" ${attrs}></label>`
const area=(key,label,value='',attrs='required')=>`<label>${label}<textarea name="${key}" ${attrs}>${esc(value)}</textarea></label>`
const select=(key,label,values,value)=>`<label>${label}<select name="${key}">${values.map(v=>`<option ${v===value?'selected':''} value="${esc(v)}">${esc(v||'Unassigned')}</option>`).join('')}</select></label>`
const submit=label=>`<button>${label}</button>`
const form=(action,content,label)=>`<form data-post="${action}">${content}${submit(label)}</form>`
const date=value=>esc(value?.slice(0,10)||'—')
const amount=(currency,cents)=>esc(currency)+' '+(cents/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})
const docTag=d=>`#${d.id} · ${d.kind} · ${d.signed?'Signed':d.approved?'Approved':'Draft'}`
const timeline=items=>items.map(e=>`<p class="spaced"><small>${date(e.stamp)} · ${esc(e.actor)}</small><br><b>${esc(e.action)}</b> ${esc(e.detail)}</p>`).join('')
let token='',state,founder,tech,view='Pipeline',board=false,lead,doc,filters={},timer,sessionTimer
function message(text){
 const target=modal.open?$('error'):$('status')
 target.textContent=text
 clearTimeout(timer)
 timer=setTimeout(()=>target.textContent='',6000)
}
function popup(content){
 modal.innerHTML=`<div class="row between"><strong>Elnova AI</strong>${button('Close','close')}</div><div id="error" role="alert"></div><div class="spaced">${content}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
async function request(action,data={}){
 const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({...data,action})})
 const result=await response.json()
 if(!response.ok){
  if(response.status===401&&token)signIn()
  if(response.status===403&&token){modal.close();await refresh()}
  throw Error(result.error||'Request declined')
 }
 return result
}
function signIn(join=false,setup=null){
 clearTimeout(sessionTimer)
 token='';state=lead=doc=null;filters={};view='Pipeline';nav.innerHTML='';modal.close();modal.innerHTML=''
 const credentials=input('password','Passphrase · 14+ characters','','password','required minlength=14 maxlength=256')+input('code','Authenticator code','','text','required inputmode=numeric pattern="[0-9]{6}" autocomplete=one-time-code')
 const name=input('name','Account',setup?.name||'Founder')
 app.innerHTML=`<div class="login"><p class="eyebrow">Team access · Local</p><h1>${join?'Join team':'Sign in'}</h1>
 ${setup?form('enrol',name+input('invite','Invitation',setup.invite,'password')+`<p>Enter this setup key in your authenticator using time-based codes. Keep it private.</p><pre>${esc(setup.secret)}</pre>`+credentials,'Activate account'):
 join?form('setup',name+input('invite','Private invitation','','password'),'Set up authenticator'):form('login',name+credentials,'Sign in')}
 ${button(join?'Back to sign in':'Use an invitation',join?'login':'join')}
 <small>Access is restricted to invited team members. Mail delivery is simulated.</small></div>`
}
function render(result=state){
 state=result
 founder=state.me.role==='Founder'
 tech=state.me.role==='Consultant'
 const pages=founder?['Pipeline','Insights','Team','Calendar']:['Pipeline']
 nav.innerHTML=pages.map(page=>button(page,'view',page,view===page?'active':'')).join('')+button('Refresh','refresh')+button('Sign out','logout')
 app.innerHTML=`<div class="row between"><p class="eyebrow">${esc(state.me.name)} · ${founder?"Overview":state.me.role}</p><span class="tag">Local · Simulated email</span></div><h1>${view==='Pipeline'?'Sales pipeline':view}</h1>`
 if(view==='Pipeline'||view==='Insights')pipeline()
 if(view==='Team')team()
}
async function refresh(){
 render(await request('dashboard'))
 if(view==='Calendar')await calendar()
}
function pipeline(){
 const cols={industry:'Industry',topic:'Solution',sales:'Sales',consultant:'Consultant'}
 if(!tech)cols.source='Source'
 const options=Object.entries(cols).map(([key,label])=>select(key,label,['All',...new Set(state.leads.map(l=>l[key]).filter(Boolean))],filters[key])).join('')
 app.insertAdjacentHTML('beforeend',`<form class="filters" id="filters">${options}${select('queue','Queue',['All','New','Due','Awaiting approval','Stale'],filters.queue)}${input('from','From',filters.from,'date','')}${input('to','Through',filters.to,'date','')}</form><div id="results"></div>`)
 $('filters').onchange=()=>{filters=Object.fromEntries(new FormData($('filters')));showResults()}
 showResults()
}
const openLead=l=>!['Won','Lost'].includes(l.stage)
const due=l=>openLead(l)&&l.followup&&l.followup<=state.today
const current=(l,d)=>l.docs.find(x=>x.kind===d.kind)===d
const pending=l=>l.docs.some(d=>current(l,d)&&!d.approved)
function followupPriority(l){
 if(!openLead(l))return [5,'Closed']
 if(due(l))return [0,'Follow-up due']
 if(pending(l))return [1,'Needs approval']
 if(l.stage==='New')return [2,'Initial response']
 if(!l.followup)return [3,'Set next date']
 return [4,'Planned']
}
function showResults(){
 const tests={'New':l=>l.stage==='New','Due':due,'Awaiting approval':pending,'Stale':l=>openLead(l)&&Date.parse(state.today)-Date.parse(l.timeline[0]?.stamp||l.created)>604800000}
 const leads=state.leads.filter(l=>Object.entries(filters).every(([k,v])=>!v||v==='All'||(k==='queue'?tests[v](l):k==='from'?l.created.slice(0,10)>=v:k==='to'?l.created.slice(0,10)<=v:l[k]===v)))
 leads.sort((a,b)=>followupPriority(a)[0]-followupPriority(b)[0])
 const stats=[['Requests',leads.length],['Follow-ups due',leads.filter(due).length],['Awaiting approval',leads.filter(pending).length],['Won',leads.filter(l=>l.stage==='Won').length]]
 const cards=stats.map(([label,value])=>`<article><small>${label}</small><b>${value}</b></article>`).join('')
 const row=l=>`<div><h3>${esc(l.company||l.name)}</h3><small>${esc(l.name)} · ${esc(l.industry)}</small></div>
 <div>${esc(l.topic)}<br><small>${esc(l.sales||l.consultant||'Unassigned')}</small></div>
 <div><span class="tag">${esc(l.stage)}</span></div>
 <div><small>${followupPriority(l)[1]}</small><br>${date(l.followup)}</div>
 ${button('Open ↗','lead',l.reference)}`
 const list=`<section><div class="row between"><h2>Customer requests</h2>${button('Board view','toggle')}</div>${leads.map(l=>`<div class="list">${row(l)}</div>`).join('')||'<p>No matching requests.</p>'}</section>`
 const lanes=state.stages.map(s=>[s,leads.filter(l=>l.stage===s)]).filter(([,items])=>items.length)
 $('results').innerHTML=`<div class="metrics">${cards}</div>`+(view==='Insights'?insights(leads):board?button('List view','toggle')+`<div class="board">${lanes.map(([s,items])=>`<div class="lane"><h3>${esc(s)} · ${items.length}</h3>${items.map(l=>`<article>${row(l)}</article>`).join('')}</div>`).join('')||'No matching requests.'}</div>`:list)
}
function activityBars(entries){
 const peak=Math.max(1,...entries.map(([,count])=>count))
 return entries.map(([label,count])=>`<div class="activityBar"><span>${esc(label)}</span><meter min="0" max="${peak}" value="${count}" aria-label="${esc(label)}"></meter><strong>${count}</strong></div>`).join('')
}
const writtenReview=l=>/^Expert review requested(?:\n|$)/.test(l.brief)
const reached=(l,stage)=>l.stage===stage||l.timeline.some(e=>e.action===stage)
const industries={'real-estate':'Real estate',hospitality:'Hospitality',medical:'Medical practices',other:'Other'}
function industryOutcomes(leads){
 const milestones=[
  ['Enquiries',()=>true],
  ['Written reviews',writtenReview],
  ['Proposal requests',l=>/^Implementation proposal requested(?:\n|$)/.test(l.brief)],
  ['Qualified',l=>reached(l,'Qualified')],
  ['Consulted',l=>reached(l,'Consulted')],
  ['Proposal stage',l=>reached(l,'Proposal')],
  ['Approved offer',l=>l.docs.some(d=>d.currency&&d.approved)],
  ['Signed',l=>l.docs.some(d=>d.currency&&d.signed)],
  ['Payment recorded',l=>l.docs.some(d=>d.payments.length)],
  ['Won',l=>reached(l,'Won')]
 ]
 const cards=Object.entries(industries).map(([key,title])=>{
  const rows=leads.filter(l=>l.industry===key)
  if(!rows.length)return ''
  return `<article><h3>${title}</h3>${activityBars(milestones.map(([label,test])=>[label,rows.filter(test).length]))}</article>`
 }).join('')
 return `<section><h2>Outcomes by industry</h2><small>Selected enquiries, counted once per milestone. Stages can be skipped. Approval records an internal decision. Signed offers and payments are separate records.</small><div class="outcomeGrid">${cards||'<p>No matching enquiries.</p>'}</div></section>`
}
function reviewActivity(){
 const events={visit:'Page visits',pricing_view:'Pricing viewed',proposal_start:'Proposal form opened',proposal_saved:'Proposal receipt shown',assessment:'Assessments opened',results:'Results viewed',pdf:'PDF or print actions',expert_request:'Expert form opened'}
 const totals=Object.entries(events).map(([event,label])=>[label,state.counts.filter(row=>row.event===event).reduce((sum,row)=>sum+row.total,0)])
 const saved=state.leads.filter(writtenReview)
 totals.push(['Written reviews requested',saved.length])
 const breakdown=Object.entries(industries).map(([key,title])=>{
  const opens=state.counts.find(row=>row.event==='expert_request'&&row.industry===key)?.total||0
  return `<p class="row between"><span>${title}</span><b>${opens} opened · ${saved.filter(l=>l.industry===key).length} saved</b></p>`
 }).join('')
 return `<section><h2>Free review activity</h2><small>All industries · All time · Independent of filters. Form opens count clicks. Written requests count saved enquiries. Anonymous actions can repeat and are never linked to individuals. PDF actions include pilot plans.</small>${activityBars(totals)}<details><summary>Expert form opens and saved requests</summary>${breakdown}</details></section>`
}
function receiptsBy(leads,field){
 const buckets=new Map()
 for(const lead of leads){
  const group=lead[field]||'Unknown'
  for(const doc of lead.docs.filter(d=>d.currency&&current(lead,d))){
   if(!doc.payments.length)continue
   if(!buckets.has(group))buckets.set(group,new Map())
   const totals=buckets.get(group)
   const cash=doc.payments.reduce((sum,p)=>sum+p.cents,0)
   totals.set(doc.currency,(totals.get(doc.currency)||0)+cash)
  }
 }
 return Array.from(buckets,([label,totals])=>`<p class="row between"><span>${esc(label)}</span><b>${Array.from(totals,([c,n])=>amount(c,n)).join(' · ')}</b></p>`).join('')||'<p>No recorded receipts for these requests.</p>'
}
function insights(leads){
 const totals={}, people=new Map()
 let unknown=0
 for(const l of leads){
  const key=l.email.toLowerCase()
  if(!people.has(key))people.set(key,{first:l.created,paid:null})
  const person=people.get(key)
  if(l.created<person.first)person.first=l.created
  if(!l.source)unknown++
  for(const d of l.docs.filter(d=>d.currency&&current(l,d))){
   const t=totals[d.currency]??={open:0,signed:0,cash:0}
   if(d.signed)t.signed+=d.cents-d.credit
   else if(openLead(l))t.open+=d.cents-d.credit
   for(const p of d.payments){
    t.cash+=p.cents
    if(!person.paid||person.paid>p.stamp)person.paid=p.stamp
   }
  }
 }
 const customers=[...people.values()],days=90*86400000
 const mature=customers.filter(x=>Date.now()-Date.parse(x.first)>=days)
 const paid=mature.filter(x=>x.paid&&Date.parse(x.paid)-Date.parse(x.first)<=days).length
 return `<div class="grid"><section><h2>First payment within 90 days</h2><h1>${mature.length?Math.round(paid*100/mature.length)+'%':'—'}</h1><p>${paid} of ${mature.length} mature prospects · ${customers.length-mature.length} pending · ${unknown} missing source</p><small>Grouped by email within this selection. Dates filter enquiries.</small></section>
 <article><h2>Commercial value</h2>${Object.entries(totals).map(([c,t])=>`<p>Open · ${amount(c,t.open)}<br>Signed · ${amount(c,t.signed)}<br>Received · ${amount(c,t.cash)}</p>`).join('')||'No offers yet.'}</article></div>
 ${industryOutcomes(leads)}
 <div class="grid"><section><h2>Selected requests</h2><small>Milestones reached or current stage</small>${activityBars(['Qualified','Consulted','Review approved','Audit accepted','Implementation accepted','Won','Lost'].map(a=>[a,leads.filter(l=>reached(l,a)).length]))}</section>${reviewActivity()}</div>
 <div class="grid"><section><h2>Payments by industry</h2>${receiptsBy(leads,'industry')}</section><section><h2>Payments by enquiry page</h2>${receiptsBy(leads,'source')}<small>Page where the request was submitted. Original marketing channel is unknown.</small></section></div>
 <section><h2>Anonymous activity · All time</h2><small>Separate from customer records and selection filters.</small>${state.counts.map(v=>`<p>${esc(v.industry)} · ${esc(v.event)} · ${v.total}</p>`).join('')}</section>`
}
function team(){
 app.insertAdjacentHTML('beforeend',`<div class="grid"><article><h2>Workspace access</h2>${state.staff.map(s=>`<div class="row between spaced"><span>${esc(s.name)} · ${s.role}</span>${!s.active?'Suspended':s.name!==state.me.name?button('Suspend','suspend',s.name):'You'}</div>`).join('')}</article><article><h2>Invite someone</h2>${form('invite',input('name','Account name')+select('role','Role',['Sales','Consultant','Founder']),'Create private invitation')}</article></div><section><h2>Access history</h2>${timeline(state.history)}</section>`)
}
async function calendar(){
 const {rows}=await request('calendar')
 if(view!=='Calendar')return
 app.insertAdjacentHTML('beforeend',`<section><h2>Consultations · India time</h2><p>Open a 30-minute slot at the hour or half hour.</p>${form('open',input('start','Local time','','datetime-local'),'Open slot')}${rows.map(([time,ref,sector,name])=>`<div class="row between spaced">${esc(time.slice(0,16).replace('T',' '))} · ${ref?esc(name)+' · '+esc(sector):button('Close slot','closeSlot',time.slice(0,16))}</div>`).join('')}</section>`)
}
function openProfile(ref){
 lead=state.leads.find(l=>l.reference===ref)
 const l=lead
 if(!l)return modal.close()
 const assign=founder?form('assign',['Sales','Consultant'].map(role=>select(role.toLowerCase(),role,['',...state.staff.filter(s=>s.role===role&&s.active).map(s=>s.name)],l[role.toLowerCase()])).join(''),'Save assignments'):''
 const update=tech?'':form('update',select('stage','Stage',state.stages,l.stage)+input('followup','Next follow-up',l.followup,'date','')+area('notes','Qualification and notes',l.notes,'maxlength=4000')+input('loss','Reason if lost',l.loss,'text','maxlength=500'),'Save changes')
 const kinds=tech?['Review']:founder?['Review','Audit','Implementation']:['Audit','Implementation']
 popup(`<p class="eyebrow">${esc(ref)} · ${esc(l.industry)}</p><h2>${esc(l.company||l.name)}</h2><p>${esc(l.name)} · ${esc(l.email||l.stage)}</p><p>${esc(l.preferred)}</p><article class="spaced"><h3>${esc(l.topic)}</h3><pre>${esc(l.brief)}</pre></article>
 ${l.stage==='Won'?'<article><h3>Onboarding handover</h3><p>Confirm the approved scope, customer contact and delivery owner. Record the kickoff, system access, acceptance test and staff training in the follow-up notes.</p></article>':''}
 <h3 class="spaced">Prepare document</h3><div class="row">${kinds.map(k=>button('+ '+k,'draft',k)).join('')}</div>
 ${l.docs.map(d=>`<div class="row between spaced"><p>${esc(docTag(d))} ${current(l,d)?'':'· Superseded'}</p>${button('Inspect','inspect',d.id)}</div>`).join('')}
 ${update?'<details><summary>Qualification and follow-up</summary>'+update+'</details>':''}
 ${assign?'<details><summary>Assignments</summary>'+assign+'</details>':''}
 <details><summary>History</summary>${timeline(l.timeline)||'New enquiry'}</details>`)
}
function draft(kind){
 const prior=lead.docs.find(d=>d.kind===kind)
 const isReview=kind==='Review'
 const body=isReview?'Opportunity\n'+lead.topic+'\n\nRecommendation\n\nImpact and assumptions\n\nStaff handoff\n\nFirst test and success measure\n':'Scope\n\nDeliverables\n\nResponsibilities\n\nFees and ongoing costs\n\nAcceptance criteria\n'
 popup(`<h2>${kind} · New version</h2><p>Saving replaces the active version and requires fresh approval. Previous versions stay in history.</p>`+
 form('draft',`<input type="hidden" name="kind" value="${kind}">`+input('title','Title',prior?.title||kind+' · '+lead.topic)+area('body','Document',prior?.body||body)+
 (isReview?'':select('currency','Currency',['INR','USD','EUR','GBP','AED'],prior?.currency)+input('fee','Full fee before any audit credit',prior?prior.cents/100:'','number','required min=0.01 step=0.01')),'Save draft'))
}
function inspect(id){
 doc=lead.docs.find(d=>String(d.id)===id)
 const d=doc, latest=current(lead,d), msg=d.messages?.[0], paid=d.payments?.reduce((sum,p)=>sum+p.cents,0)||0
 let actions=''
 if(latest&&!d.approved&&(d.kind==='Review'?tech:founder))actions+=button('Approve this version','approve')
 if(latest&&d.approved&&!tech&&(!msg||msg.status==='Failed'))actions+=button('Preview email','compose')
 if(latest&&founder&&msg?.status==='Simulated')actions+='<details><summary>Simulate a reply or delivery receipt</summary>'+form('simulation_event',input('providerId','Test thread',msg.provider_id)+input('address','Address',msg.recipient)+select('event','Event',['Reply','Delivery receipt'])+area('evidence','Sample message or receipt'),'Record test event')+'</details>'
 if(latest&&founder&&msg?.status==='Uncertain')actions+=form('reconcile',input('evidence','Evidence that message was never sent'),'Confirm unsent')
 if(latest&&founder&&d.approved&&d.kind!=='Review'){
  if(!d.signed)actions+=form('sign',input('evidence','Signed agreement reference'),'Record customer acceptance')
  else if(paid<d.cents-d.credit)actions+=form('payment',input('amount','Payment · '+d.currency,'','number','required step=0.01 min=0.01')+input('receipt','Unique receipt reference'),'Record payment')
 }
 popup(`<p class="eyebrow">${docTag(d)}</p><h2>${esc(d.title)}</h2><p>Prepared for ${esc(lead.company||lead.name)} · ${date(d.created)}</p><pre>${esc(d.body)}</pre>
 ${d.currency?`<h3>Fee · ${amount(d.currency,d.cents)}</h3><p>Audit credit · ${amount(d.currency,d.credit)}<br>Net · ${amount(d.currency,d.cents-d.credit)}<br>Received · ${amount(d.currency,paid)}</p>`:''}
 <p>${d.approved?'Approved by '+esc(d.approved)+' · '+date(d.approved_at):'Draft · Pending approval'}</p>
 ${msg?`<details><summary>Email · ${msg.status}</summary><p>${esc(msg.sender)} → ${esc(msg.recipient)} · ${esc(msg.actor)}</p><pre>${esc(msg.body)}</pre>${msg.events.map(e=>`<p>Simulated ${esc(e.event)} · ${date(e.stamp)}</p><pre>${esc(e.body)}</pre>`).join('')}</details>`:''}
 <div class="row spaced">${button('Back','back')}${button('Print / PDF','print')}${actions}</div>`)
}
function compose(){
 popup(`<h2>Review simulated email</h2><p>From ${esc(state.sender)}<br>To ${esc(doc.recipient)}<br>Subject · ${esc(doc.title)}</p>
 <details><summary>Attachment · ${docTag(doc)}</summary><pre>${esc(doc.body)}</pre>${doc.currency?amount(doc.currency,doc.cents-doc.credit):''}</details>
 <p>Only the local simulator receives this message.</p>`+form('send',area('body','Message',`Hello ${lead.name},\n\nPlease find the attached ${doc.kind.toLowerCase()} for your review.\n\n${state.me.name}\nElnova AI`)+select('simulation','Test outcome',['Simulated','Failed','Uncertain']),'Approve and simulate send'))
}
async function mutate(action,data={}){
 const target=lead?.reference
 const next=await request(action,{reference:target,version:lead?.version,doc:doc?.id,...data})
 render(next)
 if(action!=='suspend')openProfile(target)
}
document.addEventListener('submit',async event=>{
 event.preventDefault()
 const form=event.target, action=form.dataset.post, data=Object.fromEntries(new FormData(form))
 const btn=event.submitter
 if(btn)btn.disabled=true
 try{
  if(action==='setup')signIn(true,{...data,...await request(action,data)})
  else if(action==='login'||action==='enrol'){
   token=(await request(action,data)).token
   sessionTimer=setTimeout(()=>signIn(),3600000)
   await refresh()
  }else if(action==='invite'){
   const result=await request(action,data)
   await refresh()
   popup(`<h2>Private invitation</h2><p>Share securely with ${esc(data.name)}. Valid for 15 minutes.</p><pre>${esc(result.invite)}</pre>`)
  }else if(action==='open'){await request(action,data);await refresh()}
  else if(action==='send')await mutate(action,{...data,confirmed:true,recipient:doc.recipient,subject:doc.title})
  else if(action)await mutate(action,data)
 }catch(e){message(e.message)}
 finally{if(btn)btn.disabled=false}
})
document.addEventListener('click',async event=>{
 const btn=event.target.closest('[data-action]')
 if(!btn)return
 const {action,id}=btn.dataset
 const actions={
  close:()=>modal.close(),login:()=>signIn(),join:()=>signIn(true),logout:async()=>{try{await request('logout')}finally{signIn()}},
  view:()=>{view=id;render();if(view==='Calendar')return calendar()},refresh,lead:()=>openProfile(id),toggle:()=>{board=!board;showResults()},
  suspend:()=>{if(confirm('Suspend '+id+' and revoke access?'))return mutate('suspend',{name:id})},
  closeSlot:async()=>{await request('close',{start:id});await refresh()},draft:()=>draft(id),inspect:()=>inspect(id),
  back:()=>openProfile(lead.reference),print:()=>window.print(),compose,approve:()=>mutate('approve')
 }
 btn.disabled=true
 try{await actions[action]()}catch(e){message(e.message)}
 finally{btn.disabled=false}
})

async function checkAccess(){
 if(!token||!state||founder)return
 const before=token
 try{
  const {references}=await request('access')
  if(before!==token)return
  if(state.leads.some(l=>!references.includes(l.reference))){
   modal.close()
   modal.innerHTML=''
   lead=doc=null
   filters={}
   await refresh()
   message('Assignments changed. Your workspace was refreshed.')
  }
 }catch{
  if(before===token)signIn()
 }
}
window.addEventListener('focus',checkAccess)
setInterval(checkAccess,10000)
signIn()
