"""Read-only HTTP checks. No forms, calendar reservations or events submitted."""
import json
import sys
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def check(path, status, needle, body=None, origin=None):
    headers = {'Origin': origin or base, 'Content-Type': 'application/json'}
    data = None if body is None else json.dumps(body).encode()
    try:
        response = urlopen(Request(base + path, data, headers), timeout=45)
    except HTTPError as error:
        response = error
    with response:
        if response.status != status or needle not in response.read():
            raise SystemExit(f'Failed {path} (HTTP {response.status}, expected {status} and {needle!r})')
    print(status, path)


if __name__ == '__main__':
    base = sys.argv[1].rstrip('/') if len(sys.argv)>1 else 'http://127.0.0.1:8080'
    check('/healthz', 200, b'"ok":true')
    for path in ['/', '/services/', '/industries/real-estate/', '/industries/hospitality/', '/industries/medical/']:
        check(path, 200, b'Elnova AI')
    check('/journey.js', 200, b'termsExplorer')
    check('/samples/review.pdf', 200, b'%PDF')
    for path in ['/runtime/owner.html', '/leads.sqlite3', '/.git/config']:
        check(path, 404, b'')
    question = {'text': 'What does Elnova do?', 'sector': 'hospitality'}
    check('/practice/ask', 403, b'', question, 'https://unrelated.invalid')
    check('/practice/ask', 200, b'"message"', question)
