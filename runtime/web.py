"""Public HTTP entry point. The owner console is a separate, private process."""
import os
from pathlib import Path
from urllib.parse import urlsplit

from flask import Flask, abort, redirect, request, send_from_directory

from .service import dispatch

SITE = Path(__file__).resolve().parents[1] / 'site'
origin = os.environ['ELNOVA_ORIGIN'].rstrip('/')
url = urlsplit(origin)
if (not url.hostname or url.username is not None or origin != f'{url.scheme}://{url.netloc}'
        or not (url.scheme == 'https' or (url.scheme == 'http' and url.hostname in ('localhost','127.0.0.1')))):
    raise ValueError('Set ELNOVA_ORIGIN to one HTTPS origin or a local test address')
records = Path(os.environ['ELNOVA_RECORDS']).resolve()
if not records.is_dir() or records.is_relative_to(SITE) or not os.access(records, os.W_OK):
    raise ValueError('ELNOVA_RECORDS must be a writable private directory outside site/')

app = Flask(__name__, static_folder=None)
app.config['MAX_CONTENT_LENGTH'] = 520000


@app.get('/healthz')
def health():
    return {'ok': True}


@app.get('/')
@app.get('/<path:path>')
def page(path=''):
    if not path or path.endswith('/'):
        path += 'index.html'
    elif (SITE / path / 'index.html').is_file() and (SITE / path).resolve().is_relative_to(SITE):
        return redirect(request.path + '/' + ('?' + request.query_string.decode('ascii') if request.query_string else ''), 308)
    return send_from_directory(SITE, path)


@app.errorhandler(404)
def missing(error):
    return send_from_directory(SITE, '404.html'), 404


@app.post('/<path:path>')
def api(path):
    if request.host != url.netloc or request.headers.get('Origin') != origin:
        abort(403)
    data, status = dispatch('/' + path, request.content_length or 0, request.mimetype, request.stream.read)
    return data, status, {'Cache-Control': 'no-store'}
