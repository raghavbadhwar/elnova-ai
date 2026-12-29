# Elnova AI studio

## Deploy the existing website

Start with [the deployment guide](DEPLOY.md). AI agents should read [AGENTS.md](AGENTS.md). The root Dockerfile includes the complete generated website and its same-origin Python API. No frontend build is required.

```sh
docker compose up --build --wait
python3 verify_deploy.py http://127.0.0.1:8080
```

## Current local edition

Read [the upgrade notes and verification guide](studio/seven/NOTES.md) and [the CRM setup guide](runtime/CRM.md). The public site and private console run separately. Use Python with the dependency in runtime/crm-requirements.txt for the console. For first sign-in generate a private invitation in your own terminal with `python3 -B runtime/owner.py invite`.

The generated site is ready in site/. Run the following from the project root in separate terminals.

    python3 -B preview.py 8796
    python3 -B runtime/owner.py

Open http://127.0.0.1:8796/ and choose Start my free review. Open http://127.0.0.1:8792/ for the authenticated CRM and appointment controls. The appointment calendar starts empty. Use the separate practice calendar for a walkthrough. The private console relies on local access only. Never port-forward these servers. Keep the SQLite files private. See runtime/BRIEF.md for data handling and release requirements.

When unpacking a new copy, prepare the local semantic model before starting the preview.

    uv venv --python 3.12 runtime/.venv
    uv pip install --python runtime/.venv/bin/python -r runtime/requirements.txt

Optional speech input uses a local OpenAI Whisper CLI with a Python shebang on PATH and existing weights at ~/.cache/whisper/base.pt. Speech output needs a local English browser voice. Typing works independently. Stock illustrations remain provisional until approved founder media is supplied.

Rebuild pages and verify with the preview running.

    python3 -B build.py
    ELNOVA_PORT=8796 python3 -B check.py
    runtime/.venv/bin/python -B runtime/checks.py
    node check_calculators.js
    node check_products.js

The current browser checks in studio/seven use playwright-core and CHROME. Accessibility checks also use axe-core. microphone.cjs expects a synthetic WAV of the question “Can I schedule a call with your team?” with trailing silence. Booking tests use temporary databases. No production deployment or real appointment was made.

## Historical review notes

Earlier ports and contact flows below describe older editions.

# Elnova AI local review

From this directory, serve only the generated site.

    python3 -B preview.py

Open http://127.0.0.1:8787/ in a browser. Root-relative paths require HTTP. The site uses system fonts, local art and vanilla JavaScript. Request a call opens the verified external Google Form. Do not submit during review.

## Owner walkthrough edition

Start at /demo/real-estate/, /demo/hospitality/ or /demo/medical/. Play, pause, advance manually or replay. At the approval step, choose either outcome. Opening it replaces the current fictional workspace with a fresh example and retains calculator entries. Try it yourself opens the workspace directly. The separate shorter guided tour remains independent.

Day playback uses scripted examples in site/showroom/day.js. Times and sample dialogue are illustrative. Each sector file applies the selected decision to its own model. All booking, scheduling, permission, messaging and inventory changes are local simulations. Practitioner names, hotel rates and property descriptions are fictional. Review translations with the practice before using them.

Use #calculator on a demo page. Quick estimates and detailed worksheets use separate assumptions. Include costs to see break-even and optional delayed adoption. Download business case creates a printable HTML document from the active worksheet's completed scenarios locally. Do not share it without reviewing financial assumptions. Use fictional inputs during review.

Build with python3 -B build.py. With preview.py running, run python3 -B check.py, node check_products.js and node check_calculators.js. The original server on port 8765 may return stale browser assets. This edition uses 8787 with caching disabled.

Owner review remains open for approved delivery team biographies, genuine operating evidence, supported integrations, pilot prices, implementation dates and support commitments. No external interviews, outreach or deployment were performed. In a future buyer interview, compare an anonymised recent handoff with the proposed flow and the current software. Test willingness to accept an approved quote. Reconsider the offer if existing tools resolve the issue or the conservative case cannot justify the spend.

## Industry packages

