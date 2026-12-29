"""Shared service catalogue and consultation path."""
from pathway import decisions
from pathways import boundaries
groups=[
 ('AI receptionists','Answer calls, qualify enquiries and book visits. Hand exceptions to your staff.',[11,10,14]),
 ('Business automation','Move information between tools, process documents and prepare reports.',[12,15,16,20]),
 ('Custom AI systems','Build internal tools around your rules, with staff training and access controls.',[13,18,17,19])]
examples=[('/#voice','Hear a sample call'),('/services/document-intelligence/','Try an invoice'),(None,'Explore data controls')]

def navigation(link, paths, industries, i):
    cards=''
    for k,(name,summary,ids) in enumerate(groups):
        url,label=examples[k]
        if not url: url=paths[18]
        cards+=f'''<div><a class="offerTop" href="/services/#group{k}"><img src="/family-{k}.svg" alt=""><strong>{name} ↗</strong><span>{summary}</span></a><a class="exampleLink" href="{url}">{label} →</a></div>'''
    library=''.join(link(j,label) for j,label in [(7,'Field notes'),(5,'FAQs'),(9,'AI readiness scorecard'),(8,'Comparison guides'),(6,'Trust & privacy'),(3,'Workflow audit')])
    about=' aria-current="page"' if i==4 else ''
    return f'''<button class="fly" aria-expanded="false" aria-controls="offersMenu">Solutions</button>
    <div id="offersMenu" class="flyout" hidden><div class="offerGrid">{cards}</div>
    <div class="flyFoot"><a href="/services/">All solutions ↗</a><a href="/services/#experience">Try an interactive example →</a></div></div>
    <button id="browse" aria-expanded="false" aria-controls="catalog">Industries</button>
    <div id="catalog" hidden><div class="wrap">{industries}<a class="allServices" href="/services/#experience">Experience centre ↗</a></div></div>
    <a href="/#workflow">How it works</a><a href="/#delivery">Pricing</a><a href="/about/"{about}>About</a>
    <button class="fly" aria-expanded="false" aria-controls="libraryMenu">Resources</button>
    <div id="libraryMenu" class="flyout" hidden>{library}<a href="/blog/#guides">Industry playbooks</a><a href="/#impact">Impact calculator</a><a href="/#planner">Receptionist planner</a></div>
    <button class="finder" aria-label="Search pages ⌘ K" aria-keyshortcuts="Meta+K Control+K" aria-haspopup="dialog">⌘ K</button>'''

def delivery(call):
    return f'''<section class="wrap engagement" id="delivery">
    <div class="priceIntro"><div><small class="label">Pricing &amp; process</small><h2>How pricing <em>works.</em></h2></div>
    <p>Start with a free review. If you already have a brief, skip the audit and request a proposal.</p></div>
    <div class="termsExplorer">
    <div class="termGrid" role="group" aria-label="Explore costs and deliverables">
      <button aria-pressed="true" aria-controls="reviewTerms"><span>01</span><b>AI opportunity review</b><i>Free</i></button>
      <button aria-pressed="false" aria-controls="auditTerms"><span>02</span><b>Optional audit</b><i>Fixed fee</i></button>
      <button aria-pressed="false" aria-controls="buildTerms"><span>03</span><b>Implementation</b><i>Custom quote</i></button>
    </div>
    <div class="termPaper" aria-live="polite">
      <div id="reviewTerms"><small>Free review</small><h3>Find your first opportunity</h3>
      <p>Choose a task. See the assessment before sharing your contact details.</p>
      <ul><li>Instant report with the assumptions behind it</li><li>Optional written review by a consultant</li></ul>
      <button class="btn" data-review>Start my free review ↗</button></div>
      <div id="auditTerms" hidden><small>Fixed fee &nbsp; / &nbsp; Typically 2–3 weeks</small><h3>Decide what’s worth building</h3>
      <p>We agree the fee upfront, then compare workflows and check your systems.</p>
      <ul><li>Ranked opportunities, risks and estimated costs</li><li>Full audit fee credited towards your build</li></ul>
      <a class="btn" href="/audit/">Explore the audit ↗</a></div>
      <div id="buildTerms" hidden><small>Custom quote</small><h3>Plan your build</h3>
      <p>Your quote depends on the workflow, systems and volume. We separate setup costs from ongoing usage.</p>
      <ul><li>Integration, staff testing and training</li><li>Handover and agreed support arrangements</li></ul>
      <button class="btn" data-proposal>Request a proposal ↗</button> <a class="go" href="#planner">Plan my workflow ↑</a></div>
    </div></div>
    <details class="engageCompare"><summary>Compare all three options</summary><div>
    <article><h3>Free review</h3><p>For a first look at one task. See an instant assessment, then decide whether to request a written opinion. No commitment.</p></article>
    <article><h3>Fixed-fee audit</h3><p>For work that crosses teams. Agree the fee and scope first. In a typical 2–3 weeks, receive a workflow map, risks and cost estimates.</p></article>
    <article><h3>Custom build</h3><p>For a defined brief. Approve the proposal and schedule before work begins. Setup, usage and support are priced separately.</p></article>
    </div></details>
    {boundaries()}{decisions()}<details><summary>What costs continue after launch?</summary><p>Ask for separate estimates for calls, messages, software licences, monitoring and support. We agree which costs your team will manage before the build starts.</p></details>
    <details><summary>Can you work with our existing booking system?</summary><p>We check permissions and test a sample record before quoting a connection. If the system cannot accept bookings, the assistant can prepare a request for staff to confirm.</p></details>
    <a href="/faq/" class="go">All questions ↗</a></section>'''

