"""Shared presentation components for the generated site."""

def photo(slug, frame="home"):
    return f'<picture><img src="/campaign/{slug}-{frame}.webp" alt="" width="760" height="504" decoding="async"></picture>'

def consultation(form):
    return f'''<dialog id="consult" aria-labelledby="meetingTitle">
    <div class="meetingHead"><img src="/signal.svg" alt="">Elnova AI<button aria-label="Close" id="dismiss">×</button></div>
    <small id="progress"></small><h2 id="meetingTitle" tabindex="-1">Plan a conversation</h2>
    <div class="step">
    <p id="callHint">Tell us about one task. We’ll use the call to decide if a pilot makes sense.</p>
    <div id="callTopics"><label>Industry<select id="business" required><option value="">Choose your industry</option><option value="real-estate">Real estate</option><option value="hospitality">Hospitality</option><option value="medical">Medical practices</option><option value="other">Other</option></select></label>
    <label>Focus<select id="need" required></select></label></div>
    <label class="include" hidden><input id="include" type="checkbox"> Include my estimate in the email</label>
    <p id="availability" role="status"></p><button id="openTimes" class="btn" hidden>Choose an available time →</button></div>
    <div class="step" hidden><label id="rvBriefLabel" hidden>Review notes<textarea id="rvBrief" maxlength="3500" rows="4"></textarea></label><label>Your name<input id="contactName" maxlength="65" autocomplete="name" required></label>
    <label>Business name (optional)<input id="leadCompany" maxlength="120" autocomplete="organization"></label><label>Work email<input id="contactEmail" type="email" autocomplete="email" maxlength="160" required></label>
    <div class="dateRow"><label>Preferred date (optional)<input id="preferred" type="date"></label>
    <label>Time<input id="clock" type="time"></label></div><p id="timezone"></p></div>
    <div class="step" hidden><div id="recap"></div>
    <p>Local preview · Use fictional details. Sending saves your enquiry to the local Elnova inbox. No meeting is reserved.</p>
    <details class="alternates"><summary>Other contact options</summary><a id="mailBrief">Email instead ↗</a>
    <button id="copyBrief">Copy request</button> <a href="{form}" target="_blank" rel="noreferrer" id="alternate">Use a separate form ↗</a></details></div>
    <div class="step" hidden><div id="proofReceipt" role="status"></div><p id="receiptNext"></p><button id="showProgress" type="button" hidden>Check written review status ↗</button><p>Saved to this preview’s local inbox. No email was sent and no appointment was booked.</p><a class="receiptContact" href="mailto:elnova@elnovaai.com">Email Elnova ↗</a><a id="afterDemo" class="go" href="/services/">Explore examples ↗</a></div>
    <small role="status" id="feedback"></small>
    <div class="meetingFoot"><button id="previous" hidden>← Back</button><button class="btn" id="advance">Continue →</button></div></dialog>'''

def connections():
    return '''<section class="wrap circuit" id="connections">
    <div><small class="label">Integration map</small><h2>Who takes over <em>if a check fails?</em></h2>
    <p>Switch off a connection and see who takes over. This example uses fictional records. We check compatibility with your systems before a pilot.</p>
    <a href="/trust/">Data handling and privacy ↗</a></div>
    <div class="diagram"><div class="statusBar"><strong>Follow an enquiry</strong><button aria-pressed="false" id="fault">Simulate outage</button></div>
    <div class="mapInput"><span>Calls</span><span>Messages</span><span>Web forms</span></div><div class="mapCore">Elnova AI</div><div class="nodes"><button aria-pressed="true">Enquiry</button><i></i><button aria-pressed="false">Check</button><i></i><button aria-pressed="false">Handover</button></div>
    <div id="routeDetail" aria-live="polite"></div>
    <a href="/services/systems-integration/">Check integration requirements ↗</a></div></section>'''

