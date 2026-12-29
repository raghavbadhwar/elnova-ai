// Parametric companions to collection.py. Render only the visible artwork.
(() => {
  if (!window.IntersectionObserver || !window.ResizeObserver || navigator.connection?.saveData) return
  const {PI,sin,cos}=Math
  const colours=['#2c51be','#137c76','#6b51aa']
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const jobs=new Map(), visible=new Set()
  let frame=0, previous=0
  const square=x=>x/(Math.abs(x)**.58+.00001)
  const plate=Array.from({length:85},(_,i)=>[105*square(cos(i*PI/42)),105*square(sin(i*PI/42))])

  function dot(c,x,y,r){
    c.beginPath()
    c.arc(x,y,r,0,2*PI)
    c.fillStyle=c.strokeStyle
    c.fill()
    c.strokeStyle='#fff'
    c.lineWidth=1.7
    c.stroke()
  }
  // Fold the three service motifs into their workflow on hover or keyboard focus.
  function family(c,k,time,progress,elapsed){
    c.save()
    c.translate(210,96)
    c.scale(1-.18*progress,1-.60*progress)
    c.translate(-210,-96)
    c.globalAlpha=1-.85*progress
    c.strokeStyle=colours[k]
    c.lineWidth=1.05
    const count=36
    for(let i=0;i<count;i++){
      const u=i/(count-1)
      c.globalAlpha=(.4+.44*sin(PI*u))*(1-.88*progress)
      c.beginPath()
      if(k===0){
        for(let j=0;j<=100;j++){
          const t=j/100
          c.lineTo(460*t-20,96+sin(3*PI*t+.8+u*3.5-time)*sin(PI*t)**2*(66+10*sin(time*2))+(u-.5)*12)
        }
      }else if(k===1){
        for(let j=0;j<=120;j++){
          const a=j*PI/60
          c.lineTo(210+(149+30*u)*cos(a)+12*sin(u*PI),96+(47+22*u)*sin(2*a)+(u-.5)*54*cos(a)+9*sin(time+a))
        }
      }else{
        const a=(u-.5)*(1.2+.52*sin(time))+.18*sin(time*.73)
        const h=96+(82+10*cos(time*1.2))*(u-.5)
        const x=cos(a),y=sin(a)
        for(const [p,q] of plate)c.lineTo(210+p*x-q*y,h+.32*(p*y+q*x))
      }
      c.stroke()
    }
    c.globalAlpha=1
    if(k===1){
      c.globalAlpha=1-progress
      const t=time*.92
      dot(c,222+164*cos(t),96+58*sin(2*t)+9*sin(time+t),5.8)
    }
    c.restore()
    if(progress<=0)return
    c.globalAlpha=progress
    c.strokeStyle=colours[k]
    c.lineWidth=1.5
    c.beginPath()
    c.moveTo(62,86)
    c.lineTo(358,86)
    c.stroke()
    const captions=[
      ['Incoming call','Live transcript','Viewing enquiry','Booking details','Agent confirmation'],
      ['Supplier invoice','Line items','Purchase order','Finance approval','Ledger entry'],
      ['Approved sources','Linked policies','Practice assistant','Staff verification','Decision recorded']
    ][k]
    const stage=Math.floor(elapsed*.8)%captions.length
    c.textAlign='center'
    c.font='500 17px Geist, sans-serif'
    for(let i=0;i<captions.length;i++){
      const x=62+74*i,active=i===stage
      c.fillStyle=active?colours[k]:'#fff'
      c.beginPath()
      c.arc(x,86,active?25:19,0,2*PI)
      c.fill()
      c.stroke()
      c.fillStyle=active?'white':colours[k]
      c.fillText('0'+(i+1),x,92)
    }
    c.fillStyle='#232c41'
    c.font='500 21px Geist, sans-serif'
    c.fillText(captions[stage],210,148)
  }

  function directory(c,k,time){
    c.strokeStyle=colours[k]
    if(k===0){
      // The headset transmits a pair of expanding wavefronts.
      for(let i=0;i<2;i++){
        const t=(time*.52+i*.5)%1
        c.globalAlpha=.65*(1-t)
        c.lineWidth=3
        for(const angle of [0,PI]){
          c.beginPath()
          c.arc(300,185,192+92*t,angle-.38,angle+.38)
          c.stroke()
        }
      }
    }else if(k===1){
      c.translate(300,175)
      c.rotate(PI/30)
      const t=(time*.28)%1
      c.globalAlpha=sin(PI*t)
      c.lineWidth=3
      c.strokeRect(-68,-91+180*t,143,1)
    }else{
      for(const [i,[x,y]] of [[104,0],[54,28],[0,52],[-54,28]].entries()){
        const t=(time*.44+i*.25)%1
        c.strokeStyle=colours[k]
        dot(c,300+x*cos(t*2*PI),132+y*cos(t*2*PI),5)
      }
    }
  }
  function diagram(c,stage,time){
    c.strokeStyle='#3655b4'
    for(let i=0;i<18;i++){
      const wave=stage*1.7+i*.16+sin(time)*.5
      c.globalAlpha=.28
      c.beginPath()
      c.moveTo(0,96)
      c.bezierCurveTo(128,96+88*sin(wave),274,96-87*sin(wave+.7),420,96)
      c.stroke()
    }
    c.globalAlpha=1
    const x=stage===0?92:stage===1?210:328
    dot(c,x+22*sin(time*1.6),96,6)
  }

  function update(){
    cancelAnimationFrame(frame)
    frame=0
    const enabled=!reduced.matches && document.documentElement.dataset.motion!=='paused'
    for(const canvas of jobs.keys()){
      canvas.hidden=!enabled
      canvas.parentElement.classList.toggle('hasInk',enabled)
    }
    if(enabled && !document.hidden && visible.size)frame=requestAnimationFrame(paint)
  }
  function paint(now){
    frame=requestAnimationFrame(paint)
    if(now-previous<32)return
    const dt=Math.min(64,now-previous)/1000
    previous=now
    for(const canvas of visible){
      const job=jobs.get(canvas)
      const {c,draw,wide}=job
      const w=wide?600:420,h=wide?380:192
      const scale=Math.min(canvas.width/w,canvas.height/h)
      c.setTransform(1,0,0,1,0,0)
      c.clearRect(0,0,canvas.width,canvas.height)
      c.save()
      c.translate(canvas.width/2,canvas.height/2)
      c.scale(scale,scale)
      c.translate(-w/2,-h/2)
      job.time+=dt
      draw(c,job.time)
      c.restore()
    }
  }
  const visibility=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting)visible.add(target)
      else visible.delete(target)
    }
    update()
  })
  const size=new ResizeObserver(entries=>{
    for(const {target,contentRect} of entries){
      const d=Math.min(devicePixelRatio,2)
      target.width=Math.round(contentRect.width*d)
      target.height=Math.round(contentRect.height*d)
    }
  })
  function attach(host,draw,wide=false){
    const canvas=document.createElement('canvas')
    const c=canvas.getContext('2d')
    if(!c)return
    canvas.className='serviceInk'
    canvas.setAttribute('aria-hidden','true')
    host.append(canvas)
    jobs.set(canvas,{c,draw,wide,time:0})
    visibility.observe(canvas)
    size.observe(canvas)
  }
  for(const img of document.querySelectorAll('.pathArt img,.offerTop img')){
    const match=img.src.match(/family-([012])\.svg/)
    if(!match)continue
    const card=img.closest('.pathCard')
    let active=false,progress=0,previousTime=0,elapsed=0
    if(card){
      card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')active=true})
      card.addEventListener('pointerleave',()=>active=false)
      card.addEventListener('focus',()=>active=card.matches(':focus-visible'))
      card.addEventListener('blur',()=>active=false)
    }
    attach(img.parentElement,(c,t)=>{
      const delta=t-previousTime
      const step=Math.min(.2,delta*1.25)
      elapsed=active?elapsed+delta:0
      previousTime=t
      progress=Math.max(0,Math.min(1,progress+(active?step:-step)))
      family(c,+match[1],t,progress*progress*(3-2*progress),elapsed)
    })
  }
  for(const img of document.querySelectorAll('img.serviceArt')){
    const host=document.createElement('div')
    host.className='serviceFrame'
    img.before(host)
    host.append(img)
    const k=Number(img.closest('section').id.slice(-1))
    attach(host,(c,t)=>directory(c,k,t),true)
  }
  const art=document.querySelector('.traceArt')
  if(art)attach(art,(c,t)=>diagram(c,Number(art.parentElement.style.getPropertyValue('--node')),t))
  reduced.addEventListener('change',update)
  document.addEventListener('elnova-motion',update)
  document.addEventListener('visibilitychange',update)
  update()
})()
