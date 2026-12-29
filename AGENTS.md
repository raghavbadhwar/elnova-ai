# Deploy the existing Elnova AI website

Use [DEPLOY.md](DEPLOY.md) as the deployment runbook. Deploy the checked-in version of `site/` and the Python API together from the repository root. Preserve the design, routes, assets, pricing interactions and ribbon. No page generation, npm build or external AI key is required.

1. Confirm the requested host, public HTTPS origin and release commit. A local check needs no external account. Only publish to a destination authorised by the owner.
2. Use the root Dockerfile or the Python 3.12 launch command. Serve at the domain root with one persistent volume. Keep the private CRM, credentials and SQLite files off the public web.
3. Run `python3 verify_deploy.py https://YOUR-HOST` against the final origin. Check desktop and mobile navigation and pricing visually. Never submit real customer details to test.
4. Return the URL, commit, health result, persistent storage location and outstanding integrations. If the target only supports static hosting, report the missing backend before proceeding.

Historical local review instructions and old ports in the studio notes do not apply to hosted deployments.