def footer(link,form):
    return f'''<footer class="siteEnd" id="footer">
    <div class="wrap footGrid">
      <div class="footIdentity"><strong>Get in touch</strong>
      <a href="mailto:elnova@elnovaai.com">elnova@elnovaai.com ↗</a><a href="{form}" id="directCall">Request a call ↗</a><a href="https://www.linkedin.com/company/elnova-ai">LinkedIn ↗</a></div>
      <div><strong>Solutions</strong><a href="/services/#group0">AI receptionists</a><a href="/services/#group1">Business automation</a>
      <a href="/services/#group2">Custom AI systems</a>{link(2,'All solutions ↗')}</div>
      <div><strong>Industries</strong>{link(32)}{link(33)}{link(31)}</div>
      <div><strong>Resources</strong>{link(3,'Workflow audit')}{link(8,'Compare options')}{link(9,'AI scorecard')}{link(7,'Field notes')}</div>
      <div><strong>Company</strong>{link(4,'About us')}<a href="/careers/">Careers</a><a href="/#delivery">Pricing &amp; process</a>{link(5,'FAQs')}</div>
    </div><div class="wrap footMeta"><button id="lastReview" type="button" hidden>My review status ↗</button>
    <dialog id="reviewProgress" aria-labelledby="progressTitle"><button id="closeProgress" aria-label="Close status">×</button>
    <small>Local preview · Latest request in this tab</small><h2 id="progressTitle">Your written review</h2>
    <strong id="progressRef"></strong><ol><li>Request received</li><li>Consultant review</li><li>Plan approved</li></ol>
    <p id="statusDetail" role="status"></p><button id="refreshStatus">Refresh status</button><button id="forgetStatus">Forget this receipt</button></dialog><span>© 2026 Elnova AI</span>{link(6)}<button type="button" class="motionToggle" hidden>Pause motion</button><a class="returnTop" href="#main">Back to top <span aria-hidden="true">↑</span></a></div>
    <div class="wrap footSignature" aria-hidden="true">
      <svg viewBox="0 0 1000 205" focusable="false">
        <defs><linearGradient id="signatureFade" gradientUnits="userSpaceOnUse" x1="0" y1="21" x2="0" y2="198">
          <stop stop-color="#242e45"/><stop offset=".37" stop-color="#314062" stop-opacity=".76"/>
          <stop offset=".78" stop-color="#526aab" stop-opacity=".19"/><stop offset="1" stop-color="#8298d1" stop-opacity="0"/>
        </linearGradient></defs>
        <text x="-22" y="194" textLength="1029" lengthAdjust="spacingAndGlyphs" fill="url(#signatureFade)">Elnova AI</text>
      </svg>
    </div>
    </footer>'''

def compare():
    return '''<section class="wrap decision"><h2>Where should you start?</h2><label>Choose your biggest constraint<select id="constraint"><option>One repeatable task</option><option>Many teams, unclear ownership</option><option>Internal engineers available</option><option>A defined build with limited capacity</option></select></label>
    <div id="choice" aria-live="polite"></div></section>'''

def sector_nav():
    return '''<nav class="localMenu" aria-label="Industry sections"><a href="#main">Overview</a><a href="#routes">Requests</a><a href="#demo">Demo</a><a href="#calculator">Impact</a><a href="#scope">Scope</a><a href="#pilot">Pilot</a><a href="#answers">FAQ</a></nav>'''

def experience(sectors):
    options=''.join(f'<option value="{v[0]}">{v[1]}</option>' for v in sectors.values())
    return f'''<section class="wrap lab" id="experience"><div><small class="label">Experience centre</small>
    <h2>Try a working example.</h2><label for="labSector">Choose an industry</label><select id="labSector">{options}</select>
    <p>All records are fictional. Explore a request from both sides of the conversation.</p></div>
    <div class="labLinks">
    <a href="/?industry=real-estate#voice">Listen to a call <span>↗</span></a>
    <a href="/demo/real-estate/">Run a day with the team <span>↗</span></a>
    <a href="/?industry=real-estate#connections">Test an outage <span>↗</span></a>
    <a href="/industries/real-estate/#calculator">Model the business impact <span>↗</span></a>
    <a href="/industries/real-estate/#routes">Qualify a property buyer <span>↗</span></a>
    <a href="/?industry=real-estate&amp;task=4#workflow">Plan a viewing follow-up <span>↗</span></a>
    </div></section>'''

def audit_report(chapters):
    pages=''.join(f'<section><small>0{i} / 04  ·  {label}</small><h2>{title}</h2><p>{text}</p><dl>'+''.join(f'<div><dt>{key}</dt><dd>{value}</dd></div>' for key,value in rows)+'</dl></section>' for i,(label,title,text,rows) in enumerate(chapters,1))
    return f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Illustrative hotel audit | Elnova AI</title>
    <style>body{{font:17px/1.5 system-ui;margin:6vw auto;padding:0 6vw;max-width:800px;background:#f8f8f5;color:#151923}}header,section{{border-bottom:1px solid #bbc0ca;padding:24px 0;break-inside:avoid}}h1,h2{{font:italic 42px/1.1 Georgia;margin:20px 0}}h1{{font-size:clamp(46px,6vw,78px)}}dt{{font-weight:bold}}dd{{margin:0 0 12px}}small{{color:#395270}}@media print{{body{{font-size:12px;margin:0;background:white}}h1,h2{{font-size:24px}}}}</style>
    <header>Elnova AI   /   Sample audit<h1>Hotel purchases</h1>Illustrative workflow · Fictional records · No client results</header>
    {pages}<p>Before approval, agree the sample size, baseline, cost limits and who can stop the pilot.</p></html>'''
