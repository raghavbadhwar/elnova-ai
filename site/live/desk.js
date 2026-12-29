(() => {
  const $=id=>document.getElementById(id)
  const desk=$('reception'), calendar=$('calendar'), industry=$('deskIndustry')
  const status=$('deskStatus'), question=$('question'), record=$('record')
  const selected=()=>$('vertical')?.value || $('demo')?.dataset.sector || $('labSector')?.value || document.body.dataset.industry || 'other'
  const action=(text,fn)=>{
    const b=document.createElement('button')
    b.textContent=text
    b.onclick=fn
    return b
  }
  async function post(route,payload){
    const binary=payload instanceof ArrayBuffer
    const result=await fetch((route.startsWith('calendar/')?'/':'/practice/')+route,{method:'POST',headers:{'Content-Type':binary?'application/octet-stream':'application/json'},body:binary?payload:JSON.stringify(payload),signal:AbortSignal.timeout(binary?38000:12000)})
    if(!result.ok) throw Error(String(result.status))
    return result.json()
  }
  document.querySelectorAll('.shut').forEach(b=>b.onclick=()=>b.closest('dialog').close())
  let previous='', speaking=false, generation=0, recorder, timeout, stream, busy=false
  const wave=desk.querySelector('.deskWave')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let playing, micAudio, paintFrame
  function phase(state=''){
    desk.dataset.phase=state
    wave.querySelector('span').textContent=state
  }
  function monitor(mic){
    // Only the active microphone drives the meter. No monitor output or file.
    if(reduced.matches || !window.AudioContext)return
    try {
      micAudio=new AudioContext()
      const meter=micAudio.createAnalyser()
      meter.fftSize=1024
      micAudio.createMediaStreamSource(mic).connect(meter)
      const samples=new Float32Array(meter.fftSize)
      const canvas=wave.querySelector('canvas')
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#405ce8'
      function draw(){
        meter.getFloatTimeDomainData(samples)
        ctx.clearRect(0,0,480,56)
        for(let i=0;i<60;i++){
          let peak=0
          for(let j=0;j<16;j++)peak=Math.max(peak,Math.abs(samples[i*16+j]))
          const h=Math.min(56,4+peak*220)
          ctx.fillRect(i*8,28-h/2,4,h)
        }
        paintFrame=requestAnimationFrame(draw)
      }
      draw()
    }catch{ /* Recording also works without a level meter. */ }
  }
  const localVoice=()=>window.speechSynthesis?.getVoices().find(v=>v.localService && /^en[-_]/.test(v.lang))
  function silence(){
    if(!playing)return
    playing=null
    window.speechSynthesis?.cancel()
    $('speak').textContent=speaking?'Voice on':'Voice off'
    phase()
  }
  function read(text){
    const voice=localVoice()
    if(!voice || !speaking)return
    silence()
    const speech=new SpeechSynthesisUtterance(text)
    speech.voice=voice
    playing=speech
    speech.onend=()=>{
      if(playing!==speech)return
      playing=null
      phase()
      $('speak').textContent=speaking?'Voice on':'Voice off'
    }
    speech.onstart=()=>{if(playing===speech)phase('Speaking')}
    speech.onerror=speech.onend
    $('speak').textContent='Stop voice'
    speechSynthesis.speak(speech)
  }
  $('speak').onclick=()=>{
    if(!localVoice()){status.textContent='No local English voice available. You can still type or use the microphone.';return}
    silence()
    speaking=!speaking
    $('speak').setAttribute('aria-pressed',speaking)
    $('speak').textContent=speaking?'Voice on':'Voice off'
    if(speaking)read($('dialogue').querySelector('.assistant:last-of-type')?.firstChild?.textContent || 'Voice is on.')
  }
  function bubble(text,role='assistant'){
    const node=document.createElement('div')
    node.className=role
    node.textContent=text
    $('dialogue').append(node)
    return node
  }
  function track(){
    $('dialogue').scrollTop=$('dialogue').scrollHeight
  }
  const examples={
    'real-estate':'How do you handle viewing requests?',
    hospitality:'Can you manage a late checkout?',
    medical:'How do you handle missed calls at a clinic?',
    other:'What does Elnova do?'
  }
  const greetings={
    'real-estate':'How would you handle a viewing request at 11 pm? I can walk you through an example.',
    hospitality:'Would you like to follow a late checkout request from the guest’s message to the front desk?',
    medical:'Want to see how a missed call becomes a callback task for reception?',
    other:'What would you like your team to spend less time doing?'
  }
  function prompts(){
    const prompt=previous==='demo'?'What if the system is offline?':examples[industry.value]
    $('ideas').replaceChildren(
      action(prompt,()=>ask(prompt)),
      action('Pricing',()=>ask('What does it cost?')),
      action('Free AI review ↗',()=>{
        const slug=industry.value
        desk.close()
        window.openElnovaReview(slug)
      })
    )
  }
  function setBusy(state){
    busy=state
    $('ask').disabled=state
    record.disabled=state
    $('speak').disabled=state
    if(!state && !playing)phase()
    $('ideas').querySelectorAll('button').forEach(b=>b.disabled=state)
  }
  function stopRecording(){
    clearTimeout(timeout)
    cancelAnimationFrame(paintFrame)
    micAudio?.close()
    micAudio=null
    if(desk.dataset.phase==='Listening')phase()
    if(recorder?.state==='recording') recorder.stop()
    stream?.getTracks().forEach(t=>t.stop())
    stream=null
    record.classList.remove('listening')
    record.setAttribute('aria-label','Record question')
  }
  function reset(){
    generation++
    silence()
    stopRecording()
    previous=''
    question.value=''
    $('dialogue').replaceChildren()
    setBusy(false)
    bubble('I’m Elnova’s AI receptionist. '+greetings[industry.value])
    status.textContent='Use fictional details. The website server processes questions and microphone clips.'
    prompts()
  }
  function fitKeyboard(){
    if(!desk.open || !window.visualViewport)return
    desk.style.setProperty('--screenHeight',visualViewport.height+'px')
    desk.classList.toggle('typing',visualViewport.height<560)
  }
  window.visualViewport?.addEventListener('resize',fitKeyboard)
  function open(){
    const generic=$('vertical') && !document.body.dataset.industry && !new URLSearchParams(location.search).has('industry') && scrollY<150
    industry.value=generic?'other':selected()
    reset()
    desk.showModal()
    fitKeyboard()
    window.speechSynthesis?.getVoices()
    if(innerWidth>760)question.focus()
  }
  $('talk').onclick=open
  const dock=()=>$('talk').classList.toggle('compactTalk',scrollY>150 || innerWidth<=760 || !document.body.classList.contains("p1"))
  addEventListener('resize',dock)
  addEventListener('scroll',dock,{passive:true})
  dock()
  $('resetDesk').onclick=reset
  desk.oncancel=reset
  desk.onclose=()=>{if(!desk.open)reset()}
  industry.onchange=reset
  function human(){
    const sector=industry.value
    desk.close()
    $('directCall').click()
    $('business').value=sector
    $('business').onchange()
    if(sector==='other')$('need').value='Workflow review'
  }
  $('human').onclick=human
  function options(node,kind,sector){
    const data={
      team:['Meet the founders','/about/'],privacy:['Data handling','/trust/'],audit:['See the audit','/audit/'],
      demo:['Open demo','/demo/'+sector+'/'],impact:['Model the impact',sector==='other'?'/#impact':'/industries/'+sector+'/#calculator'],
      voice:['Hear a sample','/?industry='+sector+'#voice'],failure:['Try an outage','/?industry='+sector+'#connections']
    }
    if(data[kind]){
      const a=document.createElement('a')
      ;[a.textContent,a.href]=data[kind]
      a.onclick=()=>desk.close()
      node.append(a)
    }
    if(kind==='meeting'||kind==='request') node.append(action('Request a call ↗',human))
    if(['demo','impact','voice'].includes(kind) && sector!=='other'){
      const plan=document.createElement('a')
      plan.href='/?industry='+sector+'#planner'
      plan.textContent='Create a pilot plan ↗'
      node.append(plan)
    }
    if(kind==='meeting' && sector!=='other'){
      const plan=document.createElement('a')
      plan.href='/?industry='+sector+'#planner'
      plan.textContent='Prepare a pilot plan ↗'
      node.append(plan)
    }
  }
  async function ask(text){
    if(busy||!text.trim()||recorder?.state==='recording')return
    silence()
    const id=generation
    question.value=''
    bubble(text,'visitor')
    track()
    setBusy(true)
    phase('Thinking')
    status.textContent='Checking the local guide…'
    try{
      const reply=await post('ask',{sector:industry.value,text,previous})
      if(id!==generation)return
      industry.value=reply.sector
      previous=reply.action
      prompts()
      options(bubble(reply.message),previous,reply.sector)
      read(reply.message)
      status.textContent='Local AI · Use fictional details only.'
    }catch{
      if(id===generation){
        question.value=text
        status.textContent='The local assistant is unavailable. Retry or choose Reach a person.'
      }
    }finally{if(id===generation){setBusy(false);track()}}
  }
  $('ask').onclick=()=>ask(question.value)
  question.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)ask(question.value)}
  question.oninput=silence
  record.onclick=async()=>{
    if(recorder?.state==='recording'){stopRecording();return}
    silence()
    const id=generation
    try{
      setBusy(true)
      status.textContent='Waiting for microphone access…'
      const mic=await navigator.mediaDevices.getUserMedia({audio:true})
      if(id!==generation){mic.getTracks().forEach(t=>t.stop());return}
      stream=mic
      const chunks=[]
      const capture=new MediaRecorder(stream)
      recorder=capture
      capture.ondataavailable=e=>chunks.push(e.data)
      capture.onstop=async()=>{
        if(id!==generation)return
        stopRecording()
        setBusy(true)
        phase('Transcribing')
        status.textContent='Transcribing on this Mac…'
        try{
          const audio=new OfflineAudioContext(1,16000,16000)
          const buffer=await audio.decodeAudioData(await new Blob(chunks).arrayBuffer())
          const pcm=Int16Array.from(buffer.getChannelData(0).subarray(0,240000),v=>Math.round(32767*Math.min(1,Math.max(-1,v))))
          if(id!==generation)return
          const out=await post('listen',pcm.buffer)
          if(id!==generation)return
          if(out.text)question.value=out.text
          status.textContent=out.text?'Check the transcript, then press send.':'Nothing heard. Try again or type your question.'
        }catch{if(id===generation)status.textContent='Could not transcribe. Try again or type your question.'}
        finally{if(id===generation)setBusy(false)}
      }
      capture.start()
      monitor(mic)
      phase('Listening')
      record.disabled=false
      record.classList.add('listening')
      record.setAttribute('aria-label','Stop recording')
      status.textContent='Listening for up to 15 seconds. Press the microphone to stop.'
      timeout=setTimeout(stopRecording,15000)
    }catch{
      if(id===generation){
        stopRecording()
        setBusy(false)
        status.textContent='Microphone unavailable. You can type your question instead.'
      }
    }
  }
  const confirm=$('confirmSlot'), available=$('available'), receipt=$('receipt'), feedback=$('slotStatus')
  let sandbox=true, sector, slot, ref, stage, version=0
  const label=(s,mode)=>new Date(s).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',...(mode==='day'?{weekday:'short',month:'short',day:'numeric'}:mode==='time'?{timeStyle:'short'}:{dateStyle:'medium',timeStyle:'short'})})
  function schedule(value,test=true){
    sector=value
    sandbox=test
    $('consult').close()
    if(desk.open)desk.close()
    calendar.querySelector('.sampleNote').textContent=(test?'Practice calendar':'Elnova consultation')+' · 30 minutes'
    calendar.querySelector('p').textContent=test?'Fictional availability in India time (IST). A test reservation sends no invitation.':'Times opened by the host in India time (IST). The host shares meeting details separately.'
    calendar.showModal()
    loadTimes()
  }
  function slotChoice(times){
    const days=document.createElement('div'), timesRow=document.createElement('div')
    days.className='datePills'
    timesRow.className='timeGrid'
    const dayKeys=[...new Set(times.map(s=>s.slice(0,10)))]
    for(const day of dayKeys){
      const entries=times.filter(s=>s.startsWith(day))
      const pick=action(label(entries[0],'day'),()=>{
        for(const btn of days.children)btn.setAttribute('aria-pressed',btn===pick)
        slot=null
        confirm.disabled=true
        timesRow.replaceChildren()
        for(const s of entries){
          const time=action(label(s,'time'),()=>{
            slot=s
            for(const btn of timesRow.children)btn.setAttribute('aria-pressed',btn===time)
            confirm.disabled=false
          })
          timesRow.append(time)
        }
      })
      days.append(pick)
    }
    available.append(days,timesRow)
    days.firstChild.click()
  }
  async function loadTimes(){
    const id=++version
    stage='pick'
    available.hidden=false
    receipt.hidden=true
    $('guestInfo').hidden=sandbox
    $('calendarTitle').textContent='Choose a time'
    $('propose').hidden=sandbox
    $('reselect').hidden=false
    $('reselect').textContent='Refresh times'
    confirm.textContent='Review time →'
    confirm.disabled=true
    available.replaceChildren()
    feedback.textContent='Checking available times…'
    try{
      const data=await post(sandbox?'times':'calendar/times',{})
      if(id!==version)return
      feedback.textContent=''
      if(!data.times.length){
        $('guestInfo').hidden=true
        feedback.textContent=sandbox?'No practice slots left.':'No times are open yet. Send a preferred time to the team instead.'
        return
      }
      slotChoice(data.times)
    }catch{
      if(id===version){
        $('guestInfo').hidden=true
        feedback.textContent='Availability could not be checked. Refresh or try later.'
      }
    }
  }
  $('propose').onclick=()=>{
    calendar.close()
    industry.value=sector
    human()
    $('advance').click()
  }
  $('reselect').onclick=loadTimes
  confirm.onclick=async()=>{
    if(stage==='done'){calendar.close();return}
    if(stage==='pick'){
      if(!slot)return
      $('guestName').value=$('guestName').value.trim()
      if(!sandbox&&(!$('guestName').reportValidity()||!$('guestEmail').reportValidity()))return
      stage='review'
      ref=crypto.randomUUID().replaceAll('-','')
      available.hidden=true
      $('guestInfo').hidden=true
      $('calendarTitle').textContent='Review your time'
      receipt.hidden=false
      receipt.textContent=label(slot)+' IST · 30 min'+(sandbox?' · Practice only':' · '+$('guestName').value+' · '+$('guestEmail').value)
      confirm.textContent=sandbox?'Confirm test slot':'Confirm booking'
      $('reselect').textContent='Change time'
      $('propose').hidden=true
      return
    }
    const id=version
    const payload={sector,ref,start:slot,approved:true}
    if(!sandbox)Object.assign(payload,{name:$('guestName').value,email:$('guestEmail').value})
    confirm.disabled=true
    $('reselect').hidden=true
    feedback.textContent='Checking this time again…'
    try{
      const data=await post(sandbox?'reserve':'calendar/reserve',payload)
      if(id!==version)return
      if(data.start!==slot||data.ref!==ref||data.industry!==sector||data.practice!==sandbox)throw Error()
      stage='done'
      $('calendarTitle').textContent=sandbox?'Practice slot reserved':'Time reserved'
      feedback.textContent='Reference '+ref.slice(0,10)+(sandbox?' · Local simulation only.':' · Saved in the local Elnova calendar. No email was sent.')
      confirm.textContent='Done'
      if(!sandbox){
        const stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
        const file=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Elnova AI//Consultations//EN','BEGIN:VEVENT','UID:'+ref+'@elnovaai.com','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(new Date(slot)),'DTEND:'+stamp(new Date(Date.parse(slot)+1800000)),'SUMMARY:Elnova AI consultation','END:VEVENT','END:VCALENDAR',''].join('\r\n')
        const link=document.createElement('a')
        link.href=URL.createObjectURL(new Blob([file],{type:'text/calendar'}))
        link.download='Elnova-call.ics'
        link.textContent='Add to my calendar ↓'
        receipt.append(link)
      }
    }catch(error){
      if(id!==version)return
      if(error.message==='409'){
        confirm.textContent='Unavailable'
        feedback.textContent='That time is no longer open. Choose another.'
        $('reselect').hidden=false
        stage='conflict'
      }else{
        feedback.textContent='Could not verify the reservation. Retry the same request to check it before choosing another.'
        confirm.textContent='Check again'
      }
    }finally{if(id===version)confirm.disabled=stage==='conflict'}
  }
  calendar.onclose=()=>{
    version++
    const link=receipt.querySelector('a')
    if(link)URL.revokeObjectURL(link.href)
    receipt.replaceChildren()
    $('guestEmail').value=$('guestName').value=''
  }
  $('practice').onclick=()=>schedule(industry.value)
  if($('trySlots'))$('trySlots').onclick=()=>schedule(selected())
  const consult=$('consult')
  let check=0
  consult.addEventListener('consultation',async()=>{
    const id=++check
    const hint=$('availability')
    $('openTimes').hidden=true
    delete consult.dataset.slots
    hint.textContent=''
    if(consult.dataset.plan)return
    hint.textContent='Suggest a time or leave it open. We’ll need to confirm availability.'
    try{
      const {times}=await post('calendar/times',{})
      if(check!==id || !consult.open)return
      if(times.length){
        consult.dataset.slots='open'
        $('openTimes').hidden=false
        hint.textContent='Reserve an open local time or send an enquiry.'
      }else hint.textContent='Suggest a time or leave it open. We’ll need to confirm availability.'
    }catch{
      if(check===id)hint.textContent='Suggest a time or leave it open. We’ll need to confirm availability.'
    }
  })
  $('openTimes').onclick=()=>schedule($('business').value,false)

  const room=$('environment')
  if(room){
    const choices=room.querySelectorAll('div button')
    const name=room.dataset.room
    const info={
      'real-estate':['Open-plan living with room for a family dining table.','A separate study for calls, with a view into the courtyard.','A tree-lined entrance leads from the garden to the lobby.'],
      hospitality:['Room 206 · A 2 pm checkout needs a housekeeping check and duty manager approval.','Room 205 · The concierge needs to verify bag count and collection time.'],
    }
    choices.forEach((b,i)=>b.onclick=()=>{
      if(name==='medical')return // The diary owns callback state and messaging.
      choices.forEach(c=>c.setAttribute('aria-pressed',c===b))
      $('placeNote').textContent=info[name][i]
      if(name==='real-estate'){
        $('place').textContent=['The living room','The study','The garden'][i]
        room.querySelector('img').src='/showroom/'+i+'.webp'
      }
      if(name==='hospitality'){
        room.querySelector('h2').textContent=i?'Room 205':'Room 206'
        room.querySelector('img').src='/showroom/'+(i===0?5:3)+'.webp'
      }
    })


    room.querySelector('.askScene').onclick=()=>{
      open()
      const index=Array.from(choices).findIndex(b=>b.getAttribute('aria-pressed')==='true')
      question.value=index<0 ? examples[name] : {
        'real-estate':'Could I arrange a viewing of this property?',
        hospitality:index===0?'Can a guest check out late?':'What happens to guest requests for luggage storage?',
        medical:'How would reception handle a callback at a clinic?'
      }[name]
    }
  }
})()
