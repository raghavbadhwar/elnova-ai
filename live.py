"""Interactive site components. Media in these scenes illustrates fictional examples."""

def desk():
    return '''<button id="talk" aria-label="Ask Elnova" title="Ask Elnova" aria-haspopup="dialog"><span class="deskOrb" aria-hidden="true"></span>Ask Elnova</button>
    <dialog id="reception" aria-labelledby="deskTitle">
      <div class="liveHead"><span class="deskOrb" aria-hidden="true"></span><strong id="deskTitle">Ask Elnova</strong><button id="resetDesk">Restart</button><button class="shut" aria-label="Close receptionist">×</button></div>
      <div class="deskPrefs"><select aria-label="Conversation industry" id="deskIndustry"><option value="other">All industries</option><option value="hospitality">Hospitality</option><option value="medical">Medical practices</option><option value="real-estate">Real estate</option></select>
      <button id="speak" aria-pressed="false">Voice off</button></div>
      <div id="dialogue" role="log" aria-label="Conversation" tabindex="0"></div>
      <div class="deskWave" aria-hidden="true"><canvas width="480" height="56"></canvas><span></span></div>
      <div id="ideas"></div>
      <div class="entry"><button id="record" aria-label="Record question" title="Record up to 15 seconds"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg></button><input id="question" placeholder="Ask about your business…" aria-label="Ask Elnova" maxlength="500" autocomplete="off"><button id="ask" aria-label="Send question">↑</button></div>
      <small role="status" id="deskStatus"></small>
      <div class="deskFoot"><button id="human">Reach a person ↗</button><button id="practice">Practice booking</button></div>
    </dialog>
    <dialog id="calendar" aria-labelledby="calendarTitle">
      <div class="liveHead"><img src="/signal.svg" alt=""> Elnova AI<button class="shut" aria-label="Close calendar">×</button></div>
      <small class="sampleNote">Practice calendar · 30 minutes</small>
      <h2 id="calendarTitle" tabindex="-1">Choose a time</h2>
      <p>Fictional availability in India time (IST). This reserves a test slot only. No invitation or message is sent.</p>
      <div id="available"></div><div id="guestInfo" hidden><label>Your name<input id="guestName" maxlength="65" required autocomplete="name"></label><label>Email for meeting details<input id="guestEmail" type="email" maxlength="160" required autocomplete="email"></label><small>The calendar stores your name and email on this Mac so the host can contact you.</small></div><div id="receipt" hidden></div><button id="propose" hidden>Propose a time instead ↗</button>
      <small role="status" id="slotStatus"></small><div class="deskFoot"><button id="reselect">Refresh times</button><button class="btn" id="confirmSlot" disabled>Review time →</button></div>
    </dialog>'''

def environment(slug):
    if slug=='real-estate':
        inside='''<div class="viewSelector"><small>Grove Court · Sample listing</small><h2 id="place">Explore the property</h2>
        <div class="floorPlan" aria-label="Explore rooms" role="group"><button aria-pressed="false">Living</button><button>Study</button><button>Garden</button></div>
        <svg class="homePlan" viewBox="0 0 290 58" aria-label="Illustrative layout of living room, study and garden" role="img">
        <g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3H206V55H3Z M126 3V26M126 39V55 M206 3H287V55H206" />
        <path d="M19 13v29h45V32H29V13Z M78 20h27v17H78Z M148 12h42v9H148Z M166 29h9v11h-9Z"/>
        <circle cx="228" cy="30" r="14"/><circle cx="263" cy="19" r="9"/><circle cx="265" cy="41" r="7"/></g>
        </svg><p id="placeNote">Choose a room to look around.</p></div>'''
    elif slug=='hospitality':
        inside='''<div class="keyCard"><small>Guest experience · Simulation</small><h2>Room 206</h2>
        <p id="placeNote">Your flight leaves late. What would make the day easier?</p>
        <div><button>Late checkout</button><button>Store my bags</button></div></div>'''
    else:
        inside='''<div class="clinicDesk"><small>Reception · Sample diary</small><h2>Choose a callback time</h2>
        <p id="placeNote">Select a preferred callback window. The existing appointment stays in place.</p>
        <div><button>9–11 am</button><button>2–4 pm</button></div></div>'''
    source=f'/campaign/{slug}-portrait.webp'
    return f'''<div id="environment"  data-room="{slug}"><img alt="" src="{source}" width="760" height="504">
    {inside}<button class="askScene">Ask the receptionist ↗</button></div>'''

def evidence():
    return '''<section class="wrap evidence"><small class="label">Founder experience</small>
      <h2>From earlier work to Elnova.</h2>
      <div><div><img alt="" src="/live/engineering.webp"><small>AI-generated illustration · Engineering</small><strong>10,000+ contacts</strong><p>Elnova’s founder profile describes a production voice bot built by Deepshikha. This is the reach of a previous project. It does not measure Elnova client bookings or revenue.</p></div>
      <div><img alt="" src="/live/operations.webp"><small>AI-generated illustration · Operations</small><strong>Operations at EY</strong><p>Hiral’s published background covers investigating operational problems and preparing the business case for change. See how that approach works in a fictional hotel audit.</p></div></div>
      <a href="https://elnovaai.com/about" rel="noreferrer">Published founder profiles ↗</a><a href="/audit/#audit-example">Explore a sample audit →</a></section>'''
