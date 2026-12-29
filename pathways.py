"""Illustrative records on industry pages. Task order matches site/scenarios.js."""
from html import escape

examples = {
    'real-estate': ('Which buyers','need a follow-up?',[
        ('Viewing requests','Can we see Grove Court on Saturday?', 'SAT', '11:00', 'Viewing requested', 'Access pending'),
        ('After-hours leads','Could someone call about the garden flat tomorrow?', 'MON', '09:00', 'Callback requested', 'Permission to check'),
        ('Visit changes','Could we move our Saturday visit to Sunday?', 'SUN', '14:00', 'New time requested', 'Saturday retained')]),
    'hospitality': ('One request.','One clear owner.',[
        ('Direct bookings','Is a twin room available for two nights?', 'STAY', '2 nights', 'Twin room requested', 'Rate pending'),
        ('Late checkouts','Our flight is late. Could we stay until two?', '206', '14:00', 'Late checkout requested', 'Housekeeping on hold'),
        ('Overnight requests','Could we have extra towels before breakfast?', '206', '07:00', 'Towels requested', 'Morning shift to check')]),
    'medical': ('A new request.','A protected diary.',[
        ('Missed calls','I missed your call. Could reception try again this morning?', 'AM', '09–11', 'Callback requested', 'Identity check pending'),
        ('Visit changes','Can I move my appointment to Friday afternoon?', 'FRI', '14–16', 'Change requested', 'Original slot held'),
        ('New appointments','Could someone call me about a first appointment?', 'PM', '14–16', 'Callback requested', 'No slot reserved')])
}

icons = {
 'real-estate':'M4 12 16 3l12 9v16h-9V17h-6v11H4Z M1 14 16 3l15 11',
 'hospitality':'M3 26V7m0 14h26v5M3 17h26v4M14 17V9h10q5 0 5 5v3 M6 11a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 'medical':'M4 6q12-5 24 0v10q0 8-12 14Q4 24 4 16Z M16 10v10m-5-5h10'
}

def panel(slug):
    title,ending,rows=examples[slug]
    options=''.join(f'<button type="button" data-route="{i}" aria-pressed="false">{r[0]}</button>' for i,r in enumerate(rows))
    records=''.join(f"""<div class="routeRecord" {'hidden' if i else ''}>
      <blockquote>“{escape(question)}”</blockquote>
      <div class="routeSlip"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="{icons[slug]}"/></svg>
      <div><strong>{label}</strong><span>{state}</span></div><div><small>{day}</small><b>{hour}</b></div></div></div>""" for i,(_,question,day,hour,label,state) in enumerate(rows))
    return f"""<section class="wrap routes" id="routes" aria-labelledby="routeTitle">
      <small class="label">Interactive example · Fictional details</small>
      <h2 id="routeTitle">{title} <em>{ending}</em></h2>
      <div class="routeOptions" role="group" aria-label="Choose a request">{options}</div>
      <div class="routeStage"><div class="visualBoard">{console(slug)}</div>
      <div class="routeSteps"><div class="routeArt"><small>Incoming request</small>{records}</div><ol aria-live="polite">
        <li><strong id="routeSystem"></strong><span id="routeAction"></span></li>
        <li><strong id="routeOwner"></strong><span id="routeDecision"></span></li>
        <li><strong>Measure the outcome</strong><span id="routeMeasure"></span></li>
      </ol><div class="actions"><button class="btn" id="routeReview" data-review>Review this task ↗</button>
      <a class="go continueBoard" href="#demo">Continue this simulation ↓</a>
      <a class="go" id="routeDemo" href="/demo/{slug}/">Open separate workspace ↗</a></div></div></div>
    </section>"""

