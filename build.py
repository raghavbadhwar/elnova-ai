"""Build the complete local site with the Python standard library."""
import json
import pathways, collection, enter, planner, front, voice_sample, atelier, live
from pathlib import Path
from html import escape
from services import services, scenarios, outcomes
from cases import service_case
from readings import reading_tool
from current import plates
from industries import sectors
from calculators import calculator
from products import pilots, setup, pilot, profiles
from flagships import offers, demo, brief, handover
from exhibits import audit_example, chapters

plates()


out=Path('site')
collection.drawings(out)

paths={i:'/'+url.removeprefix('https://elnovaai.com/').strip('/') for i,url in enumerate(Path('sources.txt').read_text().splitlines(),1)}
paths={i:p+'/' if p!='/' else p for i,p in paths.items()}
articles={int(k):v for k,v in json.loads(Path('editorial.json').read_text()).items()}
names=dict(enumerate(['','Home','Solutions','Audit','About','FAQ','Trust & privacy','Blog','Compare','Scorecard']))
names.update({i:s[0] for i,s in services.items()})
names.update({i:a['title'] for i,a in articles.items()})
for i,(slug,name,*_) in sectors.items():
    paths[i]=f'/industries/{slug}/'
    names[i]=name
paths[34]='/careers/'
names[34]='Careers'
form='https://docs.google.com/forms/d/e/1FAIpQLSc5fUVCRqW_BpFN3SJAnxsFbv1SrBgBRIx5E1vzsjSazxSJ_w/viewform'
mail='<a href="mailto:elnova@elnovaai.com">elnova@elnovaai.com</a>'
arrow='<span aria-hidden="true">↗</span>'
def link(i,label='',cls=''):
    return f'<a class="{cls}" href="{paths[i]}">{label or names[i]}</a>'
def go(i,label=''):
    return link(i,(label or names[i])+arrow,'go')
def tag(t):
    return f'<div class="tag">{t}</div>'
call=f'<a href="{form}" class="btn" rel="noreferrer" aria-haspopup="dialog">Request a call {arrow}</a>'
logo=link(1,'<img src="/signal.svg" alt="">Elnova AI','logo')
groups=enter.groups
def photo(which,priority=False):
    loading='eager' if priority else 'lazy'
    return f'<img class="plate" loading="{loading}" src="/editions/{which}.webp" alt="" width="760" height="504">'
def industry_links(cards=False):
    rows=''
    for i,(slug,name,headline,_,packages) in sectors.items():
        img=atelier.photo(slug, "home" if cards else "hall")
        title=link(i,f'{img}<span>{name} {arrow}</span>','industryLink')
        options=''.join(f'<a href="{paths[i]}#{key}">{label}</a>' for key,label,*_ in packages)
        offer=offers[i]
        if cards:
            title=link(i,f'{img}<small>{name}</small><span>{offer["title"]} {arrow}</span>','industryLink')
            options=f'<p>{offer["promise"]}</p><a class="go" href="/demo/{slug}/">Try the demo →</a><a class="go calcJump" href="{paths[i]}#calculator">Estimate the impact ↓</a>'
        else:
            options=f'<a class="demoEntry" href="/demo/{slug}/">Try the demo →</a><a href="{paths[i]}#calculator">Impact calculator</a>'+options
        rows+=f'<div class="market">{title}<div class="offerLinks">{options}</div></div>'
    return rows

def industry_index():
    return f'<section class="wrap markets" id="industries"><h2>What would you like to improve?</h2><div>{industry_links(True)}</div></section>'

import review

