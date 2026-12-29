"""Illustrative operations, with all paths available to readers without scripts."""





chapters = [
    ('Workflow map', 'Where the invoice stops', 'Hotel finance copies details from an emailed invoice into the ledger. If the order number is missing, the invoice waits in a personal inbox.',
     [('Source', 'Shared finance inbox'), ('Handoff', 'Buyer confirms the order'), ('Destination', 'Accounts ledger')]),
    ('Ranked opportunities', 'Make exceptions visible first', 'A shared queue gives missing orders an owner. Once that path works, test whether field extraction reduces enough retyping to justify a build.',
     [('First', 'Route missing references to buyers'), ('Next', 'Test extraction on common formats'), ('Defer', 'Rare formats with little volume')]),
    ('Time and cost', 'Separate effort from waiting', 'Time a representative set of invoices. Count the minutes people spend working separately from the hours an invoice waits for a reply.',
     [('Weekly effort', 'Volume × average handling time'), ('Monthly cost', 'Monthly hours × agreed hourly cost'), ('Check', 'Include time spent on corrections')]),
    ('Build proposal', 'Test one route before expanding', 'If the evidence supports a build, start with one inbox and a limited set of invoice formats. Keep finance responsible for approval.',
     [('Scope', 'Intake, matching and review queue'), ('Acceptance test', 'A missing order prevents posting'), ('Handover', 'Operator guide and team walkthrough')])
]

def controls(prefix, labels, name):
    choices = ''.join(f'<button type="button" id="{prefix}-pick-{i}" aria-controls="{prefix}-{i}"><span aria-hidden="true">0{i}</span>{label}</button>'
                      for i, label in enumerate(labels, 1))
    return f'<div class="ex-choices" aria-label="{name}" hidden>{choices}</div>'

def audit_example():
    choices = controls('folio',[c[0] for c in chapters],"Audit document sections")
    panels = ''
    for i,(_,title,desc,lines) in enumerate(chapters,1):
        rows = ''.join(f'<div><dt>{field}</dt><dd>{value}</dd></div>' for field,value in lines)
        panels += f'''<div class="ex-leaf" id="folio-{i}">
        <div class="ex-sheetline">Hotel purchases <span>0{i} / 04</span></div>
        <h3>{title}</h3><p>{desc}</p><dl>{rows}</dl></div>'''
    return f'''<section id="audit-example" class="wrap block exhibit"><div>
    <h2>Inside an audit report</h2>
    <p class="ex-note">Explore an illustrative audit of invoice processing, from the first handoff to a possible build.</p>
    {choices}</div>
    <div class="ex-book"><div class="ex-pages">{panels}</div></div></section>'''

def purchase_example(question,response):
    return f'''<section class="sample purchase"><h2>Follow a purchase request</h2>
    <div class="fork"><div class="ticket"><div class="ref">Purchase request <span>PR 018</span></div>
    <h3>Equipment order</h3><dl><div><dt>Requested by</dt><dd>Operations</dd></div>
    <div><dt>Required fields</dt><dd>Complete</dd></div></dl></div>
    <div class="junction"><span>Approval rule</span>
    <svg viewBox="0 0 240 180" preserveAspectRatio="none" aria-hidden="true">
    <path class="yes" d="M0 90H64C133 90 103 36 174 36H239"/>
    <path class="no" d="M0 90H64C133 90 103 144 174 144H239"/>
    <circle cx="66" cy="90" r="5"/></svg></div>
    <div class="destinations">
    <div class="yes"><h3>Route to approver</h3><p>Record their decision.</p></div>
    <div class="no"><h3>Hold for review</h3><p>Check for an authorised delegate.</p></div>
    </div></div>
    <details><summary>{question}</summary><p>{response}</p></details></section>'''