def console(slug):
    if slug=='real-estate':
        return """<div class="boardTop"><strong>Sales pipeline</strong><small>Sample month</small></div>
        <div class="funnel" aria-label="Select a stage of the sales pipeline"></div>
        <p class="stageNote" role="status"></p>
        <details class="miniForm"><summary>Qualify a buyer · Anya</summary><div class="buyerFields">
        <label>Home<select id="homeType"><option>2 bedrooms</option><option selected>3 bedrooms</option><option>4 bedrooms</option></select></label>
        <label>Budget<select id="limit"><option value="1.4">₹1.4 crore</option><option value="1.8" selected>₹1.8 crore</option><option value="3">₹3 crore</option></select></label>
        <label>Purchase timeline<select id="move"><option>Within 3 months</option><option>3–6 months</option><option>Just exploring</option></select></label>
        <label>Preference<select id="contactWay"><option>Call</option><option>Message</option></select></label></div>
        <div class="matchResult"><img alt="" id="listingImage" loading="lazy" width="94" height="78"><div><strong id="priceGap"></strong><output id="buyerMatch"></output></div></div></details>
        <details class="miniForm"><summary>Compare acquisition costs</summary>
        <div class="buyerFields"><label>Monthly spend (₹)<input type="number" min="0" max="1000000000" id="adSpend" value="84000"></label>
        <label>Qualified buyers<input type="number" min="0" id="qualifiedBuyers" value="96"></label>
        <label>Attended visits<input type="number" min="0" id="visitsHeld" value="35"></label></div>
        <output id="visitCosts"></output><p>Match one campaign and one month. Use first visits only. This worksheet is separate from the fictional funnel.</p></details>"""
    if slug=='hospitality':
        return """<div class="boardTop"><strong>Room board</strong><small>Floor 2</small></div>
        <div class="hotelPlan"><div class="roomGrid" role="group" aria-label="Choose a room"></div>
        <div class="hallway" aria-hidden="true"><span>⇅ Lift</span><i></i><span>Stairs ↗</span></div></div>
        <div class="shiftTotals" id="shiftTotals"></div>
        <div id="roomProgress" class="milestones"><span>Received</span><span>Assigned</span><span>Reviewed</span></div><div class="deskStrip"><span id="roomOwner"></span><strong id="roomJob"></strong><p id="roomCheck"></p></div>
        <div class="boardButtons"><button id="roomAct"></button><button id="roomDelay">Test a delay</button><button id="roomReset">Reset</button></div>
        <div role="status" class="guestDraft"><p id="roomLog"></p><small>Guest update · Draft</small><p id="guestMessage"></p></div>"""
    return """<div class="boardTop"><strong>Reception diary</strong><small>Fictional week</small></div>
        <div class="workload"><strong id="capacity"></strong><p>Choose a day for its first opening</p><div id="weekLoad"></div></div>
        <div class="diary" role="group" aria-label="Choose a time"></div>
        <p class="keyDots">Available · <b>Held</b> · <s>Unavailable</s></p>
        <div class="milestones" id="patientPath" aria-label="Request progress"><span>Requested</span><span>Verified</span><span>Confirmed</span></div>
        <label class="verifySlot"><input type="checkbox" id="verified"> Simulate staff verification</label>
        <div class="boardButtons"><button id="confirmDiary">Confirm request</button><button id="conflict">Test conflict</button><button id="resetDiary">Reset</button></div>
        <p role="status" id="diaryResult"></p><button id="retryDiary" hidden></button>
        <details class="miniForm"><summary>What can the assistant see?</summary>
        <p>Share a request reference and a preferred time. Reception verifies identity. Never enter clinical notes, patient names or contact details in this demo. If identity cannot be verified, stop and refer the caller to reception. Staff handle clinical questions and urgent requests under the practice’s escalation procedure.</p></details>"""

def guides():
    topics=[
      ('real-estate','Property sales','Track a lead through to attendance',[
       ('Where are leads lost?','Count unique enquiries, buyers reached and visits arranged for the same group. Review unassigned records and missed callbacks before adding a new channel.'),
       ('What can an assistant handle?','Capture budget, location, property type and permission to follow up. The listing agent checks seller access, commercial terms and availability.'),
       ('What does a visit cost?','Divide attributable channel spend by visits attended from that channel. Keep visits with no known source separate. If nobody attended, report the spend and zero visits.')]),
      ('hospitality','Hotel operations','Follow a request across shifts',[
       ('What does handling a request cost?','Time the work at reception and in the receiving department. Multiply monthly requests by total active minutes and hourly cost, then divide by 60. Track waiting time separately.'),
       ('When does direct booking help?','Compare commission with direct acquisition and payment costs for the same room nights. A change of channel does not create extra nights.'),
       ('How do we check a handover?','Follow a late checkout from the guest to the duty manager. Verify the next arrival, fee and housekeeping schedule. Leave an unresolved item with a named owner at shift change.')]),
      ('medical','Practice reception','Protect the original appointment',[
       ('How large is the callback queue?','Count distinct missed calls, successful callbacks and requests still open at closing. Separate repeat attempts from new requests. Use aggregate counts.'),
       ('When should a slot change?','Test two requests for one time. Reception verifies identity and checks the schedule again before replacing the original slot. Conflicts go back to the desk.'),
       ('Which details should stay private?','Use a reference and preferred window in the administrative queue. Leave clinical information out of the demonstration. Route clinical or urgent questions through the practice’s approved procedure.')])]
    cards=''
    for i,(slug,name,title,items) in enumerate(topics):
        questions=''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in items)
        cards+=f'<article><img src="/campaign/{slug}-detail.webp" alt="" loading="lazy"><small>{name}</small><h3>{title}</h3>{questions}<a href="/industries/{slug}/#routes">Try the example →</a></article>'
    return f'<section class="wrap fieldGuides" id="guides"><h2>Industry playbooks</h2><div>{cards}</div></section>'

def boundaries():
    return """<details class="scopeCompare"><summary>What can run automatically?</summary>
    <div class="scopeChoices">
    <div><h3>Agreed workflow</h3><p>Capture requests, use approved replies and prepare follow-ups on channels included in the scope.</p></div>
    <div><h3>Test before launch</h3><p>Live voice, calendar changes and CRM updates require a compatible connection, permission checks and a fallback test.</p></div>
    <div><h3>Staff decisions</h3><p>Your team owns exceptions, sensitive requests and final approvals. Agree who can pause the workflow.</p></div></div></details>"""
