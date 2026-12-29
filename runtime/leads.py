"""Local enquiries and aggregate counters. Only the owner console reads records."""
from contextlib import closing
from datetime import date, datetime
from uuid import UUID, uuid4
import json
import re
import sqlite3

if __package__:
    from .desk import SECTORS, TZ
else:
    from desk import SECTORS, TZ

EVENTS = ('visit', 'industry', 'demo_start', 'demo_complete', 'call_play', 'estimate', 'plan', 'pdf', 'consult', 'assessment', 'results', 'expert_request', 'proposal_start', 'proposal_saved', 'pricing_view')
STAGES = ('New', 'Contacted', 'Qualified', 'Scheduled', 'Consulted', 'Proposal', 'Pilot approved', 'Won', 'Expansion', 'Lost')


def fields(data, limits, optional=()):
    if not isinstance(data, dict) or data.keys() - limits.keys():
        raise ValueError()
    result = {}
    for key, limit in limits.items():
        value = data.get(key, '')
        if not isinstance(value, str) or len(value) > limit or '\0' in value:
            raise ValueError()
        if not value.strip() and key not in optional:
            raise ValueError()
        result[key] = value.strip()
    return result


class Inbox:
    def __init__(self, path):
        self.path = path
        path.touch(mode=0o600, exist_ok=True)
        path.chmod(0o600)
        with closing(sqlite3.connect(path)) as db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS leads (
                    request_id TEXT PRIMARY KEY, reference TEXT UNIQUE, created TEXT, payload TEXT,
                    stage TEXT DEFAULT 'New', owner TEXT DEFAULT '', followup TEXT DEFAULT '',
                    notes TEXT DEFAULT '', loss TEXT DEFAULT '', version INTEGER DEFAULT 0
                );
                CREATE TABLE IF NOT EXISTS counts (
                    event TEXT, industry TEXT, total INTEGER, PRIMARY KEY(event, industry)
                );
            """)

    def submit(self, data):
        lead = fields(data, dict(requestId=36, name=120, email=254, company=180, industry=20,
                                 topic=240, brief=4000, preferred=240, source=512),
                      ('company', 'brief', 'preferred'))
        request_id = str(UUID(lead.pop('requestId')))
        if (lead['industry'] not in SECTORS or
            not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', lead['email']) or
            not re.fullmatch(r'/(?!/)[^?#\s]*', lead['source'])):
            raise ValueError()
        payload = json.dumps(lead, sort_keys=True)
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute('BEGIN IMMEDIATE')
            prior = db.execute('SELECT reference,payload FROM leads WHERE request_id=?', (request_id,)).fetchone()
            if prior:
                return prior[0] if prior[1] == payload else None
            reference = 'EN-' + uuid4().hex[:12].upper()
            db.execute('INSERT INTO leads(request_id,reference,created,payload) VALUES (?,?,?,?)',
                       (request_id, reference, datetime.now(TZ).isoformat(), payload))
            return reference

    def review_status(self, data):
        """Only the submitting tab gets the coarse state. Do not expose CRM fields."""
        key = fields(data, dict(requestId=36, reference=16))
        with closing(sqlite3.connect(self.path)) as db:
            row = db.execute("SELECT stage,payload FROM leads WHERE request_id=? AND reference=?",
                             (str(UUID(key['requestId'])), key['reference'])).fetchone()
            if not row or not json.loads(row[1])['brief'].startswith('Expert review requested'):
                return None
            if row[0]=='Lost':
                return 'closed'
            if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='documents'").fetchone():
                doc = db.execute("SELECT approved FROM documents WHERE ref=? AND kind='Review' ORDER BY id DESC LIMIT 1",
                                 (key['reference'],)).fetchone()
                if doc:
                    return 'approved' if doc[0] else 'reviewing'
            return 'reviewing' if row[0]=='Expert review' else 'received'

    def count(self, data):
        if set(data) != {'event', 'industry'} or data['event'] not in EVENTS or data['industry'] not in SECTORS:
            raise ValueError()
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute('''INSERT INTO counts VALUES (?,?,1)
                          ON CONFLICT(event,industry) DO UPDATE SET total=total+1''',
                       (data['event'], data['industry']))

    def update(self, reference, version, changes):
        edit = fields(changes, dict(stage=20, owner=120, followup=10, notes=4000, loss=500),
                      ('owner', 'followup', 'notes', 'loss'))
        if (changes.keys() != edit.keys() or type(version) is not int or not 0 <= version < 2**53 or
            not isinstance(reference, str) or edit['stage'] not in STAGES or
            (edit['stage'] == 'Lost' and not edit['loss'])):
            raise ValueError()
        if edit['followup'] and date.fromisoformat(edit['followup']).isoformat() != edit['followup']:
            raise ValueError()
        with closing(sqlite3.connect(self.path)) as db, db:
            return db.execute('''UPDATE leads SET stage=:stage, owner=:owner, followup=:followup,
                notes=:notes, loss=:loss, version=version+1 WHERE reference=:reference AND version=:version''',
                dict(edit, reference=reference, version=version)).rowcount == 1

    def dashboard(self):
        with closing(sqlite3.connect(self.path)) as db:
            db.row_factory = sqlite3.Row
            rows = []
            for row in db.execute('''SELECT reference,created,payload,stage,owner,followup,notes,loss,version
                                     FROM leads ORDER BY created DESC'''):
                item = dict(row)
                item.update(json.loads(item.pop('payload')))
                rows.append(item)
            counts = {event: dict.fromkeys(SECTORS, 0) for event in EVENTS}
            for event, sector, total in db.execute('SELECT event,industry,total FROM counts'):
                counts[event][sector] = total
        return dict(leads=rows, stages=STAGES, counts=counts, today=datetime.now(TZ).date().isoformat())
