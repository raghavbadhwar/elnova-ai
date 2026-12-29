"""Offer copy and demonstration shell for the three buyer journeys."""
from html import escape
from urllib.parse import urlencode

offers = {
    32: dict(title='Lead response & site visits',
        promise='Give every buyer a reply, a named agent and a next step. See which enquiries turn into attended visits.',
        cta='Discuss my property enquiries', demo='Take a buyer from enquiry to viewing',
        example='Choose a home, hand the buyer to an agent and see what the branch owner can track.',
        fit='For agencies that already receive enquiries but lose track of buyers between the first reply and the viewing.',
        core='An enquiry inbox, qualification questions, listing lookup, agent assignment, viewing reminders and a report from source to attendance.',
        needs='Bring a sample listing, the channels you use, CRM details and the rules for assigning agents. We check what can connect and who keeps prices current.',
        costs='Ask for a setup quote covering channels, listing sources and CRM work. Separate hosting, messaging, software and ad spend from any monthly management fee.',
        limits='Agents verify availability and commercial terms. A website, voice answering and managed campaigns need separate confirmation. No placement or lead volume is guaranteed.',
        success='Try an unavailable agent and a stale listing. Neither should create a confirmed visit. Compare response time and attended visits by source before and after launch.',
        sample='A buyer asks about a listing after hours. What reaches the agent, and how can we track attendance?'),
    33: dict(title='Direct bookings & guest experience',
        promise='Help guests book directly and keep their requests visible from reservations through housekeeping.',
        cta='Discuss my guest journey',demo='Run a stay from enquiry to checkout',
        example='Follow a direct enquiry, request a service and check what the next shift inherits.',
        fit='For hotels where the front desk answers the same questions repeatedly and guest requests get lost between shifts.',
        core='A direct enquiry queue, approved answers, follow-up for incomplete bookings, guest requests with department owners and an open-task report at handover.',
        needs='Bring your booking engine, property management system, policies and shift routines. We check access and test a staff-managed fallback where a connection is unavailable.',
        costs='Separate the initial setup and staff training from booking software, messaging and agreed support. Ask for the coverage window, response terms and escalation contact in writing.',
        limits='Reservations confirms rates and inventory. Staff release rooms. During an outage, use the agreed manual log and reconcile open requests before retrying. Overnight support requires a separate agreement.',
        success='Test a booking change that fails to reach housekeeping. It should stay open. Track confirmed direct bookings, unanswered enquiries and outstanding requests at each handover.',
        sample='A guest asks for a room online and later requests late checkout. How will reservations and housekeeping stay in sync?'),
    31: dict(title='Patient reception & appointments',
        promise='Give reception one place to follow up on missed calls, confirm appointment changes and check registration paperwork.',
        cta='Discuss my reception workload',demo='Work through a missed call',
        example='Take a fictional callback, check the schedule and see what happens if a slot disappears.',
        fit='For busy multi-practitioner clinics where reception juggles incoming calls, appointment changes and incomplete registration forms.',
        core='A callback queue from an agreed source, scheduling requests for staff approval, preference-based reminders and an end-of-day list of unresolved administrative tasks.',
        needs='Bring a fictional booking example, scheduling software details and your contact rules. Before access, agree on fields, providers, authorised roles, retention and how to disconnect.',
        costs='Ask for a setup quote for the phone log and scheduling connection. Identify recurring phone, messaging and software costs. Live voice answering needs a separate feasibility review.',
        limits='Administrative work only. Staff handle identity checks, medical questions and urgent enquiries under practice procedures. Agree who can pause messages and switch back to manual reception. Recording is outside this example.',
        success='Test a slot taken during a callback. The original booking must survive. Compare unresolved callbacks, unconfirmed changes and incomplete forms at closing.',
        sample='How can reception follow up on a missed call without changing an appointment until staff confirm it?')
}

def brief(i, form, label=None):
    offer=offers[i]
    private={32:'buyer contact details',33:'guest details',31:'patient details'}[i]
    topic=label or offer['title']
    text=f"I’d like to discuss {topic}. " + (f"How would this fit into {offer['title'].lower()}? Please cover setup, ongoing costs and what my team would need to provide." if label else offer['sample'])
    draft=urlencode({'subject':'Elnova enquiry · '+topic,'body':text})
    return f'''<div class="briefCall">
    <h3>{escape(label or offer['cta'])}</h3>
    <p>Request a free 30-minute call. We’ll follow up to arrange a time.</p>
    <div class="actions"><a class="btn" href="{form}" rel="noreferrer">Request a call ↗</a>
    <a class="go" href="mailto:elnova@elnovaai.com?{escape(draft)}">Draft email with this brief ↗</a></div>
    <small>Use the topic-specific draft for this package or prepare a call request. Leave out {private}.</small></div>'''

