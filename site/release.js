(() => {
  for(const panel of document.querySelectorAll('.walk')){
    const buttons=[...panel.querySelectorAll('button')]
    buttons.forEach((button,i)=>button.onclick=()=>{
      buttons.forEach(item=>item.setAttribute('aria-pressed',item===button))
      panel.querySelector('p').textContent=button.dataset.copy
      panel.closest('section').style.setProperty('--walk-step',i)
    })
  }
  for(const button of document.querySelectorAll('[data-sheet]')){
    button.onclick=()=>{
      const columns=button.dataset.sheet.split('|')
      const data=columns.join(',')+'\r\n'+(','.repeat(columns.length-1)+'\r\n').repeat(10)
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}))
      a.download='Elnova-'+location.pathname.split('/')[2]+'.csv'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),10000)
    }
  }
  const area=document.getElementById('careerArea')
  if(area){
    function draft(){
      const subject='Elnova careers – '+area.value
      const body='Hello Elnova,\n\nI’m interested in '+area.value+'.\n\nOne project I worked on\n\nWhat I learned\n\nPortfolio link (optional)\n\nMy name\n'
      document.getElementById('careerEmail').href='mailto:elnova@elnovaai.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
    }
    area.addEventListener('change',draft)
    draft()
  }
})()
