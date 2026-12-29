"""Run with the public deployment dependencies, using temporary records only."""
import os
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch
from uuid import uuid4


class HostedWebsite(TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.origin = 'https://example.org'
        settings = patch.dict(os.environ, ELNOVA_ORIGIN=self.origin, ELNOVA_RECORDS=folder.name)
        settings.start()
        self.addCleanup(settings.stop)
        from .web import app
        self.client = app.test_client()

    def test_origin_and_retry(self):
        data = dict(requestId=str(uuid4()), name='Test', email='test@example.invalid',
                    industry='hospitality', topic='Test', source='/')

        def post(host='example.org', origin=self.origin):
            return self.client.post('/enquiry', headers={'Host':host,'Origin':origin}, json=data)

        self.assertEqual(post(host='other.example.org').status_code, 403)
        self.assertEqual(post(origin='https://other.example.org').status_code, 403)
        receipt = post()
        self.assertEqual(receipt.status_code, 200)
        self.assertTrue(receipt.json['reference'])
        self.assertEqual(post().json, receipt.json)
        data['name'] = 'Different'
        self.assertEqual(post().status_code, 409)

    def test_files(self):
        for path in ('/runtime/owner.py','/data/leads.sqlite3','/.git/config','/../README.md'):
            with self.client.get(path) as response:
                self.assertEqual(response.status_code, 404)
        with self.client.get('/industries/medical?task=0', follow_redirects=True) as response:
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.request.args['task'], '0')
