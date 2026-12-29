// The comparisons use only stated visitor assumptions. Values stay unrounded until display.
function compareWorkloads(sector, x) {
  if (sector.endsWith('Quick')) {
    const hotel=sector==='33Quick'
    const unitValue=hotel ? x.partnerFee-x.directFee : x.quickMargin
    const description=hotel ? 'Nights shifted' : sector==='31Quick' ? 'Extra visits' : 'Extra sales'
    return {unit:'money',change:x.quickUnits*unitValue,rows:[
      [description,0,x.quickUnits],
      [hotel?'Net savings':'Added contribution',0,x.quickUnits*unitValue,'money']
    ]}
  }
  if (sector==='33Extras') {
    const before=x.eligible*x.uptake/100
    const after=x.eligible*x.newUptake/100
    return {unit:'money',change:(after-before)*x.extraMargin,rows:[
      ['Orders',before,after],
      ['Contribution',before*x.extraMargin,after*x.extraMargin,'money']
    ]}
  }
  if (sector === '32') {
    if (x.missed > x.leads) return {error:'Unanswered enquiries cannot exceed total enquiries.', key:'missed'}
    const replies = x.leads - x.missed
    const extra = x.missed * x.recover / 100
    const visits = replies * x.qualify * x.book * x.attend / 1e6
    const regular = replies * x.qualify * x.book * x.newAttend / 1e6
    const recovered = extra * (x.reQualify ?? x.qualify) * (x.reBook ?? x.book) * (x.reAttend ?? x.newAttend) / 1e6
    const future = regular + recovered
    const sales = visits * x.close / 100
    const nextSales = (regular*x.close + recovered*(x.reClose ?? x.close))/100
    return {change:(nextSales-sales)*x.margin, unit:'money', rows:[
      ['Replies', replies, replies+extra],
      ['Attended visits', visits, future],
      ['Expected sales', sales, nextSales],
      ['Contribution', sales*x.margin, nextSales*x.margin, 'money']
    ]}
  }
  if (sector === '33') {
    const indirect = x.nights * x.partner / 100
    const shifted = indirect * x.shift / 100
    const direct = x.nights - indirect
    const cost = (indirect*x.commission + direct*x.direct)*x.rate / 100
    const change = shifted*x.rate*(x.commission-x.direct) / 100
    return {change, unit:'money', rows:[
      ['Direct nights', direct, direct+shifted],
      ['Distribution cost', cost, cost-change, 'money']
    ]}
  }
  if (sector === '33Time') {
    const before = x.requests*x.minutes/60
    const after = x.requests*x.after/60
    return {change:before-after, unit:'h', rows:[['Staff hours',before,after]]}
  }
  if (sector === '31Visits') {
    const demand = x.unreached*x.convert/100
    const added = Math.min(x.empty,demand)
    const refilled = x.cancelled*x.refill/100
    const booked = x.existing+added+refilled
    const current = x.existing*x.present/100
    const future = booked*x.future/100
    return {change:(future-current)*x.contribution,unit:'money',rows:[
      ['Open slots filled',0,added],
      ['Waitlist fills',0,refilled],
      ['Demand over capacity',0,demand-added],
      ['Booked',x.existing,booked],
      ['Attended',current,future],
      ['Contribution',current*x.contribution,future*x.contribution,'money']
    ]}
  }
  if (x.missed > x.calls) return {error:'Missed calls cannot exceed incoming calls.', key:'missed'}
  const share = x.calls ? 100*x.missed/x.calls : null
  const hours = (x.missed*x.callback + x.changes*x.change + x.forms*x.form) / 60
  const future = (x.missed*x.callbackNext + x.changes*x.changeNext + x.forms*x.formNext) / 60
  return {change:hours-future, unit:'h', rows:[
    ['Missed share', share, share, '%'],
    ['Reception hours', hours, future],
    ['Time value', hours*x.wage, future*x.wage, 'money']
  ]}
}

