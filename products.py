"""Local product workspaces and proposed acceptance plans."""
from flagships import brief

profiles={
32:('Agency','Cedar Realty','Agents','Monthly enquiries','leads','Lead source',['Website','WhatsApp','Meta ad','Portal']),
33:('Hotel','The Courtyard','Rooms','Monthly occupied nights','nights','Reservation source',['Booking engine','Front desk','Channel manager']),
31:('Practice','Northline Clinic','Practitioners','Monthly calls','calls','Callback source',['Phone log','Reception desk','Web requests'])}

def setup(i):
    kind,name,team,volume,key,label,choices=profiles[i]
    return f'''<div class="workspaceBar"><div><small>{kind} demo · Fictional data</small><strong class="identity">{name}</strong></div>
    <div><button class="personal" aria-expanded="false" aria-controls="setup">Personalise</button>
    <button class="expandView" aria-pressed="false">Full screen</button><button class="clearDemo">Reset ↺</button></div></div>
    <div id="setup" hidden data-key="{key}"><p>Use a nickname and estimates only. Volume fills the first calculator field. Example records stay fictional. Applying restarts the demo.</p>
    <div class="options"><label>{kind} nickname<input maxlength="36" placeholder="{name}"></label>
    <label>{team}<input type="number" min="1" max="99999" inputmode="numeric"></label>
    <label>{volume}<input type="number" min="0" max="10000000" inputmode="numeric"></label>
    <label>{label}<select>{''.join(f'<option>{c}</option>' for c in choices)}</select></label>
    <button class="applyProfile primary">Apply</button></div></div>'''

pilots={
32:('One project, one lead source','Connect one agreed enquiry source to one team’s follow-up queue. Supply a sample listing, ownership rules and CRM permissions.','Replay a duplicate, an unavailable agent and a withdrawn listing. Check that only one agent owns the request and no withdrawn listing can be booked.','Compare unanswered enquiries, attended visits and completed sales by source. Keep seller verification and negotiations with agents.','CRM and inventory','Check lead IDs, listing availability, ownership and the ability to export updates. Test a repeated enquiry before allowing writes.'),
33:('One property, one request type','Route a housekeeping request from the desk to one department. Supply shift responsibilities, room references and escalation rules.','Miss an update and change shifts. The incoming supervisor should see the unresolved request until staff confirm completion.','Compare open requests at handover and staff minutes per request. Managers keep authority over late departures.','PMS and booking engine','Check room IDs, reservation status, read permissions and event timing. Reconcile the manual desk log before replaying any updates.'),
31:('One desk, one appointment change','Trial a callback queue at one busy multi-practitioner desk. Supply fictional appointments, contact rules and authorised staff roles.','Take a proposed slot during a callback. Protect the original appointment and check that an opted-out reminder cannot go out.','Compare callbacks outstanding at closing, reschedules and reception time. Staff verify identity and handle all clinical questions.','Scheduler and phone log','Test reference-only matching, a concurrent slot change and revoked contact permission. Agree retention and authorised staff access before connecting.')}
def pilot(i,form):
    title,scope,test,measure,system,verify=pilots[i]
    levels=''
    if i==32:
        levels='<div class="levels">'+''.join(f'<div><h3>{name}</h3><p>{text}</p></div>' for name,text in [
        ('Lead Response','Capture, qualify and assign incoming enquiries. Flag overdue follow-ups.'),
        ('Property Sales Desk','Add a searchable catalogue, viewing coordination and an agent pipeline through closing.'),
        ('Digital Sales Engine','Discuss website production, AI search visibility, campaign management and attribution separately. Platform access, eligibility and spend need approval.')])+'</div>'
    return f'''<section class="wrap trial" id="pilot"><small>Proposed pilot · Scope and price by agreement</small>
    <h2>{title}</h2><p>{scope}</p>{levels}<div class="trialSteps"><div><h3>Acceptance test</h3><p>{test}</p></div><div><h3>Expansion decision</h3><p>{measure}</p></div></div>
    <details><summary>Check compatibility · {system}</summary><p>{verify}</p>
    <p>Which access can your vendor confirm?</p><select aria-label="Vendor access"><option>Unknown</option><option>Export only</option><option>Read and update</option><option>No access</option></select>
    <p class="fitReply" role="status">Ask for documentation and a test account before quoting integration work.</p></details>
    <p>Agree a baseline, a review date and an exit plan first. If the pilot stops, export the agreed records, revoke access and return open work to the named staff owner. Expansion requires a separate decision.</p>
    <details><summary>How a pilot would run</summary>
    <p><b>Before connecting anything</b> · Walk through a recent example with identifying details removed. Check what your existing software can already do. Agree the baseline, owner, stop conditions and written costs.</p>
    <p><b>Trial and review</b> · Replay the acceptance test on sample records. Compare proposed actions with staff decisions before enabling any agreed live steps. Keep the manual route available.</p>
    <p><b>Handover</b> · Run the test with your team. Document the controls, exceptions, export and shutdown steps. Confirm who handles incidents and when. Ongoing monitoring and support need a separate agreement.</p>
    <p>Ask for the named delivery lead, test evidence for your systems and a dated implementation plan before committing.</p></details>
    {brief(i,form,title+' pilot')}</section>'''
