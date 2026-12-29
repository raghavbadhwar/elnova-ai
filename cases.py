"""Interactive illustrative examples, with the ordinary route readable without JS."""
from invoice import invoice
from exhibits import purchase_example

def service_case(i,topic,question,response):
    if i==10:
        return '<div class="wide"><div class="wrap">'+purchase_example(question,response)+'</div></div>'
    if i==12:
        return invoice(question,response)
    content={
    11:'''<div class="chat"><div><b>Guest</b>Can I move my hotel booking to Friday?</div>
        <div><b>Assistant</b>I can check room availability. Would you like to keep the same room type?</div>
        <div><b>Guest</b>Yes. Could I get a refund instead?</div>
        <div><b>Assistant</b><span class="ordinary">A colleague needs to approve refunds. I’ll pass on your request.</span><span class="exception">The cancellation terms and refund policy disagree. I’ll ask a colleague to check before changing your booking.</span></div></div>
        <div class="handoff"><span>Support ticket · 018</span><h3 class="ordinary">Refund review</h3><h3 class="exception">Policy conflict</h3><div class="exception conflict"><b>Booking terms</b>Full refund before Friday<b>Refund policy</b>Credit only</div><dl><dt>Intent</dt><dd>Refund request</dd><dt>Booking</dt><dd>Unchanged</dd><dt>Action</dt><dd class="ordinary">Review eligibility</dd><dd class="exception">Resolve policy conflict</dd></dl></div>''',
    13:'''<div class="brief"><span>Engineering notebook</span><h3>When is a room service order closed?</h3>
        <p>Walk through a completed order with both teams before writing the integration.</p><div class="mapping"><span>Kitchen<b>Served</b></span><span>Billing<b class="ordinary">Paid</b><b class="exception">Unpaid</b></span></div></div>
        <ol class="fieldbook"><li><b>Observe</b>Ask the operator to reproduce the handoff.</li>
        <li><b>Map</b><span class="ordinary">Compare the order status with billing.</span><span class="exception">Kitchen uses “closed” for served. Finance uses it for paid.</span></li>
        <li><b>Test</b><span class="ordinary">Replay a completed order.</span><span class="exception">Replay a served order with an unpaid balance. Keep the two statuses separate.</span></li>
        <li><b>Transfer</b>Document the rule with the person maintaining it.</li></ol>''',
    14:'''<div class="renewal"><span>Renewal desk</span><h3>Lease renewal · R–18</h3><p>Follow up before the lease expires.</p>
        <dl><dt>Account owner</dt><dd class="ordinary">Active</dd><dd class="exception">Inactive</dd><dt>Next task</dt><dd class="ordinary">Contact tenant</dd><dd class="exception">Assign a new owner</dd></dl></div>
        <div class="queue"><span>Task destination</span><div class="renewalRail"><div>Owner’s inbox</div><div>Shared queue</div><b aria-hidden="true">R–18</b></div><strong class="ordinary">With account owner</strong><strong class="exception">In shared queue</strong>
        <p class="ordinary">The next action stays with the account.</p><p class="exception">The sales lead reviews the unassigned task before it goes to a new owner.</p></div>''',
    15:'''<div class="exchange"><span>Tenant ID · C-024</span><h3>Two systems, one tenant</h3>
        <dl><dt>CRM</dt><dd>Tenant name</dd><dt>Billing</dt><dd>Invoice status</dd></dl></div>
        <div class="log"><span>Event history</span><ol><li>EV 073 · INV 042</li><li>Matched · C-024</li><li>Updated · Paid</li><li class="exception">EV 073 · Already applied</li></ol><div class="count"><span class="ordinary">1 event</span><span class="exception">2 events</span> → 1 invoice</div></div>''',
    16:'''<div class="sources"><span>Week ending Sunday · Last sync</span><dl><dt>CRM</dt><dd>Mon 07:15</dd><dt>Ad spend</dt><dd>Mon 07:30</dd><dt>Billing</dt><dd class="ordinary">Mon 07:45</dd><dd class="exception">Sat 09:00 · Late</dd><dd class="recovery">Mon 08:20</dd></dl></div>
        <div class="reportPage"><span>Monday report</span><div class="metrics"><div>Viewing requests<b>24</b></div><div>Paid invoices<b class="ordinary">12</b><b class="exception" aria-label="Unavailable">—</b></div></div><h3 class="ordinary">Ready for review</h3><h3 class="exception">Distribution paused</h3>
        <p class="ordinary">All three feeds cover the reporting period. An analyst can now review the figures.</p><p class="exception">Paid invoices are unavailable. Leave the figure blank and show the missing source.</p></div>''',
    17:'''<div class="evidence"><span>Review file · PR 018</span><h3>Equipment purchase</h3><p>Check who approved the order and which rule they applied.</p><dl class="exception"><dt>Rule</dt><dd>Delegate · §4</dd><dt>Reviewer</dt><dd>Duty manager</dd><dt>Reason</dt><dd>Approver absent</dd></dl></div>
        <ol class="evidenceLog"><li><time>09:10</time>Request logged by Operations</li><li><time>09:11</time>Approval rule checked</li><li><time>09:12</time>Approver unavailable</li>
        <li class="ordinary"><time>09:13</time>Waiting for review</li><li class="exception"><time>10:04</time>Delegate approved under the absence rule. Reason and reviewer recorded.</li></ol>''',
    18:'''<div class="private"><span>Inside the business</span><h3>Appointment request</h3><ul><li>Request category</li><li>Booking status</li><li class="removed"><span>Direct identifiers</span></li><li class="removed exception"><span>Private notes</span></li></ul></div>
        <div class="permitted"><span>Proposed model input</span><h3>Summary request</h3><p><span class="ordinary">Summarise a rescheduling request that is waiting for a callback.</span><span class="exception">Draft held for review</span><span class="recovery">Rescheduling · Callback due</span></p>
        <p class="ordinary">Only the category and status are needed.</p><p class="exception">Pause for a person to check the remaining text for sensitive details.</p><p class="recovery">Checked by the reviewer. Nothing sent.</p></div>''',
    19:'''<div class="rehearse"><span>Practice task</span><h3>Check a room service order</h3><p>Order 018 · Sync interrupted</p><div class="checks"><i></i><i></i><i></i></div><p class="ordinary">Use a test record. Work through the operator guide.</p><p class="exception">The destination timed out. It may have saved the order before the connection dropped.</p></div>
        <fieldset><legend>Rehearsal checklist</legend><label><input type="checkbox">Locate the last confirmed action</label><label><input type="checkbox">Check the destination for a copy</label><label><input type="checkbox">Identify who can authorise a retry</label><output aria-live="polite">0 of 3 checks complete</output></fieldset>''',
    20:'''<div class="question"><span>Observation 01 · AI answer</span><h3>“Which hotels near the station offer late checkout?”</h3>
        <p class="ordinary">Record the businesses mentioned and the pages cited separately.</p><p class="exception">A nearby hotel’s booking guide is cited for its late checkout policy.</p></div>
        <div class="attribution"><span>Observation 02 · Enquiry</span><h3>Can we trace the visit?</h3><dl><dt>Referral</dt><dd>Unknown</dd><dt>Campaign tag</dt><dd>Absent</dd><dt>CRM source</dt><dd>Unattributed</dd></dl></div>'''
    }[i]
    tasks={
        11:('Inspect support ticket','Booking held','The two rules disagree. Support has both terms and the refund request. No booking change or refund has been made.'),
        13:('Run the split-field test','Order still open','Kitchen can mark the meal complete while finance keeps the unpaid balance open.'),
        14:('Simulate reassignment','Accepted by new owner','The sales lead assigns R–18. The new owner accepts the task and the shared queue releases it.'),
        15:('Compare event IDs','Duplicate ignored','Both deliveries carry EV 073 for INV 042. The first payment update stands. The second adds no invoice.'),
        16:('Simulate a fresh billing feed','Monday · 08:20','The new feed covers Sunday. The 12 paid invoices are visible again. Distribution still needs analyst review.'),
        17:('Inspect approval record','PR 018 / 10:04','The duty manager used the absence rule (§4) because the original approver was unavailable. The compliance lead checks the record.'),
        18:('Preview after human review','Draft only · Nothing sent','The reviewer keeps only “Rescheduling” and “Callback due”. Direct identifiers and private notes stay out.'),
        20:('Compare the two records','Source still unknown','The citation shows where an answer came from. The enquiry has no referral or campaign tag linking it to that answer.')}
    action=''
    if i in tasks:
        label,result,reason=tasks[i]
        action=f'<div class="follow" hidden><button type="button" class="btn" aria-expanded="false" aria-controls="result">{label}</button><div id="result" hidden role="status"><strong>{result}</strong>{reason}</div></div>'
    return f'''<section class="case wrap"><div class="caseHeading"><h2>{topic}</h2><small>Illustrative example</small></div>
        <div class="workspace">{content}</div><details><summary>{question}</summary><p>{response}</p>{action}</details></section>'''
