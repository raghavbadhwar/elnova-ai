// Enhance the static examples as two independent tab sets.
for (const exhibit of document.querySelectorAll('.exhibit')) {
  const list = exhibit.querySelector('.ex-choices')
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
for (const button of document.querySelectorAll('.ex-test')) {
  const panel = button.closest('.ex-map')
  const track = panel.querySelector('.ex-track')
  const stages = [...panel.querySelectorAll('.ex-track button')]
  const steps = panel.querySelectorAll('li')
  let current = 0
  function navigate(index) {
    current = (index + stages.length) % stages.length
    stages.forEach((stage,i) => {
      steps[i].hidden = current !== i
      stage.setAttribute('aria-pressed', String(current === i))
    })
    track.style.setProperty('--distance', current * 25 + '%')
  }
  // Earlier concept studies show the entire route in a single view.
  if (track) {
    const nav = panel.querySelector('.ex-nav')
    track.hidden = nav.hidden = false
    nav.firstElementChild.onclick = () => navigate(current - 1)
    nav.lastElementChild.onclick = () => navigate(current + 1)
    stages.forEach((stage, i) => {
      stage.onclick = () => navigate(i)
      stage.onkeydown = event => {
        const target = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:stages.length-1}[event.key]
        if (target === undefined) return
        event.preventDefault()
        navigate(target)
        stages[current].focus()
      }
    })
    navigate(0)
  }
  button.hidden = false
  const toggle = show => {
    button.setAttribute('aria-pressed', String(show))
    panel.querySelectorAll('.ex-alt').forEach(branch => {
      branch.hidden = !show
      branch.previousElementSibling.hidden = show
    })
  }
  toggle(false)
  button.onclick = () => {
    const show = button.getAttribute('aria-pressed') !== 'true'
    toggle(show)
    // The exception first changes the review decision.
    if (track && current < 2) navigate(2)
  }
}
