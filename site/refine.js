(() => {
  const $=id=>document.getElementById(id)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const mobile=matchMedia('(max-width: 760px)')
  // The saved copy contains only the displayed assessment. It works offline.
  $('rvDownload').onclick=()=>{
    const report=document.implementation.createHTMLDocument('Elnova AI · '+$('rvHeading').textContent)
    report.documentElement.lang='en'
    report.head.insertAdjacentHTML('afterbegin','<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">')
    const css=report.createElement('style')
    css.textContent=`
      body{max-width:760px;padding:5%;margin:auto;color:#15213c;font:16px/1.55 system-ui}
      header,footer{color:#294796;border-block:1px solid #cfd9f0;padding:16px 0}
      h1{font-size:clamp(32px,6vw,58px);letter-spacing:-.05em;line-height:1.1}
      h3{margin-bottom:4px}p{margin:0 0 16px}.rvStat,.rvNext{background:#eff4ff;border-radius:18px;padding:18px}
      strong{display:block;color:#234c96;font-size:1.4em}#rvBars>div{margin:16px 0;display:grid;grid-template-columns:1fr auto}
      #rvBars span{grid-row:2;grid-column:1/-1;height:10px;background:linear-gradient(90deg,#3661bb var(--saved),#dce4f8 var(--saved));border-radius:9px}
      #rvBalance:not([hidden]){display:flex;flex-wrap:wrap;gap:20px;margin:20px 0}
      .rvFlow{display:flex;justify-content:space-around;text-align:center;margin:20px 0;color:#294796;gap:12px}
      .rvFlow svg{display:block;margin:auto;width:28px;stroke:currentColor;fill:none;stroke-width:1.7}
      .reviewSteps{counter-reset:item}.reviewSteps h3:before{counter-increment:item;content:'0' counter(item) '  ';color:#294796}
      .reviewSteps>div,.rvStat,.rvNext{break-inside:avoid}
      @media print{body{font-size:11pt;padding:0}h1{font-size:26pt}*{print-color-adjust:exact}}`
    report.head.append(css)
    report.body.innerHTML='<header>Elnova AI &nbsp; / &nbsp; Free AI Opportunity Review</header><h1></h1>'
    report.querySelector('h1').textContent=$('rvHeading').textContent
    for(const block of $('rvOutput').querySelectorAll('#rvContext,.rvStat,#rvBalance:not([hidden]),.rvFlow,.reviewSteps,.rvNext,.rvFine:not(#rvHandoff)')){
      report.body.append(block.cloneNode(true))
    }
    report.body.insertAdjacentHTML('beforeend','<footer>For a free written review, email elnova@elnovaai.com. A call is optional.</footer>')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob(['<!doctype html>',report.documentElement.outerHTML],{type:'text/html;charset=utf-8'}))
    link.download='Elnova-'+$('rvHeading').textContent.replaceAll(' ','-')+'-review.html'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  }

  const grid=document.querySelector('.sectorGrid')
  if(grid&&$('vertical')){
    const cards=[...grid.querySelectorAll('.sectorCard')]
    const controls=document.createElement('div')
    controls.className='swipeNav'
    controls.innerHTML='<button aria-label="Previous industry">←</button><output></output><button aria-label="Next industry">→</button>'
    grid.before(controls)
    function index(){
      const gap=cards[1].offsetLeft-cards[0].offsetLeft
      return gap?Math.min(cards.length-1,Math.max(0,Math.round(grid.scrollLeft/gap))):0
    }
    function indicate(){
      controls.querySelector('output').textContent=(index()+1)+' / '+cards.length
    }
    controls.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
      const target=cards[(index()+(i?1:-1)+cards.length)%cards.length]
      grid.scrollTo({left:target.offsetLeft-cards[0].offsetLeft,behavior:reduced.matches?'instant':'smooth'})
    })
    grid.addEventListener('scroll',indicate,{passive:true})
    window.addEventListener('resize',indicate)
    indicate()
    const select=document.createElement('select')
    select.id='taskPreview'
    select.setAttribute('aria-label','Task to demonstrate')
    $('vertical').after(select)
    const settings=document.createElement('details')
    settings.className='workflowSettings'
    const summary=document.createElement('summary')
    const label=document.querySelector('label[for=vertical]')
    label.before(settings)
    settings.append(summary,label,$('vertical'),select)
    const pitch=document.querySelector('.pitch')
    const originalLabel=pitch.querySelector('.label').textContent
    function options(){
      const {industry,task}=window.elnovaSelection()
      const choices=window.elnovaRouteTasks[industry].slice()
      if(!choices.includes(task))choices.push(task)
      select.replaceChildren(...choices.map(name=>new Option(name,name)))
      select.value=task
      summary.textContent=$('vertical').selectedOptions[0].text+' · '+task+'  /  Change'
      const chosen=cards.find(card=>card.querySelector('.scene').dataset.industry===industry)
      if(chosen && mobile.matches)grid.scrollLeft=chosen.offsetLeft-cards[0].offsetLeft
      const [,tool,,action,owner,,measure,,unit]=window.elnovaScenario()
      const service=window.elnovaServiceTask()
      const sector=$('vertical').selectedOptions[0].text
      pitch.querySelector('.label').textContent=service?sector+' · '+task:originalLabel
      if(service){
        const heading=pitch.querySelector('h1')
        const actionVerb={
          'Document processing':'Verify', 'Lead follow-up':'Track', 'Reporting':'Check',
          'Systems integration':'Reconcile', 'Team enablement':'Practise', 'AI search analytics':'Trace'
        }
        heading.firstChild.textContent=actionVerb[task]||'Review'
        heading.querySelector('em').textContent=unit+'s.'
        pitch.querySelector('p').textContent=action
      }
      document.querySelector('#workflow h2').textContent=service?task:'Follow an enquiry'
      document.querySelector('.compareDay label').firstChild.textContent=service?'Follow one '+unit+' ':'Follow one enquiry '
      document.querySelector('.compareDay .ticks span').textContent=service?'Intake':'Enquiry'
      // Only the first task in each industry has a matching recording.
      const recording=task===choices[0]
      for(const element of document.querySelectorAll('#quickListen,#voice,a[href="#voice"],a[href="/#voice"]')){
        element.style.display=recording?'':'none'
      }
      if(!recording){
        $('voice').querySelectorAll('audio').forEach(audio=>audio.pause())
        if(location.hash==='#voice')document.querySelector('.mobileTools a[href="#impact"]').click()
      }
      document.querySelector('.rvFeature p').textContent='See the estimate first. An Elnova consultant can then help you track '+measure+' in the '+tool.toLowerCase()+'. A call is optional.'
      $('pilotLead').textContent='Start with '+task.toLowerCase()+'. '+owner+' checks the result. Compare '+measure+' before expanding.'
    }
    select.onchange=()=>window.setElnovaSelection($('vertical').value,select.value)
    window.addEventListener('elnova-selection',options)
    options()
  }

  const menu=document.querySelector('.localMenu')
  if(menu){
    // Reuse the links so hash navigation still opens the appropriate disclosure.
    const links=[...menu.querySelectorAll('a')].sort((a,b)=>$(a.hash.slice(1)).compareDocumentPosition($(b.hash.slice(1))) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
    const picker=document.createElement('label')
    picker.className='sectionPicker'
    picker.textContent='On this page'
    const count=document.createElement('small')
    count.setAttribute('aria-hidden','true')
    picker.append(count)
    const select=document.createElement('select')
    const sections=links.map(link=>$(link.hash.slice(1)))
    links.forEach(link=>select.add(new Option(link.textContent,link.hash)))
    select.onchange=()=>links[select.selectedIndex].click()
    picker.append(select)
    menu.append(picker)
    function syncSection(){
      const edge=menu.getBoundingClientRect().bottom+36
      let active=0
      sections.forEach((section,i)=>{
        const box=section.getBoundingClientRect()
        if(box.height&&box.top<=edge)active=i
      })
      if(select.selectedIndex!==active)select.selectedIndex=active
      const progress=(active+1)+' / '+links.length
      if(count.textContent!==progress)count.textContent=progress
      links.forEach((link,i)=>{
        const value=i===active?'location':'false'
        if(link.getAttribute('aria-current')!==value)link.setAttribute('aria-current',value)
      })
    }
    window.addEventListener('scroll',syncSection,{passive:true})
    window.addEventListener('resize',syncSection)
    syncSection()
  }

  // Keep the assistant reachable from the menu when the reading area is full.
  const assistant=$('talk')
  const ask=document.createElement('button')
  ask.className='askFromMenu'
  ask.textContent='Ask Elnova'
  ask.setAttribute('aria-haspopup','dialog')
  ask.onclick=()=>{
    $('menu').click()
    $('menu').focus({preventScroll:true})
    assistant.click()
  }
  $('nav').append(ask)
  const footAsk=ask.cloneNode(true)
  footAsk.className='askFromFooter'
  footAsk.onclick=()=>assistant.click()
  document.querySelector('.footIdentity')?.append(footAsk)
  const bar=document.querySelector('header')
  let anchor=scrollY
  const avoid='dialog[open],header.open,input:focus,select:focus,textarea:focus'
  const reading='main :is(a,button,input,select,summary,label,textarea,[tabindex],p,h1,h2,h3,h4,output,li,dt,dd,table,svg,canvas,small,strong,blockquote,figure,.ticket,.calc-summary,.total,.planSheet,.diagram)'
  function occupied(left,top,width,height){
    for(let y=top;y<=top+height;y+=12){
      for(let x=left;x<=left+width;x+=24){
        if(document.elementsFromPoint(x,y).some(el=>el.closest(reading)))return true
      }
    }
    return false
  }
  // Show a thumb-reachable shortcut only in unobstructed reading space.
  const dock=document.createElement('button')
  dock.className='reviewDock'
  dock.dataset.review=''
  dock.setAttribute('aria-haspopup','dialog')
  dock.textContent='Start free review ↗'
  dock.hidden=true
  document.body.append(dock)
  let pending=false
  function update(){
    pending=false
    const blocked=!!document.querySelector(avoid) || innerHeight<500 ||
      document.querySelector('footer').getBoundingClientRect().top<innerHeight ||
      (window.visualViewport && (visualViewport.scale>1 || visualViewport.height<innerHeight*.78))
    if(Math.abs(scrollY-anchor)>16 || scrollY<40 || !mobile.matches){
      bar.classList.toggle('readingDown',mobile.matches && scrollY>90 && scrollY>anchor)
      anchor=scrollY
    }
    // Keep the first view clear and park the assistant again during demonstrations.
    const hero=document.body.classList.contains('p1') && scrollY>100 && scrollY<$('workflow').offsetTop-120 && innerHeight>=600
    if(!assistant.matches(':focus-visible')){
      // On desktop use the side margin for the compact launcher when the
      // larger label would reach down into the first row of examples.
      if(!mobile.matches && document.body.classList.contains('p1')){
        const cards=$('industries').getBoundingClientRect()
        assistant.classList.toggle('edgeTalk',cards.top<innerHeight)
      }
      const box=assistant.getBoundingClientRect()
      const obstructed=blocked || (mobile.matches && !hero) ||
        occupied(box.left,box.top,box.width,box.height)
      assistant.classList.toggle('parked',obstructed)
    }
    if(dock.matches(':focus-visible'))return
    const ticket=document.querySelector('.theatre .ticket')?.getBoundingClientRect()
    const onPhoto=ticket && ticket.top<innerHeight && ticket.top>innerHeight-96
    dock.style.bottom=onPhoto ? (innerHeight-ticket.top+10)+'px' : ''
    const bottom=innerHeight-Math.max(14,parseFloat(getComputedStyle(dock).bottom)||0)
    dock.hidden=!mobile.matches||blocked||hero||scrollY<innerHeight*.75||location.pathname==='/about/'||
      [...document.querySelectorAll('main [data-review],#impact,#planner,#calculator,#routes,#demo,#voice,#quiz,.flowSketch,.calc-summary,.total')].some(el=>{
        const r=el.getBoundingClientRect()
        return r.height&&r.top<innerHeight&&r.bottom>60
      })||[...document.querySelectorAll(reading)].some(el=>{
        const r=el.getBoundingClientRect()
        return r.height && r.top<bottom+10 && r.bottom>bottom-64 && r.left<innerWidth/2+100 && r.right>innerWidth/2-100
      })
  }
  function queue(){if(!pending){pending=true;requestAnimationFrame(update)}}
  for(const event of ['scroll','resize','click','focusin','focusout','pageshow'])window.addEventListener(event,queue,{passive:true})
  document.addEventListener('close',queue,true)
  document.addEventListener('toggle',queue,true)
  window.visualViewport?.addEventListener('resize',queue)
  if(window.ResizeObserver)new ResizeObserver(queue).observe(document.querySelector('main'))
  queue()
})()

