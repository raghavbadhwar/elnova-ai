(() => {
  const $=id=>document.getElementById(id)
  const modal=$('opportunity'), form=$('assessment'), output=$('rvOutput')
  const sector=$('rvSector'), task=$('rvTask'), numeric=$('rvNumbers')
  const tasks=window.elnovaTasks
  const worksheet=document.querySelector('#calculator .calc-review')
  const openWorksheet=document.createElement('button')
  if(worksheet){
    openWorksheet.textContent='Open calculator'
    openWorksheet.onclick=()=>{
      modal.close()
      const panel=worksheet.closest('details')
      if(panel)panel.open=true
      worksheet.scrollIntoView({block:'center'})
      worksheet.focus({preventScroll:true})
    }
    $('rvPrint').before(openWorksheet)
  }
  let summary='', sample=false, scoreNote=''
  const assessmentOnly=['Data controls','Embedded AI delivery','Team enablement','AI search analytics','Systems integration']
  const sheet=document.querySelector('.rvSheet')
  // Unit and fictional workload. Use the same example on the card and in the form.
  const examples={
    'Viewing requests':['viewing request',90,10],
    'After-hours leads':['evening lead',75,8],
    'Visit changes':['change request',60,6],
    'Buyer qualification':['buyer request',110,8],
    'Viewing follow-up':['completed viewing',60,10],
    'Offer review':['offer',25,15],
    'Sale handover':['sale',12,30],
    'Direct bookings':['booking request',180,12],
    'Late checkouts':['checkout request',120,10],
    'Overnight requests':['guest request',100,9],
    'Towel deliveries':['towel request',150,6],
    'Room repairs':['repair request',60,12],
    'Luggage storage':['storage request',90,5],
    'Airport transfers':['transfer request',80,10],
    'Missed calls':['missed call',150,5],
    'New appointments':['appointment request',200,7],
    'Workflow automation':['purchase request',80,15],
    'AI agents':['support ticket',240,12],
    'Document processing':['invoice',300,6],
    'Lead follow-up':['lead',150,8],
    'Reporting':['report',20,45],
    'Compliance automation':['exception',50,20]
  }
  function example(label,industry=sector.value){
    const [unit,count,minutes]=examples[label]||['task',60,15]
    return [window.elnovaScenario({industry,task:label})?.[8]||unit,count,minutes]
  }
  const format=value=>value.toLocaleString('en',{maximumFractionDigits:2})
  function renderSample(){
    if(!sheet)return
    const data=window.elnovaSelection()
    const name=[...sector.options].find(o=>o.value===data.industry).text
    sheet.querySelector('small').textContent='Sample review  /  '+name
    sheet.querySelector('h3').textContent=data.task
    const [,tool,now,next,owner,decision,metric]=window.elnovaScenario()
    $('outlineNow').textContent=now
    $('outlineNext').textContent=next
    $('outlineOwner').textContent=owner
    $('outlineDecision').textContent=decision
    $('outlineMeasure').textContent=tool+' · '+metric
    const measure=assessmentOnly.includes(data.task)
    const [unit,volume,minutes]=example(data.task,data.industry)
    const saved=volume*minutes*.8*.5/60
    const chart=$('sampleChart')
    chart.hidden=measure
    chart.replaceChildren()
    if(!measure){
      const hours=volume*minutes/60
      for(const [label,time] of [['Today',hours],['With AI',hours-saved]]){
        const row=document.createElement('div')
        row.innerHTML=label+'<i aria-hidden="true"></i><span>'+format(time)+' h</span>'
        chart.append(row)
      }
    }
    sheet.querySelector('strong').textContent=measure?'Measure first':format(saved)+' hours / month'
    sheet.querySelector('p').textContent=measure?window.elnovaScenario(data)[3]:volume+' '+unit+'s × '+minutes+' minutes today × 80% eligible × 50% time saved. Illustrative estimate.'
  }
  renderSample()
  window.addEventListener('elnova-selection',renderSample)
  const assumptions=$('rvAssumptions')
  const rates=[$('rvLow'),$('rvMid'),$('rvHigh')]
  const scenarios=['Conservative','Middle','Optimistic']
  const shareRange=$('rvShareRange')
  // Values that still match the example stay labelled as examples, even on a restored draft.
  function workloadSource(){
    if(numeric.hidden)return 'Readiness review'
    const [,count,minutes]=example(task.value)
    const volume=$('rvNoCount').checked?'unknown':$('rvCount').valueAsNumber===count?'example':'yours'
    const duration=$('rvNoTime').checked?'unknown':$('rvTime').valueAsNumber===minutes?'example':'yours'
    if(volume!==duration){
      const source={yours:'Your',example:'Example',unknown:'Unknown'}
      return source[volume]+' volume · '+source[duration]+' minutes'
    }
    return {example:'Example workload',yours:'Your workload figures',unknown:'Workload unknown'}[volume]
  }
  shareRange.addEventListener('input',()=>{$('rvShare').value=shareRange.value})
  function inputs(){
    numeric.hidden=assessmentOnly.includes(task.value)
    $('rvCheck').hidden=!numeric.hidden
    const missingCount=$('rvNoCount').checked, missingTime=$('rvNoTime').checked
    $('rvCount').disabled=numeric.hidden||missingCount
    $('rvTime').disabled=numeric.hidden||missingTime
    assumptions.hidden=numeric.hidden||missingCount||missingTime
    for(const el of assumptions.querySelectorAll('input'))el.disabled=assumptions.hidden
    const [low,mid,high]=rates.map(el=>el.valueAsNumber)
    $('rvMid').setCustomValidity(low>mid||mid>high?'Keep middle savings between conservative and optimistic savings.':'')
    shareRange.value=$('rvShare').value
    shareRange.setAttribute('aria-valuetext',shareRange.value+'%')
    const count=$('rvCount'), time=$('rvTime')
    const baseline=$('rvBaseline')
    baseline.textContent=assumptions.hidden?'Unsure? We’ll suggest how to measure this task.':
      count.validity.valid && time.validity.valid
        ?workloadSource()+' · '+format(count.valueAsNumber*time.valueAsNumber/60)+' staff hours per month today':''
    $('rvHint').textContent=$('rvShare').value+'% eligible, '+$('rvMid').value+'% time saved'
  }
  const fields=[...numeric.querySelectorAll('input:not([type=range])'),$('rvEvidence')]
  const drafts=new Map()
  const draftKey=(industry=sector.value,label=task.value)=> 'elnova-worksheet-review-'+industry+'-'+label
  function readDraft(key){
    if(drafts.has(key))return drafts.get(key)
    try{return JSON.parse(sessionStorage.getItem(key))}catch{return null}
  }
  window.elnovaCompletedReview=({industry,task})=>readDraft(draftKey(industry,task))?.completed
  const notifyWorksheet=()=>window.dispatchEvent(new Event('elnova-review'))
  notifyWorksheet()
  function save(completed=null){
    if(sample)return
    const draft={completed}
    for(const field of fields)draft[field.id]=field.type==='checkbox'?field.checked:field.value
    drafts.set(draftKey(),draft)
    try{sessionStorage.setItem(draftKey(),JSON.stringify(draft))}catch{}
    notifyWorksheet()
  }
  function load(reset=false){
    $('rvPhoto').src=sector.value==='other'?'/signal.svg':'/campaign/'+sector.value+'-home.webp'
    const key=draftKey()
    let draft=sample?null:readDraft(key)
    if(reset){
      draft=null
      drafts.set(key,null)
      try{sessionStorage.removeItem(key)}catch{}
      notifyWorksheet()
    }
    const [unit,count,minutes]=example(task.value)
    $('rvVolumeLabel').textContent=unit[0].toUpperCase()+unit.slice(1)+'s per month'
    $('rvTimeLabel').textContent='Minutes per '+unit
    const defaults={rvCount:count,rvTime:minutes,rvEvidence:'unknown'}
    for(const field of fields){
      if(field.type==='checkbox')field.checked=draft?.[field.id]===true
      else field.value=draft?.[field.id]??defaults[field.id]??field.defaultValue
    }
    assumptions.open=false
    inputs()
    const [,tool,,,owner,,measure]=scenario()
    $('rvPrompt').textContent=numeric.hidden
      ?'Use the '+tool.toLowerCase()+' to track '+measure+'. This review gives you a test plan.'
      :(draft?'Draft restored in this tab. ':'Replace the example values or choose “Unsure”. ')+'Include staff checks.'
  }
  function scenario(){
    return window.elnovaScenario({industry:sector.value,task:task.value})
  }
  numeric.oninput=()=>{inputs();save()}
  $('rvEvidence').onchange=()=>save()
  assumptions.addEventListener('invalid',()=>{assumptions.open=true},true)
  function choices(preferred){
    const list=tasks[sector.value]||tasks.hospitality.slice(window.elnovaRouteTasks.hospitality.length)
    task.replaceChildren(...list.map(label=>new Option(label,label)))
    if(list.includes(preferred))task.value=preferred
    load()
  }
  function showResults(show){
    form.hidden=show
    output.hidden=!show
    modal.setAttribute('aria-labelledby',show?'rvHeading':'reviewTitle')
    modal.scrollTop=0
    if(modal.open)(show?$('rvHeading'):sector).focus({preventScroll:true})
  }
  form.onreset=e=>{e.preventDefault();load(true)}
  sector.onchange=()=>choices()
  task.onchange=()=>load()
  function calculate(){
    const industry=sector.value, label=task.value
    const fixedIndustry=document.getElementById('demo')?.dataset.sector
    if(!sample && industry!=='other' && (!fixedIndustry || (fixedIndustry===industry && window.elnovaRouteTasks[industry].includes(label)))){
      window.setElnovaSelection(industry,label)
    }
    const [,tool,friction,proposed,owner,decision,measure,pilot]=scenario()
    const count=$('rvCount').valueAsNumber, mins=$('rvTime').valueAsNumber, share=$('rvShare').valueAsNumber
    const [unit,exampleCount,exampleTime]=example(label)
    const illustrative=sample || (count===exampleCount && mins===exampleTime)
    if(!sample)save(assumptions.hidden||illustrative?null:{
      count,mins,share,rates:rates.map(rate=>rate.valueAsNumber)
    })
    const context=(sample?'Sample · ':'')+workloadSource()+' · '+sector.selectedOptions[0].textContent+' · '+tool
    const bars=$('rvBars')
    bars.replaceChildren()
    const range=$('rvRange')
    range.hidden=assumptions.hidden
    range.textContent=''
    let source='Preliminary plan · No time savings estimated.'
    let result='Measure first', formula='Time one full cycle and log exceptions before estimating savings.'
    const estimates=[]
    $('rvBalance').hidden=assumptions.hidden
    if(!assumptions.hidden){
      const baseline=count*mins/60
      const eligible=baseline*share/100
      const recovered=eligible*rates[1].valueAsNumber/100
      const [low,,high]=rates.map(rate=>format(eligible*rate.valueAsNumber/100))
      range.textContent=(low===high?low:low+'–'+high)+' h / month'
      result=format(recovered)+(recovered===1?' hour':' hours')+' saved in the middle scenario'
      const changed=[$('rvShare'),...rates].filter(el=>el.valueAsNumber!==Number(el.defaultValue)).length
      source=(changed===0?'Example percentages':changed===4?'Your percentages':'Mix of example and edited percentages')+' · Automated estimate. A consultant can check these assumptions.'
      $('rvToday').textContent=format(baseline)
      $('rvLeft').textContent=format(baseline-recovered)
      $('rvPercent').textContent=baseline?format(recovered/baseline*100)+'%':'—'
      formula=count+' '+(count===1?unit:unit+'s')+' × '+mins+' min ÷ 60 × '+share+'% eligible × '+rates[1].value+'% saved after staff checks.'
      rates.forEach((rate,index)=>{
        const hours=eligible*rate.valueAsNumber/100
        const label=scenarios[index]+' · '+rate.value+'%'
        const value=format(hours)+' h'
        const row=document.createElement('div'), bar=document.createElement('span')
        bar.style.setProperty('--saved',(baseline?hours/baseline*100:0)+'%')
        bar.setAttribute('aria-hidden','true')
        row.append(label,bar,value)
        bars.append(row)
        estimates.push(label+' → '+value+' per month')
      })
    }else if(numeric.hidden){
      const plans={
        unknown:'Start a log of '+measure+'. Record who checked each case and how long it took.',
        records:'Sample last month’s '+measure+'. Count exceptions and missing entries before testing AI.',
        errors:'Compare your exception rate with the pilot. Investigate each new error with the '+owner.toLowerCase()+'.'
      }
      formula=$('rvEvidence').selectedOptions[0].text+'. '+plans[$('rvEvidence').value]
    }else{
      const volume=$('rvNoCount').checked?'Count last month’s tasks.':count+' tasks per month.'
      const duration=$('rvNoTime').checked?'Time ten typical tasks, including staff checks, and take the average.':mins+' minutes per task today.'
      formula=volume+' '+duration+' Mark which tasks could use AI assistance.'
    }
    const test='Use the '+tool.toLowerCase()+' to compare '+measure+' across two similar batches, one with AI and one without. Track staff minutes and errors. Pause if errors increase.'
    $('rvEdit').textContent=sample?'Open my draft':!assumptions.hidden&&illustrative?'Use my own figures':'Edit inputs'
    openWorksheet.hidden=sample||!worksheet||worksheet.hidden||worksheet.disabled||
      industry!==window.elnovaSelection().industry||label!==window.elnovaSelection().task
    $('rvContinue').hidden=sample
    $('rvProposal').hidden=sample||industry==='other'
    $('rvHandoff').hidden=sample
    $('rvContext').textContent=context
    $('rvCoverPhoto').src=$('rvPhoto').src
    $('rvCoverPhoto').hidden=industry==='other'
    $('rvSource').textContent=source
    $('rvHeading').textContent=label
    $('rvResult').textContent=result
    $('rvFormula').textContent=formula
    $('rvFriction').textContent=friction
    $('rvTool').textContent=tool
    $('rvReviewer').textContent=owner+' review'
    $('rvAction').textContent=proposed
    $('rvOwner').textContent='Human check · '+owner
    $('rvDecision').textContent=decision
    $('rvMeasure').textContent=test
    const measurable=!assumptions.hidden && count>0 && mins>0 && share>0 && rates[1].valueAsNumber>0
    $('rvPilot').textContent=measurable?'Recommended pilot':'Set a baseline'
    const next=assumptions.hidden
      ?'Record staff time and exceptions for ten cases. '+(pilot?'Try this with fictional records. '+pilot:'Return with a monthly count and an average handling time.')
      :!measurable
        ?'This estimate shows no time saving. Check the workload and eligibility before considering a pilot.'
        :'Use fictional records. '+(pilot||decision)
    $('rvNext').textContent=next
    const tools=industry===window.elnovaSelection().industry&&window.elnovaChoice?.topic===label?window.elnovaChoice.summary:''
    summary=['Free AI Opportunity Review · '+context+' · '+label,scoreNote,tools,range.textContent,result,formula,source,...estimates,friction,proposed,owner+' — '+decision,test,next].filter(Boolean).join('\n')
    showResults(true)
    if(!sample)window.trackElnova?.('results',industry)
  }
  form.onsubmit=e=>{e.preventDefault();sample=false;calculate()}
  $('rvEdit').onclick=()=>{
    if(sample){sample=false;load()}
    showResults(false)
  }
  $('rvPrint').onclick=()=>{
    window.trackElnova?.('pdf',sector.value)
    window.print()
  }
  $('rvProposal').onclick=()=>{
    modal.close()
    window.requestProposal({industry:sector.value,task:task.value},summary)
  }
  $('rvContinue').onclick=()=>{
    modal.close()
    window.trackElnova?.('expert_request',sector.value)
    window.openReviewContact(sector.value,task.value,summary,{
      result:$('rvRange').textContent?'Potential savings · '+$('rvRange').textContent:$('rvResult').textContent,
      context:$('rvContext').textContent
    })
  }
  $('exitReview').onclick=()=>modal.close()
  function openReview(isSample,override,topic){
    scoreNote=''
    sample=isSample
    const data=window.elnovaSelection()
    sector.value=override||data.industry
    choices(topic || (sector.value===data.industry?data.task:null))
    showResults(false)
    modal.showModal()
    if(sample)calculate()
    else window.trackElnova?.('assessment',sector.value)
  }
  window.openElnovaReview=slug=>openReview(false,slug)
  document.addEventListener('click',e=>{
    const link=e.target.closest('[data-review]')
    if(!link||e.ctrlKey||e.metaKey)return
    e.preventDefault()
    openReview(link.dataset.review==='sample',null,window.elnovaServiceTopic(link.dataset.workflow))
    $('reviewTitle').innerHTML='What could you <em>hand off?</em>'
    if(link.dataset.score){
      scoreNote='Self-assessment · '+link.dataset.score+' / 24 friction points'
      $('reviewTitle').textContent=scoreNote
    }
  })
  if(location.hash==='#free-review'&&!$('free-review'))document.querySelector('header [data-review]').click()
  if(location.hash==='#search')document.querySelector('.finder')?.click()
})()
