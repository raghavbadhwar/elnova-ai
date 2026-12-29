// The document order remains readable with all enhancements turned off.
const checklist = document.querySelector('.rehearse + fieldset')
if (checklist) {
  checklist.onchange = () => {
    const count = checklist.querySelectorAll(':checked').length
    checklist.querySelector('output').textContent = count === 3
      ? 'Checks complete. Ask the owner before retrying.'
      : count+' of 3 checks complete'
  }
}

const article = document.querySelector('article')
if (article) {
  const line = document.createElement('div')
  line.className = 'readLine'
  const mast = document.querySelector('header')
  mast.append(line)
  const chapters = [...article.querySelectorAll('.chapters a')]
  const headings = chapters.map(a=>document.getElementById(a.hash.slice(1)))
  let scheduled = false
  function updateReading() {
    const limit = mast.offsetHeight+30
    const box = article.getBoundingClientRect()
    const progress = (mast.offsetHeight-box.top)/Math.max(1,box.height-innerHeight+mast.offsetHeight)
    line.style.transform = 'scaleX('+Math.min(1,Math.max(0,progress))+')'
    let active = -1
    headings.forEach((heading,i) => {
      if(heading.getBoundingClientRect().top <= limit) active=i
    })
    chapters.forEach((link,i)=>{
      if(i===active) link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    })
    scheduled=false
  }
  function queueReading() {
    if(!scheduled) requestAnimationFrame(updateReading)
    scheduled=true
  }
  addEventListener('scroll',queueReading,{passive:true})
  addEventListener('resize',queueReading)
  updateReading()
}

const experiment = document.querySelector('.case')
if (experiment) {
  const details = experiment.querySelector('details')
  const follow = details.querySelector('.follow')
  if (follow) {
    const trigger = follow.querySelector('button')
    const result = follow.querySelector('#result')
    const label = trigger.textContent
    function inspect(open) {
      trigger.setAttribute('aria-expanded',String(open))
      trigger.textContent = open ? 'Replay exception ↺' : label
      result.hidden = !open
      experiment.classList.toggle('inspected', open)
      if (open && result.getBoundingClientRect().bottom > innerHeight) {
        follow.scrollIntoView({block:'nearest'})
      }
    }
    trigger.onclick = () => inspect(result.hidden)
    details.ontoggle = () => inspect(false)
    follow.hidden = false
  }
  if (checklist) {
    const marks = experiment.querySelectorAll('.checks i')
    checklist.addEventListener('change', () => {
      checklist.querySelectorAll('input').forEach((input,k) => marks[k].classList.toggle('done',input.checked))
    })
  }
}

// A package link can come from the current page, another page or browser history.
if (document.querySelector('.packages')) {
  function openPackage() {
    const summary = document.getElementById(location.hash.slice(1))
    if (!summary?.matches('.package > summary')) return
    summary.parentElement.open = true
    summary.focus({preventScroll:true})
    summary.scrollIntoView({block:'start',behavior:'instant'})
  }
  addEventListener('hashchange',openPackage)
  document.querySelector('#catalog').addEventListener('click',event=>{
    const link = event.target.closest('a')
    if (link && link.href === location.href) openPackage()
  })
  openPackage()
}