// Each service has its own glyph and uses the same example as its handover.
;(() => {
  const title=document.querySelector('.detailTitle:has(.serviceJump)')
  if(!title)return
  const icons={
    'Workflow automation':'M4 6h9v8H4zM19 18h9v8h-9zM9 14v8h10m-4-4 4 4-4 4',
    'AI agents':'M4 5h24v17H15l-7 6v-6H4ZM10 11h12m-12 5h7',
    'Document processing':'M7 3h12l6 6v20H7ZM19 3v7h6M11 15h10M11 20h7M11 25h9',
    'Embedded AI delivery':'M10 8 3 16l7 8m12-16 7 8-7 8M19 5l-6 22',
    'Lead follow-up':'M2 5h28L19 17v9l-6 3V17ZM9 11h14',
    'Reporting':'M4 4v24h25M10 22v-6m7 6V9m7 13V4',
    'Systems integration':'M4 9h24l-5-5m5 19H4l5 5M4 15v3m24-3v3',
    'Compliance automation':'M11 5H6v24h20V5h-5M11 3h10v6H11zM11 18l4 4 7-8',
    'Data controls':'M16 2 4 7v8q0 10 12 15 12-5 12-15V7ZM11 15l4 4 7-8',
    'Team enablement':'M3 6q7-3 13 2 6-5 13-2v20q-7-3-13 2-6-5-13-2ZM16 8v20',
    'AI search analytics':'M23 13a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-3 7 9 9M8 16l4-5 3 3 3-4'
  }
  const [name,system,before,action,owner,decision]=window.elnovaScenario()
  const demo=document.createElement('div')
  demo.className='flowSketch'
  demo.innerHTML='<div class="traceArt"><svg viewBox="0 0 32 32" aria-hidden="true"><path/></svg></div><div role="group" aria-label="Explore this example"><button>Input</button><button>AI step</button><button>Review</button></div><p aria-live="polite"></p>'
  demo.querySelector('path').setAttribute('d',icons[name]||icons['Workflow automation'])
  const buttons=demo.querySelectorAll('button')
  function show(i){
    buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)))
    const label=document.createElement('strong')
    label.textContent=[system,name,owner][i]
    demo.querySelector('p').replaceChildren(label,[before,action,decision][i])
    demo.style.setProperty('--node',i)
  }
  buttons.forEach((button,i)=>button.onclick=()=>show(i))
  show(0)
  title.append(demo)
})()
