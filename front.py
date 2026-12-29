"""Public homepage and self-contained illustrative examples."""
from atelier import photo, connections

def landing(sectors, paths, form):
    situations={'real-estate':'A buyer asks for a Saturday viewing.','hospitality':'A guest wants a room for two on Friday.','medical':'A patient needs a callback.'}
    cards = ''
    for i,(slug,name,*_) in sectors.items():
        cards+=f'''<div class="sectorCard"><a href="#workflow" data-industry="{slug}" class="scene">
        {photo(slug)}<div><h3>{name}</h3><small>{situations[slug]}</small></div><span class="tryScene">Try example ↓</span></a>
        <div><a href="{paths[i]}">Explore {name.lower()} ↗</a>
        <a href="{paths[i]}#calculator">Calculator ↗</a></div></div>'''
    return f'''<section class="mast wrap">
    <div class="pitch"><small class="label">AI receptionists &amp; workflow automation</small><h1>Turn enquiries<br><em>into bookings.</em></h1>
    <p>AI receptionists and custom automation for real estate teams, hotels and medical practices. We handle enquiries, follow-ups and repetitive admin.</p>
    <div class="sectorSwitch" role="group" aria-label="Personalise your example"><button data-pick="real-estate">Real estate</button><button data-pick="hospitality">Hospitality</button><button data-pick="medical">Medical practices</button></div>
    <div class="choices"><a class="btn" href="#free-review" data-review aria-haspopup="dialog"><strong>Start my free review</strong> <span aria-hidden="true">↗</span></a>
    <a href="#workflow" class="watch"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3Q3 1 5 2L14 7Q15.7 8 14 9L5 14Q3 15 3 13Z" fill="currentColor"/></svg>See it in action</a></div><div class="instantNote">Get an instant estimate. No email required.</div>
    <button id="stillMotion" hidden>Pause motion</button></div>
    <div class="object" aria-hidden="true"><img fetchpriority="high" src="/ribbon.webp" alt=""></div>
    </section>
    <section class="wrap sectors" id="industries"><h2 class="label">Try an industry example</h2>
    <div class="sectorGrid">{cards}</div></section>
    <section class="wrap process" id="workflow">
    <div><h2>Follow an enquiry</h2>
    <label for="vertical">Industry</label>
    <select id="vertical">{''.join(f'<option value="{s[0]}">{s[1]}</option>' for s in sectors.values())}</select>
    <div id="stages"></div><div class="parallelChoice" role="group" aria-label="Compare processes"><button aria-pressed="false">Today</button><button aria-pressed="true">With Elnova</button></div><button id="quickListen"><i aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></i><span class="listen">Hear a sample call</span></button></div>
    <div class="theatre"><div id="sceneImage"></div><div class="ticket">
    <div class="ticketTop"><img src="/signal.svg" alt=""> Elnova AI <small>Example</small></div>
    <div id="story" aria-live="polite"></div><div id="handoff" aria-live="polite"></div>
    <div class="controls"><button id="run">Play example</button><a id="workspace" href="/demo/real-estate/">Try the demo →</a></div>
    </div></div></section>'''

def tools(paths):
    return f'''<section class="wrap suite" id="impact"><h2>How many enquiries could you recover?</h2>
    <div class="tiles"><div class="estimate"><h3>Estimate the impact</h3>
    <p id="impactIntro">Try a monthly example. Adjust the share of missed enquiries that could become bookings.</p>
    <label for="missed"><span id="missLabel">Missed enquiries</span> <output id="missCount">120</output><input id="missed" type="range" min="0" max="500" value="120"></label>
    <label for="rate"><span id="rateLabel">Booking rate</span> <output id="rateCount">15%</output><input id="rate" type="range" min="0" max="100" value="15"></label>
    <div class="bars" aria-label="Booking sensitivity"></div><small id="sensitivity"></small><div class="total"><output id="estimate" aria-live="polite">18</output> <span id="unit">possible bookings per month</span></div>
    <a id="worksheet" href="{paths[32]}#calculator">Real estate calculator ↗</a></div>
    <div class="before"><h3>A day with Elnova</h3>
    <div class="switch"><button aria-pressed="true">Before</button><button aria-pressed="false">With Elnova</button></div>
    <p id="contrast" aria-live="polite"></p>
    <details class="compareDay"><summary>Before and after</summary><label for="moment">Follow one enquiry <output id="clockFace">Review</output></label>
    <input type="range" id="moment" min="0" max="2" step="1" value="1">
    <div class="ticks"><span>Enquiry</span><span>Review</span><span>Handover</span></div><div id="parallel" aria-live="polite"></div></details><a href="/#connections">Test an exception →</a></div>
    <a class="scoreTile" href="{paths[9]}"><h3>AI readiness scorecard ↗</h3><p>Check one workflow in eight questions.</p></a></div></section>
    '''+connections()

def people():
    return '''<section class="wrap people"><div><small class="label">The founders</small><h2>Who works on your project?</h2></div>
    <div><h3>Hiral Badhwar</h3><p>Hiral follows an enquiry through your business to find out where customers wait and where staff repeat work.</p></div>
    <div><h3>Deepshikha Chhaperia</h3><p>Deepshikha builds and tests the system with the people who will use it.</p><a href="/about/">Meet the team ↗</a></div></section>'''

def capabilities():
    return '''<section class="wrap capabilities" aria-labelledby="cap-title">
    <div><small class="label">Solutions</small><h2 id="cap-title">What we build</h2></div>
    <div><a href="/services/#group0"><img loading="lazy" alt="" src="/family-0.svg"><span>AI receptionists<small>Answer enquiries and prepare bookings.</small></span> ↗</a>
    <a href="/services/#group1"><img loading="lazy" alt="" src="/family-1.svg"><span>Business automation<small>Move work between people and systems.</small></span> ↗</a>
    <a href="/services/#group2"><img loading="lazy" alt="" src="/family-2.svg"><span>Custom AI systems<small>Give staff answers from approved sources.</small></span> ↗</a></div></section>'''