The local edition targets real estate, hospitality and medical practices. Three headline offers drive the homepage, Solutions and industry routes. Ten optional scopes live in industries.py. flagships.py contains commercial copy, sample handover guides, demo shells and enquiry briefs. site/flagship.js and site/flagship.css run the three fictional simulations. Check changes with `node --check site/flagship.js`. The three /industries/ routes are local additions to the 30 source routes. The shared Solutions menu links to the package summaries. Each package describes the problem, proposed scope, client responsibilities and what to measure. No results or prices are promised. The three illustrative panoramas in site/editions were generated for this edition. They do not depict clients.

Before publication, confirm website production, platform eligibility, ad buying, ongoing management, budgets and contact routing with the owner. Keep practice examples administrative and agree on data handling before any integration. The request form is unchanged and receives no package data automatically.

## Interactive owner review

Open /industries/real-estate/, /industries/hospitality/ or /industries/medical/ with #demo or #calculator. Each role shares one fictional record set within the open page. Reset or reload to start again. The shorter guided examples are independent.

* Search for “3 BHK near the metro under 2 crore”, review the plan, request a visit and follow the enquiry through assignment, attendance and the owner pipeline. Search uses local rules.
* Try an offline hotel booking, release the room after inspection, then follow a late checkout through approval and housekeeping to the owner report.
* Try a conflicting appointment, then open Slot recovery, release the example appointment and test acceptance and attendance. Reset to test confirmation and pausing reminders.

The shared controller, three industry scripts and six generated WebP scenes live in site/showroom. The calculators use calculators.py and site/calculators.{css,js}. Scenario assumptions belong to the visitor. Run node check_calculators.js for arithmetic and validation tests. Browser checks covered all three calculators, keyboard role changes, the exception paths above and 33 routes across five widths with reduced motion enabled. No live integrations or delivery tests were performed.

## Decision examples

Open Reporting and analytics, introduce a late feed and check that the figure disappears and distribution pauses. Simulate a fresh feed to restore the figure for analyst review. Replay should restore the missing figure. All records and decisions in the demonstrations are illustrative. No live tools receive data.

The compact engraving is generated in current.py. The eight follow-up exercises live in cases.py and site/edition.{css,js}. Each article includes a practical figure or exercise. The three comparisons offer conditional guidance. Edit readings.py and site/readings.{css,js} for those ten pages. Include `node --check site/readings.js` in the checks below.

## Editorial edition

A bundle of engraved lines starts from one point on the homepage and reappears in the mark, navigation, comparisons and scorecard. It represents the paths a single request can take. The studies at http://127.0.0.1:8787/studies/ belong to the earlier design exploration.

In the shorter guided examples, start with real estate. Pick a priority, choose the higher fictional budget and mark the agent away. Confirm a substitute and record attendance or a missed visit. In hospitality, approve late checkout and simulate a missed update. The request should wait for housekeeping confirmation. In medical, offer Monday morning and simulate a conflict. Friday must stay booked until staff confirm the alternative. Reset clears the record in each demo.

The homepage presents three owner decisions, Solutions indexes buyer problems and individual services show a process, conversation, register or decision trail. Light pages use a dark ink palette, with reversed contrast for process diagrams. Helvetica Neue falls back to Helvetica and Arial, with Menlo or system monospace for supporting labels. Long-form reading uses Charter with local serif fallbacks. No remote fonts or images are fetched.

The original 13 locally served WebP files in site/editions are generated editorial illustrations. They do not depict customers, company premises, staff or verified results. Images 21–27 follow the article IDs, 28 illustrates delivery, 29–32 illustrate service groups and about.webp is a still life. They were generated as three four-image sheets and a standalone image, then prepared with the existing cwebp utility. The illustrations are decorative. The surrounding text carries the meaning. Keep the WebP files in place during rebuilds.

## Editing and recovery

