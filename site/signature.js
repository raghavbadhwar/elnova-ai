// Leave the original three-step examples usable if scripting is unavailable.
(() => {
  const wave='M-15 0h4l3 -9 4 19 5 -24 5 23 3 -9h6'
  const page='M-9 -13h13l6 6v20h-19zM4 -13v7h6M-4 0h9M-4 6h6'
  const text='M-12 -8h24M-12 0h16M-12 8h21'
  const chat='M-13 -11h26v18h-16l-7 6v-6h-3zM-7 -2h14'
  const calendar='M-12 -12h24v24h-24zM-12 -5h24M-6 -15v6M6 -15v6M-6 2l4 4 7 -7'
  const route='M-14 0h8q6 0 6 -6t6 -6h8M-6 0q6 0 6 6t6 6h8'
  const check='M-11 0l7 8 16 -17'
  const book='M0 -8l-12 -4v20l12 4 12 -4v-20l-12 4v20'
  const shield='M0 -14l12 5v8q0 8 -12 15 -12 -7 -12 -15v-8zM-5 0l4 4 7 -8'
  const examples=[
    [
      [wave,'Listen','A buyer calls about the two-bedroom apartment after the sales office closes.'],
      [text,'Transcribe','“I’m calling about the apartment on Park Road. Can I see it tomorrow around eleven?”'],
      [chat,'Identify','The buyer wants a viewing. The receptionist asks which number the agent should call back.'],
      [calendar,'Check','Park Road · Tomorrow, 11 am. The agent’s diary is clear. Seller access still needs confirmation.'],
      [check,'Confirm','The agent checks access with the seller, approves the visit and sends the buyer a confirmation.']
    ],
    [
      [page,'Capture','Palm House receives invoice L–104 from North Linen for 24 linen sets.'],
      [text,'Extract','24 sets × ₹800 = ₹19,200. The invoice has no purchase order number.'],
      [route,'Match','The buyer checks the supplier and delivery note, then confirms PO 217 for 24 sets.'],
      [shield,'Review','Finance checks the quantity, rate and purchase order reference before approving the invoice.'],
      [check,'Record','Finance approves ₹19,200. The ledger records L–104 against PO 217 once.']
    ],
    [
      [book,'Sources','The practice provides its reception guide and appointment policy. The assistant uses these approved sources.'],
      [route,'Connect','Both documents link appointment changes to the same caller identity check.'],
      [chat,'Ask','“Can we move an appointment before verifying the caller?” The assistant finds the relevant rule in the reception guide.'],
      [shield,'Verify','Reception checks the cited rule and attempts to verify the caller. The caller cannot complete the check.'],
      [check,'Decide','Reception keeps the original slot and arranges a callback using the number already on file.']
    ]
  ]
  const branches=[
    {
      label:'Incoming enquiry',options:['Book a viewing','Change a visit'],
      record:['Park Road · 11 am','Existing visit · 11 am'],
      alternate:[
        'The buyer calls again. Their train is delayed and they need a later time.',
        '“I’m due at Park Road at eleven. Could I come at three instead?”',
        'The receptionist identifies an existing visit. The original time stays reserved.',
        'The seller has yet to confirm access at 3 pm. The agent receives a callback request.',
        'The original visit stays in the diary. The agent will call before changing it.'
      ]
    },
    {
      label:'Delivered quantity',options:['24 sets · full delivery','20 sets · short delivery'],
      record:['L–104 · ₹19,200','L–104 · ₹3,200 disputed'],
      alternate:[
        'Palm House receives invoice L–104 for 24 sets. The delivery note lists only 20.',
        'The invoice shows ₹19,200. At ₹800 per set, only ₹16,000 of linen arrived.',
        'PO 217 covers 24 sets. Four are missing, so the buyer receives the delivery note and invoice.',
        'Finance places the invoice on hold and asks the supplier for a correction.',
        'L–104 remains open. The ledger shows no payment while the ₹3,200 difference is unresolved.'
      ]
    },
    {
      label:'Ask the assistant',options:['Can an unverified caller move a visit?','Can a relative view patient notes?'],
      record:['Reception guide · §2','Access policy · §4'],
      alternate:[
        'The practice provides its access policy. The assistant can search the rules without opening a patient record.',
        'The access policy directs staff to the practice manager for third-party requests.',
        '“Can I read my mother’s notes?” The assistant retrieves §4, which requires a staff review.',
        'The practice manager must check identity and authority. The assistant cannot confirm a patient record exists.',
        'The caller receives the practice’s contact procedure. No patient information is shared.'
      ]
    }
  ]
  // All evidence comes from the fictional examples. Keep a branch's original
  // request visible while visitors step through the decision.
  function phone(i,alt){
    const status=['Incoming call','Transcribing','Viewing request','Access pending',alt?'Original time held':'Visit confirmed'][i]
    const reply=alt?'I’ll keep eleven reserved while the agent checks three.':'I’ll ask the agent to confirm access with the seller.'
    return `<div class="proofTop"><strong>Park Road</strong><span>${status}</span></div>
      <div class="proofVoice" aria-hidden="true">${Array.from({length:46},(_,n)=>
        '<i style="height:'+Math.round(4+21*Math.abs(Math.sin(n*.67)*Math.cos(n*1.13)))+'px"></i>').join('')}</div>
      <div class="proofTiming"><span>00:00</span><span>Call excerpt · 00:14</span></div>
      <details><summary>Read call transcript</summary>
        <div class="proofDialogue"><div><b>Buyer</b>${alt?branches[0].alternate[1]:examples[0][1][2]}</div>
        <div><b>Receptionist</b>${reply}</div></div>
      </details>`
  }
  function linen(i,alt){
    const delivered=alt?20:24
    const amount=n=>'₹'+n.toLocaleString('en-IN')
    const status=['Received','Fields extracted',alt?'4 sets missing':'Matched',alt?'On hold':'Awaiting approval',alt?'Correction needed':'Approved'][i]
    return `<div class="proofTop"><strong>North Linen · L–104</strong><span>${status}</span></div>
      <div class="proofLine"><span>Invoiced</span><span>24 × ₹800</span><strong>₹19,200</strong></div>
      <div class="proofLine"><span>Received</span><span>${delivered} × ₹800</span><strong>${amount(delivered*800)}</strong></div>
      <div class="proofLine" data-mismatch="${alt}"><span>Difference</span><span>${24-delivered} sets</span><strong>${amount((24-delivered)*800)}</strong></div>
      <details><summary>Check against the purchase order</summary>
        <div>PO 217 · Palm House ordered 24 sets at ₹800 each. ${alt?'Only 20 were signed for. Finance needs a corrected invoice or proof of the remaining delivery.':'The goods receipt covers all 24 sets. The buyer confirms the missing order reference before approval.'}</div>
      </details>`
  }
  function policy(i,alt){
    const status=['Approved source','Rule linked','Rule found','Staff review',alt?'Access withheld':'Visit held'][i]
    const rule=alt?'Refer requests from relatives to the practice manager. Do not confirm whether a record exists.':'Verify the caller before changing an appointment. If verification fails, leave the original appointment in place.'
    return `<div class="proofTop"><strong>${branches[2].record[+alt]}</strong><span>${status}</span></div>
      <blockquote>${rule}</blockquote>
      <details><summary>Inspect the supporting procedure</summary><div>${alt?'Access policy · §4.1 — The practice manager checks identity and authority through the approved channel. The assistant has no access to patient notes.':'Appointment policy · §3 — Reception arranges a callback using the number on file. Only a verified request can release the original slot.'}</div></details>`
  }
  document.querySelectorAll('.walk').forEach((box,k)=>{
    const steps=examples[k]
    const branch=branches[k]
    const choice=document.createElement('label')
    choice.className='caseChoice'
    const select=document.createElement('select')
    for(const title of branch.options)select.add(new Option(title,title))
    choice.append(branch.label,select)
    const record=document.createElement('small')
    record.className='caseRecord'
    box.querySelector('h3').before(record)
    box.querySelector('h3').textContent=['Handle a viewing call','Check a supplier invoice','Look up a practice policy'][k]
    box.querySelector('h3').after(choice)
    const group=box.querySelector('[role=group]')
    group.setAttribute('aria-label',box.querySelector('h3').textContent)
    const proof=document.createElement('div')
    proof.className='caseProof'
    group.after(proof)
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','0 0 370 72')
    svg.setAttribute('aria-hidden','true')
    svg.classList.add('walkVisual')
    svg.innerHTML='<path d="M38 36H333" stroke="currentColor" opacity=".22"/><path class="track" d="M38 36H333" stroke="currentColor" stroke-width="2"/>'+
      steps.map(([d],i)=>'<g transform="translate('+(38+i*73.75)+' 36)"><rect x="-24" y="-24" width="48" height="48" rx="12" fill="white" stroke="currentColor"/><path d="'+d+'" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>').join('')
    choice.after(svg)
    const nodes=svg.querySelectorAll('g')
    function show(i){
      nodes.forEach((node,j)=>{
        node.classList.toggle('isStep',i===j)
        controls[j].setAttribute('aria-pressed',i===j)
      })
      box.style.setProperty('--walk-step',i/2)
      const expanded=proof.querySelector('details')?.open
      proof.innerHTML=[phone,linen,policy][k](i,select.selectedIndex===1)
      proof.querySelector('details').open=!!expanded
      proof.style.setProperty('--progress', (i+1)*20+'%')
      box.querySelector('p').textContent=controls[i].dataset.copy
    }
    const controls=steps.map(([,label,copy],i)=>{
      const button=document.createElement('button')
      button.type='button'
      button.textContent=label
      button.dataset.copy=copy
      button.onclick=()=>show(i)
      button.onkeydown=e=>{
        if(!['ArrowRight','ArrowLeft'].includes(e.key))return
        e.preventDefault()
        const next=(i+(e.key==='ArrowRight'?1:-1)+steps.length)%steps.length
        controls[next].focus()
        show(next)
      }
      nodes[i].onclick=()=>button.click()
      return button
    })
    let origin=null
    box.addEventListener('touchstart',e=>{
      if(!e.target.closest('.walkVisual,.caseProof,[role=group]')){origin=null;return}
      origin=e.touches.length===1?e.touches[0]:null
    },{passive:true})
    box.addEventListener('touchend',e=>{
      if(!origin || e.touches.length)return
      const point=e.changedTouches[0], dx=point.clientX-origin.clientX
      if(Math.abs(dx)<45 || Math.abs(point.clientY-origin.clientY)>30)return
      const index=controls.findIndex(b=>b.getAttribute('aria-pressed')==='true')
      controls[index-Math.sign(dx)]?.click()
    },{passive:true})
    group.replaceChildren(...controls)
    function changeExample(){
      record.textContent=branch.record[select.selectedIndex]
      controls.forEach((button,i)=>{
        button.dataset.copy=select.selectedIndex?branch.alternate[i]:steps[i][2]
      })
      show(0)
    }
    select.onchange=changeExample
    changeExample()
  })
  const pitch=document.querySelector('.pitch')
  if(!pitch)return
  let last=pitch.querySelector('h1').innerText
  document.addEventListener('scenario',()=>{
    const heading=pitch.querySelector('h1')
    if(last===heading.innerText)return
    last=heading.innerText
    if(document.documentElement.dataset.motion!=='running')return
    for(const element of [heading,pitch.querySelector('p')]){
      element.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.22,.7,.28,1)'})
    }
  })
})()