studio_copy={
    32:('Explore a property agency','Browse as a buyer or pick up an after-hours enquiry in the lead inbox. Follow the visit through negotiation and closing.'),
    33:('Handle a guest request','Choose a room as a guest. Confirm it at the front desk and clear the room in Housekeeping. Try a late checkout during the stay.'),
    31:('Take the reception desk','Leave an after-hours request, then open reception and verify the caller. Try a scheduling conflict before you confirm.')}
def demo(i, slug):
    offer=offers[i]
    title,guide=studio_copy[i]
    return f'''<section id="demo" class="wrap simulation" data-sector="{slug}" aria-labelledby="demo-heading">
    <div class="demoHead"><h2 id="demo-heading">{title}</h2><p>{guide}</p></div>
    <div class="dayMode"><button class="watchDay">Watch it work</button><button class="tryDay">Try it yourself</button><a class="caseDay" href="#calculator">Business impact ↓</a></div>
    <div class="perspectives" role="group" aria-label="Walkthrough perspective">
      <button aria-pressed="true">Customer &amp; team</button><button aria-pressed="false">Customer</button><button aria-pressed="false">Team</button></div>
    <div class="day" hidden>
      <div class="dayPhoto"><div class="dayChat"></div></div>
      <div class="dayScript"><div class="dayRail" aria-hidden="true"></div><div class="dayNews" aria-live="polite" aria-atomic="true"></div>
      <div class="dayControls"></div><small class="dayFoot"></small></div>
    </div>
    <div id="studio" hidden>
      <div class="studioTop"><small>Interactive preview · Fictional data</small><button type="button" class="clearDemo">Reset ↺</button></div>
      <div class="switchView" role="group" aria-label="Choose a view"></div>
      <div role="status"></div><div class="livePane" tabindex="-1" role="region" aria-label="Demo workspace"></div>
    </div>
    <small class="onlyStudio">Simulated records and replies. No live connections or bookings. Reset or reload to clear the workspace.</small>
    <div class="studioFoot"><a class="go" href="#calculator">Compare your numbers ↓</a><a class="go" href="#scope">Scope and costs ↓</a></div>
    <details class="tourMode"><summary>Guided tour · {offer['demo']}</summary>
    <p>{offer['example']} This separate walkthrough has its own sample record.</p>
    <div class="console" hidden>
     <div class="consoleBar"><span>Interactive demo · Fictional records</span><button class="startOver" type="button">Reset ↺</button></div>
     <div class="demoBody"><div class="workSurface"></div>
     <div class="desk"><div class="phase"></div><h3 tabindex="-1" aria-describedby="demo-cue"></h3><p class="cue" id="demo-cue"></p><div class="decide"></div></div></div>
     <div class="ownerView" aria-live="polite" aria-atomic="true"><strong>Owner view</strong><dl></dl></div>
    </div><noscript>Enable JavaScript to try the interactive example. The scope and acceptance checks follow below.</noscript>
    </details></section>'''

def handover(i):
    """Illustrative pilot checklist, separate from the commercial agreement."""
    owner, boundary, failure, verify, measure = {
        32: ('Branch lead', 'One property listing, one enquiry channel and one agent rota.',
             'The assigned agent is away. Move the enquiry to the shared branch queue. Keep the viewing pending until another agent accepts and both parties confirm.',
             'Search the CRM for the listing and contact before reassigning. Retain the original source. Record attendance only after the visit.',
             'Count distinct enquiries, confirmed visits and attended visits by source. Keep missed visits visible.'),
        33: ('Duty manager', 'One property, the front desk and housekeeping, across a single shift change.',
             'A late checkout has approval but the housekeeping update fails. Log the approved time in the manual handover and ask the next shift to verify receipt.',
             'Compare the desk log with housekeeping before resending. Record who confirmed the change and when. Do not release a room on a missing status.',
             'At shift change, count outstanding requests, unresolved updates and requests the guest had to repeat.'),
        31: ('Reception lead', 'One appointment calendar and a callback list using fictional references for testing.',
             'The new time is taken while the caller decides. Keep the original appointment, suppress any change message and ask staff to offer another time.',
             'Check the schedule and contact preference before confirming. If records disagree, pause reminders and return the request to reception.',
             'At closing, count callbacks still due and changes awaiting confirmation. Leave names and clinical information out of this summary.')
    }[i]
    tasks=[('Pilot boundary',boundary),('If the handover fails',failure),('Before retrying',verify),('Owner report',measure)]
    return f'''<details class="pilot"><summary>Sample handover guide</summary><div><small>Illustrative pilot · {owner}</small>
        <dl>{''.join(f'<dt>{key}</dt><dd>{value}</dd>' for key,value in tasks)}</dl>
        <p>Before launch, have the named lead run this test without the engineer. Agree who can pause the process and who handles incidents outside working hours.</p></div></details>'''