Run `python3 -B build.py` to rebuild the 33 local routes from sources.txt, services.py and editorial.json. current.py generates the SVG engravings, exhibits.py supplies the workflow and report examples, cases.py builds the service examples and site/signal.svg contains the mark. The annotated invoice uses invoice.py and site/invoice.{css,js}. Check the purchase order, open the exception, simulate the buyer reply and confirm as the finance reviewer. The trace must connect to the reply. The source remains blank until the example resets. Shared styling and behavior live in site/manual.css and site/manual.js, with the current layout and reading features in site/edition.css and site/edition.js. The scorecard uses site/score.css and site/score.js. With the server running, check `python3 check.py`, `node --check site/manual.js`, `node --check site/edition.js`, `node --check site/invoice.js` and `node --check site/score.js`. JavaScript enables the navigation menus, filtering, interactive examples and scorecard.

The previous site, generator sources and notes are preserved under studio/pre-owner-days. To compare independently, keep the current server running and use a second terminal.

    python3 -m http.server 8766 --bind 127.0.0.1 --directory studio/pre-owner-days/site

Open http://127.0.0.1:8766/. Older editions remain in studio/pre-flagships, studio/pre-industry, studio/pre-decisions, studio/pre-editorial, studio/pre-current and studio/pre-grid. Earlier concept files and artwork remain outside the active navigation.

## Flagship review

Earlier edition checks are retained below. The local browser check covered 33 pages at 320, 390, 768, 1024 and 1440 CSS pixels with reduced motion. Fourteen interactive paths were tested at 320px. Targeted follow-ups checked mobile calendar visibility, the budget mismatch, manager approval and housekeeping recovery, resets, three sample guides and enquiry destinations, all 16 FAQ controls and a 0/24 scorecard. The external form submission, actual hardware and assistive technologies were not tested. No live service was connected.

The three simulations are deterministic prototypes with sample records and fictional listing amounts. No messages, appointments, paid ads, calls or live data are processed. Visitors can open a blank request form or draft an email with a package brief. No calculator entries are shared. Confirm permission to quote defined projects directly, pricing structure, support coverage, data practices and integrations before publishing. No buyer validation has been performed. For each audience, ask an owner to walk through a recent missed handover, compare the demo to their current tools and specify what would make them switch. Test a real, approved quote before treating interest as demand.

## Review record

The industry update was checked for internal anchors, form destinations and assets with check.py. All ten offers were opened from the desktop and mobile menu. The three examples were exercised through a failed check and reset. The previous 30-route test record below predates this update.

### Earlier checks

The public sitemap, service descriptions, FAQ structured answers, audit, trust page, founder profiles and editorial pages informed the copy. Examples are illustrative. The article adaptations link to their originals. The assessment is an original self-check. Options score 0 through 3 in display order. Ties highlight the earliest high-scoring answer. No answers persist across reloads.

The review covers 30 routes including 11 service details, seven articles and three comparisons. In-app browser checks found no horizontal page overflow on the 30 routes at 320, 390, 768, 1024 and 1440 CSS pixels. Targeted checks covered keyboard and pointer navigation, Escape, four service filters, four examples and exceptions, four report tabs, all 13 FAQ and 11 service disclosures, scorecard totals of 0, 3 after edit and 24 after restart, and the home → audit → request link path. The main text contrasts are 17.0 to 1 on light and 16.7 to 1 on dark. The selected workflow tab has a dark keyboard outline against the light background. Reduced motion was emulated. Mobile controls were clicked with touch emulation enabled. The browser did not support direct touch event dispatch.

The document example, field tracing, simulated buyer reply, finance confirmation, replay and reset were checked locally. The hands-on checklist and active reading section were also verified. The call links match the previously verified Google Form. No external submission or delivery test was performed. Physical devices, screen readers and other browser engines remain unchecked. Confirm form ownership and routing, offer terms, ongoing support scope and the privacy wording for the eventual host before publication. The scorecard is an unvalidated self-check. No tracking was connected.

## Suggested post-launch funnel

Requests → calls → audits → builds

This is a proposed manual review for the owner. No tracking code, analytics connection or new data collection is present in this preview.

