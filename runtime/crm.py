"""Loopback CRM. All reads and commands re-check the signed-in principal in a transaction."""
import base64
from contextlib import closing
from datetime import date, datetime, timedelta
import hashlib
import hmac
import json
import re
import secrets
import sqlite3
import time

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.argon2 import Argon2id
from cryptography.hazmat.primitives.twofactor.totp import TOTP

if __package__:
    from .leads import Inbox, STAGES, TZ
else:
    from leads import Inbox, STAGES, TZ

STEPS = [*STAGES[:5], 'Expert review', 'Proposal', 'Negotiation', *STAGES[6:]]
FROM = 'elnova@elnovaai.com'
DOCS = ('Review', 'Audit', 'Implementation')
SCHEMA = """
CREATE TABLE IF NOT EXISTS staff (
    name TEXT PRIMARY KEY, role TEXT, secret BLOB, salt BLOB, verifier BLOB,
    counter INTEGER, active INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS invites (
    digest TEXT PRIMARY KEY, name TEXT UNIQUE, role TEXT, secret BLOB, expires INTEGER
);
CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, name TEXT, expires INTEGER);
CREATE TABLE IF NOT EXISTS assignments (ref TEXT PRIMARY KEY, sales TEXT, consultant TEXT);
CREATE TABLE IF NOT EXISTS activity (
    id INTEGER PRIMARY KEY, ref TEXT, actor TEXT, action TEXT, detail TEXT, stamp TEXT, technical INTEGER
);
CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY, ref TEXT, kind TEXT, title TEXT, body TEXT, recipient TEXT,
    author TEXT, created TEXT, approved TEXT, approved_at TEXT, currency TEXT, cents INTEGER,
    credit INTEGER, signed TEXT
);
CREATE TABLE IF NOT EXISTS payments (
    receipt TEXT PRIMARY KEY, doc INTEGER, cents INTEGER, actor TEXT, stamp TEXT
);
CREATE TABLE IF NOT EXISTS mail_events (
    event_id TEXT PRIMARY KEY, provider_id TEXT, event TEXT, body TEXT, actor TEXT, stamp TEXT
);
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY, doc INTEGER UNIQUE, sender TEXT, recipient TEXT, subject TEXT,
    body TEXT, actor TEXT, stamp TEXT, status TEXT, provider_id TEXT
);
"""

class Refused(Exception):
    def __init__(self, message='Access denied', code=403):
        self.message, self.code = message, code


def require(condition, message='Access denied', code=403):
    if not condition:
        raise Refused(message, code)


def field(data, key, limit=120, optional=False):
    value = data.get(key, '')
    require(isinstance(value, str) and len(value) <= limit and '\0' not in value
            and (optional or value.strip()), 'Check ' + key, 400)
    return value.strip()


def token_hash(value):
    return hashlib.sha256(value.encode()).hexdigest()


def verifier(password, salt):
    return Argon2id(salt=salt, length=32, iterations=3, lanes=1, memory_cost=65536).derive(password.encode())


