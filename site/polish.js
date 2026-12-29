(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const $=id=>document.getElementById(id)
  const nav=document.querySelector('#nav')
  const activeLink=Array.from(nav.querySelectorAll('a')).find(a=>a.pathname===location.pathname && location.pathname!=='/' && !a.hash)
  if(activeLink) activeLink.setAttribute('aria-current','page')

  if($('constraint')){
    const rows=document.querySelectorAll('.decisionTable tbody tr')
    function markChoice(){
      rows.forEach((row,i)=>row.toggleAttribute('data-priority',[0,2,1,3][$('constraint').selectedIndex]===i))
    }
    $('constraint').addEventListener('change',markChoice)
    markChoice()
  }
  for(const mainAction of document.querySelectorAll('main .btn:not(:disabled)')){
    mainAction.onpointermove=e=>{
      if(reduce.matches||e.pointerType!=='mouse')return
      const r=mainAction.getBoundingClientRect()
      mainAction.style.translate=((e.clientX-r.left)/r.width-.5)*7+'px '+((e.clientY-r.top)/r.height-.5)*6+'px'
    }
    mainAction.onpointerleave=()=>mainAction.style.removeProperty('translate')
  }
  // Let each card follow the pointer without moving its hit area.
  for(const card of document.querySelectorAll('.sectorCard')){
    const photo=card.querySelector('.scene')
    card.addEventListener('pointermove',event=>{
      if(reduce.matches || event.pointerType!=='mouse')return
      const rect=card.getBoundingClientRect()
      photo.style.setProperty('--tiltX',4*((event.clientX-rect.left)/rect.width-.5)+'deg')
      photo.style.setProperty('--tiltY',-4*((event.clientY-rect.top)/rect.height-.5)+'deg')
    })
    card.onpointerleave=()=>{
      photo.style.removeProperty('--tiltX')
      photo.style.removeProperty('--tiltY')
    }
  }
  const notes={
    'real-estate':['Capture the listing and requested day.','Check the agent’s diary for an opening.','Flag visitor parking as an open question.','Hold confirmation until the agent replies.'],
    hospitality:['Find a room for two guests.','Check availability and bed options.','Flag the arrival time for night staff.','Wait for the night manager to confirm.'],
    medical:['Keep the original appointment in place.','Route the request to reception without clinical details.','Record the caller’s preferred time.','Leave the appointment change with reception.']
  }
  for(const group of document.querySelectorAll('#voice [data-call]')){
    const note=document.createElement('div')
    note.className='callStep'
    const label=document.createElement('small')
    const text=document.createElement('div')
    note.append(label,text)
    group.firstElementChild.append(note)
    const lines=[...group.querySelectorAll('li[data-start]')]
    const audio=group.querySelector('audio')
    let previous=-1
    function sync(){
      const index=lines.findLastIndex(line=>Number(line.dataset.start)<=audio.currentTime)
      if(index===previous||index<0)return
      label.textContent='Behind the call  /  0'+(index+1)
      text.textContent=notes[group.dataset.call][index]
      if(!reduce.matches && previous>=0)text.animate([{transform:'translateY(5px)',opacity:.4},{transform:'none',opacity:1}],240)
      previous=index
    }
    audio.addEventListener('timeupdate',sync)
    sync()
  }
  // Swipe a simulated enquiry, with the same controls available by keyboard.
  const surface=document.querySelector('.theatre')
  if(surface){
    let origin
    surface.addEventListener('touchstart',e=>{
      origin=e.touches.length===1 ? e.touches[0] : null
    },{passive:true})
    surface.addEventListener('touchend',e=>{
      if(!origin)return
      const point=e.changedTouches[0],dx=point.clientX-origin.clientX
      if(Math.abs(dx)<55||Math.abs(point.clientY-origin.clientY)>35)return
      const stages=[...$('stages').children]
      const current=stages.findIndex(b=>b.getAttribute('aria-current')==='true')
      stages[current-Math.sign(dx)]?.click()
    },{passive:true})
  }
})()