function investment(model, x) {
  if (model.unit==='h' && x.cash>0) {
    if (model.change<=0) return {key:'cash',error:'Use zero when no hours are released.'}
    if (x.wage!==undefined && x.cash>model.change*x.wage+1e-8)
      return {key:'cash',error:'Avoided payroll exceeds the value of released hours.'}
  }
  const benefit = model.unit==='h' ? x.cash : model.change
  const recurring = x.software+x.support+x.other
  const net = benefit-recurring
  const delay=x.delay||0, ramp=x.ramp||0
  const balanceByMonth=[-x.setup]
  let effective=0, balance=-x.setup, months=null, year=0
  for(let m=1;m<=Math.max(12,delay+ramp);m++){
    const share=Math.max(0,Math.min(1,(m-delay)/(ramp+1)))
    const gain=benefit*share-recurring
    if(m<=12)effective+=share
    if(months===null && gain>0 && balance+gain>=0)months=m-1-balance/gain
    balance+=gain
    if(m<=12)balanceByMonth.push(balance)
    if(m===12)year=balance
  }
  if(months===null && net>0)months=Math.max(12,delay+ramp)-balance/net
  return {recurring,net,year,months,effective,balanceByMonth,outlay:x.setup+12*recurring}
}

function cashChart(project, format) {
  const values=project.balanceByMonth
  const low=Math.min(0,...values), high=Math.max(0,...values)
  const y=v=>96-(v-low)*88/(high-low||1)
  const points=values.map((v,i)=>(4+i*26)+','+y(v)).join(' ')
  const label='Cumulative net from setup to month 12'
  return '<figure style="margin:24px 0"><figcaption>'+label+'</figcaption>'+
    '<svg viewBox="0 0 320 104" style="display:block;width:100%;margin:12px 0" role="img" aria-label="'+label+'">'+
    '<path d="M4 '+y(0)+'H316" stroke="currentColor" stroke-dasharray="3 4" opacity=".5"/>'+
    '<polyline points="'+points+'" stroke="currentColor" stroke-width="2" fill="none"/>'+
    values.map((v,i)=>'<circle cx="'+(4+i*26)+'" cy="'+y(v)+'" r="2.8" fill="currentColor"><title>Month '+i+' · '+format(v,'money')+'</title></circle>').join('')+
    '</svg><small style="color:inherit">Setup '+format(values[0],'money')+' · Month 6 '+format(values[6],'money')+' · Month 12 '+format(values[12],'money')+'</small></figure>'
}

function threshold(mode,model,x,plan) {
  if(!plan.outlay)return 'No project costs entered.'
  if(!plan.effective)return 'No benefit in year one with this launch date.'
  if(model.unit==='h'){
    return {amount:plan.outlay/plan.effective,unit:'payroll avoided per full month'}
  }
  const hotel=mode==='33'||mode==='33Quick'
  const unit=mode.startsWith('32')?'additional completed sales':mode.startsWith('31')?'additional attended visits':hotel?'room nights moved direct':'additional orders'
  const value=mode==='33Quick'?x.partnerFee-x.directFee:
    mode==='33'?x.rate*(x.commission-x.direct)/100:
    x.quickMargin??x.margin??x.contribution??x.extraMargin
  if(value<=0)return 'No break-even with this unit contribution.'
  const count=Math.max(1,Math.ceil(plan.outlay/value-1e-9))
  const capacity=mode==='33'?x.nights*x.partner/100:mode==='33Extras'?x.eligible*(1-x.uptake/100):
    mode==='31Visits'?x.empty+x.cancelled+x.existing*(1-x.present/100):Infinity
  return {count,unit,constrained:count>capacity*plan.effective+1e-9}
}

function thresholdText(target,format){
  if(typeof target==='string')return target
  if(target.amount!==undefined)return format(target.amount,'money')+' '+target.unit
  const unit=target.count===1?target.unit.replace(/(sales|visits|nights|orders)\b/,word=>word.slice(0,-1)):target.unit
  return format(target.count)+' '+unit+' over the year.'+
    (target.constrained?' This exceeds capacity under these assumptions.':'')
}

// Copy only measurements that describe the same units and population.
function reviewFields(sector, task, review, index){
  if(!review)return
  const {count,mins,share,rates}=review
  const rate=rates?.[index]
  if(!Number.isInteger(count)||count<0||count>1e6||!Number.isFinite(mins)||mins<0||mins>1440||
    ![share,rate].every(n=>Number.isInteger(n)&&n>=0&&n<=100))return
  // Tenths of minutes and two whole percentages give at most five decimal places.
  const after=Number((mins*(10000-share*rate)/10000).toFixed(5))
  if(sector==='33')return {mode:'33Time',values:{requests:count,minutes:mins,after}}
  if(sector==='31'){
    if(task==='Missed calls')return {mode:'31',values:{missed:count,callback:mins,callbackNext:after}}
    if(task==='Visit changes')return {mode:'31',values:{changes:count,change:mins,changeNext:after}}
  }
  if(sector==='32'&&['Viewing requests','After-hours leads'].includes(task))
    return {mode:'32',values:{leads:count}}
}