def offer():
    return '''<section class="wrap pilotFeature" id="firstPilot">
    <div><small class="label">AI receptionist pilot</small>
    <h2>What your first pilot would cover</h2>
    <p id="pilotLead">Start with viewing requests for one listing. Test whether the right agent gets every enquiry.</p>
    <a class="btn" href="#planner">Build my pilot plan ↓</a></div>
    <div class="specimen">
    <small class="label">Illustrative handover</small>
    <h3 id="testJob">Saturday viewing</h3>
    <dl><dt>Connected to</dt><dd id="testTool">Property calendar</dd>
    <dt>Staff decision</dt><dd id="testAction">Approve a special request</dd>
    <dt>Success test</dt><dd id="testResult">One visit in the diary, no duplicate follow-up</dd></dl>
    <a class="go" id="scopeLink" href="/industries/real-estate/#scope">Explore scope and costs ↗</a>
    </div></section>'''

def finder():
    return '''<details class="wrap finderGuide"><summary>What would you like to improve? <span>Find a solution</span></summary>
    <div><label>Industry<select id="guideSector"><option value="real-estate">Real estate</option><option value="hospitality">Hospitality</option><option value="medical">Medical practices</option></select></label>
    <label>Task<select id="guideTask"><option value="0">Answer enquiries</option><option value="1">Process documents</option><option value="2">Control access to internal data</option><option value="3">Chase a follow-up</option><option value="4">Prepare reports</option><option value="5">Connect two systems</option></select></label>
    <label>How often?<select id="guideVolume"><option>Every day</option><option>Occasionally</option><option>Throughout each shift</option></select></label>
    <label>Current system<select id="guideSystem"><option>Shared inbox</option><option>Spreadsheet</option><option>Business software</option><option>Phone and paper</option></select></label></div>
    <strong id="guidePair"></strong><p id="guideChoice" aria-live="polite"></p><a class="go" id="guideGo" href="#group0">Explore services ↓</a> <a class="go" id="guideExample" href="/demo/real-estate/">Try the example ↗</a> <button id="guideRequest" class="go">Discuss this workflow ↗</button>
    </details>'''

def matrix():
    return '''<section class="wrap decisionTable"><h2>Compare the first step</h2>
    <table><thead><tr><th scope="col">Approach</th><th scope="col">Start here when…</th><th scope="col">Who owns the work?</th></tr></thead>
    <tbody>'''+''.join(f'<tr><th scope="row">{name}</th><td>{fit}</td><td>{owner}</td></tr>' for name,fit,owner in [
      ('Existing tools','One rule can solve the task.','Your operations lead tests the rule.'),
      ('In-house build','You have engineering capacity and a clear brief.','Your engineers maintain the integration.'),
      ('Elnova audit','The bottleneck crosses teams.','We map the work with your staff. You decide what to fund.'),
      ('Elnova build','The workflow is defined and you need help delivering it.','We implement and train. You choose who provides ongoing support.')])+'''</tbody></table></section>'''

def privacy_map():
    return '''<section class="wrap dataMap" aria-label="Your choices on this site">
    <div><small>01 / On your device</small><h2>Design a pilot</h2><p>Inputs stay on the page. Downloading a plan saves a copy on your device.</p></div>
    <div><small>02 / Your decision</small><h2>Review an enquiry</h2><p>Choosing “Discuss my plan” adds a summary to your call request. Review the figures before sending or saving a copy.</p></div>
    <div><small>03 / With Elnova</small><h2>Send an enquiry</h2><p>Submit to the local preview inbox or choose email or the separate form. A draft alone does not book a call.</p></div></section>'''

def walkthrough(k):
    examples=[
        ('Request a viewing', [('Listen','“Can I see the apartment tomorrow?”'),('Check','The agent’s diary shows an opening at 11 am. Seller access is still unconfirmed.'),('Handover','The listing agent checks access and confirms the visit with the buyer.')]),
        ('Check a supplier invoice', [('Capture','A hotel receives an invoice for 24 linen sets.'),('Check','The delivery note lists 24 sets. The invoice is missing its purchase order number.'),('Review','The buyer confirms PO 217. Finance checks the reference before posting the bill.')]),
        ('Answer a policy question', [('Ask','“Can we move an appointment without verifying the caller?”'),('Check policy','The assistant finds the identity check in the practice’s approved reception guide.'),('Decide','Keep the original slot. Reception verifies the caller before changing the appointment.')])]
    title,steps=examples[k]
    controls=''.join(f'<button type="button" aria-pressed="{str(j==0).lower()}" data-copy="{copy}">{label}</button>' for j,(label,copy) in enumerate(steps))
    return f'''<div class="walk"><small class="label">Fictional example</small><h3>{title}</h3>
    <div role="group" aria-label="{title}">{controls}</div><p aria-live="polite">{steps[0][1]}</p></div>'''

