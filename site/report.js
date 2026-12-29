window.elnovaPDF=function(pages){
    // The streams are ASCII, so character offsets equal PDF byte offsets.
    const objects=[
      '<< /Type /Catalog /Pages 2 0 R >>',
      `<< /Type /Pages /Kids [${pages.map((_,i)=>(6+2*i)+' 0 R').join(' ')}] /Count ${pages.length} >>`,
      ...['Helvetica','Helvetica-Bold','Times-Italic'].map(font=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+font+' >>')
    ]
    for(const commands of pages){
      const stream=commands.join('\n')+'\n'
      objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /Body 3 0 R /Bold 4 0 R /Title 5 0 R >> >> /Contents ${objects.length+2} 0 R >>`,
        `<< /Length ${stream.length} >>\nstream\n${stream}endstream`)
    }
    let pdf='%PDF-1.4\n'
    const offsets=objects.map((object,i)=>{
      const offset=String(pdf.length).padStart(10,'0')
      pdf+=`${i+1} 0 obj\n${object}\nendobj\n`
      return offset+' 00000 n \n'
    })
    const xref=pdf.length,size=objects.length+1
    pdf+=`xref\n0 ${size}\n0000000000 65535 f \n${offsets.join('')}trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
    return new Blob([pdf],{type:'application/pdf'})
}

// All report inputs are read from the displayed assessment. Nothing leaves the browser.
;(() => {
  const get=id=>document.getElementById(id)
  const value=id=>get(id).textContent.trim()
  const button=get('rvPDF')
  if(!button)return
  const clean=s=>s.replace(/[–—]/g,'-').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/×/g,'x').replace(/÷/g,'/').replace(/·/g,' / ').replace(/[^ -~]/g,' ')
  const ctx=document.createElement('canvas').getContext('2d')
  const ink='.065 .09 .15',grey='.26 .31 .4',paper='.94 .96 .99'
  let reference
  new MutationObserver(()=>reference=null).observe(get('rvHeading'),{childList:true})
  button.onclick=()=>{
    reference ||= 'ER-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(16).toUpperCase().padStart(8,'0')
    const accent=({'hospitality':'0 .38 .36','medical':'.36 .24 .64'})[get('rvSector').value]||'.14 .27 .71'
    const pages=[]
    let page
    function text(x,y,s,size=12,font='Body',colour=ink){
      const t=clean(s).replace(/[()\\]/g,'\\$&')
      page.push(`BT ${colour} rg /${font} ${size} Tf ${x} ${842-y} Td (${t}) Tj ET`)
    }
    function para(y,s,size=12,x=46,width=502){
      ctx.font=size+'px Arial'
      let line=''
      for(const word of clean(s).split(/ +/)){
        if(ctx.measureText(line+' '+word).width>width){
          text(x,y,line,size,'Body',grey)
          y+=size*1.4
          line=''
        }
        line+=(line?' ':'')+word
      }
      text(x,y,line,size,'Body',grey)
      return y+size*1.4
    }
    function rect(x,y,w,h,c=paper){page.push(`${c} rg ${x} ${842-y-h} ${w} ${h} re f`)}
    function begin(){
      page=[]
      pages.push(page)
      text(46,54,'Elnova AI',20,'Bold')
      text(324,52,'PRELIMINARY     /     '+new Date().toLocaleDateString('en-CA',{year:'numeric',month:'2-digit',day:'2-digit'})+'     /     '+reference,9,'Bold',accent)
      rect(46,72,502,1,accent)
      rect(46,772,502,1)
      text(46,799,'Free AI Opportunity Review     /     elnova@elnovaai.com',10,'Body',grey)
      text(493,799,'0'+pages.length+'   /   02',10,'Bold',accent)
    }
    begin()
    text(46,116,'01    /    YOUR OPPORTUNITY',10,'Bold',accent)
    text(46,167,value('rvHeading'),value('rvHeading').length>25?26:34,'Title')
    para(199,value('rvContext'))
    rect(46,253,502,122)
    text(65,297,value('rvRange')||'Measure first',28,'Bold',accent)
    para(329,value('rvRange')?value('rvResult'):value('rvFriction'),12,65,450)
    text(46,418,'02    /    MONTHLY IMPACT',10,'Bold',accent)
    const rows=[...get('rvBars').children]
    rows.forEach((r,i)=>{
      const y=450+39*i
      text(46,y,r.firstChild.textContent,11)
      rect(181,y-10,273,10)
      rect(181,y-10,273*parseFloat(r.querySelector('span').style.getPropertyValue('--saved'))/100,10,accent)
      text(469,y,r.lastChild.textContent,11,'Bold')
    })
    let y=para(rows.length?570:457,value('rvFormula'))
    y=para(y+14,value('rvSource'),11)
    para(Math.max(y+26,695),'These projections depend on workload and eligibility assumptions. Compare observed savings with setup, training and running costs before deciding whether to invest.',11)
    begin()
    text(46,119,'From request to staff decision',29,'Title')
    rect(48,166,489,2,accent)
    ;[value('rvTool'),'AI prepares',value('rvReviewer')].forEach((s,i)=>{
      const x=46+173*i
      rect(x,145,156,54)
      para(166,s,11,x+10,135)
    })
    y=237
    for(const [label,id] of [['03    /    WHERE WORK STALLS','rvFriction'],['04    /    PROPOSED WORKFLOW','rvAction'],['05    /    STAFF APPROVAL','rvDecision'],['06    /    SUCCESS MEASURE','rvMeasure'],['07    /    FIRST PILOT','rvNext']]){
      text(46,y,label,10,'Bold',accent)
      y=para(y+22,value(id))+21
    }
    text(46,687,'Before connecting a live system',15,'Bold')
    para(710,'Confirm permissions, identify who can reverse changes and agree how to handle exceptions. Request an expert review for a written recommendation. This automated report has not been checked by a consultant.',11)
    const a=document.createElement('a')
    a.href=URL.createObjectURL(window.elnovaPDF(pages))
    a.download='Elnova-'+reference+'.pdf'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    window.trackElnova?.('pdf',get('rvSector').value)
  }
})()
