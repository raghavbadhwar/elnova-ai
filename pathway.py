"""Reusable buyer-facing examples, scope and implementation checkpoints."""
def decisions():
    stages=[
        ('Discover','Bring one anonymised example','Your team shows where an enquiry waits. We identify its owner, current response time and the outcome worth measuring.','A baseline and a decision on whether to proceed'),
        ('Design','Agree on the boundaries','You approve the questions, replies and exceptions. We map the workflow, including when a person must step in.','A workflow map with named owners'),
        ('Connect','Check the tools','You provide test access. We check permissions and supplier limits. If access is blocked, we agree on a manual handover or stop.','A tested connection or an agreed fallback'),
        ('Test','Rehearse the exceptions','We run fictional cases, duplicate requests and an outage. Staff review the results before authorising live use. Voice has its own approval.','A test record and launch decision'),
        ('Pilot','Start with one workflow','A named team member monitors a limited rollout. We record completed requests, exceptions and staff effort.','A pilot log and handover guide'),
        ('Review','Compare like with like','Review the pilot against a comparable period. Check both the business outcome and the work passed to staff.','A decision to stop, adjust or expand'),
        ('Expand','Choose the next workflow','We scope the next connection, training and support separately. Your team approves the costs before additional work begins.','An optional expansion proposal')]
    tabs=''.join(f'<button aria-pressed="{str(i==0).lower()}">{i+1:02} {item[0]}</button>' for i,item in enumerate(stages))
    panels=''.join(f'<div><h3>{h}</h3><p>{copy}</p><strong>{result}</strong></div>' for _,h,copy,result in stages)
    return f'''<details class="scopeCompare"><summary>How would our current process change?</summary>
    <h3 id="currentExample"></h3><div class="scopeChoices">
    <div><h3>Today</h3><p id="currentProcess"></p></div><div><h3>With Elnova</h3><p id="proposedProcess"></p></div><div><h3>Staff approval</h3><p id="humanCheck"></p></div></div>
    <p>Illustrative workflow. Bring an anonymised example and we’ll compare it with your process.</p></details>
    <details class="scopeCompare"><summary>Which channels and integrations can I include?</summary>
    <div class="scopeChoices">
    <div><h3>Message handling</h3><p>Collect enquiries, reply from approved information and send a structured request to staff. Your team confirms exceptions.</p></div>
    <div><h3>Voice receptionist</h3><p>Add calls after testing the phone connection, languages and transfer to a person. Approve coverage and per-minute fees separately.</p></div>
    <div><h3>Connected operations</h3><p>Add booking or CRM updates after access checks. Agree on permissions, training and support for each workflow.</p></div></div>
    <p><strong>What your one-location quote will include</strong> · Tell us your monthly volume, channels and systems. One-time setup covers workflow design, testing, training and handover. Request separate amounts for monthly support, software licences and usage. Confirm taxes, volume limits and exit terms before signing.</p>
    <a class="go" href="/samples/audit.pdf" download>See a sample audit ↓</a></details>
    <details class="buildSteps"><summary>How does implementation work?</summary>
    <div class="phaseTabs" role="group" aria-label="Implementation stage">{tabs}</div>
    <div class="phaseCards" aria-live="polite">{panels}</div></details>'''
