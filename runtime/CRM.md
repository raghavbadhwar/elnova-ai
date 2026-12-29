# Private workspace

The CRM runs on this computer. It is independent of the public preview and never sends mail. No test records or credentials are required in the distribution.

## Try it with fictional prospects

From the project root use Python 3.11+ and the separate CRM dependency list. If your Python already has cryptography 48.0.0, skip the three setup commands.

```sh
python3 -m venv ~/.venvs/elnova-crm
source ~/.venvs/elnova-crm/bin/activate
python3 -m pip install -r runtime/crm-requirements.txt
python3 -B runtime/crm_demo.py
```

Open [the private demo](http://127.0.0.1:8794/). Select **Use an invitation**, keep **Founder** as the account name and paste the one-time invitation printed in your terminal. Add the displayed setup key to your authenticator as a time-based account. Choose a new passphrase of at least 14 characters and enter the current six-digit code. Demo records, accounts and setup keys disappear when you stop the demo with Control-C. Remove the demo entry from your authenticator afterwards.

1. Open Pinehouse Hotel. Save an implementation proposal with a fictional fee. Inspect and approve it as Founder.
2. Preview the simulated email and its linked document. Approve the exact message. Inspect the document again for status. Try a synthetic delivery receipt or reply against the same test thread. A mismatched address or duplicate receipt is rejected. With **Uncertain**, the founder must provide evidence of a failed attempt before another attempt is allowed.
3. Record a sample signed agreement reference separately, then a partial payment with a unique receipt. Compare signed and received values in Insights.
4. From Team invite a consultant. In another browser tab enrol that account with a separate authenticator entry. Assign only Pinehouse to that consultant. A consultant can approve a technical review, and the founder can then preview the email. Reassigning the request revokes the previous consultant's access.
5. Use the calendar only in a synthetic workspace while testing. The calendar in the normal workspace changes local availability for the connected public preview.

## Existing local workspace

The previous unauthenticated console is retired. Stop previous copies before using this version. Back up the leads and appointments databases together on an encrypted private volume while both servers are stopped. Keep the same ELNOVA_RECORDS path for the web server and owner console. If omitted, both use the existing runtime directory.

```sh
python3 -B runtime/owner.py invite
python3 -B runtime/owner.py
```

Use [the local console](http://127.0.0.1:8792/) and enrol the Founder as above. If the console is already running, only run the first command. Invitations expire after 15 minutes. Reissuing an invitation before enrolment invalidates the previous one. Bootstrap is disabled after the founder joins. Keep the authenticator secure and arrange a second trusted founder for continuity. A second sign-in as the same account revokes the previous session. Refreshing a page requires a new login and fresh code.

Startup adds tables in leads.sqlite3. Prior leads keep their references, original payloads, owner labels, stages, notes and follow-ups. The owner label never grants access. Assign a registered staff account from each profile. The founder retains access to unassigned leads. Reconcile row counts and references with the backup. To roll back, stop writes, preserve a separate copy of any newer data and reconcile new leads before restoring a compatible code and data snapshot. Never expose the older console.

## Limits and production gates

- Local only. Keep the console on loopback. The operating-system account and local database are trusted. Protect the SQLite files and backups as secrets because they contain customer data and authenticator seeds. Team accounts are for local testing. No production identity provider, account recovery, shared hosting or persistent abuse controls are configured.
- Public and private records share SQLite. Single-machine tests cover transactions, stale edit rejection and repeated requests. Validate capacity, migrations, recovery, deletion policy, encrypted storage, hardened HTTPS hosting and independent access checks before multi-device use.
- The email simulator stores a linked, approved document version and the exact approved message. No live credentials, provider transport, inbound sync, provider receipts or actual attachments are configured. Printing the document allows a PDF export through the browser. Before connecting a mailbox, approve scopes and sender, implement verified thread matching, test provider delivery callbacks and reconcile uncertain sends. Never infer delivery or acceptance from a simulated send.
- One audit and one implementation can be signed per request. A signed audit applies its full credit to the implementation. Verify payment evidence and credit terms before entering receipts. Figures are operational records, not an accounting ledger. The cohort groups contacts by email within the current selection. Use a separate data folder for tests.
- Use a Python environment with cryptography installed for owner tests. Run `python3 -B -m unittest runtime.test_crm runtime.test_leads` from the project root. Web preview dependencies stay isolated.
