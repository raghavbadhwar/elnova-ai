(() => {
  const panel = document.getElementById('routes')
  if (!panel) return
  const {industry} = window.elnovaSelection()
  const tasks = window.elnovaTasks[industry]
  const buttons = [...panel.querySelectorAll('[data-route]')]
  const records = panel.querySelectorAll('.routeRecord')
  const defaults = {hospitality:1, medical:0, 'real-estate':0}
  let index = defaults[industry]
  function show(i,taskIndex=i) {
    index = i
    buttons.forEach((button,k) => {
      button.setAttribute('aria-pressed',String(k===i && (industry!=='real-estate'||taskIndex===i)))
      records[k].hidden = k!==i
    })
    const [,system,,action,owner,decision,measure] = window.elnovaScenario({industry, task:tasks[taskIndex]})
    panel.querySelector('.routeArt>small').textContent=taskIndex>=3?tasks[taskIndex]:'Incoming request'
    const fields = {System:system, Action:action, Owner:owner+' approval', Decision:decision,
      Measure:'Compare '+measure+' before and during a pilot. Count exceptions separately.'}
    for (const [key,value] of Object.entries(fields)) document.getElementById('route'+key).textContent = value
    document.getElementById('routeDemo').href = '/demo/'+industry+'/?industry='+industry+'&task='+taskIndex
  }
  function follow() {
    const i = tasks.indexOf(window.elnovaSelection().task)
    if(i>=3 && i<window.elnovaRouteTasks[industry].length)show(industry==='hospitality'?2:0,i)
    else show(i>=0 && i<buttons.length ? i : defaults[industry])
  }
  buttons.forEach((button,i) => button.onclick = () => {
    if(industry==='hospitality' && i===2 && index===2)return
    if(window.elnovaSelection().task!==tasks[i])window.setElnovaSelection(industry,tasks[i])
  })
  document.getElementById('routeReview').onclick = () => {
    if(!window.elnovaRouteTasks[industry].includes(window.elnovaSelection().task))window.setElnovaSelection(industry,tasks[index])
  }
  window.addEventListener('elnova-selection',follow)
  follow()
})()
