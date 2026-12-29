"""A local, editable brief for one receptionist pilot."""

def render():
    lines = ''.join(
        f'<path d="M-4 {45+i} C58 {45+i} 62 {2*i} 111 39 S175 {104-3*i} 232 {34+i}"/>'
        for i in range(20)
    )
    return f'''<section id="planner" class="wrap" aria-labelledby="planTitle" hidden>
    <h2 id="planTitle">Plan your <em>AI receptionist.</em></h2>
    <div class="planGrid">
      <div class="planInputs">
        <p><span id="planHelp"></span></p>
        <label>Industry<select id="planSector"></select></label>
        <label>First task<select id="planTask"></select></label>
        <label>Current system<select id="planTool"></select></label>
        <label>Languages to test<select id="planVoice">
          <option>English</option><option>Hindi</option><option>English and Hindi</option>
          <option>English and Tamil</option><option>English and Marathi</option>
          <option>English and Bengali</option><option>Other languages</option>
        </select></label>
        <label><span id="dailyLabel">Enquiries per day</span><input id="planDaily" aria-describedby="planNote" type="number" inputmode="numeric" min="0" max="100000" value="40" required></label>
        <label>Unanswered (%)<input id="planMiss" aria-describedby="planNote" type="number" step="0.000001" inputmode="decimal" min="0" max="100" value="10" required></label>
        <label><span id="planRateLabel">Booking rate (%)</span><input id="planRate" aria-describedby="planNote" type="number" inputmode="numeric" min="0" max="100" value="15" required></label>
        <label>Business name (optional)<input id="planBusiness" autocomplete="off" maxlength="60" placeholder="For the PDF only"></label>
        <small id="planNote" aria-live="polite"></small>
        <div class="planSession"><small id="planStatus" role="status"></small><button id="clearPlan" type="button">Clear draft</button></div>
      </div>
      <div class="planSheet">
        <svg viewBox="0 0 230 120" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".9">{lines}</svg>
        <div class="planIndex">Pilot proposal · 4 pages</div>
        <div aria-live="polite" aria-atomic="true">
          <h3 id="planName"></h3>
          <ol id="planSteps"></ol>
        </div>
        <div class="planActions">
          <button id="discussPlan" class="btn" aria-haspopup="dialog">Discuss my plan ↗</button>
          <button id="planFile">Download PDF ↓</button>
        </div>
        <small>The PDF includes the workflow, assumptions, rollout and cost checklist. Your business name stays on this device. You can review your call request before sending it.</small>
      </div>
    </div></section>'''
