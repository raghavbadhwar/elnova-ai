"""Self-contained field exercises for the long-form reading column."""

# Each possible answer carries the follow-up question or next test it implies.
choices = {
    25: ('Sample invoice  /  Date check', 'Which date belongs in “issued on”?', [
        ('Order placed', '03 May', 'This records the purchase. Look for the date the supplier created the invoice.'),
        ('Invoice issued', '08 May', 'Use 08 May. Keep the order and payment dates in their own fields.'),
        ('Payment due', '07 Jun', 'This is the deadline for payment. The issue date is earlier.')]),
    28: ('Discovery  /  Choose your starting point', 'What can your team take on?', [
        ('We can measure the work and test changes.', 'Internal team', 'If engineers know the systems and have time for discovery, start there. Who will measure the current process and test exceptions?'),
        ('We need help finding the cause of a delay.', 'Elnova Audit', 'Ask which opportunities would justify a paid build. Agree what evidence would lead you to stop after the audit.'),
        ('We have a plan but no time to build.', 'Implementation brief', 'Show your existing findings to potential partners. Ask what still needs checking and who will maintain the result.')]),
    29: ('Project brief  /  Choose your scope', 'Which decision comes first?', [
        ('Where to invest across departments', 'Strategy consultancy', 'Look for experience comparing initiatives across teams. Does the engagement include implementation and handover?'),
        ('How to resolve one recurring backlog', 'Elnova Audit', 'Ask how the team will trace the work, estimate its cost and decide whether a paid build is worthwhile.'),
        ('We need both decisions.', 'Separate the briefs', 'Define what the investment review must settle before a pilot can start. Name the person who will carry that decision into the build.')]),
    30: ('Connector trial  /  Choose the result', 'What happened on a second attempt?', [
        ('One task appeared with the right owner.', 'No-code tool', 'If the rule is stable and both tools are supported, try the connector first. Who handles failed runs and changes to the source data?'),
        ('A duplicate appeared.', 'Check the matching rule', 'Test whether the connector can match a request ID before creating a task. If it cannot, ask Elnova to scope a custom integration and compare the cost with manual review.'),
        ('We couldn’t tell which attempt worked.', 'Pause the trial', 'Find the original request and the destination record. Check whether the owner can verify a write before retrying.')])
}


def choice_sheet(i):
    label, prompt, rows = choices[i]
    specimen = ''
    if i == 25:
        dates = ''.join(f'<div><dt>{field}</dt><dd>{date}</dd></div>' for field, date, _ in rows)
        specimen = f'<dl class="invoice-dates">{dates}</dl>'
        rows = [(date, date, note) for _, date, note in rows]
    items = ''.join(f'<label><input type="radio" name="trial" value="{k}">{question}</label>'
                    for k, (question, _, _) in enumerate(rows))
    notes = ''.join(f'<div><strong>{result}</strong>{note}</div>' for _, result, note in rows)
    return f'''<figure class="exercise trial"><figcaption>{label}</figcaption>{specimen}
    <fieldset hidden><legend>{prompt}</legend>{items}</fieldset>
    <div class="findings" aria-live="polite" aria-atomic="true">{notes}</div></figure>'''


figures = {
    21: '''<figcaption>Refund request  /  Example permissions</figcaption>
    <ol class="rail">
      <li><strong>Look up the order</strong>Fixed rule<span>Read the matching record.</span></li>
      <li><strong>Interpret the email</strong>Model suggestion<span>Flag conflicting requests.</span></li>
      <li><strong>Release payment</strong>Human approval<span>Check for a prior refund.</span></li>
    </ol>''',
    22: '''<figcaption>Time log  /  One example request</figcaption>
    <div class="durations">
      <label>Active minutes<input type="number" min="0" max="10080" value="15" inputmode="numeric" disabled></label>
      <label>Waiting minutes<input type="number" min="0" max="10080" value="45" inputmode="numeric" disabled></label>
    </div>
    <div class="elapsed" aria-hidden="true"></div>
    <output>1 hr elapsed · 15 min of work</output>''',
    23: '''<figcaption>Demo log  /  Evidence to request</figcaption>
    <fieldset><legend>What did you see?</legend>
      <label><input type="checkbox">The enquiry appeared in the right queue.</label>
      <label><input type="checkbox">The reviewer could see the original request.</label>
      <label><input type="checkbox">A retry left just one record.</label>
    </fieldset><output></output>''',
    24: '''<figcaption>Data map  /  Example returns enquiry</figcaption>
    <dl class="copies">
      <div><dt>Inbox</dt><dd>Customer address, order ID and full message</dd></div>
      <div><dt>Application</dt><dd>Remove identifiers and isolate the returns question.</dd></div>
      <div><dt>Model provider</dt><dd>“How do I return a damaged item?”</dd></div>
      <div><dt>Logs &amp; backups</dt><dd>Unknown. Check whether the original message survives here.</dd></div>
    </dl>''',
    26: '''<figcaption>Weekly cut-off  /  Example deal</figcaption>
    <div class="week"><span>Friday<strong>Signed</strong></span><span>Monday<strong>Paid</strong></span></div>
    <fieldset hidden><legend>Count the deal when it is</legend>
      <label><input type="radio" name="trial" value="0" checked>Signed</label>
      <label><input type="radio" name="trial" value="1">Paid</label>
    </fieldset>
    <div class="findings" aria-live="polite"><div>By signature date, this deal belongs to last week.</div><div>By payment date, this deal belongs to the new week.</div></div>''',
    27: '''<figcaption>Answer log  /  One search result</figcaption>
    <fieldset><legend>What appeared in the answer?</legend>
      <label><input type="checkbox">Our company made the shortlist.</label>
      <label><input type="checkbox">The answer linked to our website.</label>
    </fieldset>
    <div class="findings" aria-live="polite" aria-atomic="true">
      <div><strong>Neither</strong>Save the wording and run it again before drawing conclusions.</div>
      <div><strong>Mention only</strong>Check which other sources describe your company and whether their details are current.</div>
      <div><strong>Citation only</strong>See which point your page supports and which companies the answer recommends.</div>
      <div><strong>Both</strong>Check that the linked page supports what the answer says about your company.</div>
    </div>'''
}


def reading_tool(i):
    if i in choices:
        return choice_sheet(i)
    return f'<figure class="exercise">{figures[i]}</figure>'