function setupCalculator(root) {
  const find = query => root.querySelector(query)
  const all = selector => [...root.querySelectorAll(selector)]
  const modes = all('[data-mode]')
  const cases = all('.calc-cases button')
  const costs = find('#calc-costs')
  const toggle = find('.calc-toggle')
  const reuse=document.createElement('button')
  reuse.className='calc-review'
  reuse.type='button'
  reuse.style.cssText='text-decoration:underline;text-underline-offset:4px;min-height:44px;text-align:left;margin-bottom:12px'
  find('.calc-hint').after(reuse)
  const sheets = {}
  let mode, sheet, inputs
  const drafts = () => ({selected:1, values:[null, null, null], results:[null, null, null]})
  const fields = () => all('[data-sheet="'+mode+'"] input, #calc-costs input')
  function save() {
    sheet.values[sheet.selected] = {
      amounts:fields().map(input=>input.value),costs:!costs.hidden
    }
  }
  function switchSheet(key) {
    mode=key
    sheet=sheets[mode] ||= drafts()
    const view=find('[data-sheet="'+mode+'"]')
    for (const pane of all('[data-sheet]')) pane.hidden=pane!==view
    for (const button of modes) button.setAttribute('aria-pressed',button.dataset.mode===mode)
    find('.calc-cash').hidden=!['31','33Time'].includes(mode)
    find('.calc-paper h3').textContent=view.dataset.title
    find('.calc-formula').innerHTML=view.querySelector('.calc-method').innerHTML
    const draft=sheet.values[sheet.selected]
    fields().forEach((input,i)=>{
      input.value=draft ? draft.amounts[i] : input.closest('#calc-costs') ? '' : input.value
    })
    costs.hidden=!draft?.costs
    updateSheet()
  }
  function offerReview(){
    const selection=window.elnovaSelection?.()
    const {industry,task}=selection||{}
    const review=selection&&window.elnovaCompletedReview?.(selection)
    const source=window.elnovaRouteTasks?.[industry]
    const copy=source?.includes(task)&&reviewFields(root.dataset.sector,task,review,sheet.selected)
    reuse.hidden=!copy
    if(!copy)return
    reuse.disabled=false
    if(mode!==copy.mode){
      reuse.textContent='Open '+find('[data-mode="'+copy.mode+'"]').textContent+' to use your '+task.toLowerCase()+' assessment'
      reuse.onclick=()=>{save();switchSheet(copy.mode);remember()}
      return
    }
    const pairs=Object.entries(copy.values).map(([name,value])=>[find('#calc-'+name),value])
    const matches=pairs.every(([input,value])=>input.valueAsNumber===value)
    const replace=pairs.some(([input,value])=>input.value!==''&&input.valueAsNumber!==value)
    const amounts=Object.values(copy.values)
    const details=pairs.length===1?amounts[0]+' enquiries':amounts[0]+' × '+amounts[1]+' → '+amounts[2]+' min'
    reuse.textContent=(matches?'Matches':replace?'Replace '+pairs.length+' fields using':'Use')+' your '+task.toLowerCase()+' assessment · '+details
    reuse.disabled=matches
    reuse.onclick=()=>{
      for(const [input,value] of pairs)input.value=value
      remember()
      render()
      pairs[0][0].focus()
    }
  }
  window.addEventListener('elnova-review',offerReview)
  function updateSheet() {
    toggle.setAttribute('aria-expanded',!costs.hidden)
    toggle.textContent=costs.hidden?'Include project costs and payback':'Remove costs from estimate'
    cases.forEach((button,i)=>button.setAttribute('aria-pressed',i===sheet.selected))
    find('.calc-stamp').textContent='Monthly estimate / '+cases[sheet.selected].textContent
    find('.calc-disclaimer').textContent=costs.hidden ?
      'Before project costs. Figures reflect your assumptions.' :
      'Net figures reflect your inputs. Include any extra paid hours in operating expenses.'
    inputs=fields().filter(input=>!input.closest('#calc-costs[hidden], .calc-cash[hidden]'))
    checking=false
    render()
  }
  const paper = find('.calc-paper')
  const result = find('.calc-value')
  const feedback = find('.calc-feedback')
  const table = find('.calc-table')
  const currency = find('select')
  const errorMessage = document.createElement('div')
  errorMessage.className = 'calc-error'
  errorMessage.id = 'calc-error'
  let checking = false
  function render(jump=false) {
    offerReview()
    errorMessage.remove()
    find('.calc-net').replaceChildren()
    find('.calc-comparison').replaceChildren()
    find('.calc-download').hidden=find('.calc-caption').hidden=true
    sheet.results[sheet.selected]=null
    const values = {}
    let missing = 0
    let problem = null
    for (const input of inputs) {
      const valid = input.validity
      input.removeAttribute('aria-invalid')
      input.removeAttribute('aria-describedby')
      let error
      if (valid.badInput) error = 'Enter a number.'
      else if (valid.valueMissing) {
        missing++
        if (checking) error = 'Enter a value, including zero where applicable.'
      } else if (valid.rangeUnderflow || valid.rangeOverflow) error = 'Enter a value from 0 to '+input.max+'.'
      else if (valid.stepMismatch) error = 'Use a whole number for this count.'
      if (error && !problem) problem = {key:input.name, error}
      if(input.value!=='')values[input.name] = input.valueAsNumber
    }
    const model = !problem ? compareWorkloads(mode, values) : null
    if (model?.error) problem = model
    const project = !costs.hidden && !missing && !problem ? investment(model,values) : null
    if (project?.error) problem=project
    if (missing || problem) {
      table.replaceChildren()
      result.textContent = '—'
      feedback.textContent = problem ? problem.error : missing+' of '+inputs.length+' fields left to complete.'
      if (problem) {
        const input = find('#calc-'+problem.key)
        input.setAttribute('aria-invalid','true')
        input.setAttribute('aria-describedby','calc-error')
        errorMessage.textContent = problem.error
        const disclosure=input.closest('details')
        if(disclosure)disclosure.open=true
        const field=input.closest('.calc-pair') || input.closest('label')
        field.after(errorMessage)
        if (jump) {
          input.focus({preventScroll:true})
          input.scrollIntoView({block:'center'})
        }
      }
      return
    }
    const code = currency.value
    const number = new Intl.NumberFormat(code==='INR'?'en-IN':'en-US',{maximumFractionDigits:2})
    function format(value, unit) {
      if (value === null) return '—'
      const magnitude = Math.abs(value)
      const shown = magnitude > 0 && magnitude < .005 ? '&lt;0.01' : number.format(magnitude)
      const sign = value < 0 ? '−' : ''
      return sign + (unit==='money' ? code+' ' : '') + shown + (unit==='%' ? '%' : unit==='h' ? ' h' : '')
    }
    result.innerHTML = format(model.change, model.unit)
    if (project) {
      const payback=project.months===null ? 'No payback' :
        project.months===0 ? 'No upfront cost' : format(project.months)+' months'
      find('.calc-net').innerHTML='<dl>'+[
        ['Monthly costs',format(project.recurring,'money')],
        ['Monthly net at full use',format(project.net,'money')],
        ['First-year net',format(project.year,'money')],
        ['Payback',payback]
      ].map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+cashChart(project,format)+
        '<p><b>Year-one break-even</b><br>'+thresholdText(threshold(mode,model,values,project),format)+'</p>'+
        (project.net<=0 ? '<p>There is no monthly surplus at these costs.</p>' :
          project.year<0 ? '<p>First-year costs exceed the benefit.</p>' : '')
    }
    const assumptions=inputs.filter(input=>input.value!=='').map(input=>[
      input.getAttribute('aria-label')||input.closest('label').querySelector('span').textContent,input.valueAsNumber])
    sheet.results[sheet.selected]={model,project,values,assumptions}
    find('.calc-download').hidden=find('.calc-caption').hidden=false
    find('.calc-download').onclick=()=>downloadCase(root,mode,cases,sheet.results,format,code)
    if(sheet.results.filter(Boolean).length>1){
      const scenarios=sheet.results.map((entry,i)=>entry ?
        '<tr><th scope="row">'+cases[i].textContent+'</th><td>'+format(entry.model.change,model.unit)+'</td><td>'+
        (entry.project?format(entry.project.net,'money'):'—')+'</td></tr>' : '').join('')
      find('.calc-comparison').innerHTML='<table><caption>Your monthly scenarios</caption><thead><tr><th>Case</th><th>Change</th><th>Net</th></tr></thead><tbody>'+scenarios+'</tbody></table>'
    }
    const rows = model.rows.map(([label,current,next,unit]) => {
      // Each pair shares a scale. Keep the original numbers visible alongside the marks.
      const peak = Math.max(current,next)
      function cell(amount) {
        const width = peak ? Math.max(0,100*amount/peak) : 0
        return '<td>'+format(amount,unit)+'<i aria-hidden="true" style="--portion:'+width+'%"></i></td>'
      }
      return '<tr><th scope="row">'+label+'</th>'+cell(current)+cell(next)+'</tr>'
    })
    table.innerHTML = '<table aria-label="Assumptions compared"><thead><tr><th>Measure</th><th>Today</th><th>Scenario</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>'
    const direction = {
      '31': ['Fewer staff hours needed.', 'Additional staff hours needed.'],
      '32': ['Higher estimated contribution.', 'Lower estimated contribution.'],
      '33': ['Lower distribution costs.', 'Higher distribution costs.'],
      '33Time':['Fewer staff hours needed.', 'Additional staff hours needed.'],
      '31Visits':['Higher estimated contribution.', 'Lower estimated contribution.']
    }
    feedback.textContent = model.change === 0 ? 'No change under these assumptions.'
      : (direction[mode]||direction[mode==='33Quick'?'33':'32'])[model.change > 0 ? 0 : 1]
    if (jump) {
      paper.focus({preventScroll:true})
      paper.scrollIntoView({block:'start'})
    }
  }
  result.setAttribute('aria-live','polite')
  result.setAttribute('aria-atomic','true')
  root.addEventListener('input', () => render())
  find('.calc-run').onclick = () => {
    checking = true
    render(true)
  }
  modes.forEach(button=>button.onclick=()=>{
    save()
    switchSheet(button.dataset.mode)
  })
  cases.forEach((button,i)=>button.onclick=()=>{
    save()
    sheet.values[i] ||= sheet.values[sheet.selected]
    sheet.selected=i
    switchSheet(mode)
  })
  toggle.onclick=()=>{
    costs.hidden=!costs.hidden
    updateSheet()
  }
  find('.calc-clear').onclick=()=>{
    all('input').forEach(input=>{input.value=''})
    for (const key in sheets) delete sheets[key]
    switchSheet(mode)
    inputs[0].focus()
  }
  paper.hidden=false
  find('.calc-modes').hidden=!modes.length
  find('.calc-inputs').hidden=false
  let draftKey
  function remember(){
    save()
    const data=Object.entries(sheets).map(([key,s])=>[key,s.selected,s.values])
    try{sessionStorage.setItem(draftKey,JSON.stringify({mode,data}))}catch{}
  }
  function restoreTask(){
    const task=window.elnovaSelection?.().task
    const key='elnova-worksheet-'+root.dataset.sector+(task?'-'+task:'')
    if(key===draftKey)return
    draftKey=key
    for(const name of Object.keys(sheets))delete sheets[name]
    all('input').forEach(input=>{input.value=''})
    checking=false
    let first=root.dataset.sector
    if(root.dataset.sector==='33'&&task!=='Direct bookings')first='33Time'
    if(root.dataset.sector==='31'&&task==='New appointments')first='31Visits'
    const supported=all('[data-sheet]').map(el=>el.dataset.sheet)
    try{
      const draft=JSON.parse(sessionStorage.getItem(draftKey))
      if(draft && supported.includes(draft.mode)){
        for(const [key,selected,values] of draft.data){
          if(!supported.includes(key)||![0,1,2].includes(selected)||!Array.isArray(values)||values.length!==3)continue
          if(values.every(v=>!v||Array.isArray(v.amounts)&&v.amounts.every(n=>typeof n==='string'&&Number.isFinite(Number(n)))))
            sheets[key]={...drafts(),selected,values}
        }
        first=draft.mode
      }
    }catch{}
    switchSheet(first)
  }
  restoreTask()
  window.addEventListener('elnova-selection',restoreTask)
  root.addEventListener('input',remember)
  root.addEventListener('click',e=>{
    if(e.target.closest('.calc-clear')){
      try{sessionStorage.removeItem(draftKey)}catch{}
    }else if(e.target.closest('.calc-toggle,.calc-cases button,[data-mode]'))remember()
  })
}

