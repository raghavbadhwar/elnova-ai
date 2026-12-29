"""Run python3 -B -m unittest runtime.test_leads from the project root."""
from concurrent.futures import ThreadPoolExecutor
from email.message import Message
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock, patch
from uuid import uuid4
import json

from .leads import Inbox
from .owner import Console
from .crm import CRM
from .test_crm import enrol
from .service import handle


class TestInbox(TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        env = patch.dict('os.environ', ELNOVA_RECORDS=tmp.name)
        env.start()
        self.addCleanup(env.stop)
        self.path = Path(tmp.name) / 'leads.sqlite3'
        self.server = SimpleNamespace(server_port=9999, inbox=Inbox(self.path))
        self.server.crm = CRM(self.path, None)
        self.token = enrol(self.server.crm)
        self.data = dict(requestId=str(uuid4()), name='Sample', email='test@example.org',
                         industry='other', topic='Reception', source='/')

    def post(self, path, data, origin='http://127.0.0.1:9999'):
        request = Console.__new__(Console)
        request.server = self.server
        request.path = path
        raw = json.dumps(data).encode()
        request.headers = Message()
        request.headers['Host'] = '127.0.0.1:9999'
        request.headers['Origin'] = origin
        request.headers['Content-Length'] = str(len(raw))
        request.headers['Content-Type'] = 'application/json'
        request.rfile = BytesIO(raw)
        request.wfile = BytesIO()
        request.send_response = Mock()
        request.send_header = Mock()
        request.end_headers = Mock()
        if path == '/':
            request.headers['Authorization'] = 'Bearer ' + self.token
            request.do_POST()
        else:
            handle(request)
        return request.send_response.call_args[0][0], json.loads(request.wfile.getvalue())

    def test_private_progress(self):
        _, receipt = self.post('/enquiry', dict(self.data, brief='Expert review requested'))
        key = dict(receipt, requestId=self.data['requestId'])
        self.assertEqual(self.post('/review-status', key), (200, {'status':'received'}))
        self.assertEqual(self.post('/review-status', receipt)[0], 400)
        self.assertEqual(self.post('/review-status', dict(key, requestId=str(uuid4())))[0], 404)
        self.assertEqual(self.post('/review-status', key, 'https://example.org')[0], 403)
        other = dict(self.data, requestId=str(uuid4()))
        _, second = self.post('/enquiry', other)
        self.assertEqual(self.post('/review-status', dict(second, requestId=other['requestId']))[0], 404)
        import sqlite3
        from contextlib import closing
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("UPDATE leads SET stage='Expert review' WHERE reference=?", (key['reference'],))
        self.assertEqual(self.post('/review-status', key), (200, {'status':'reviewing'}))

    def test_retry(self):
        with ThreadPoolExecutor(4) as pool:
            responses = list(pool.map(lambda _: self.post('/enquiry', self.data), range(8)))
        self.assertEqual(responses, responses[:1] * 8)
        self.assertEqual(responses[0][0], 200)
        self.assertEqual(list(responses[0][1]), ['reference'])
        self.assertEqual(Inbox(self.path).submit(self.data), responses[0][1]['reference'])
        self.assertEqual(self.post('/enquiry', dict(self.data, topic='Changed'))[0], 409)
        self.assertEqual(len(Inbox(self.path).dashboard()['leads']), 1)
        self.assertEqual(self.path.stat().st_mode & 0o777, 0o600)

    def test_invalid(self):
        for changes in [dict(requestId='bad'),dict(name=' '),dict(email='x'),dict(company=42),
                        dict(source='/?person=private'),dict(industry='invalid'),dict(notes='test')]:
            self.assertEqual(self.post('/enquiry', dict(self.data, **changes))[0], 400)
        for path in ['/', '/event', '/enquiry']:
            self.assertEqual(self.post(path, self.data, 'https://example.org')[0], 403)
        self.assertFalse(self.server.inbox.dashboard()['leads'])

    def test_counts(self):
        event = dict(event='consult', industry='medical')
        for data in [dict(event, email='test'), dict(event, event='unknown'), dict(event, industry='name')]:
            self.assertEqual(self.post('/event', data)[0], 400)
        for _ in range(2):
            self.assertEqual(self.post('/event', event), (200, {}))
        self.assertIn(dict(event='consult',industry='medical',total=2), self.post('/', dict(action='dashboard'))[1]['counts'])

    def test_edit(self):
        ref = self.post('/enquiry', self.data)[1]['reference']
        changes = dict(stage='Lost', followup='2027-02-06', notes='Check', loss='')
        edit = dict(action='update', reference=ref, version=0)
        self.assertEqual(self.post('/', dict(edit,**changes))[0], 400)
        changes.update(loss='Timing', followup='2027-02-30')
        self.assertEqual(self.post('/', dict(edit,**changes))[0], 400)
        changes.update(followup='2027-02-20')
        self.assertEqual(self.post('/', dict(edit,**changes))[0], 200)
        self.assertEqual(self.post('/', dict(edit,**changes))[0], 409)
        self.assertEqual(self.post('/enquiry', self.data), (200, dict(reference=ref)))
        row = self.post('/', dict(action='dashboard'))[1]['leads'][0]
        self.assertEqual({k: row[k] for k in changes}, changes)
        self.assertEqual(row['version'], 1)
