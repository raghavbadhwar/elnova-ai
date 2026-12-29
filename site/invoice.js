// Keep the source untouched by corrections. Finance reviews the buyer's reply separately.
const invoiceLab = document.querySelector('.invoiceLab')
if (invoiceLab) {
  const stage = invoiceLab.querySelector('.invStage')
  const fields = [...stage.querySelectorAll('[data-field]')]
  const order = stage.querySelector('[data-origin="order"]')
  const reply = stage.querySelector('.buyerSlip')
  const result = stage.querySelector('[data-field="order"] strong')
  const route = stage.querySelector('.invRoute')
  const details = invoiceLab.querySelector('details')
  const resolve = invoiceLab.querySelector('.invResolve')
  const action = resolve.querySelector('button')
  const trace = stage.querySelector('.invTrace')
  const line = trace.querySelector('path')
  const point = trace.querySelector('circle')
  const excerpt = document.createElement('output')
  excerpt.className = 'invExcerpt'
  route.before(excerpt)
  let selected, origin

  function draw() {
    if (!trace.clientWidth) return
    const paper = origin.getBoundingClientRect()
    const target = selected.getBoundingClientRect()
    const area = stage.getBoundingClientRect()
    const x = paper.right - area.left + 5
    const y = paper.top + paper.height / 2 - area.top
    const endX = target.left - area.left - 6
    const endY = target.top + target.height / 2 - area.top
    const mid = (x + endX) / 2
    line.setAttribute('d', `M${x} ${y} C${mid} ${y} ${mid} ${endY} ${endX} ${endY}`)
    point.setAttribute('cx', endX)
    point.setAttribute('cy', endY)
  }

  function select(field) {
    selected = field
    fields.forEach(item => item.setAttribute('aria-pressed', String(item === field)))
    if (origin) origin.classList.remove('traced')
    const source = field.dataset.field === 'order' && current >= 2 ? 'buyer' : field.dataset.field
    origin = stage.querySelector(`[data-origin="${source}"]`)
    origin.classList.add('traced')
    excerpt.textContent = source === 'buyer'
      ? 'Invoice · Blank   →   Buyer reply · ' + origin.textContent
      : 'Invoice / ' + field.querySelector('span').textContent + ' · ' + origin.textContent
    draw()
  }

  const steps = [
    ['PO 217', 'Finance review', 'Check the order against the original before posting.', '', ''],
    ['Missing', 'Posting paused', 'The source is blank. Finance needs a reference from the buyer.',
      'Review queue · Waiting for the buyer’s reference.', 'Simulate buyer reply'],
    ['PO 217', 'Check buyer reply', 'The reference comes from the buyer. It is absent from the invoice.',
      'Buyer supplied PO 217. In this example, the supplier and quantities match the order.', 'Confirm as finance reviewer'],
    ['PO 217', 'Ready for posting', 'Finance verified the buyer’s reference. The original stays unchanged.',
      'Finance verified PO 217 against the order. Nothing was posted.', 'Replay exception']
  ]
  let current = 0
  function show(step) {
    current = step
    const [value, status, explanation, note, label] = steps[step]
    order.textContent = step ? 'Blank' : 'PO 217'
    reply.hidden = step < 2
    result.textContent = step < 2 ? value : value + ' · buyer reply'
    route.querySelector('strong').textContent = status
    route.querySelector('span').textContent = explanation
    resolve.querySelector('span').textContent = note
    action.textContent = label
    stage.dataset.state = step
    select(stage.querySelector('[data-field="order"]'))
  }
  fields.forEach(field => field.onclick = () => select(field))
  details.ontoggle = () => show(details.open ? 1 : 0)
  action.onclick = () => show(current === 3 ? 1 : current + 1)
  resolve.hidden = false
  show(details.open ? 1 : 0)
  new ResizeObserver(draw).observe(stage)
}
