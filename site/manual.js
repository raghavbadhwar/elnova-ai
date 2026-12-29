const header = document.querySelector('header')
const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')
for (const [i,market] of [...nav.querySelectorAll('#catalog .market')].entries()) {
  const links=market.querySelector('.offerLinks')
  const button=document.createElement('button')
  links.id='marketLinks'+i
  button.className='showMarket'
  button.setAttribute('aria-label',market.querySelector('.industryLink').textContent.replace('↗','').trim()+' options')
  button.setAttribute('aria-controls',links.id)
  button.setAttribute('aria-expanded','false')
  button.onclick=()=>{
    const open=button.getAttribute('aria-expanded')==='true'
    nav.querySelectorAll('.showMarket').forEach(b=>b.setAttribute('aria-expanded',String(b===button&&!open)))
  }
  links.before(button)
}
const disclosures = [...nav.querySelectorAll(':scope > button[aria-controls]')]
function expandOnly(active) {
  for (const button of disclosures) {
    const visible = button === active
    button.setAttribute('aria-expanded', String(visible))
    document.getElementById(button.getAttribute('aria-controls')).hidden = !visible
  }
}
for (const button of disclosures) {
  button.onclick=()=>expandOnly(button.getAttribute('aria-expanded') === 'true' ? null : button)
}
function toggle(open) {
  expandOnly(null)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  header.classList.toggle('open', open)
}
menu.onclick = () => toggle(!header.classList.contains('open'))
nav.addEventListener('click',e=>{
  if (e.target.closest('a, .finder')) toggle(false)
})
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  const active=disclosures.find(b=>b.getAttribute('aria-expanded')==='true')
  if (active) {
    expandOnly(null)
    active.focus()
  } else if (header.classList.contains('open')) {
    toggle(false)
    menu.focus()
  }
})
for (const event of ['focusin','click']) {
  document.addEventListener(event, e => {
    if (!menu.contains(e.target) && !nav.contains(e.target)) toggle(false)
    else if (event==='focusin' && !e.target.closest('[aria-controls],.flyout,#catalog')) expandOnly(null)
  })
}
matchMedia('(min-width: 1001px)').addEventListener('change', () => toggle(false))

// Enhance the static examples as an accessible tab set.
for (const exhibit of document.querySelectorAll('.exhibit')) {
  const list = exhibit.querySelector('.ex-choices')
  if (!list) continue
  const tabs = [...list.querySelectorAll('button')]
  const vertical = exhibit.id === 'audit-example'
  list.setAttribute('role', 'tablist')
  if (vertical) list.setAttribute('aria-orientation','vertical')
  function choose(active) {
    tabs.forEach((tab, i) => {
      tab.tabIndex = active === i ? 0 : -1
      tab.setAttribute('aria-selected', String(active === i))
      document.getElementById(tab.getAttribute('aria-controls')).hidden = active !== i
    })
  }
  tabs.forEach((tab, i) => {
    const panel = document.getElementById(tab.getAttribute('aria-controls'))
    tab.setAttribute('role','tab')
    panel.setAttribute('role','tabpanel')
    panel.setAttribute('aria-labelledby', tab.id)
    panel.tabIndex = 0
    tab.onclick = () => choose(i)
    tab.onkeydown = event => {
      const keys = vertical ? ['ArrowUp','ArrowDown'] : ['ArrowLeft','ArrowRight']
      const next = {Home:0, End:tabs.length-1, [keys[0]]:(i+tabs.length-1)%tabs.length, [keys[1]]:(i+1)%tabs.length}[event.key]
      if (next === undefined) return
      event.preventDefault()
      choose(next)
      tabs[next].focus()
    }
  })
  choose(0)
  list.hidden = false
}
const filters = document.querySelector('.filters')
if (filters) {
  const choices = [...filters.querySelectorAll('button')]
  const sections = [...document.querySelectorAll('.roster section')]
  function filter(index) {
    filters.parentElement.classList.toggle('focusedGroup',index>0)
    choices.forEach((b,i) => b.setAttribute('aria-pressed',String(index===i)))
    sections.forEach((section,i) => section.hidden = index!==0 && i!==index-1)
    const count = document.querySelectorAll('.roster section:not([hidden]) .serviceLink').length
    document.getElementById('serviceCount').textContent = count===1?'1 service':count+' services'
  }
  choices.forEach((button,i) => button.onclick = () => {
    filter(i)
    history.replaceState(null,'', i ? '#'+sections[i-1].id : '#directory')
  })
  filters.hidden = false
  const directory=filters.parentElement
  const expand=document.getElementById('allServices')
  expand.onclick=()=>{location.hash='directory'}
  function selectFromLink(){
    const index=sections.findIndex(section=>'#'+section.id===location.hash)
    const open=location.hash==='#directory'||index>=0
    directory.classList.toggle('folded',!open)
    expand.hidden=open
    if(!location.hash || open)filter(index+1)
    else if(!choices.some(button=>button.getAttribute('aria-pressed')==='true'))filter(0)
    // Align the native fragment target with the filter bar, including wrapped mobile filters.
    if(index>=0){
      const target=sections[index]
      target.style.scrollMarginTop=target.getBoundingClientRect().top-directory.getBoundingClientRect().top+'px'
    }
    if(open) directory.scrollIntoView({behavior:'instant'})
  }
  addEventListener('hashchange',selectFromLink)
  document.addEventListener('click',e=>{
    const link=e.target.closest('a')
    if(!link || e.metaKey || e.ctrlKey || link.pathname!==location.pathname || !sections.some(s=>link.hash==='#'+s.id))return
    e.preventDefault()
    if(link.hash!==location.hash)history.pushState(null,'',link.hash)
    selectFromLink()
    choices.find(c=>c.getAttribute('aria-pressed')==='true').focus({preventScroll:true})
  })
  selectFromLink()
  addEventListener('load',()=>{if(location.hash.startsWith('#group'))selectFromLink()},{once:true})
}