def page(i,body,desc='',close=True):
    family=next((k for k,(_,_,ids) in enumerate(groups) if i in ids),-1)
    nav=enter.navigation(link,paths,industry_links(),i)
    prompt={1:'Where could your team save time?',2:'Which task slows you down?',5:'Still have a question?',10:'Where do approvals stall?',13:'Where does your team need an engineer?',14:'Which renewals slip through?',17:'Which decisions do you need to trace?',18:'What should stay inside the practice?',3:'Bring one workflow to the call.',4:'Talk to Elnova.',8:'Talk through your options.',11:'Which requests need a person?',12:'Which documents slow you down?',15:'Which tools need to connect?',16:'How do you build your report?',19:'Who will run the workflow?',20:'How do guests find you?'}.get(i,'Where do enquiries get stuck?')
    end=f'''<section class="contact"><div class="wrap"><h2>{prompt}</h2><div><p>Get an instant estimate for one task. Ask for a consultant’s written plan if you’d like a second opinion.</p><div class="actions"><button class="btn" data-review>Start my free review ↗</button>{call.replace('class="btn"', 'class="go"')}</div></div></div></section>''' if close else ''
    if i in services:
        end=f'''<section class="wrap invitation"><div><h2>{prompt}</h2><p>Get a first assessment of this workflow before sharing contact details.</p></div><button class="btn" data-review>Review this task ↗</button></section>'''
    if i==7 or i>=21:
        end=''
    if i in (4,5,8):
        end=f'<section class="wrap invitation"><h2>{prompt}</h2><div class="actions">{call}{mail}</div></section>'
    title=names[i] if i!=1 else 'Solutions for real estate, hospitality and medical practices'
    file=out/paths[i][1:]/'index.html'
    file.parent.mkdir(exist_ok=True,parents=True)
    assets='<link rel="stylesheet" href="/score.css"><script defer src="/score.js"></script>' if i==9 else ''
    if i in sectors:
        assets='<link rel="stylesheet" href="/flagship.css"><script defer src="/flagship.js"></script>'
        assets+=f'''<link rel="stylesheet" href="/showroom/studio.css"><link rel="stylesheet" href="/calculators.css">
        <link rel="stylesheet" href="/showroom/day.css"><script defer src="/showroom/day.js"></script><script defer src="/showroom/studio.js"></script><script defer src="/showroom/{sectors[i][0]}.js"></script><script defer src="/calculators.js"></script>'''
        if i==33: assets+='<link rel="stylesheet" href="/showroom/hotel.css">'
    if i in articles:
        assets='<link rel="stylesheet" href="/readings.css"><script defer src="/readings.js"></script>'
    if i==12:
        assets='<link rel="stylesheet" href="/invoice.css"><script defer src="/invoice.js"></script>'
    if i==1:
        assets+='<link rel="stylesheet" href="/planner.css"><script defer src="/planner.js"></script>'
    if i==3:
        body=body.replace('<div class="ex-choices"', '<a href="/samples/audit.pdf" download class="go">Download sample audit · PDF ↓</a><div class="ex-choices"',1)
    if i==3:
        body+='<div class="wrap reviewCompare"><h2>Which review fits?</h2><p>Get a free plan for one workflow. Choose the paid audit to compare multiple teams and tools. If the scope is clear, request an implementation proposal directly.</p><div class="actions"><button class="btn" data-proposal>Request a proposal ↗</button><button class="go" data-review>Start my free review →</button></div></div>'
    if i==4:
        body+=live.evidence()+'<div class="wrap reviewCompare"><h2>Who checks your plan?</h2><p>A consultant validates the workflow and its assumptions. A founder checks the scope and pricing before you receive a commercial proposal.</p></div>' 
        body+='''<section id="careers" class="wrap reviewCompare" aria-labelledby="careers-title">
        <small class="label">Careers</small><h2 id="careers-title">Work with <em>Elnova AI.</em></h2>
        <p>Interested in building AI tools for service teams? Tell us what you’d like to work on and share a project you’re proud of.</p>
        <a class="go" href="/careers/">Explore careers ↗</a></section>'''
    if i==6:
        body+=atelier.connections()+split('What stays on this device?',item('Assessment drafts','The browser saves your inputs separately for each task in the current tab. Reset a review to remove its draft. Use fictional numbers in this local preview.')+item('Review progress','The latest review receipt in this tab lets you check its status. Forget the receipt to remove that link from the tab. This does not delete the enquiry from the local inbox.'))

    if i==5:
        body=body.replace('<input id="faqSearch"', '<div class="shortcuts"><a href="/#delivery">Pricing &amp; fees ↗</a><a href="/trust/">Data handling ↗</a><a href="/audit/#audit-example">Sample audit ↗</a></div><input id="faqSearch"')
    if i in sectors:
        assets+='<script defer src="/pathways.js"></script><script defer src="/boards.js"></script>'
        body=body.replace('<section class="wrap sectorHead">',atelier.sector_nav()+'<section class="wrap sectorHead">')
        body=body.replace('class="wrap split"><h2>Will it fit','id="answers" class="wrap split"><h2>Will it fit')
    canonical='https://elnovaai.com'+paths[i]
    html=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)} | Elnova AI</title><meta name="description" content="{escape(desc or title+' from Elnova AI. Explore practical ways to improve business operations.')}">
