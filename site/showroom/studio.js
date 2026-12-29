// One in-memory record set per demo. All actions are local and use sample data.
function studio(roles, create) {
  const root = document.querySelector('#studio')
  const screen = root.querySelector('.livePane')
  const bar = root.querySelector('.switchView')
  const feedback = root.querySelector('[role=status]')
  let role = 0, model, handlers
  const safe = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  function button(label, action, style='') {
    const id=handlers.push(action)-1
    return '<button type="button" class="'+style+'" data-op="'+id+'">'+label+'</button>'
  }
  function select(title, options, value, action) {
    const id=handlers.push(action)-1
    return '<label>'+title+'<select aria-label="'+safe(title)+'" data-op="'+id+'">'+options.map(v=>'<option'+(v===value?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'
  }
  const rows = pairs => '<dl>'+pairs.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'
  const stats = pairs => '<div class="totals">'+rows(pairs)+'</div>'
  const note = text => '<p class="cueLine">'+text+'</p>'
  const image = (id,alt) => '<img src="/showroom/'+id+'.webp" alt="'+alt+'" width="618" height="408">'
  const go = i => {role=i}
  const setup=root.querySelector('#setup')
  const identity=root.querySelector('.identity')
  const defaultName=identity.textContent
  const profile={name:safe(defaultName),team:null,rooms:null}
  let receiveRecord
  const helpers = {receive:fn=>{receiveRecord=fn},profile,button, select, rows, stats, note, image, go, safe}
  root.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&event.target.matches('.askHomes input')&&!event.isComposing){
      event.preventDefault()
      event.target.nextElementSibling.click()
    }
  })
  function render(message='',focus=false) {
    handlers=[]
    bar.innerHTML=roles.map((r,i)=>button(r,()=>go(i),role===i?'active':'')).join('')
    bar.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===role)))
    root.dataset.view=role
    screen.innerHTML=model(role)
    feedback.textContent=message
    if (focus) {
      screen.focus({preventScroll:true})
      if(dialog.open){dialog.scrollTop=0;return}
      const box=root.getBoundingClientRect()
      if (box.top<document.querySelector('header').offsetHeight || box.top>innerHeight/3)
        root.scrollIntoView({block:'start',behavior:'instant'})
    }
  }
  root.addEventListener('click',e=>{
    const el=e.target.closest('button[data-op]')
    if(!el)return
    const inside=bar.contains(el)
    const asking=el.closest('.askHomes')
    const message=handlers[el.dataset.op]()
    render(typeof message==='string'?message:'',!inside)
    if(asking){
      const input=screen.querySelector('.askHomes input')
      input.focus({preventScroll:true})
      screen.querySelector('.assistantBar').scrollIntoView({block:'nearest',behavior:'instant'})
    }
    if(inside)bar.children[role].focus({preventScroll:true})
  })
  root.addEventListener('change',e=>{
    if(!e.target.matches('select[data-op]'))return
    const idx=e.target.dataset.op
    handlers[idx](e.target.value)
    render()
    screen.querySelector('select[data-op="'+idx+'"]')?.focus({preventScroll:true})
  })
  function reset(initial=false){
    role=0
    model=create(helpers)
    render(initial?'':'Sample records restored.')
  }
  const personal=root.querySelector('.personal')
  function toggleSetup(show){
    setup.hidden=!show
    personal.setAttribute('aria-expanded',String(show))
    if(show)setup.querySelector('input').focus()
    else personal.focus()
  }
  personal.onclick=()=>toggleSetup(setup.hidden)
  const [nickname,team,volume]=setup.querySelectorAll('input')
  const source=setup.querySelector('select')
  setup.querySelector('.applyProfile').onclick=()=>{
    if(!team.reportValidity()||!volume.reportValidity())return
    const name=nickname.value.trim()||defaultName
    profile.name=safe(name)
    profile.team=setup.dataset.key==='nights'?null:Number(team.value)||null
    profile.rooms=setup.dataset.key==='nights'?Number(team.value)||null:null
    profile.source=source.value
    identity.textContent=[name,team.value?team.value+' '+team.parentElement.textContent.trim().toLowerCase():'',source.value].filter(Boolean).join(' · ')
    if(volume.value!==''){
      const field=document.querySelector('#calculator input[name="'+setup.dataset.key+'"]')
      if(field.closest('[hidden]'))document.querySelector('#calculator .calc-modes button').click()
      field.value=volume.value
      field.dispatchEvent(new Event('input',{bubbles:true}))
    }
    toggleSetup(false)
    reset()
    feedback.textContent='Workspace updated. '+(volume.value?'See the calculator for your monthly volume.':'')
  }
  root.querySelector('.clearDemo').onclick=()=>{
    nickname.value=team.value=volume.value=''
    source.selectedIndex=0
    Object.assign(profile,{name:safe(defaultName),team:null,rooms:null,source:null})
    identity.textContent=defaultName
    reset()
    feedback.textContent='Demo reset. Use Clear all in the calculator to remove your figures.'
  }
  const expand=root.querySelector('.expandView')
  const dialog=document.createElement('dialog')
  dialog.className='wideDemo'
  dialog.setAttribute('aria-label','Full screen demo')
  root.after(dialog)
  expand.onclick=()=>{
    if(dialog.open)return dialog.close()
    dialog.append(root)
    dialog.showModal()
    expand.textContent='Exit full screen'
    expand.setAttribute('aria-pressed','true')
    expand.focus()
  }
  dialog.onclose=()=>{
    dialog.before(root)
    expand.textContent='Full screen'
    expand.setAttribute('aria-pressed','false')
    expand.focus()
  }
  const fit=document.querySelector('.trial select')
  fit.onchange=()=>fit.nextElementSibling.textContent=[
    'Ask for documentation and a test account before quoting integration work.',
    'Start with a read-only file. Staff reconcile changes manually and check for duplicates.',
    'Test permissions, duplicate updates and rollback on fictional records before allowing live changes.',
    'Keep a manual handover. Ask the vendor about access before paying for integration work.'
  ][fit.selectedIndex]
  reset(true)
  ownerDay(root.closest('.simulation'),decision=>{
    reset(true)
    receiveRecord(decision)
    render('Walkthrough loaded · Fictional records',true)
  })
}