if (typeof document !== 'undefined') {
  const worksheet = document.querySelector('#calculator')
  if (worksheet) setupCalculator(worksheet)
}

// Fully offline, printable report. Only the selected worksheet's completed cases are included.
function caseDocument({title,sector,entries,currency,method,pilot,format,mode}) {
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const money=n=>format(n,'money')
  const table=(head,rows)=>'<table><thead><tr>'+head.map(h=>'<th>'+esc(h)+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
  const industry={'31':'Medical practices','32':'Real estate','33':'Hospitality'}[sector]
  const overview=entries.map(({name,model,project:p})=>[
    esc(name),format(model.change,model.unit),p?money(p.net):'—',p?money(p.year):'—',
    !p?'—':p.months===null?'No payback':p.months===0?'No setup cost':format(p.months)+' mo'
  ])
  const details=entries.map(({name,model,project,assumptions,values})=>{
    const targets=project?'<p><strong>Year-one break-even</strong><br>'+
      thresholdText(threshold(mode,model,values,project),format)+'</p>':'<p>Project costs excluded.</p>'
    return '<section><h2>'+esc(name)+'</h2>'+targets+(project?cashChart(project,format):'')+
      table(['Monthly measure','Today','Scenario'],model.rows.map(([label,now,next,unit])=>[esc(label),format(now,unit),format(next,unit)]))+
      '<h3>Assumptions</h3><dl>'+assumptions.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl></section>'
  }).join('')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
  <title>Elnova AI · ${esc(industry)} business case</title><style>
  *{box-sizing:border-box}body{background:#f8f8f4;color:#19251e;font:16px/1.45 Helvetica,Arial,sans-serif;max-width:960px;padding:4vw;margin:auto}
  header{display:flex;justify-content:space-between;gap:12px;padding-bottom:16px;border-bottom:2px solid}
  h1,h2,h3{letter-spacing:-.035em;line-height:1.1;font-weight:500}h1{font-size:clamp(36px,6vw,66px);margin:28px 0 12px}h2{font-size:30px}
  p{max-width:70ch}small{font:13px/1.6 monospace}section{border-top:1px solid;margin-top:34px}
  table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;text-align:right;table-layout:fixed;margin:16px 0}
  th,td{padding:9px 4px;border-bottom:1px solid #bdc4bd;overflow-wrap:anywhere}th:first-child,td:first-child{text-align:left}
  dl{columns:2;column-gap:32px}dl div{display:flex;justify-content:space-between;gap:14px;border-top:1px solid #bdc4bd;padding:6px 0;break-inside:avoid}dd{margin:0}
  @media(max-width:600px){dl{columns:1}table{font-size:12px}}@page{margin:16mm}
  @media print{body{padding:0;background:white;font-size:10pt}section{break-before:page}table,p{break-inside:avoid}}
  </style></head><body><header><b>Elnova AI</b><small>Business case / ${esc(currency)} / ${new Date().toISOString().slice(0,10)}</small></header>
  <h1>${esc(industry)}</h1><small>${esc(title)} · Owner assumptions</small>
  <p>Use these estimates to test a proposed pilot. Actual performance and vendor costs need verification. A dash means project costs were omitted. Avoid adding overlapping worksheets.</p>
  ${table(['Case','Monthly change','Monthly net at full use','First-year net','Payback'],overview)}
  <h2>How to read the numbers</h2>${method.map(x=>'<p>'+esc(x)+'</p>').join('')}
  <h2>Proposed pilot</h2>${pilot.map(x=>'<p>'+esc(x)+'</p>').join('')}
  <h3>Before committing</h3><p>Which records can the current system share? Who approves exceptions during an outage? What evidence would justify expansion? Request a written quote separating setup, recurring costs and support.</p>
  ${details}</body></html>`
}

function downloadCase(root,mode,cases,results,format,currency){
  const entries=results.flatMap((row,i)=>row?[{...row,name:cases[i].textContent}]:[])
  const text=(node,query)=>[...node.querySelectorAll(query)].map(x=>x.textContent.trim())
  const file=caseDocument({
    title:root.querySelector('[data-mode="'+mode+'"]').textContent,sector:root.dataset.sector,
    method:text(root,'.calc-summary details p'),
    pilot:text(document,'#pilot h2, #pilot > p, #pilot .trialSteps p, #pilot details p:first-of-type'),
    entries,format,currency,mode
  })
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([file],{type:'text/html;charset=utf-8'}))
  link.download='Elnova-'+mode+'-business-case.html'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