| Stage | Count once per opportunity | Evidence |
| --- | --- | --- |
| Request | A genuine new enquiry received through the form or email | Dated enquiry in the inbox or form responses. Exclude spam and merge duplicates. A button click is insufficient. |
| Call | First discovery conversation actually held | Dated meeting note. Reschedules and missed appointments stay at request. |
| Audit | Paid audit commissioned | Accepted scope and confirmed payment. Track an issued proposal separately. |
| Build | First follow-on build commissioned | Signed build agreement. Exclude maintenance and renewals. |

Use the request month as the cohort. In an existing private business record, use one opportunity ID and the first confirmed date for each stage. Review open follow-ups weekly. Each month report the counts, calls held ÷ requests, paid audits ÷ calls held, builds ÷ paid audits and builds ÷ requests. Use the same cohort and cut-off date throughout. Mark zero denominators as unavailable and show still-open opportunities separately. Compare cohorts at the same age, with raw counts beside percentages. Record direct builds separately if they bypass the audit.

If requests stall, check response times and scheduling. If calls stall, review fit and whether prospects understood the paid audit. If audits end without a build, distinguish an evidence-based recommendation to stop from a lost proposal. Establish a baseline from real records before setting targets.

## Quiet Intelligence local edition

Build with `python3 -B build.py`. Start `python3 -B preview.py 8788` and open http://127.0.0.1:8788/ for the redesigned edition with custom 404 handling. The default port for check.py remains 8787. Site fonts are self-hosted under site/type with their OFL notices. The hero uses rendered glass artwork with CSS perspective and a highlight. The closing ribbon uses a projected three-dimensional curve. The fictional audio is a locally rendered Kokoro-82M sample with no live call or booking service.

The 36-page regression check, both Node suites and the 72 desktop and mobile layout checks passed locally. The Chromium checks in studio/quiet use playwright-core and an executable specified by CHROME. Screenshots and the prior generator are in that folder. No deployment. Remaining owner review covers customer evidence and verified integration compatibility. The homepage estimate is independent of each detailed worksheet.

## Atelier edition

Start the current preview with `python3 -B preview.py 8790` and open http://127.0.0.1:8790/. The generated site is self-contained. Use `python3 -B build.py` to regenerate pages. Keep the existing site assets and studio/atelier/voice.html when building. The earlier Quiet Intelligence package is a historical snapshot.

Choose Hospitality, listen to the call, change a monthly scenario and simulate an outage. The planner builds an unsent draft with an optional estimate. Only a person can send it through their email app or the separate blank Google Form. There is no live calendar or booking confirmation. Generated industry imagery, synthetic calls and example interactions illustrate fictional scenarios. Check compatibility, pricing, founder materials and customer evidence with the owners before publication. No release was performed.

Local checks include `ELNOVA_PORT=8790 python3 -B check.py`, `node check_products.js`, and `node check_calculators.js`. The scripts in studio/atelier use playwright-core and axe-core from the test environment. Set CHROME to the headless Chromium executable. Run journey.cjs to test interactions, engines.cjs with matching WebKit and Firefox binaries, review.cjs for layout and automated accessibility checks, and render.cjs for screenshots including the social sharing image. The test evidence is local, with no field performance data or physical device test.

## Offer and interaction update

The current source for navigation, engagement terms, privacy and the comparison matrix is enter.py. The homepage is assembled in build.py from front.py, voice_sample.py, enter.py and planner.py. The generated site depends on the checked-in static assets. Preserve site/ when rebuilding.

For the planner walkthrough open /#planner, choose Hospitality, 100 requests per day and 15% unanswered. Expect 450 possible unanswered enquiries per 30 days. Download the illustrative plan or review an unsent consultation draft. The demo workspaces have a separate practice calendar. Real slots require the local owner console. No rates or customer outcomes have been assumed.

The integrated walkthrough uses node studio/live/polish.cjs with playwright-core, axe-core and CHROME configured. The journey, booking, review and engines checks remain in studio/live. Keep the local calendar private. Physical device performance, customer comprehension, approved founder imagery and customer proof remain outstanding.

## Continuous ribbon

