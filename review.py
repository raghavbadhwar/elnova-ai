"""Public opportunity review. No contact data is needed for the estimate."""
def dialog():
    return '''<dialog id="opportunity" aria-labelledby="reviewTitle">
    <div class="rvTop"><span><img width="27" src="/signal.svg" alt=""> Elnova AI</span><button type="button" aria-label="Close review" id="exitReview">×</button></div>
    <div class="rvBody"><small class="rvTag">Free AI Opportunity Review</small>
    <form id="assessment">
    <h2 id="reviewTitle">What could you <em>hand off?</em></h2>
    <p>Choose one task. See your estimate before sharing any contact details.</p>
    <div class="rvInputs rvTopic"><label>Industry<span class="rvIndustry"><img id="rvPhoto" src="/signal.svg" alt="" width="48" height="44"><select id="rvSector"><option value="real-estate">Real estate</option><option value="hospitality">Hospitality</option><option value="medical">Medical practices</option><option value="other">Other</option></select></span></label>
    <label>Task<select id="rvTask"></select></label></div>
    <p id="rvPrompt" class="rvFine"></p>
    <div class="rvInputs" id="rvCheck" hidden><label>What can you verify today?<select id="rvEvidence"><option value="unknown">No baseline yet</option><option value="records">We have a log of completed work</option><option value="errors">We track exceptions too</option></select></label></div>
    <div id="rvNumbers">
    <div class="rvInputs">
    <div><label><span id="rvVolumeLabel">Tasks per month</span><input required type="number" id="rvCount" value="120" min="0" max="1000000"></label>
    <label class="rvUnsure"><input type="checkbox" id="rvNoCount" aria-label="Unsure of monthly volume">Unsure</label></div>
    <div><label><span id="rvTimeLabel">Minutes per task today</span><input required type="number" id="rvTime" min="0" max="1440" step="0.1" value="10"></label>
    <label class="rvUnsure"><input type="checkbox" id="rvNoTime" aria-label="Unsure of current minutes">Unsure</label></div></div>
    <div id="rvBaseline" aria-live="polite"></div>
    <details id="rvAssumptions"><summary>Edit scenarios <span id="rvHint"></span></summary>
    <div class="rvInputs"><label>Share of tasks AI can help with (%)<input required type="number" id="rvShare" value="80" min="0" max="100"></label></div>
    <input type="range" id="rvShareRange" aria-label="Adjust the eligible share of tasks" min="0" max="100" value="80">
    <p class="rvFine">What share of time could you save on those tasks after staff review? These percentages are examples. Keep them in increasing order.</p>
    <div class="rvInputs">
    <label>Conservative (%)<input required type="number" id="rvLow" value="25" min="0" max="100"></label>
    <label>Middle (%)<input required type="number" id="rvMid" value="50" min="0" max="100"></label>
    <label>Optimistic (%)<input required type="number" id="rvHigh" value="75" min="0" max="100"></label></div></details></div>
    <button id="calculateReview" class="btn">See my assessment <span aria-hidden="true">→</span></button>
    <button type="reset">Reset this task</button></form>
    <div id="rvOutput" hidden>
    <div class="rvCover"><div><div id="rvContext"></div><h2 tabindex="-1" id="rvHeading"></h2></div><img id="rvCoverPhoto" src="/signal.svg" alt="" width="110" height="82"></div>
    <div class="rvStat">
    <div id="rvRange" hidden></div><strong id="rvResult"></strong>
    <div id="rvBars"></div><div id="rvFormula"></div><div id="rvSource"></div></div>
    <div id="rvBalance" hidden><div>Hours today<strong id="rvToday"></strong></div><div>Hours left<strong id="rvLeft"></strong></div><div>Time recovered<strong id="rvPercent"></strong></div></div>
    <button type="button" id="rvEdit">Edit inputs</button>
    <div class="rvFlow" role="group" aria-label="Proposed workflow">
    <div><svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="7" rx="11" ry="4"/><path d="M5 7v18a11 4 0 0 0 22 0V7M5 16a11 4 0 0 0 22 0"/></svg><span id="rvTool"></span></div>
    <div><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 8h8m-8 8h8m-8 8h8m-4-16v16m4-8h9m-4-4 4 4-4 4M23 7h6v18h-6"/></svg><span>AI prepares</span></div>
    <div><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="13" cy="10" r="6"/><path d="M3 27v-3c0-8 12-9 15-5m1 5 4 4 7-10"/></svg><span id="rvReviewer"></span></div>
    </div>
    <div class="reviewSteps"><div><h3>Where work can stall</h3><p id="rvFriction"></p></div><div><h3>What AI can help with</h3><p id="rvAction"></p></div><div><h3 id="rvOwner"></h3><p id="rvDecision"></p></div><div><h3>How to test it</h3><p id="rvMeasure"></p></div></div>
    <div class="rvNext"><h3 id="rvPilot">Recommended pilot</h3><p id="rvNext"></p></div>
    <p class="rvFine">This is a preliminary assessment. Any savings shown are illustrative. Compare time recovered with setup, training and ongoing costs before investing.</p>
    <div class="printGuide"><h3>Safeguards</h3><p>Choose a staff owner, test one routine request and one exception with fictional records, then verify who can stop or reverse a change.</p><p>For a free written review, contact elnova@elnovaai.com. Leave out client or patient details.</p></div>
    <p id="rvHandoff" class="rvFine">Request a free written plan with a consultant’s assessment of the assumptions, the steps to test and the checks your team should keep. A call is optional.</p>
    <div class="rvActions"><button id="rvContinue" class="btn">Request my expert review ↗</button><button type="button" id="rvProposal">Request a proposal ↗</button><button type="button" id="rvPDF">Download PDF ↓</button><button id="rvDownload">Save offline HTML ↓</button><button id="rvPrint">Print</button></div></div>
    </div></dialog>'''

def feature():
    return '''<section class="wrap rvFeature" id="free-review"><div><small class="label">Free AI Opportunity Review</small><h2>How much time could you recover?</h2><p>Estimate the time your team could save. Then ask an Elnova consultant to check the numbers and prepare your written action plan.</p><button class="btn" data-review>Start my free review ↗</button></div>
    <div class="rvSheet"><div class="sampleNav"><small>Sample review &nbsp; / &nbsp; Real estate</small><div><button type="button" aria-label="Previous industry example" id="sampleBack">←</button><button type="button" aria-label="Next industry example" id="sampleNext">→</button></div></div><h3 aria-live="polite">Viewing requests</h3><strong>6 hours <em>/ month</em></strong><p>90 tasks × 10 minutes today × 80% eligible × 50% time saved. Illustrative estimate.</p><div class="sampleChart" id="sampleChart"></div><details class="reviewOutline"><summary>See the recommended workflow</summary>
    <dl><dt>Today</dt><dd id="outlineNow"></dd><dt>With Elnova</dt><dd id="outlineNext"></dd><dt id="outlineOwner"></dt><dd id="outlineDecision"></dd><dt>Track during the pilot</dt><dd id="outlineMeasure"></dd></dl></details>
    <button class="go" data-review="sample">Open sample review ↗</button></div></section>'''
