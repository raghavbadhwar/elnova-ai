# Elnova AI local release

Open the [homepage](http://127.0.0.1:8796/) or the [late checkout example](http://127.0.0.1:8796/?industry=hospitality&task=1#free-review). Use fictional data. Choose **Start my free review**, adjust the numbers and print the result. Requesting an expert review opens the existing enquiry form with an editable summary. Only submitting the request writes contact details to the local inbox. A time preference does not reserve a meeting.

The hospitality example assumes 120 monthly tasks, ten minutes each, 80% eligible and 50% of eligible time saved. The resulting eight hours are an illustration before costs. The free review covers one workflow. The optional fixed-fee audit compares several workflows. Custom implementation is quoted privately.

## Run and verify

Use the setup in README.md for the site and runtime/CRM.md for the private console. Run commands from the extracted project root. Never expose local servers publicly.

- Regenerate pages with `python3 -B build.py`. Check a running site with `ELNOVA_PORT=8796 python3 -B check.py`.
- Run `node check_calculators.js`, `node check_products.js`, `runtime/.venv/bin/python -B runtime/checks.py` and `python3 -B -m unittest runtime.test_crm runtime.test_leads`.
- Use a separate temporary data directory for browser testing. Run `ELNOVA_RECORDS="$(mktemp -d)" python3 -B preview.py 8893` in a dedicated terminal. Stop it after testing. Never point journey.cjs at real records.
- The browser scripts in studio/seven use playwright-core and axe-core. Set CHROME to a local Chromium executable and make those modules available to Node. Run journey.cjs with Node for Chromium, or pass firefox or webkit for those Playwright engines. Run scenarios.cjs for demo handoffs and report downloads, crm.cjs for an isolated synthetic CRM, audit.cjs for the layout matrix, and controls.cjs and dark.cjs for additional contrast checks. The ribbon check needs WebGL2. Rebuild the source package with `python3 -B studio/seven/package.py`.
- The web model is an existing local ARM64 ONNX asset. Its dependencies live separately from the Python used for the private console.

## What was verified

The generated site passed link, anchor, request and asset checks across 36 routes. Chromium rendered the 36 routes plus 404 at widths 320, 390, 768, 1024, 1366 and 1440 without horizontal overflow or broken loaded images. Automated accessibility checks covered the main states at 390 and 1366. The site uses only the light theme, including on devices set to dark. The dark.cjs regression test emulates a dark device and a previously saved dark preference. These checks do not certify accessibility.

A hotel late checkout request survived a lost receipt and retry with one request ID in Chromium, Firefox and WebKit. A separate test checks identical submissions return one stored lead. The CRM tests cover role checks, revocation, version conflicts, approvals, simulated message outcomes, receipt boundaries and credit calculations. Tests use fictional records. Real local lead rows matched their backup after the schema change.

## Remaining release work

Validate with actual buyers, assistive technology and physical devices. Measure performance and conversion on real traffic after launch approval. Rapid automated navigation can cancel requests, so treat aggregate event counts as directional. The 90-day customer metric groups records by email in the selected view. It is not revenue recognition. Review retention, recovery, access logs and hosting before any shared deployment.

Email is simulated. There is no live sending, inbox access, real thread sync or delivery confirmation. Provider authorisation, transport, attachment delivery and trusted inbound events remain separate work. See runtime/CRM.md for the local workflow and release limits. No production data or credentials belong in this archive.

## Public design handoff

Edit site/design.css for shared typography, spacing, focus rings and surfaces. The generator loads it after page-specific styles. Run python3 -B build.py after editing templates. Industry selection handlers belong on .scene cards because the page body also stores the selected industry.

Run node studio/sync/check.cjs with the isolated preview on port 8893 and CHROME set to the Chromium executable. It checks 21 views at phone and desktop widths, including switching to the Systems tab after a medical demo and simulating an outage. Screenshots stay local in studio/sync.

## Industry journeys and written reviews

Open /industries/real-estate/#routes, /industries/hospitality/#routes or /industries/medical/#routes. Choose one request. The example shows the source, person responsible, pending decision and pilot measure. Use Review this task to estimate impact. Unknown volume or time produces a measurement plan. The editable low, expected and high assumptions are scenarios, with no claim of observed customer savings. A visitor can print the preliminary assessment and optionally request a consultant's plan. A call preference is optional.

For local checks start an isolated preview with ELNOVA_RECORDS set to a new temporary folder and run python3 -B preview.py 8893. From the project root run node studio/upgrade/check.cjs and node studio/upgrade/switch.cjs with CHROME set and playwright-core and axe-core available. These tests cover three widths, nine task selections, changes across industries, the no-call recap and Ask Elnova. Use the separate fictional CRM demo for approval testing.

The founder's Insights page shows aggregate anonymous actions and a separate count of saved review requests. Anonymous events are deduplicated within each page by action and industry except PDF and contact actions. They cannot identify a unique visitor or establish conversion rates. Use the stored request history to verify downstream milestones. Email remains simulated.

## Buyer validation after approval

Ask a property agent to handle a viewing with no seller reply, a hotel manager to handle late checkout before a new arrival and a receptionist to protect an existing appointment. Use fictional data. First show the hero for five seconds. Ask what Elnova offers, what is free and whether a call is required. Observe whether each person can reach the corresponding assessment, explain the human decision, change an assumption and find their saved report on a phone without prompting. Record errors separately from missing product capabilities.

Obtain signed approval before using any customer names, images or results. Record the baseline, matching pilot window, sample size, exceptions and human workload. Verify the approved mailbox, delivery receipts, duplicate handling and assignment permissions in staging before enabling production delivery. Verify real-device accessibility, performance and capacity for written reviews before committing to a response time.

## Interactive industry release

Run a fresh preview after updating the code so /review-status is loaded. The existing server can keep serving old Python code until restarted. The updated standalone preview used port 8795. Use the same records folder as the private console for stage updates. Keep all services on loopback.

Each sector has a selectable task, an illustrative board, an independent demo and a task-specific assessment. The board is a local teaching example. Changes made inside it never change a customer record. The pipeline, room board and diary use fictional data. The review drafts keep only workload assumptions and selections in the current tab, separately by task. Reset this task clears that draft. A submitted written review can be checked from the receipt or footer in the same tab. The status endpoint checks the receipt and original request ID and returns a coarse stage only. Forgetting the receipt removes tab access. No email delivery is implied. A production portal needs separate authenticated access and retention controls.

Use a separate ELNOVA_RECORDS temporary directory for QA on port 8893. Run node studio/visual/check.cjs for the board screenshots and browser accessibility checks. Run node studio/visual/flows.cjs for assessment persistence, cost edge cases, staff approval and local receipt tests. This writes fictional requests. Never point the tests at a production inbox. Business metrics report recorded payments by submission page and industry, with currencies separate. The submission page cannot identify the original advertising channel.

## Interactive industry edition

Run `sh studio/final/start.command` to regenerate the public site and serve it on loopback port 8796. Supply a different port as the first argument if needed. For example, open `/industries/hospitality/?task=4#routes` to try a repair request. The sample figures and approvals are fictional. To exercise the assessment handoff, enter 300 requests at six minutes each, keep the middle assumptions, then open the calculator and apply the suggested measurements. This gives 12 hours saved in the example. Only compatible fields can be imported. Use the temporary test server described above to run `node studio/final/verify.cjs`.

## Desktop and phone refinement

The homepage task picker carries a workflow into the free assessment. Use Download report for a self-contained HTML copy or Print / save PDF for a paper copy. A missing duration should produce a measurement plan. On the isolated server described above, run `node studio/refine/check.cjs` and `node studio/refine/preview.cjs` to check the report, room board, property views, appointment conflicts, service diagram, swipe controls and mobile shortcut. Screenshots are written to studio/refine. Local sample records and draft guest updates are illustrative. Outgoing business mail, calendar integration and publication remain separate.