site/optics.js now renders one three-band mesh in a fixed, pointer-transparent canvas. The scroll position drives the knot, unfolding, waveform, work stages and the final Elnova mark in either direction. The shared scene runs on capable touch devices too. Reduced motion, low device capacity, Save-Data, unavailable WebGL2 and context loss use the still artwork. The old side-line overlay is retired. The generated site has no 3D toggle.

Run node studio/live/ribbon.cjs with CHROME and playwright-core available to check renderer continuity and context loss at 1280 and 390 pixels. The script writes local snapshots to studio/ribbon. The walkthrough video is a separate silent browser-frame capture. No live visitor comprehension study or physical-phone speed measurement is represented by these checks.

## Solutions and footer

The Solutions menu and /services/ share three service categories. The footer links directly to #group0, #group1 and #group2 in that order. Keep the group order aligned in enter.py, build.py and atelier.py. The build generates the three illustrations and the footer wave from collection.py. Shared styles live in site/collection.css and the filters and mobile industry controls in site/manual.js.

With the local preview on port 8793, run node studio/live/directory.cjs with CHROME, playwright-core and axe-core available. It checks navigation, filters, homepage footer links and Back to top at five viewport widths. Screenshots go to studio/directory.

## Pilot and experience updates

Run python3 -B build.py and ELNOVA_PORT=8793 python3 -B check.py with the preview on port 8793. The homepage uses front.py, enter.py and planner.py. site/atelier/site.js controls the linked tools. site/studio.js and site/studio.css handle industry examples, service suggestions and shared presentation. Industry selection persists in session storage when available. The calculator and planner share assumptions on the current homepage. Detailed industry worksheets are separate and reset on reload.

Acceptance example — choose Hospitality, change monthly missed enquiries to 150, open Pilot plan and verify the estimate. Enter 101 percent to block download, then change to 20 percent at 40 enquiries/day. Both tools should show 240 missed and 36 possible bookings at 15 percent. Review the PDF and consultation draft. Do not send test messages.

Run node studio/live/upgrade.cjs, playback.cjs, journey.cjs, directory.cjs, polish.cjs, ribbon.cjs and review.cjs from the same studio/live path with CHROME, playwright-core and axe-core available. Local tests exercise layout, filters, playback seeking, motion fallback and draft handling. The booking.cjs check uses temporary test data on two separate local ports. Launch terms, genuine evidence, production delivery and physical-device measurements are still open. No publishing is part of this build.

## Conversion build and local handoff

The working site runs with `python3 -B preview.py 8793`. Start the owner dashboard separately with `OWNER_PORT=8792 python3 -B runtime/owner.py`. Use 127.0.0.1 in the browser on each port. Restart both after server code changes. The owner desk is local and has no public authentication. Keep it on loopback. Never serve the repository itself or expose these local servers over the network.

The browser submits an enquiry only on the final local inbox action. A successful reference confirms durable local storage, not a meeting, message or payment. Retry uses the same ID for an unchanged submission in the same open dialog. Closing the dialog clears the form and ID. Email and Google Forms use separate paths. Availability is managed in the owner desk. Live voice delivery, real rates and integration compatibility require customer-specific approval.

The local owner desk tracks assigned staff, next action date, sales stage, notes and loss reason. Its anonymous event counters measure actions and page loads, not unique visitors or attributable sales. They may miss interrupted navigation. Lead stage counts are current snapshots. SQLite files live outside site/ and stay out of exports. Only use fictional inputs in this preview.

The primary tests are `python3 -B -m unittest runtime.test_leads`, `node check_products.js`, `node check_calculators.js` and `ELNOVA_PORT=8793 python3 -B check.py`. For the new browser tests, start separate preview and owner processes on 8893 and 8892 with the same fresh temporary directory in ELNOVA_RECORDS, and OWNER_PORT=8892. With playwright-core and CHROME available, run `node studio/live/conversion.cjs` and `node studio/live/buyer-paths.cjs`. The former writes fictional leads, drops a response and verifies a retry. The latter tests worksheet recovery, industry demos and the recommendation handoff. Never run write tests against operational records.

Next release checks are device testing, real delivery and privacy configuration, approved proof, approved prices, lead ownership and an authorised public release. See CONVERSION.md for the buyer study.