<link rel="canonical" href="{canonical}"><meta property="og:url" content="{canonical}"><meta property="og:title" content="{escape(title)} | Elnova AI"><meta property="og:type" content="website"><meta property="og:description" content="{escape(desc or title)}"><meta property="og:image" content="https://elnovaai.com/atelier/share.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/signal.svg"><link rel="preload" href="/type/5.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/manual.css"><script defer src="/manual.js"></script><link rel="stylesheet" href="/edition.css"><script defer src="/edition.js"></script>{assets}<link rel="stylesheet" href="/finish.css"><link rel="stylesheet" href="/experience.css"><script defer src="/finish.js"></script><link rel="stylesheet" href="/atelier/site.css"><script defer src="/atelier/site.js"></script><link rel="stylesheet" href="/live/desk.css"><script defer src="/live/desk.js"></script><link rel="stylesheet" href="/polish.css"><link rel="stylesheet" href="/collection.css"><script defer src="/polish.js"></script><link rel="stylesheet" href="/studio.css"><script defer src="/studio.js"></script><link rel="stylesheet" href="/journey.css"><script defer src="/journey.js"></script><link rel="stylesheet" href="/scenarios.css"><link rel="stylesheet" href="/review.css"><link rel="stylesheet" href="/design.css"><link rel="stylesheet" href="/visual.css"><link rel="stylesheet" href="/refine.css"><link rel="stylesheet" href="/industry-motion.css"><script defer src="/review.js"></script><script defer src="/report.js"></script><script defer src="/refine.js"></script><link rel="stylesheet" href="/board-detail.css"><link rel="stylesheet" href="/flow.css"><link rel="stylesheet" href="/unified.css"><link rel="stylesheet" href="/optics.css"><link rel="stylesheet" href="/release.css"><script defer src="/release.js"></script><link rel="stylesheet" href="/service-motion.css"><script defer src="/optics.js"></script><script defer src="/service-motion.js"></script><link rel="stylesheet" href="/signature.css"><link rel="stylesheet" href="/industry-finish.css"><script defer src="/signature.js"></script><script defer src="/industry-finish.js"></script><link rel="stylesheet" href="/field.css"><script defer src="/field.js"></script></head>
<body class="p{i}" data-family="{family}" data-topic="{escape(names[i] if i in services else 'Workflow audit' if i==3 else '')}"><a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar">{logo}<a class="btn" data-review href="/#free-review" aria-haspopup="dialog">Free AI review {arrow}</a><button id="menu" aria-controls="nav" aria-label="Open menu" aria-expanded="false"><i></i><i></i></button><nav id="nav" aria-label="Main">{nav}</nav></div></header>
<main id="main">{body}{end}</main>
{atelier.footer(link,form)}{review.dialog()}{atelier.consultation(form)}{live.desk()}
<dialog id="searchPages" aria-label="Find a page"><div><input type="search" placeholder="Find a page…" aria-label="Search pages"><button aria-label="Close search">×</button></div><nav>{''.join(link(j) for j in names if j)}{''.join(f'<a href="/demo/{v[0]}/">{v[1]} demo</a>' for v in sectors.values())}</nav><p hidden>No matching pages. Try “hotel” or “audit”.</p></dialog><script src="/scenarios.js"></script></body></html>'''
    file.write_text(html)
    if i in sectors:
        slug=sectors[i][0]
        product=out/'demo'/slug
        product.mkdir(exist_ok=True,parents=True)
        workspace=body[body.index('<section id="demo"'):body.index('<section id="scope"')]
        workspace=workspace.replace('href="#scope"',f'href="{paths[i]}#scope"').replace('Scope and costs ↓','Scope and costs →')
        top=f'<div class="wrap productTitle"><h1>{names[i]} <em>workspace</em></h1><a href="{paths[i]}">View the offer ↗</a><a href="#pilot">Pilot ↓</a></div>'
        product_html=html.replace(canonical,'https://elnovaai.com/demo/'+slug+'/').replace(body,top+workspace+'<div class="wrap practiceDemo"><button id="trySlots">Try a practice booking ↗</button><small>Fictional times only. No contact details needed.</small></div>').replace(f'class="p{i}"',f'class="p{i} product"').replace('<title>', '<title>Interactive demo · ')
        (product/'index.html').write_text(product_html)
    if i==1:
        (out/'concepts').mkdir(exist_ok=True)
        (out/'concepts/light.html').write_text(html)
def headline_style(text, ending):
    """Keep the words of the heading intact when copy changes."""
    if ending and text.endswith(ending):
        return text[:-len(ending)]+'<em>'+ending+'</em>'
    return text

def intro(t,h,p,extra=''):
    h=headline_style(h,{
        'The Elnova Audit':'Audit', 'The people behind Elnova.':'behind Elnova.',
        'Common questions':'questions', 'How we handle your data':'your data',
        'Field notes':'notes', 'Compare your options':'your options',
        'AI readiness scorecard':'scorecard'
    }.get(h))
    return f'<section class="wrap intro">{tag(t)}<h1>{h}</h1><p>{p}</p>{extra}</section>'
def rows(ids):
    return ''.join(link(i,f'<span class="num">{k:02}</span><strong>{names[i]}</strong><span>{services[i][1] if i in services else articles[i]["lead"]}</span>{arrow}','row') for k,i in enumerate(ids,1))
def split(h,content,eyebrow=''):
    anchor={'The audit':'terms','The build':'implementation','Working together':'working','On this site':'browsing','Client work':'client'}.get(h)
    target=f' id="{anchor}"' if anchor else ''
    return f'<section{target} class="wrap split"><h2>{h}</h2><div>{content}</div></section>'
def item(h,s):
    return f'<div class="item"><h3>{h}</h3><p>{s}</p></div>'
def folds(data):
    return ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in data)
def band():
    return f'<section class="band wrap"><h2>Check your workflow</h2><p>Eight questions about one process. No email required.</p>{go(9,"Take the free scorecard")}</section>'
lead='Elnova helps property agents arrange viewings, hotels take direct bookings and clinics turn missed calls into confirmed appointments.'
home=front.landing(sectors,paths,form)+voice_sample.section()+front.tools(paths)+planner.render()+front.capabilities()+review.feature()+enter.offer()+enter.delivery(call)
page(1,home+front.people(),lead)
(out/'404.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page missing | Elnova AI</title><link rel="stylesheet" href="/manual.css"><link rel="stylesheet" href="/finish.css"><link rel="stylesheet" href="/design.css"><link rel="stylesheet" href="/visual.css"><link rel="stylesheet" href="/signature.css"><main class="wrap mast missing"><div><a class="logo" href="/"><img src="/signal.svg" alt="">Elnova AI</a><small class="label">Error 404</small><h1>Page <em>not found.</em></h1><div class="actions"><a class="btn" href="/">Back to home ↗</a> <a class="go" href="/services/">Explore solutions ↗</a> <a href="/#search">Search pages</a></div></div><div class="object"><img src="/ribbon.webp" alt=""></div></main></html>')
def directory():
    tours=[
        (12,'Find a missing purchase order','Trace a field to the invoice and see when finance has to step in.'),
        (18,'Decide what to share with a model','Check which appointment details reception needs and which should stay private.'),
        (11,'Try a booking change','See when a guest needs the duty manager to step in.')]
    jobs={11:'Answer booking questions',10:'Route requests for approval',14:'Follow up with leads',12:'Extract details from documents',15:'Connect your software',16:'Prepare recurring reports',20:'Check how AI describes you',13:'Build a tool with your team',18:'Control access to data',17:'Track compliance checks',19:'Train your team'}
    cards=''
    filters='<button aria-pressed="true">All 11 services</button>'
    groups_html=''
    flows=[('Call','Qualify','Handover'),('Capture','Route','Follow up'),('Question','Sources','Approval')]
    for k,(h,p,ids) in enumerate(groups):
        trail=''.join(f'<b>{stage}</b>' for stage in flows[k])
        cards+=f'''<a class="pathCard" href="#group{k}">
        <div class="pathArt"><img alt="" src="/family-{k}.svg"></div>
        <div class="pathCopy"><h2>{h}</h2><p>{p}</p><div class="serviceTrail">{trail}</div>
        <span>Explore {len(ids)} services <i aria-hidden="true">↓</i></span></div></a>'''
        filters+=f'<button aria-pressed="false">{h}</button>'
        links=''.join(link(j,f'<strong>{jobs[j]}</strong><span>{services[j][1]}</span>{arrow}','serviceLink') for j in ids)
        route,action,reason=tours[[2,0,1][k]]
        tour=f'<div class="tour">{go(route,action)}<p>{reason}</p></div>'
        artwork=('reception','automation','systems')[k]
        groups_html+=f'<section id="group{k}"><div class="groupTitle"><img class="plate serviceArt" src="/service-{artwork}.svg" alt="" width="600" height="380"><h2>{h}</h2><p>{p}</p></div>{enter.walkthrough(k)}{tour}{links}</section>'
    return f'{enter.finder()}<div class="wrap pathCards">{cards}</div><div class="wrap directory" id="directory"><h2>Service directory</h2><button class="go" id="allServices" hidden>Browse all 11 services ↓</button><div class="filters" role="group" aria-label="Filter by business problem" hidden>{filters}<output id="serviceCount" aria-live="polite">11 services</output></div><div class="roster">{groups_html}</div></div>'
page(2,'<section class="wrap pathIntro"><small class="label">Solutions</small><h1>What could your team <em>hand off?</em></h1><p>Choose a task to explore the services, try an example and see where your team stays in control.</p></section>'+directory()+atelier.experience(sectors)+industry_index()+band())
service_context={
    10:(31,'Reception can route appointment changes to the right desk and keep the original booking until someone confirms the new time.'),
    11:(33,'A hotel assistant can answer questions about checkout hours. A disputed refund goes to the duty manager with the booking terms.'),
    12:(33,'Hotel finance can check a supplier invoice against the approved purchase before it reaches the ledger.'),
    13:(33,'An embedded engineer and the hotel team can test what “closed” means for a room service order before connecting it to billing.'),
    14:(32,'When a property manager leaves, upcoming lease renewals still need an owner and a follow-up date.'),
    15:(32,'Match a property management invoice to one account even if the same payment update arrives twice.'),
    16:(32,'An agency can review listing enquiries and spend while holding fee totals until billing catches up.'),
    17:(31,'A practice manager can trace who authorised an equipment purchase when the usual approver was away.'),
    18:(31,'For an appointment change, keep clinical notes out of the scheduling request. Agree who can see the booking details.'),
    19:(33,'Practise a stalled room service order at shift change. Check whether the kitchen received it before sending a second ticket.'),
    20:(33,'Check which hotel pages appear in answers about late checkout and whether a direct booking has a traceable source.')}
for i,(name,summary,topic,steps,story,scope,test,related) in services.items():
    headline,question,response,deliverables=scenarios[i]
    emphasis={10:'when an approver is away.',11:'on booking changes.',12:'hotel supplier invoices.',
              13:'an embedded engineer.',14:'an owner.',15:'across systems.',16:'is incomplete.',
              17:'a clinic purchase.',18:'routine scheduling.',19:'a stalled order.',20:'discover your hotel.'}
    heading=headline_style(outcomes[i][0],emphasis.get(i))
    title=f'<section class="wrap detailTitle" style="--line-art:url(/imprint-{i-10}.svg)"><div class="crumb">{link(2,"← Solutions","go")}<span>{name}</span>{link(service_context[i][0],names[service_context[i][0]]+arrow,"sectorCrumb")}</div><h1>{heading}</h1><p>{summary}</p><div class="serviceJump"><a class="go" href="#sample-report">See a sample handover ↓</a><button type="button" class="go" data-review>Review this task for free ↗</button></div></section>' 
    case=service_case(i,topic,question,response)
    notes=f'<section class="wrap commentary"><div class="narrative"><h2>{headline}</h2><p>{story}</p><aside>{test}</aside></div></section>'
    scope_html=split(deliverables,''.join(f'<h3 class="scope"><span class="num">{k:02}</span>{part}</h3>' for k,part in enumerate(scope.split('|'),1)))
    if i in (11,14,19):
        # Put the operator's question beside the concrete scope.
        body=title+case+f'<div class="wrap paired">{notes}{scope_html}</div>'
    elif i==20:
        body=title+case+scope_html+notes
    else:
        body=title+case+notes+scope_html
    body+='<div class="wrap serviceLimits">'+pathways.boundaries()+'</div>'
    sector=service_context[i][0]
    body+=f'<section id="sample-report" class="wrap scenarioReport"></section><aside class="wrap sectorNote">{go(sector,"Explore "+offers[sector]["title"].lower())}<p>{service_context[i][1]}</p></aside>' 
    page(i,body+f'<nav aria-label="Related reading" class="wrap related">{go(3,"How the audit works")}{go(related)}</nav>',summary)
page(3,intro('Paid discovery  /  Fixed scope and fee','The Elnova Audit','Trace a clinic callback, a property viewing or a hotel handover. See where work stalls, what it costs and which changes are worth making.',f'<div class="actions">{call}{go(8,"Compare options")}</div><small>The 30-minute introductory call is free. If you already have a clear brief, ask whether we can quote directly. The audit is a separate paid engagement.</small>' )+
'''<div class="wrap terms" id="audit-terms"><div><strong>2–3 weeks</strong>Typical audit length. Allow up to four for complex operations.</div><div><strong>Full fee credit</strong>The entire audit fee comes off the build if you proceed.</div><div><strong>Your decision</strong>If the evidence doesn’t support a build, we recommend stopping.</div></div>'''+
audit_example()+
split('How we rank the work',item('Follow one real case','Your team walks us through a request. We check where people retype data, which fields go missing and who decides what happens next.')+item('Estimate the cost','We use task frequency, time per task and rework to estimate weekly hours and monthly cost. The ranked list shows the assumptions behind each estimate.')+item('Decide what to build','Where the evidence supports a build, you get a proposal with scope and a suggested starting point. We agree on tests, documentation, training and initial check-ins. Ongoing support and monitoring require a separate agreement.')+go(5,'Audit questions'))+band())
page(4,'<div class="founders wrap">'+'<img class="plate" src="/campaign/workshop.webp" alt="Illustration of a workflow planning session" width="1152" height="768">'+intro('About Elnova AI','The people behind Elnova.','We focus on medical practices, real estate and hospitality. Hiral traces where work slows down. Deepshikha turns the findings into systems the team can run. We’re based in India and work with teams around the world.')+'</div>'+
''.join(split(n,f'{tag("Co-founder · "+role)}<p class="story">{bio}</p><a class="go" href="https://www.linkedin.com/in/{slug}/">LinkedIn {arrow}</a>') for n,role,bio,slug in [
('Deepshikha Chhaperia','Strategy and growth','At Google, Deepshikha built security testing infrastructure. Her engineering work has since included an AI vulnerability scanner, text-to-speech technology for India and a production voice bot. She builds the systems the audit identifies.','deepshikha-chhaperia'),
('Hiral Badhwar','Clients and operations','At EY, Hiral investigated operational problems inside large organisations and built the business case for change. At Elnova she works with clients to understand how work actually moves before the team scopes a build.','hiral-badhwar-199739355')]))
page(5,intro('FAQ','Common questions','How we work with medical practices, property teams and hotels, from the first conversation to handover.','<input id="faqSearch" type="search" aria-label="Search questions" placeholder="Search questions and answers"><small id="matches" role="status"></small><nav class="topics" aria-label="Question topics"><a href="#terms">Audit</a><a href="#implementation">Build</a><a href="#working">Working together</a></nav>')+
split('The audit',folds([
('Do I need an audit for a defined project?','Bring a sample request and the names of the systems involved to the free introductory call. We’ll check whether we can quote directly. If the underlying problem needs investigation, we’ll explain the paid audit before you decide.'),
('What is the Elnova Audit?','A paid, fixed-scope review of your workflows, systems and data. You receive ranked findings, a cost breakdown and a recommendation on what to tackle first.'),
('How long does it take?','Typically two to three weeks. Larger or more complex operations may need four. We agree the scope before starting.'),
('What should we prepare?','Make time for the people doing the work to walk us through their tools and an example of the process, including the workarounds.'),
('What if there’s no worthwhile fix?','We’ll explain what we found and stop there.'),
('Is the audit fee credited?','Yes. If you go ahead with the build, we deduct the full audit fee.')])+go(3,'Audit details'))+
split('The build',folds([
('Does every project involve AI?','No. A simpler process, a direct integration or a fixed rule can be the better choice.'),
('What will I pay for?','Ask for implementation, recurring software and usage charges, and any ongoing support to be listed separately. Third-party fees and advertising spend depend on your choices. Confirm the quote and responsibilities before committing.'),
('How long does a build take?','Allow roughly three to four weeks for a single automation and six to twelve for a more involved integration or AI system. We set the timeline during scoping.'),
('Can we keep our tools?','We start with what you use today. We’ll discuss replacing a tool only if the audit identifies a strong reason.'),
('What happens after launch?','We provide documentation, a team walkthrough and follow-up check-ins. Ongoing support is available on a monthly retainer.')] ))+
split('Working together',folds([
('What if our systems cannot connect?','Check access and vendor permissions before agreeing a build. We can review a staff-managed handover or recommend stopping if a safe, useful connection is not practical.'),
('Where are you based?','We’re based in India and work globally.'),
('How do international projects work?','We work remotely and arrange video calls around your time zone. We discuss on-site requirements for embedded work during scoping.'),
('What does a retainer cover?','Within the agreed scope, this can include monitoring, fixes, API and data structure updates, minor changes and a monthly review. You can keep your own tool accounts or have Elnova manage the infrastructure. New builds are scoped separately.'),
('How do we get started?','Start a Free AI Opportunity Review. See your estimate immediately, then request a written plan by email. A call is optional. You can also email '+mail+'.')])))
page(6,intro('Trust & privacy','How we handle your data','A guide to enquiries and client work, based on Elnova’s June 2026 privacy statement.','<nav class="topics" aria-label="Privacy topics"><a href="#browsing">On this site</a><a href="#client">Client work</a>'+mail+'</nav>')+
enter.privacy_map()+split('On this site',item('Browsing and scoring','This preview counts page visits and actions by industry on the local server, without advertising cookies or visitor profiles. Counts exclude contact details, plan contents and calculator values. The selected industry and non-personal planning choices may be remembered in the current browser tab. Scorecard answers stay in the page and clear on reload. Links to other websites take you to services with their own privacy practices.')+
item('Practice receptionist','Typed questions and short microphone clips are processed by the local preview on this device. Audio is transcribed for review. The conversation clears when closed. Practice reservations store a random reference, industry and test time locally. A confirmed local consultation also stores your name and email on the host Mac for follow-up. Contact Elnova to request deletion. Use fictional information only.')+
item('Call requests','The local inbox stores the details you submit, your request, source page and optional time for follow-up. No email is sent automatically. Use fictional details in this preview. You can choose to use your own email app or Google Forms instead. If you submit the form, Google delivers the contact and business information you provide to our workspace. We use it to respond, arrange a call and follow up on your enquiry. We don’t sell it or share it for others’ marketing.')+
item('Providers','Elnova lists Google Forms and Workspace for enquiries and Vercel for hosting the public site. Hosting logs may include IP addresses, timestamps and browser details for reliability and abuse prevention.'))+
split('Client work',item('Access and confidentiality','We agree on the scope, security requirements, data handling and confidentiality terms in writing before work begins. Elnova reports using multi-factor authentication for administrative access to hosting and email.')+
item('Retention and requests','The local preview keeps enquiries until manually deleted. Founders oversee records. Assigned team members see details relevant to their role. Use fictional details and omit patient information. Email '+mail+' to request access, correction or deletion, or to ask a privacy question.')+item('Security concerns','Please report issues privately to '+mail+' with steps to reproduce the problem. Allow time for investigation before public disclosure.')),close=False)
for i,h,p,ids in [(7,'Field notes','Practical guides for clinic managers, real estate teams and hotel operators.',[21,27,26,25,24,23,22]),(8,'Compare your options','Should your practice, agency or hotel use an existing tool, build in-house or bring in Elnova?',[28,29,30])]:
    if i==7:
        library='<div class="wrap digest">'+''.join(link(j,photo(j,j==21)+f'<div>{tag(articles[j]["category"])}<h2>{names[j]}</h2><p>{articles[j]["lead"]}</p><span class="go">Read article {arrow}</span></div>') for j in ids)+'</div>'
    else:
        library=atelier.compare()+enter.matrix()+f'<div class="wrap group">{rows(ids)}</div>'
    if i==7: library=pathways.guides()+library
    page(i,intro("Resources  /  "+names[i],h,p)+library+band())
reading_context={
    21:(31,'Try this distinction on a callback queue. A fixed rule can assign a desk. An ambiguous request needs someone to read it.'),
    22:(33,'Time one late checkout request from the first message to the housekeeping update. Count waiting separately.'),
    23:(33,'Ask how the assistant handles a disputed refund and where a duty manager sees the conversation.'),
    24:(31,'Map a fictional appointment change. Check whether any clinical notes could reach a tool that only needs a booking reference.'),
    25:(33,'Compare a hotel supplier invoice with its purchase order. Which reference should stop posting if it is missing?'),
    26:(32,'Rebuild one weekly viewing report. Which totals should wait when a listing feed is late?'),
    27:(32,'Try a neighbourhood-specific question about finding a rental agent. Record the agencies mentioned and the sources cited separately.'),
    28:(31,'Who at the practice has time to map callbacks and test what happens when two people request the same slot?'),
    29:(33,'Does the hotel need a wider systems review, or a working handover between reception and housekeeping?'),
    30:(32,'Try a listing enquiry with an absent agent. Can the connector flag the missing owner for the branch lead?')}
reading_tasks={21:0,22:1,23:'ai-agents',24:1,25:'document-intelligence',26:'reporting-analytics',27:'ai-search-analytics',28:0,29:1,30:'systems-integration'}
for i,a in articles.items():
    index=7 if i<28 else 8
    credit='<small>Adapted from '+f'<a href="https://elnovaai.com{paths[i].rstrip("/")}">Deepshikha Chhaperia’s original article&nbsp;{arrow}</a></small>' if i<28 else ''
    cover='<nav class="chapters" aria-label="On this page">'+''.join(f'<a href="#part{k}">{heading}</a>' for k,(heading,*_) in enumerate(a['sections'],1))+'</nav>' 
    minutes=max(1,round(sum(len(p.split()) for section in a['sections'] for p in section)/210))
    credit+=f'<small class="readTime">{minutes} min read</small>'
    art=photo(i,True) if index==7 else f'<img class="choiceArt" src="/knot-{i-28}.svg" alt="">'
    body=f'<article class="wrap" data-sector="{sectors[reading_context[i][0]][0]}" data-task="{reading_tasks[i]}"><div class="articleTop"><div>{art}{go(index)}{tag(a["category"])}<h1>{a["title"]}</h1>{credit}</div>{cover}</div><div class="reading"><p class="story">{a["lead"]}</p>'
    if index==8: body+=reading_tool(i)
    for k,(heading,*ps) in enumerate(a['sections']):
        body+=f'<h2 id="part{k+1}">{heading}</h2>'+''.join(f'<p>{p}</p>' for p in ps)
        if k==0 and index==7: body+=reading_tool(i)
    body+=enter.fieldwork(i)
    sector,application=reading_context[i]
    body+=f'<aside class="sectorNote">{go(sector,offers[sector]["title"])}<p>{application}</p></aside>'
    next_link=go(index,"More from the blog" if index==7 else "All comparisons")
    action=call if index==8 else go(a["related"])
    body+=f'<nav class="further" aria-label="Next steps">{action}{next_link}</nav></div></article>'
    page(i,body,a['lead'])
page(9,'<div id="quiz">'+intro('Free · 8 questions · About 3 minutes','AI readiness scorecard','Pick one task at your clinic, real estate agency or hotel, such as a callback, a viewing or a guest request. See which step to investigate first.', '''<button class="btn" id="start">Start the scorecard →</button><p class="note">No email required. Answers stay on this page. Each answer adds 0 to 3 points for potential friction. The total is a self-check, with no industry comparison.</p><noscript>Enable JavaScript to use the scorecard.</noscript>''')+'</div>',close=False)

for i,(slug,name,headline,lead,packages) in sectors.items():
    offer=offers[i]
    options=''
    for k,(key,label,problem,items,owner,measure) in enumerate(packages):
        model={
            'lead-response':'Ask for setup and messaging costs separately, including CRM access.',
            'listing-website':'Separate the site build from hosting, maintenance and listing feed fees.',
            'ai-discovery':'Quote the initial review separately from content production and ongoing measurement.',
            'campaigns':'Confirm creative work, buying, management fees and media spend as separate items.',
            'guest-inbox':'Separate setup from booking software and ongoing message charges.',
            'shift-handover':'Specify which departments are included and quote overnight support separately.',
            'room-readiness':'Check the cost of each connection and any additional staff licences.',
            'callbacks':'Check phone log access and call charges. Voice answering requires a separate assessment.',
            'scheduling':'Separate calendar setup from recurring licences and reminder fees.',
            'intake':'Agree on secure storage, access controls and any recurring vendor fees.'}
        included=''.join(f'<li>{line}</li>' for line in items.split('|'))
        options+=f'''<details class="package" name="package"{" open" if k==0 else ""}>
        <summary id="{key}">{label}</summary>
        <div class="termsheet"><p>{problem}</p><h3>Proposed deliverables</h3><ul>{included}</ul>
        <h3>Decisions and dependencies</h3><p>{owner}</p><h3>What to measure</h3><p>{measure}</p><h3>What to price</h3><p>{model[key]}</p>
        {brief(i,form,label)}</div></details>'''
    headline,lead={
        32:('Turn property enquiries <em>into viewings.</em>', 'Qualify buyers, coordinate visits and track follow-ups. Your agent confirms access before anyone promises a viewing.'),
        33:('Give every guest <em>a smoother stay.</em>', 'Answer booking enquiries and pass guest requests between reception, housekeeping and the next shift. Your team approves changes.'),
        31:('Make it easier to <em>reach reception.</em>', 'Organise callbacks and appointment requests. Reception verifies identity and confirms changes. Clinical decisions stay with your team.')
    }[i]
    experience={32:'Explore the pipeline',33:'Try the room board',31:'Explore the diary'}[i]
    body=f'''<section class="wrap sectorHead"><div class="crumb">{link(2,"← Solutions","go")}<span>{name}</span></div>
    <div class="sectorPitch"><h1>{headline}</h1><p>{lead}</p><div class="actions"><a class="btn" href="#routes">{experience} ↓</a><button class="go" data-review>Free AI review ↗</button></div><small>{'Illustrative example · Administrative requests only' if i==31 else 'Interactive example · Fictional records'}</small></div>
    {live.environment(slug)}</section>'''
    shell=demo(i,slug)
    shell=shell[:shell.index('<div class="studioTop">')]+setup(i)+shell[shell.index('<div class="switchView"'):]
    scope=f'<div class="pilotIntro"><strong>First pilot · {pilots[i][0]}</strong><a href="#pilot">See what’s included ↓</a></div>'
    shell=shell.replace('<div class="dayMode">',scope+'<div class="dayMode">')
    body+=pathways.panel(slug)+shell+calculator(i)+pilot(i,form)
    body+=f'''<section id="scope" class="wrap split"><div><h2>{offer['title']}</h2><p class="fit">{offer['fit']}</p></div>
    <div>{item('What you receive',offer['core'])}{item('What we need from you',offer['needs'])}
    {item('Costs to separate',offer['costs'])}{item('What stays with your team',offer['limits'])}
    {item('How to test the handover',offer['success'])}{handover(i)}{brief(i,form)}</div></section>
    <details class="fold"><summary class="wrap">Compare service packages</summary><section class="wrap packages"><div><h2>Choose your scope</h2>
    <p>Start with the part that costs your team the most time. Each option below can be discussed separately. Confirm the final scope and price before committing.</p></div><div>{options}</div></section></details>'''
    body+=split('Will it fit your systems?',item('Check before adding software','If your existing tools already handle the problem, start there. Bring the product names, account permissions and one fictional example. Check what can be read, updated and exported before committing.')+
        item('Agree ownership in writing','Name the owner of the accounts, configured systems, content and data. Specify who pays vendors and what you can export or keep using if support ends.')+
        item('Plan for downtime','Choose a manual fallback, the person who can pause updates and who reconciles records when service returns. Confirm support hours, response terms and exclusions before launch.'))
    body+=split('What happens next?',item('Free review and optional call','Get an instant estimate and request a written plan. You can also walk us through an example on a 30-minute call without sharing personal data. If the work is well defined, ask whether we can quote directly after checking compatibility.')+
        item('When discovery is needed','For a problem spanning teams, the paid 2–3 week audit ranks opportunities and estimates time and cost. If a build makes sense, you get a proposal. We credit the full audit fee toward that build with us.')+
        item('Delivery and ownership','Agree the scope, price, timeline and acceptance checks before work starts. Each build includes documentation, a team walkthrough and initial check-ins. Ongoing support and monitoring require a separate agreement.')+go(3,'Explore the audit')+brief(i,form))
    body+='<section class="wrap sectorClose"><div><small class="label">Free AI Opportunity Review</small><h2>Start with <em>your numbers.</em></h2><p>See an estimate before sharing your email. A consultant can then check your assumptions and prepare a written plan. A call is optional.</p></div><button class="btn" data-review>Start my free review ↗</button></section>'
    close_text={32:'Find where buyers <em>drop out.</em>',33:'Review your <em>guest handover.</em>',31:'Review your <em>reception workload.</em>'}
    body=body.replace('Start with <em>your numbers.</em>',close_text[i])
    page(i,body,lead,close=False)

page(34,enter.careers(),'Explore working on AI systems, workflow design and customer delivery at Elnova AI.')
urls=list(paths.values())+['/demo/'+s[0]+'/' for s in sectors.values()]
(out/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>https://elnovaai.com{path}</loc></url>\n' for path in urls)+'</urlset>')
(out/'robots.txt').write_text('User-agent: *\nAllow: /\nDisallow: /concepts/\nSitemap: https://elnovaai.com/sitemap.xml\n')

(out/'atelier/audit-report.html').write_text(atelier.audit_report(chapters))
(out/'mobile.html').write_bytes(Path('studio/final/mobile.html').read_bytes())
