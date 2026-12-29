const quiz = document.querySelector('#quiz')
if (quiz) {
  const questions = [
    ['How often do you copy the same data between tools?', ['Never','Monthly','Weekly','Daily'], 'Trace one duplicate entry and check whether both tools can use the same source.',15],
    ['How many disconnected tools does this workflow use?', ['0 — none','1 tool','2–3 tools','4 or more tools'], 'Draw the connections between your tools. Mark each transfer that needs a person.',15],
    ['How often does work wait for someone to chase an approval?', ['Never','Occasionally','Most weeks','Every day'], 'List the approval rules and identify a backup approver.',10],
    ['How much of the document intake involves retyping?', ['None or no documents','A few fields','Most fields','Every field'], 'Pick a common document and identify the fields that need checking.',12],
    ['How do you prepare recurring reports?', ['Automatically or none needed','A few manual checks','Several manual exports','Assembled by hand'], 'Map each report column to its source and check when it updates.',16],
    ['How are follow-ups assigned?', ['A clear rule or none needed','A shared task list','Separate personal lists','People have to remember'], 'Give each follow-up a named owner and a due date.',14],
    ['Can you trace a decision when something goes wrong?', ['Yes, in one record','Across a few records','Only by asking people','No reliable record'], 'Capture the input, decision and reviewer together for one exception.',17],
    ['Could a new teammate run this workflow?', ['Yes, with a current guide','With a short walkthrough','Only with repeated help','Only one person knows how'], 'Ask someone new to follow the instructions and record where they need help.',19]
  ]
  const routes = {10:'workflow-automation',12:'document-intelligence',14:'revenue-operations',15:'systems-integration',16:'reporting-analytics',17:'compliance-automation',19:'team-enablement'}
  const answers = []
  const topics = ['Data entry', 'Connections', 'Approvals', 'Documents', 'Reporting', 'Follow-ups', 'Decisions', 'Handover']

  // One line bundle per question. Its endpoint shares a baseline with the label.
  function routeMap() {
    const compact = matchMedia('(max-width: 740px)').matches
    const paths = topics.map((_, i) => {
      const end = 24 + i*48
      const bundle = Array.from({length: compact ? 5 : 9}, (_, strand) => {
        const offset = compact ? strand*2 - 4 : strand - 4
        const start = 192 + (i-3.5)*5 + offset*0.6
        return `<path d="M0 ${start} C120 ${start}, 105 ${end+offset*11}, 330 ${end}"/>`
      }).join('')
      return bundle + `<circle cx="330" cy="${end}" r="4" fill="currentColor"/>`
    }).join('')
    return `<div class="route-map"><svg viewBox="0 0 340 384" fill="none" stroke="currentColor" stroke-width=".8" aria-hidden="true" preserveAspectRatio="none">${paths}</svg>
      <ol aria-label="What the scorecard covers">${topics.map(topic=>`<li>${topic}</li>`).join('')}</ol></div>`
  }

  const intro = quiz.querySelector('.intro')
  intro.insertAdjacentHTML('beforeend', routeMap())
  intro.querySelector('#start').onclick = () => {
    intro.remove()
    render(0)
  }

  function breakdown() {
    return `<ol class="breakdown" aria-label="Friction points by topic">${topics.map((topic,i) =>
      `<li><span>${topic}</span><span class="track" aria-hidden="true"><span style="width:${answers[i]/3*100}%"></span></span>
       <span class="points">${answers[i]} / 3</span></li>`
    ).join('')}</ol>`
  }

  function result() {
    const total = answers.reduce((sum,n) => sum+n,0)
    const [topic,,tip,route] = questions[answers.indexOf(Math.max(...answers))]
    const review = questions.map(([q,options],index) =>
      `<button class="edit" data-index="${index}"><span>${q}<strong>${options[answers[index]]} · ${answers[index]} / 3</strong></span><span>Edit</span></button>`
    ).join('')
    const advice = total ? `<h2>Where to start</h2><strong>${topic}</strong><p>${tip}</p><a class="go" href="/services/${routes[route]}/">Explore this service ↗</a>` :
      '<h2>No friction flagged</h2><p>Keep the process as it is unless a specific problem emerges. Repeat this check on another workflow if useful.</p>'
    const priorities=answers.map((points,i)=>({points,i})).filter(x=>x.points>0).sort((a,b)=>b.points-a.points).slice(0,3)
    const plan=priorities.length>1 ? '<section class="scorePlan"><h2>What to test next</h2>'+
      priorities.map(({i})=>'<div><strong>'+topics[i]+'</strong><p>'+questions[i][2]+'</p></div>').join('')+'</section>' : ''
    return `<div class="score-sheet"><div><h1>Friction score <span>${total} / 24</span></h1>
      <p>Higher scores reflect more manual work or gaps in oversight. If topics tie, the first one sets the suggested next step.</p></div>
      ${breakdown()}</div>
      <aside>${advice}</aside>${plan}
      <details class="review"><summary>Review and edit answers</summary>${review}</details>
      <div class="actions">${total?'<button class="btn" data-review data-score="'+total+'" data-workflow="'+routes[route]+'">Start my free review ↗</button>':''}<a class="go" href="/services/">Find a solution ↗</a><button class="go" id="restart">Start again</button><a class="go" href="/audit/">Explore the audit ↗</a></div>`
  }

  function question(i, editing) {
    const [q,options] = questions[i]
    const progress = topics.map((_,n)=>`<i class="${n===i?'current':answers[n]!==undefined?'answered':''}"></i>`).join('')
    return `<div class="tag"><span>Question ${i+1} of 8</span><span>${topics[i]}</span></div>
      <div class="journey" role="progressbar" aria-label="Question progress" aria-valuenow="${i+1}" aria-valuemin="1" aria-valuemax="8">${progress}</div>
      <h1 id="question">${q}</h1>
      <div role="radiogroup" aria-labelledby="question">${options.map((s,n)=>`<label><input type="radio" name="answer" value="${n}" ${answers[i]===n?'checked':''}>${s}</label>`).join('')}</div>
      <div class="actions"><button id="back">${editing?'Cancel':i?'Back':'Introduction'}</button>
      <button class="btn" id="next" ${answers[i]===undefined?'disabled':''}>${editing?'Update score':i===7?'See my score':'Next'} →</button></div>`
  }

  function focusTitle() {
    const h = quiz.querySelector('h1')
    h.tabIndex = -1
    h.focus({preventScroll:true})
    window.scrollTo({top:0,behavior:'instant'})
  }

  function render(i, editing = false) {
    const done = i === questions.length
    quiz.innerHTML = `<div class="wrap step ${done?'report':'prompt'}">${done?result():question(i,editing)}</div>`
    focusTitle()
    if (done) {
      quiz.querySelectorAll('.edit').forEach(button => {
        button.onclick = () => render(Number(button.dataset.index), true)
      })
      quiz.querySelector('#restart').onclick = () => { answers.length = 0; render(0) }
      return
    }
    let selection = answers[i]
    quiz.querySelector('#back').onclick = () => {
      if (editing) {
        render(questions.length)
        quiz.querySelector('.review').open = true
        quiz.querySelectorAll('.edit')[i].focus()
        return
      }
      if (i === 0) {
        answers.length = 0
        quiz.replaceChildren(intro)
        focusTitle()
        return
      }
      answers[i] = selection
      render(i-1)
    }
    const next = quiz.querySelector('#next')
    quiz.querySelectorAll('input').forEach(input => input.onchange = () => {
      selection = Number(input.value)
      next.disabled = false
    })
    next.onclick = () => {
      answers[i] = selection
      render(editing ? questions.length : i+1)
    }
  }
}