def check_mfa(secret, value, counter, now):
    otp = TOTP(secret, 6, hashes.SHA1(), 30)
    for step in (now // 30, now // 30 - 1, now // 30 + 1):
        if step > counter and hmac.compare_digest(otp.generate(step * 30), value.encode()):
            return step
    raise Refused('Use a fresh authenticator code', 401)


def stamp():
    return datetime.now(TZ).isoformat(timespec='seconds')


def record(db, actor, ref, action, detail='', technical=False):
    db.execute('INSERT INTO activity VALUES(NULL,?,?,?,?,?,?)',
               (ref, actor, action, detail, stamp(), int(technical)))


def rows(db, sql, *params):
    return [dict(row) for row in db.execute(sql, params)]


def make_invite(db, name, role, actor):
    require(re.fullmatch(r'[\w .@-]{2,64}', name) and role in ('Founder', 'Sales', 'Consultant'),
            'Check account and role', 400)
    require(not db.execute('SELECT 1 FROM staff WHERE name=?', (name,)).fetchone(),
            'Account already exists', 409)
    token = secrets.token_urlsafe(32)
    db.execute('INSERT OR REPLACE INTO invites VALUES (?,?,?,?,?)',
               (token_hash(token), name, role, secrets.token_bytes(20), int(time.time()) + 900))
    record(db, actor, '', 'Invited', name + ' · ' + role)
    return {'invite':token}


def credentials(db, action, data, now):
    name = field(data, 'name', 64)
    if action in ('setup', 'enrol'):
        key = token_hash(field(data, 'invite'))
        user = db.execute('SELECT * FROM invites WHERE digest=? AND name=? AND expires>?',
                          (key, name, now)).fetchone()
        require(user, 'Check invitation and name', 401)
        if action == 'setup':
            return {'secret':base64.b32encode(user['secret']).decode()}
        password = field(data, 'password', 256)
        require(len(password)>=14, 'Use at least 14 characters', 400)
        step = check_mfa(user['secret'], field(data, 'code'), -1, now)
        salt = secrets.token_bytes(16)
        db.execute('INSERT INTO staff VALUES(?,?,?,?,?,?,1)',
                   (name,user['role'],user['secret'],salt,verifier(password,salt),step))
        db.execute('DELETE FROM invites WHERE digest=?', (key,))
        record(db, name, '', 'Joined')
    else:
        user = db.execute('SELECT * FROM staff WHERE name=? AND active=1', (name,)).fetchone()
        proposed = verifier(field(data, 'password', 256), user['salt'] if user else bytes(16))
        require(user and hmac.compare_digest(user['verifier'], proposed), 'Check your sign in', 401)
        step = check_mfa(user['secret'], field(data, 'code'), user['counter'], now)
        db.execute('UPDATE staff SET counter=? WHERE name=?', (step,name))
    token = secrets.token_urlsafe(32)
    db.execute('DELETE FROM sessions WHERE expires<=? OR name=?', (now,name))
    db.execute('INSERT INTO sessions VALUES(?,?,?)', (token_hash(token),name,now+3600))
    return {'token':token}


def money(data, key):
    value = field(data,key,14)
    require(re.fullmatch(r'\d{1,10}(?:\.\d{1,2})?',value), 'Use a positive amount with up to two decimals',400)
    whole, _, fraction = value.partition('.')
    return int(whole)*100 + int(fraction.ljust(2,'0'))


def snapshot(db, user):
    name, role = user['name'], user['role']
    founder, technical = role == 'Founder', role == 'Consultant'
    result = dict(me=dict(user), leads=[], stages=STEPS, today=stamp()[:10], sender=FROM)
    if founder:
        result.update(staff=rows(db,'SELECT name,role,active FROM staff'),
                      counts=rows(db,'SELECT * FROM counts'),
                      history=rows(db,"SELECT * FROM activity WHERE ref='' ORDER BY id DESC LIMIT 100"))
    for lead in rows(db, """SELECT l.*, a.sales, a.consultant FROM leads l
            LEFT JOIN assignments a ON l.reference=a.ref
            WHERE ? OR a.sales=? OR a.consultant=? ORDER BY created DESC""", founder,name,name):
        ref = lead['reference']
        lead.update(json.loads(lead.pop('payload')))
        del lead['request_id']
        if technical:
            for key in ('owner','notes','loss','email','source'):
                lead.pop(key,None)
        lead['timeline'] = rows(db, 'SELECT * FROM activity WHERE ref=? AND technical>=? ORDER BY id DESC',ref,technical)
        docs = rows(db,"SELECT * FROM documents WHERE ref=? AND (NOT ? OR kind='Review') ORDER BY id DESC",ref,technical)
        for doc in docs:
            if technical:
                del doc['recipient']
                continue
            doc['payments'] = rows(db,'SELECT * FROM payments WHERE doc=?',doc['id'])
            doc['messages'] = rows(db,'SELECT * FROM messages WHERE doc=?',doc['id'])
            for msg in doc['messages']:
                msg['events']=rows(db,'SELECT * FROM mail_events WHERE provider_id=? ORDER BY stamp',msg['provider_id'])
        lead['docs'] = docs
        result['leads'].append(lead)
    return result


def lead_action(db, user, action, data):
    name, role = user['name'], user['role']
    founder = role == 'Founder'
    ref = field(data,'reference')
    lead = db.execute("""SELECT l.*, a.sales, a.consultant FROM leads l
        LEFT JOIN assignments a ON l.reference=a.ref WHERE reference=?""",(ref,)).fetchone()
    require(lead and (founder or name in (lead['sales'], lead['consultant'])))
    contact = json.loads(lead['payload'])
    if action == 'assign':
        require(founder)
        assigned = []
        for position in ('Sales','Consultant'):
            target = field(data,position.lower(),64,True)
            require(not target or db.execute('SELECT 1 FROM staff WHERE name=? AND role=? AND active=1',
                                             (target,position)).fetchone())
            assigned.append(target or None)
        db.execute('INSERT OR REPLACE INTO assignments VALUES(?,?,?)',(ref,*assigned))
        record(db,name,ref,'Assigned',' · '.join(x or 'Vacant' for x in assigned),True)
    elif action == 'update':
        require(role != 'Consultant')
        stage = field(data,'stage')
        follow = field(data,'followup',10,True)
        loss = field(data,'loss',500,stage!='Lost')
        notes = field(data,'notes',4000,True)
        require(stage in STEPS and (not follow or date.fromisoformat(follow).isoformat()==follow),'Check stage or date',400)
        if stage=='Won':
            require(db.execute('SELECT 1 FROM documents WHERE ref=? AND signed IS NOT NULL',(ref,)).fetchone(),
                    'Record a signed offer first',409)
        db.execute('UPDATE leads SET stage=?,followup=?,loss=?,notes=? WHERE reference=?',(stage,follow,loss,notes,ref))
        record(db,name,ref,stage,' · '.join(filter(None,[follow,notes,loss])))
    elif action == 'draft':
        kind = field(data,'kind')
        require(kind in DOCS and (founder or role == ('Consultant' if kind=='Review' else 'Sales')))
        title = field(data,'title',150)
        require(not re.search(r'[\r\n]', title),'Check document title',400)
        body = field(data,'body',10000)
        currency, fee, credit = '',0,0
        if kind != 'Review':
            currency, fee = field(data,'currency'),money(data,'fee')
            require(currency in ('INR','USD','EUR','GBP','AED') and fee>0,'Check fee and currency',400)
            existing = db.execute('SELECT 1 FROM documents WHERE ref=? AND kind=? AND signed IS NOT NULL',(ref,kind)).fetchone()
            require(not existing,'Already signed for this request',409)
            audit = db.execute("SELECT * FROM documents WHERE ref=? AND kind='Audit' AND signed IS NOT NULL",(ref,)).fetchone()
            if kind=='Implementation' and audit:
                require(audit['currency']==currency and fee>=audit['cents'],'Match the audit currency and include the credit',400)
                credit=audit['cents']
        doc_id=db.execute('''INSERT INTO documents(ref,kind,title,body,recipient,author,created,currency,cents,credit)
                     VALUES(?,?,?,?,?,?,?,?,?,?)''',(ref,kind,title,body,contact['email'],name,stamp(),currency,fee,credit)).lastrowid
        record(db,name,ref,kind+' drafted',f'#{doc_id} · {title}',kind=='Review')
    else:
        doc = db.execute('SELECT * FROM documents WHERE ref=? AND id=?',(ref,data.get('doc'))).fetchone()
        require(doc)
        doc_id, kind = doc['id'], doc['kind']
        current = db.execute('SELECT max(id) FROM documents WHERE ref=? AND kind=?',(ref,kind)).fetchone()[0]
        require(current==doc_id and doc['recipient']==contact['email'],'Document has changed. Refresh first.',409)
        if action=='approve':
            require((role=='Consultant' if kind=='Review' else founder) and not doc['approved'])
            db.execute('UPDATE documents SET approved=?, approved_at=? WHERE id=?',(name,stamp(),doc_id))
            record(db,name,ref,kind+' approved',f'#{doc_id}',kind=='Review')
        elif action=='send':
            require(doc['approved'] and role!='Consultant' and data.get('confirmed') is True)
            body=field(data,'body',5000)
            require(data.get('recipient')==doc['recipient'] and data.get('subject')==doc['title'])
            # A simulation is deliberately isolated from all network transports.
            status=field(data,'simulation')
            require(status in ('Simulated','Failed','Uncertain'))
            prior=db.execute('SELECT * FROM messages WHERE doc=?',(doc_id,)).fetchone()
            require(not prior or prior['status']=='Failed','Check the existing send before retrying',409)
            db.execute('INSERT OR REPLACE INTO messages VALUES(NULL,?,?,?,?,?,?,?,?,?)',
                       (doc_id,FROM,doc['recipient'],doc['title'],body,name,stamp(),status,'TEST-'+secrets.token_hex(8)))
            record(db,name,ref,'Email · '+status,f'#{doc_id} · {doc["recipient"]}')
        elif action=='simulation_event':
            require(founder)
            provider_id=field(data,'providerId')
            msg=db.execute('SELECT * FROM messages WHERE doc=? AND provider_id=?',(doc_id,provider_id)).fetchone()
            require(msg and msg['status']=='Simulated' and msg['recipient']==field(data,'address',254),
                    'No matching simulated thread',409)
            event=field(data,'event')
            require(event in ('Delivery receipt','Reply'))
            evidence=field(data,'evidence',2000)
            event_id=token_hash(json.dumps([provider_id,event,evidence]))
            require(db.execute('INSERT OR IGNORE INTO mail_events VALUES(?,?,?,?,?,?)',
                               (event_id,provider_id,event,evidence,name,stamp())).rowcount,'Already recorded',409)
            record(db,name,ref,'Simulated · '+event,provider_id)
        elif action=='reconcile':
            require(founder)
            require(db.execute("UPDATE messages SET status='Failed' WHERE doc=? AND status='Uncertain'",(doc_id,)).rowcount)
            record(db,name,ref,'Confirmed unsent',field(data,'evidence',240))
        elif action=='sign':
            require(founder and doc['approved'] and kind!='Review' and not doc['signed'])
            if kind=='Audit':
                require(not db.execute("SELECT 1 FROM documents WHERE ref=? AND kind='Implementation' AND signed IS NOT NULL",(ref,)).fetchone(),'Implementation already signed',409)
            else:
                audit=db.execute("SELECT cents,currency FROM documents WHERE ref=? AND kind='Audit' AND signed IS NOT NULL",(ref,)).fetchone()
                require(not audit or (audit['cents']==doc['credit'] and audit['currency']==doc['currency']),'Reissue with audit credit',409)
            db.execute('UPDATE documents SET signed=? WHERE id=?',(stamp(),doc_id))
            record(db,name,ref,kind+' accepted',field(data,'evidence',240))
        elif action=='payment':
            require(founder and doc['signed'])
            amount=money(data,'amount')
            receipt=field(data,'receipt',100)
            paid=db.execute('SELECT coalesce(sum(cents),0) FROM payments WHERE doc=?',(doc_id,)).fetchone()[0]
            require(0<amount<=doc['cents']-doc['credit']-paid,'Check outstanding amount',409)
            require(not db.execute('SELECT 1 FROM payments WHERE receipt=?',(receipt,)).fetchone(),'Receipt already recorded',409)
            db.execute('INSERT INTO payments VALUES(?,?,?,?,?)',(receipt,doc_id,amount,name,stamp()))
            record(db,name,ref,'Payment recorded',receipt)
        else:
            raise Refused()
    saved=db.execute('UPDATE leads SET version=version+1 WHERE reference=? AND version=?',(ref,data.get('version')))
    require(saved.rowcount==1,'Another change was saved. Refresh before editing.',409)


class CRM:
    def __init__(self,path,book):
        self.path = Inbox(path).path
        self.book = book
        self.failures = []
        with closing(sqlite3.connect(path)) as db:
            db.executescript(SCHEMA)

    def bootstrap(self):
        with closing(sqlite3.connect(self.path)) as db,db:
            db.execute('BEGIN IMMEDIATE')
            require(not db.execute("SELECT 1 FROM staff WHERE role='Founder'").fetchone(),'Founder already enrolled')
            return make_invite(db,'Founder','Founder','Local admin')['invite']

    def request(self,data,token=''):
        action=field(data,'action')
        now=int(time.time())
        with closing(sqlite3.connect(self.path)) as db,db:
            db.row_factory=sqlite3.Row
            db.execute('BEGIN IMMEDIATE')
            if action in ('login','setup','enrol'):
                self.failures=[t for t in self.failures if t>now-60]
                require(len(self.failures)<8,'Wait one minute before retrying',429)
                try:
                    return credentials(db,action,data,now)
                except Refused:
                    self.failures.append(now)
                    raise
            digest=token_hash(token)
            user=db.execute('''SELECT staff.name,role FROM staff JOIN sessions USING(name)
                        WHERE active=1 AND digest=? AND expires>?''',(digest,now)).fetchone()
            require(user,'Sign in again',401)
            founder=user['role']=='Founder'
            if action=='access':
                if founder:
                    return {'all':True}
                assigned=db.execute('SELECT ref FROM assignments WHERE sales=? OR consultant=?',(user['name'],user['name']))
                return {'references':[item[0] for item in assigned]}
            if action=='logout':
                db.execute('DELETE FROM sessions WHERE digest=?',(digest,))
                return {}
            if action=='invite':
                require(founder)
                return make_invite(db,field(data,'name',64),field(data,'role'),user['name'])
            if action=='suspend':
                target=field(data,'name',64)
                require(founder and target!=user['name'])
                require(db.execute('UPDATE staff SET active=0 WHERE name=?',(target,)).rowcount)
                db.execute('DELETE FROM sessions WHERE name=?',(target,))
                record(db,user['name'],'','Suspended',target)
            elif action in ('calendar','open','close'):
                require(founder)
                changed=None
                if action!='calendar':
                    changed=self.book.set_open(field(data,'start'),action=='open')
                    if changed:
                        record(db,user['name'],'',action,data['start'])
                return dict(rows=self.book.upcoming(),changed=changed)
            elif action!='dashboard':
                lead_action(db,user,action,data)
            return snapshot(db,user)
