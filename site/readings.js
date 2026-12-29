for (const sheet of document.querySelectorAll('.exercise')) {
  const field = sheet.querySelector('fieldset')
  const answer = sheet.querySelector('output')
  const inputs = [...sheet.querySelectorAll('input')]
  const findings = sheet.querySelector('.findings')
  if (field) field.hidden = false
  if (findings) {
    function showFinding() {
      const selected = sheet.querySelector('input[type=radio]:checked')
      const index = inputs[0].type === 'checkbox'
        ? Number(inputs[0].checked) + 2 * Number(inputs[1].checked)
        : selected ? Number(selected.value) : -1
      Array.from(findings.children).forEach((entry, i) => { entry.hidden = i !== index })
      findings.hidden = index < 0
    }
    sheet.addEventListener('change', showFinding)
    showFinding()
  } else if (sheet.querySelector('.durations')) {
    const bar = sheet.querySelector('.elapsed')
    inputs.forEach(input => { input.disabled = false })
    function updateTime() {
      const [active, waiting] = inputs.map(input => input.valueAsNumber)
      const total = active + waiting
      bar.hidden = !total || inputs.some(input => !input.validity.valid)
      if (bar.hidden) {
        answer.textContent = 'Enter whole minutes from 0 to 10,080 for each field, with at least one minute in total.'
        return
      }
      bar.style.setProperty('--work', 100 * active / total + '%')
      const hours = Math.floor(total / 60)
      const minutes = total % 60
      const elapsed = [hours && hours+' hr', minutes && minutes+' min'].filter(Boolean).join(' ')
      answer.textContent = elapsed+' elapsed · '+active+' min of work'
    }
    sheet.addEventListener('input', updateTime)
    updateTime()
  } else if (answer) {
    function countEvidence() {
      const seen = inputs.filter(input => input.checked).length
      answer.textContent = seen === inputs.length ? 'All three observed. Repeat with a different enquiry.' : seen+' of 3 observed'
    }
    sheet.addEventListener('change', countEvidence)
    countEvidence()
  }
}
