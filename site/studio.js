(() => {
  const byId=id=>document.getElementById(id)
  const motion=matchMedia('(prefers-reduced-motion:no-preference)')
  const sector=byId('vertical')
  if(sector){
    const pitch=document.querySelector('.pitch p')
    function update(){
      const [name,tool,before,step,owner,decision,measure]=window.elnovaScenario()
      const data=[step+' Track '+measure+'.',name,tool,owner+' · '+decision,'One traceable outcome for each request.']
      ;['pilotLead','testJob','testTool','testAction','testResult'].forEach((id,i)=>byId(id).textContent=data[i])
      byId('scopeLink').href='/industries/'+sector.value+'/'+window.elnovaQuery()+'#scope'
      if(document.body.dataset.industry)pitch.textContent={
        'real-estate':'An AI receptionist captures buyer enquiries and checks viewing times. Your agent confirms access with the seller.',
        hospitality:'An AI receptionist answers guest questions and passes requests to the right shift. Your team confirms rates and changes.',
        medical:'An AI receptionist collects callback preferences. Your team verifies identity and confirms appointments.'
      }[sector.value]
    }
    window.addEventListener('elnova-selection',update)
    update()
    document.addEventListener('scenario',update)
  }
  // Keep the first mobile choice focused on watching or trying the workflow.
  const views=document.querySelector('.perspectives')
  if(views){
    const settings=document.createElement('details')
    settings.className='viewOptions'
    settings.innerHTML='<summary>View options &amp; business impact</summary>'
    views.before(settings)
    const impact=document.querySelector('.caseDay')
    const mobile=matchMedia('(max-width:600px)')
    function layout(){
      settings.hidden=!mobile.matches
      if(mobile.matches)settings.append(views,impact)
      else{
        settings.before(views)
        document.querySelector('.dayMode').append(impact)
      }
    }
    layout()
    mobile.addEventListener('change',layout)
  }
  // Let the underlying page keep its interactive area when the assistant would overlap it.
  const assistant=byId('talk')
  let pending=false
  function dock(){
    if(pending)return
    pending=true
    requestAnimationFrame(()=>{
      pending=false
      const box=assistant.getBoundingClientRect()
      const topOfHome=sector && scrollY<24 && innerHeight>=600
      const conflicts=['input','textarea','select'].includes(document.activeElement.tagName.toLowerCase()) ||
        document.querySelector('footer').getBoundingClientRect().top<box.bottom ||
        !topOfHome && [[6,6],[box.width-6,6],[6,box.height-6],[box.width/2,box.height/2]].some(([x,y])=>
          document.elementsFromPoint(box.x+x,box.y+y).some(el=>!assistant.contains(el)&&el.closest('main a,main button,main summary,label,.planSheet,.ticket,.dayScript,.briefCall,.callCard,.pathCard,.diagram,.termGrid article,.specimen,.finderGuide')))
      assistant.classList.toggle('heroDock',!!topOfHome)
      assistant.classList.toggle('clearTarget',conflicts&&!assistant.matches(':focus-visible'))
    })
  }
  for(const event of ['scroll','resize','focusin','focusout','click','load'])addEventListener(event,dock,{passive:true})
  dock()
  if(matchMedia('(hover:hover)').matches){
    for(const card of document.querySelectorAll('.pathCard,.termGrid article,.specimen,.planSheet,.ticket,.labLinks a')){
      card.classList.add('lit')
      card.onpointermove=e=>{
        if(!motion.matches)return
        const r=card.getBoundingClientRect()
        card.style.setProperty('--lx',e.clientX-r.left+'px')
        card.style.setProperty('--ly',e.clientY-r.top+'px')
      }
    }
  }
  if('IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting)return
      reveal.unobserve(target)
      if(motion.matches)target.animate([{transform:'translateY(10px)',opacity:.82},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.22,.76,.32,1)'})
    }))
    document.querySelectorAll('.specimen,.termGrid,.groupTitle,.people,.invitation,.labLinks,.caseDay').forEach(el=>reveal.observe(el))
  }
})()
