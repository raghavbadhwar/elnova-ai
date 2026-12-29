# Deploy Elnova AI

Serve the committed pages and API together at the root of one domain. The site uses absolute paths and same-origin POST requests. Static hosting alone drops enquiries, review status, booking and the assistant.

## Run locally with Docker Compose

From a fresh checkout with Docker Compose v2 and Python 3 for the verifier, run

```sh
git clone https://github.com/raghavbadhwar/elnova-ai.git
cd elnova-ai
docker compose up --build --wait
python3 verify_deploy.py http://127.0.0.1:8080
```

Open http://127.0.0.1:8080/ and scroll through Pricing. Stop with `docker compose down`. Preserve the named records volume across updates.

## Deploy to a container host

1. Build the root `Dockerfile` from the repository root. Use the image's default command. Run one instance with a persistent local disk. No secrets or model downloads are needed at runtime.
2. Set the variables below. Set the health check to `GET /healthz`. Route all paths and methods to the same container.
3. Terminate TLS at the host or reverse proxy. Preserve the original Host and Origin headers. Redirect alternate domains to the chosen origin before serving the site. Enforce request rate limits at the edge, especially for forms and assistant calls. Keep the container port private behind the proxy.
4. Run the verification command below. A 403 on the valid assistant request usually means the configured origin or forwarded host differs from the browser address.

| Setting | Value |
| --- | --- |
| `ELNOVA_ORIGIN` | Exact browser origin, e.g. `https://www.example.com`. No path. HTTP is for loopback testing only. |
| `PORT` | Container HTTP port, defaults to `8080`. Host may supply it. |
| `ELNOVA_RECORDS` | Defaults to `/data` in Docker. Mount a persistent volume writable by UID and GID 10001. Keep this outside the public files. |

On a single server with a TLS proxy on the same machine, set `ELNOVA_ORIGIN` in a local untracked `.env` file, run the Compose command above and proxy to `127.0.0.1:8080`. Compose deliberately binds to loopback.

## Python alternative

Use Python 3.12 on Linux with timezone data and libgomp installed. From the repository root, run the following under a dedicated service account. Configure the same proxy and environment for the supervised process. Use an existing private durable directory for records on the host.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r deploy-requirements.txt
export ELNOVA_ORIGIN=http://127.0.0.1:8080
export ELNOVA_RECORDS="$HOME/elnova-records"
mkdir -p -m 700 "$ELNOVA_RECORDS"
.venv/bin/gunicorn --bind 127.0.0.1:8080 --workers 1 --threads 4 --timeout 60 --no-control-socket runtime.web:app
```

Replace the loopback origin with the public HTTPS origin behind the proxy. The existing `preview.py` remains for local development only.

## Acceptance and rollback

Run `python3 verify_deploy.py https://YOUR-HOST` using the actual origin. It checks public pages, script and PDF delivery, blocked private paths, cross-origin rejection and a typed assistant response. It sends no enquiries or bookings. On a disposable staging volume, submit a synthetic enquiry, restart the service and verify the record persists. Check all three industry pages and scroll through the pricing options on desktop and mobile.

Keep a private SQLite backup of each database before upgrading. For rollback, redeploy the last verified image with the same volume and origin. Never delete the volume or commit customer data.

## Operational boundaries

The public container excludes the owner console. Follow [CRM instructions](runtime/CRM.md) for a separate loopback-only owner process on the same host using the same private records directory and file permissions. Enquiries are stored in SQLite. Calendar slots start empty. Email delivery, calendar sync and optional Whisper microphone transcription require separate setup. Typed interaction and browser speech playback work independently of Whisper.

Keep fictional data for demonstrations. Before accepting real customer data, confirm owner access, retention, consent, backups, human follow-up and provider disclosures with the owner. Preserve the existing external contact links unless instructed otherwise.

For a local regression check with the deployment dependencies installed, run `.venv/bin/python -B -m unittest runtime.test_web`. The test uses a disposable database and checks HTTPS origin handling, repeat submissions and conflicting retries. To also run the CRM and lead suites, install `runtime/crm-requirements.txt` in the test environment and run `.venv/bin/python -B -m unittest runtime.test_web runtime.test_leads runtime.test_crm`.
