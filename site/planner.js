(() => {
  const $ = id => document.getElementById(id)
  const panel = $('planner')
  if (!panel) return

  const sectors = {
    'real-estate': {
      tint:'#804427', owner:'listing agent', unit:'one listing', tool:'Property CRM',
      tasks:{
        'Viewing requests':['Ask which property and time the buyer prefers.', 'viewings confirmed by the agent','viewing requests','Viewing rate','viewings'],
        'After-hours leads':['Identify the listing and ask when an agent can call back.', 'leads reached the next morning','after-hours leads','Contact rate','leads reached'],
        'Visit changes':['Capture the original viewing and the requested change. Keep the first slot until approval.', 'changes confirmed with both parties','change requests','Confirmation rate','viewing changes']
      }
    },
    hospitality: {
      tint:'#175348', owner:'duty manager', unit:'one property', tool:'Hotel PMS',
      tasks:{
        'Direct bookings':['Ask for the dates and party size. Leave rates and availability to the desk.', 'reservations confirmed by the front desk','enquiries','Booking rate','reservations'],
        'Late checkouts':['Collect the requested departure time. Flag fees and room availability for review.', 'decisions relayed to housekeeping','checkout requests','Handover rate','decisions relayed'],
        'Overnight requests':['Log the guest’s request and identify which department should respond.', 'requests closed before shift change','overnight requests','Resolution rate','requests resolved']
      }
    },
    medical: {
      tint:'#21657a', owner:'reception lead', unit:'one reception desk', tool:'Practice software',
      tasks:{
        'Missed calls':['Ask for a callback window. Keep clinical details out of the request.', 'callbacks completed by reception','calls','Callback rate','callbacks'],
        'Visit changes':['Collect a preferred time and keep the original appointment until staff confirm.', 'changes confirmed by reception','change requests','Confirmation rate','appointment changes'],
        'New appointments':['Collect a preferred day for a reception callback. Leave clinical questions to staff.', 'appointments confirmed by reception','appointment enquiries','Booking rate','appointments']
      }
    }
  }
  const industry=$('planSector'), task=$('planTask'), tool=$('planTool'), voice=$('planVoice')
  const daily=$('planDaily'), missed=$('planMiss'), vertical=$('vertical')
  const rate=$('planRate'), slider=$('missed'), conversion=$('rate')
  const initialMax=Number(slider.max)
  const name = select => select.selectedOptions[0].textContent
  const business=$('planBusiness')
  const fields=[task,tool,voice,daily,missed,rate]
  const service=window.elnovaServiceTask
  const key=()=>(service()?'elnova-pilot-v3-':'elnova-pilot-v2-')+industry.value+'-'+task.value
  const special=()=>window.elnovaTasks[industry.value].indexOf(task.value)>2
  const metric=()=>sectors[industry.value].tasks[task.value]
  const capitalize=value=>value[0].toUpperCase()+value.slice(1)
  let brief

  window.refreshMetric=()=>{
    const [,measure,requests,label,unit]=metric()
    const captions={
      missLabel:'Missed '+requests, rateLabel:label,
      dailyLabel:capitalize(requests)+' per day', planRateLabel:label+' (%)',
      impactIntro:task.value+' · Estimate how many missed '+requests+' could lead to a staff-confirmed outcome in 30 days.',
      planHelp:'Use figures for this task only. The '+label.toLowerCase()+' is the share of missed '+requests+' that result in '+measure+'. These figures also update Impact.',
      unit:'possible '+unit+' per month',
      sensitivity:label+' × missed '+requests+', rounded. Compare rates up to five percentage points either side.'
    }
    if(service())Object.assign(captions,{
      missLabel:capitalize(requests)+' in pilot / month',
      impactIntro:task.value+' · Estimate '+measure+' over 30 days. Compare this illustrative total with your current results.',
      planHelp:'Enter the daily volume and percentage included in the pilot. The '+label.toLowerCase()+' is the share of those '+requests+' counted as '+measure+'.',
      unit:unit+' per month (estimate)',
      sensitivity:label+' × monthly pilot volume, rounded. Compare rates up to five percentage points either side.'
    })
    missed.parentElement.firstChild.textContent=service()?'In pilot (%)':'Unanswered (%)'
    document.querySelector('#impact h2').textContent=service()?'What could your team complete?':'How many enquiries could you recover?'
    for(const [id,caption] of Object.entries(captions))if($(id))$(id).textContent=caption
    $('estimate').value=Math.round(slider.valueAsNumber*conversion.valueAsNumber/100)
    document.querySelector('.bars')?.setAttribute('aria-label',label+' sensitivity')
  }
  window.pilotEstimate=()=>brief?task.value+' · '+brief.calculation+' = '+brief.result:''


  function update(){
    const sector={...sectors[industry.value]}
    if(special()){
      sector.owner=window.elnovaScenario()[4].toLowerCase()
      sector.unit='one team'
    }
    const [action,measure,requests,label,unit]=metric()
    const steps=[
      'Start with '+sector.unit+'. '+action,
      tool.value==='Manual log'
        ? 'Prepare a staff handover for the '+sector.owner+' to record manually.'
        : 'Check access to '+(tool.value==='Other system'?'your system':tool.value)+'. Route exceptions to the '+sector.owner+'.',
      service()?window.elnovaScenario()[7]:
      (voice.value==='Other languages'?'Agree on languages to test':'Test '+voice.value)+'. Compare '+measure+' before and during the pilot.'
    ]
    $('planName').textContent=task.value
    $('planSteps').replaceChildren(...steps.map(step=>{
      const item=document.createElement('li')
      item.textContent=step
      return item
    }))
    const valid=[daily,missed,rate].every(field=>field.validity.valid)
    $('planFile').disabled=$('discussPlan').disabled=!valid
    if(!valid){
      window.refreshMetric()
      $('planNote').textContent='Enter 0 to 100,000 whole '+requests+' per day and percentages from 0 to 100. Use a whole rate and up to six decimals for the volume share. The calculator keeps the last valid estimate.'
      brief=null
      return
    }
    const total=Math.round(daily.valueAsNumber*30*Math.round(missed.valueAsNumber*1e6)/1e8)
    if(slider.valueAsNumber!==total || conversion.value!==rate.value){
      slider.max=Math.max(initialMax,total)
      slider.value=total
      conversion.value=rate.value
      // finish.js renders the sensitivity chart and headline from these inputs.
      slider.oninput?.()
    }
    window.refreshMetric()
    const count=Math.round(total*rate.valueAsNumber/100).toLocaleString('en-IN')
    const assumptions=daily.valueAsNumber+' '+requests+'/day x 30 days x '+missed.valueAsNumber+(service()?'% in pilot':'% unanswered')
    const calculation=total.toLocaleString('en-IN')+(service()?' in-scope ':' missed ')+requests+'/month x '+rate.valueAsNumber+'% '+label.toLowerCase()
    const result=count+(service()?' ':' possible ')+unit+' per month'
    const estimate=assumptions+'. '+calculation+' = '+result+' (rounded).'
    $('planNote').textContent=estimate.replaceAll(' x ',' × ')+' Actual results will vary.'
    const title=name(industry)+' · '+task.value
    const scope=[tool.value,service()?null:voice.value,sector.unit].filter(Boolean).join(' · ')
    brief={title,scope,steps,estimate,result,assumptions,calculation,measure,sector,requests}
  }

  function edited(){
    update()
    if(!brief)return
    try{
      sessionStorage.setItem(key(),JSON.stringify(fields.map(field=>field.value)))
      $('planStatus').textContent='Settings saved in this tab. Business name excluded.'
    }catch{
      $('planStatus').textContent='Tab storage unavailable. Keep this page open.'
    }
  }

  function syncVolume(){
    const count=slider.valueAsNumber
    // Keep the daily volume unless it cannot accommodate the monthly total.
    const volume=Math.max(daily.validity.valid?daily.valueAsNumber:0,Math.ceil(count/30))
    daily.value=volume
    missed.value=volume?Number((count*100/(volume*30)).toFixed(6)):0
    edited()
  }
  slider.addEventListener('input',syncVolume)
  conversion.addEventListener('input',()=>{
    rate.value=conversion.value
    edited()
  })

  function resetInputs(){
    for(const field of [daily,missed,rate])field.value=field.defaultValue
    if(service()){
      daily.value=task.value==='Document processing'?10:2
      missed.value=100
      rate.value=80
    }
  }
  function refresh(){
    const choice=window.elnovaSelection()
    if(panel.dataset.sector===vertical.value && panel.dataset.task===choice.task)return
    panel.dataset.task=choice.task
    panel.dataset.sector=vertical.value
    industry.value=vertical.value
    delete $('consult').dataset.plan
    const sector=sectors[industry.value]
    panel.style.setProperty('--planTint',sector.tint)
    const options=window.elnovaTasks[industry.value].slice(0,3)
    if(!options.includes(choice.task)){
      options.push(choice.task)
      const [name,,,action,,decision,measure,,unit]=window.elnovaScenario()
      sector.tasks[name]=[action+' '+decision,measure,unit?unit+'s':'requests',unit==='invoice'?'Verification rate':'Completion rate',measure]
    }
    task.replaceChildren(...options.map(key=>new Option(key,key)))
    task.value=choice.task
    $('planTitle').textContent=special()?'Plan your workflow.':'Plan your AI receptionist.'
    resetInputs()
    voice.parentElement.style.display=service()?'none':''
    voice.selectedIndex=0
    tool.replaceChildren(...[special()?window.elnovaScenario()[1]:sector.tool,'Google Calendar','Spreadsheet','Manual log','Other system'].map(key=>new Option(key,key)))
    business.value=''
    $('planStatus').textContent='This tab remembers settings only.'
    try{
      const saved=JSON.parse(sessionStorage.getItem(key()))
      if(Array.isArray(saved) && saved.length===fields.length){
        const previous=fields.map(field=>field.value)
        fields.forEach((field,i)=>field.value=saved[i])
        if(task.value===choice.task && fields.every(field=>field.value && field.validity.valid)){
          $('planStatus').textContent='Restored this industry’s settings from this tab.'
        }else fields.forEach((field,i)=>field.value=previous[i])
      }
    }catch{}
    update()
  }
  $('clearPlan').onclick=()=>{
    tool.selectedIndex=voice.selectedIndex=0
    resetInputs()
    business.value=''
    delete $('consult').dataset.plan
    update()
    try{
      sessionStorage.removeItem(key())
      $('planStatus').textContent='Draft cleared for this industry.'
    }catch{
      $('planStatus').textContent='Fields reset. Tab storage unavailable.'
    }
  }
  industry.replaceChildren(...Array.from(vertical.options,option=>option.cloneNode(true)))
  industry.onchange=()=>{
    vertical.value=industry.value
    vertical.dispatchEvent(new Event('change',{bubbles:true}))
    refresh()
  }
  document.addEventListener('scenario',refresh)
  for(const field of fields)field.oninput=edited
  task.oninput=()=>{
    window.setElnovaSelection(industry.value,task.value)
    edited()
  }
  window.addEventListener('elnova-selection',refresh)
  rate.value=conversion.value
  refresh()
  panel.hidden=false

  $('discussPlan').onclick=()=>{
    if(!brief)return
    $('consult').dataset.plan=[brief.scope,brief.estimate].join('\n')
    $('directCall').click()
  }
  $('planFile').onclick=()=>{
    if(!brief)return
    const link=document.createElement('a')
    link.href=URL.createObjectURL(pilotPDF(brief))
    link.download='Elnova-'+industry.value+'-pilot.pdf'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  }

  function pilotPDF({title,scope,steps,result,assumptions,calculation,measure,sector,requests}){
    const work=service()
    const record=work?window.elnovaScenario()[8]:'request'
    const ink='0.07 0.09 0.16', pale='0.95 0.96 0.98'
    const accent=sector.tint.slice(1).match(/../g).map(hex=>(parseInt(hex,16)/255).toFixed(3)).join(' ')
    const pages=[]
    let page
    function text(x,y,value,size=12,font='Body',color=ink){
      const safe=value.replaceAll('’',"'").replaceAll('·','/').replace(/[^ -~]/g,' ').replace(/[()\\]/g,'\\$&')
      page.push(`BT ${color} rg /${font} ${size} Tf ${x} ${842-y} Td (${safe}) Tj ET`)
    }
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d')
    function paragraph(x,y,value,width){
      ctx.font='13px Arial'
      let line=''
      for(const word of value.split(' ')){
        if(ctx.measureText(line+' '+word).width>width){
          text(x,y,line,13)
          line=''
          y+=19
        }
        line+=(line?' ':'')+word
      }
      text(x,y,line,13)
    }
    function start(heading,subtitle){
      page=[]
      pages.push(page)
      page.push(`${accent} rg 0 834 595 8 re f`,`${pale} rg 44 542 507 100 re f`,
        `${accent} rg 44 542 4 100 re f`,`${accent} RG 0.45 w 44 67 m 551 67 l S`)
      for(let i=0;i<21;i++)page.push(`390 ${720+i} m 445 ${800-i*3} 491 ${660+i*4} 551 ${740-i} c S`)
      text(44,54,'Elnova AI',18,'Bold',accent)
      text(400,52,(work?'WORKFLOW':'RECEPTIONIST')+' PILOT     /     0'+pages.length,10,'Bold',accent)
      text(44,127,heading,33,'Title')
      text(45,158,subtitle,12,'Body',accent)
      text(44,801,'elnova@elnovaai.com',11,'Bold',accent)
      text(382,801,'Discussion draft     /     0'+pages.length+'  of  04',11)
    }
    function highlight(value,size){
      ctx.font='bold '+size+'px Arial'
      text(66,266,value,Math.min(size,Math.floor(size*458/ctx.measureText(value).width)),'Bold',accent)
    }
    function row(index,heading,copy){
      const y=355+index*138
      text(45,y,'0'+(index+1),12,'Bold',accent)
      text(87,y,heading,17,'Bold')
      paragraph(87,y+29,copy,450)
    }
    // Render non-Latin business names with the device's fonts.
    function preparedFor(value){
      if(/^[ -~]+$/.test(value)){
        ctx.font='bold 20px Arial'
        text(66,266,value,Math.min(20,Math.floor(9000/ctx.measureText(value).width)),'Bold',accent)
        return
      }
      canvas.width=1350
      canvas.height=110
      ctx.fillStyle='#f2f5fa'
      ctx.fillRect(0,0,1350,110)
      ctx.font='bold 60px sans-serif'
      ctx.fillStyle=sector.tint
      ctx.fillText(value,0,77,1348)
      const hex=Array.from(ctx.getImageData(0,0,1350,110).data).filter((_,i)=>i%4!==3)
        .map(byte=>byte.toString(16).padStart(2,'0')).join('')
      page.push(`q 450 0 0 36.67 66 565 cm BI /W 1350 /H 110 /CS /RGB /BPC 8 /F /AHx ID\n${hex}>\nEI Q`)
    }

    start(task.value,name(industry)+'   /   '+scope)
    text(66,232,'PREPARED FOR',10,'Bold',accent)
    preparedFor(business.value.trim()||'Your '+name(industry).toLowerCase()+' team')
    row(0,'The question to test','Can the '+sector.owner+' increase the number of '+measure+' without adding more follow-up work? Start with '+sector.unit+'.')
    row(1,'The opportunity',result+'. This scenario uses your volume and rate assumptions. Compare with current results for the same volume before estimating any additional benefit.')
    row(2,'Who decides','The '+sector.owner+' reviews exceptions and signs off on the workflow. Staff retain final authority over changes and commitments.')
    text(45,749,'WORKFLOW    /    02                  MEASUREMENT    /    03                  DELIVERY & COSTS    /    04',10,'Bold',accent)

    start(work?'From intake to review':'From request to handover',title)
    text(66,231,'PILOT ROUTE',10,'Bold',accent)
    highlight('Intake   /   Review   /   '+sector.owner,18)
    row(0,work?'Check the record':'Answer and clarify',steps[0])
    row(1,'Record the decision',steps[1]+' Include a reference, a decision and the next action. Confirm that a staff member has accepted it.')
    row(2,'Close the loop','If the system is offline, use an approved manual queue and alert the '+sector.owner+'. Keep the record pending until staff confirm the outcome. Reconcile duplicates when access returns.')
    text(45,749,'Exit check   /   No lost records and no unapproved commitments during tests.',12,'Bold',accent)

    start('What to measure',title)
    text(66,232,'ILLUSTRATIVE 30-DAY SCENARIO',10,'Bold',accent)
    highlight(result,19)
    row(0,'Your assumptions',assumptions+'. '+calculation+'. Round the '+(work?'pilot volume':'missed count')+' first, then the outcome. The rate is an assumption to test.')
    row(1,'Compare like for like',work?
      'Count each in-scope '+record+' once. Compare '+measure+' as a share of all in-scope '+requests+' over matching periods. With zero volume, report the rate as unavailable.':
      'Use matching shifts before and during the pilot. Count unique missed '+requests+' once. Track '+measure+' in the same follow-up window. Divide that count by missed volume. With zero misses, report the rate as unavailable.')
    row(2,'Decide whether to continue','Compare the pilot rate with the current process. Multiply the difference by '+(work?'pilot':'missed')+' volume for estimated extra outcomes. Review staff minutes, duplicate entries and unresolved issues alongside the result.')
    text(45,749,'Before testing   /   Agree on a minimum improvement and a staff workload limit.',12,'Bold',accent)

    start('Delivery and costs',title)
    text(66,231,'SCOPE FOR REVIEW',10,'Bold',accent)
    highlight(scope,16)
    row(0,'Set up and rehearse',steps[2]+' Use fictional records for normal, ambiguous and outage cases. Confirm access, retention rules and a staffed fallback before approving a limited live trial.')
    row(1,'Request an itemised quote','Separate one-time workflow design, setup, integration and training from monthly software and support. Ask for usage limits, rates, taxes and cancellation terms. Confirm whether a separate paid audit is needed.')
    row(2,'Review the business case','First-month cost = setup + monthly fees + usage + applicable taxes and audit fees. Compare this with the value of additional outcomes and verified time saved. Agree in writing on scope, price and timing before work starts.')
    text(45,738,'Next step   /   Request a free AI Opportunity Review.',13,'Bold',accent)

    return window.elnovaPDF(pages)
  }
})()