def careers():
    return '''<section class="wrap careerHero"><div><small class="label">Careers</small>
    <h1>Build for the people <em>doing the work.</em></h1>
    <p>Help a receptionist recover a missed call, a hotel team coordinate a shift or a property agent follow up on a viewing.</p>
    <a class="btn" href="#interest">Introduce yourself ↓</a></div>
    <img src="/campaign/studio.webp" alt="Illustrative design studio with colleagues reviewing a prototype" width="1152" height="768"><small class="studioCaption">Illustrative studio scene · AI-generated</small></section>
    <section class="wrap careerRoles"><h2>Where you could contribute.</h2>
    <div class="termGrid"><article><small>01 / Operations</small><h3>Workflow design</h3><p>Follow a request from first contact to the person responsible for closing it.</p></article>
    <article><small>02 / Engineering</small><h3>AI systems</h3><p>Connect tools, test exceptions and keep sensitive decisions with the team.</p></article>
    <article><small>03 / Delivery</small><h3>Client experience</h3><p>Plan pilots, train staff and measure what changes in their daily work.</p></article></div></section>
    <section id="interest" class="wrap reviewCompare"><small class="label">General interest</small>
    <h2>Show us one project.</h2><p>No specific openings are listed here. For future opportunities, tell us which area interests you, what problem you worked on and what you learned. Include a public portfolio link if you have one. Leave out confidential material.</p>
    <label>Area of interest<select id="careerArea"><option>Workflow design</option><option>AI systems</option><option>Client experience</option></select></label>
    <a class="btn" id="careerEmail" href="mailto:elnova@elnovaai.com">Prepare an email ↗</a>
    <p>Review your draft in your email app before sending it to elnova@elnovaai.com.</p></section>'''

def fieldwork(i):
    tests={
      21:('Separate rules from judgment','Use ten fictional callback requests. Mark which have a clear destination and which need a person to interpret the message.','If two staff members disagree about the destination, keep that case in manual review.','Request type|Rule applied|Reviewer decision|Disagreement'),
      22:('Measure a handover','Time five late checkout requests. Record active staff minutes separately from time spent waiting for a decision.','If waiting dominates, change how managers receive requests before automating data entry.','Request number|Active minutes|Waiting minutes|Owner'),
      23:('Test a mixed request','Ask to move a reservation and request a refund in the same message. Repeat with an unavailable room.','The original booking should survive both tests until a person approves a change.','Case|Booking state|Refund owner|Guest update'),
      24:('Remove unnecessary fields','Make a fictional request to reschedule a visit. Cross out each field that reception does not need to arrange a callback.','If the task still works without a field, leave that field outside the proposed integration.','Field|Purpose|Who needs access|Keep or remove'),
      25:('Challenge the invoice check','Prepare three fictional invoices. Omit a purchase order on one and duplicate a reference on another.','Both exceptions should be held. Compare what the reviewer sees with the original document.','Invoice reference|Missing field|Duplicate|Reviewer decision'),
      26:('Simulate a delayed listing feed','Rebuild the viewing report with one branch missing. Compare the displayed totals with a complete week.','Flag incomplete coverage. A missing feed should never appear as zero visits.','Branch|Last update|Visits|Coverage confirmed'),
      27:('Track a local search','Ask the same neighbourhood question on three dates. Save the cited pages and check each claim against the current listing.','Separate being mentioned from receiving a qualified enquiry. Track these outcomes independently.','Date|Question|Source|Claim accurate|Enquiries'),
      28:('Price internal ownership','List who will map requests, handle exceptions, train the desk and maintain each integration. Estimate hours per month.','A build needs a named owner for failures as well as someone to implement it.','Responsibility|Owner|Monthly hours|Fallback'),
      29:('Compare two scopes','Give both teams the same hotel handover. Ask for an example output, a test scenario and a breakdown of recurring costs.','Choose the proposal that answers your immediate decision and makes its exclusions explicit.','Work item|Output|Exclusions|Recurring cost'),
      30:('Test a failed update','In a fictional viewing queue, omit the listing agent. Restore the owner and repeat the same request twice.','Check that the exception reaches a person and that only one follow-up remains after retry.','Test|Responsible person|Expected follow-ups|Actual follow-ups')}
    title,exercise,rule,columns=tests[i]
    return f'''<aside class="fieldTest"><small class="label">Try it with your team</small><h3>{title}</h3><p>{exercise}</p><p>{rule}</p>
    <button class="go" data-sheet="{columns}">Download blank worksheet ↓</button></aside>'''
