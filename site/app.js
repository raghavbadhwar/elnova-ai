const header = document.querySelector('header')
const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')
const browse = document.querySelector('#browse')
const catalog = document.querySelector('#catalog')
function showCatalog(open) {
  browse.setAttribute('aria-expanded', String(open))
  catalog.hidden = !open
}
browse.onclick = () => showCatalog(catalog.hidden)
function toggle(open) {
  showCatalog(false)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  header.classList.toggle('open', open)
}
function contrast() {
  header.classList.toggle('scrolled', window.scrollY > 12)
}
contrast()
addEventListener('scroll', contrast, {passive:true})
menu.onclick = () => toggle(!header.classList.contains('open'))
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (!catalog.hidden) {
    showCatalog(false)
    browse.focus()
  } else if (header.classList.contains('open')) {
    toggle(false)
    menu.focus()
  }
})
for (const event of ['focusin','click']) {
  document.addEventListener(event, e => {
    if (!browse.contains(e.target) && !catalog.contains(e.target)) showCatalog(false)
    if (!menu.contains(e.target) && !nav.contains(e.target)) toggle(false)
  })
}
matchMedia('(min-width: 961px)').addEventListener('change', () => toggle(false))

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
  function render(i, editing = false) {
    const done = i === questions.length
    let content
    if (done) {
      const total = answers.reduce((sum,n) => sum+n,0)
      const [topic,,tip,route] = questions[answers.indexOf(Math.max(...answers))]
      const review = questions.map(([q,options],index) =>
        `<button class="edit" data-index="${index}"><span>${q}<strong>${options[answers[index]]} · ${answers[index]} / 3</strong></span><span>Edit</span></button>`
      ).join('')
      content = `<h1>Friction score <em>${total} / 24</em></h1>
      <p>Higher scores reflect more manual work or gaps in oversight. This self-check can’t tell you whether AI is worth buying.</p>
      <aside>${total ? `<h2>Start with your highest-scoring answer</h2><strong>${topic}</strong><p>${tip}</p><a class="go" href="/services/${routes[route]}/">Explore this service ↗</a>` : '<h2>No friction flagged</h2><p>Keep the process as it is unless a specific problem emerges. Repeat this check on another workflow if useful.</p>'}</aside>
      <details class="review"><summary>Review and edit answers</summary>${review}</details>
      <div class="actions"><button class="btn" id="restart">Start again</button><a class="go" href="/audit/">Explore the audit ↗</a></div>`
    } else {
      const [q,options] = questions[i]
      content = `<div class="tag">Question ${i+1} of 8</div><progress aria-label="Question progress" value="${i+1}" max="8"></progress>
      <h1 id="question">${q}</h1><div role="radiogroup" aria-labelledby="question">${options.map((s,n)=>`<label><input type="radio" name="answer" value="${n}" ${answers[i]===n?'checked':''}>${s}</label>`).join('')}</div>
      <div class="actions"><button id="back">${editing?'Cancel':i?'Back':'Introduction'}</button><button class="btn" id="next" ${answers[i]===undefined?'disabled':''}>${editing?'Update score':i===7?'See my score':'Next'} →</button></div>`
    }
    quiz.innerHTML = '<div class="wrap step">'+content+'</div>'
    const h = quiz.querySelector('h1')
    h.tabIndex = -1
    h.focus({preventScroll:true})
    window.scrollTo({top:0,behavior:'instant'})
    if (done) {
      quiz.querySelectorAll('.edit').forEach(button => {
        button.onclick = () => render(Number(button.dataset.index), true)
      })
      quiz.querySelector('#restart').onclick = () => { answers.length = 0; render(0) }
    } else {
      let selection = answers[i]
      quiz.querySelector('#back').onclick = () => {
        if (editing) return render(questions.length)
        if (i === 0) return location.reload()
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
  quiz.querySelector('#start').onclick = () => render(0)
}

const gallery = document.querySelector('.gallery')
if (gallery) {
  const figures = [...gallery.querySelectorAll('figure')]
  let index = 0
  gallery.querySelector('.turn').hidden = false
  gallery.querySelectorAll('button').forEach((button, i) => {
    button.onclick = () => {
      figures[index].hidden = true
      index = (index + (i ? 1 : -1) + figures.length) % figures.length
      figures[index].hidden = false
    }
  })
}

// Keep a scene in view as readers move through the service index.
const capabilities = [...document.querySelectorAll('.selector details')]
function revealCapability(panel) {
  for (const other of capabilities) other.open = other === panel
}
for (const panel of capabilities) {
  const summary = panel.querySelector('summary')
  summary.addEventListener('click', event => {
    if (panel.open) return
    event.preventDefault()
    revealCapability(panel)
    const y = summary.getBoundingClientRect().top
    if (y < header.offsetHeight || y > innerHeight * .6) summary.scrollIntoView({block:'start'})
  })
}
function revealFragment() {
  const panel = capabilities.find(item => '#' + item.id === location.hash)
  if (panel) revealCapability(panel)
}
revealFragment()
addEventListener('hashchange', revealFragment)
