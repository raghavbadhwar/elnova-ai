"""Local semantic routing, curated replies and an isolated appointment ledger."""
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from pathlib import Path
import sqlite3
import re
import threading
from functools import lru_cache

ROOT=Path(__file__).parent
TZ=ZoneInfo('Asia/Kolkata')
SECTORS=('real-estate','hospitality','medical','other')
EXAMPLES={
 'person':['I need a real person','speak to a human agent','connect me to someone from your team'],
 'meeting':['schedule a consultation','book an introductory call','when can we meet','show me your calendar','I want a demo'],
 'cost':['how much do you charge','pricing and fees','what is the cost','what is the budget'],
 'audit':['what is the audit','how long is discovery','how do we get started'],
 'privacy':['how is my information protected','privacy and customer data','what do you store'],
 'failure':['what happens if a connection fails','outage or downtime','what if the system is offline'],
 'integrations':['which tools do you support','connect my calendar CRM or booking software','integrations with existing systems'],
 'impact':['what is the ROI','can you calculate savings','what results could I expect','how do I estimate value'],
 'team':['who founded Elnova','tell me about the team','where are you based'],
 'workflow':['what can you do for my business','how does this work','tell me more','what services do you offer','what does Elnova do'],
 'property':['arrange a viewing','property leads and site visits','buy an apartment','real estate agency'],
 'hotel':['manage hotel reservations or guest enquiries','late checkout and guest services','I run a resort','room availability and bookings','guest arrives after midnight'],
 'clinic':['doctor appointment','medical clinic reception','missed calls and patient scheduling','I run a dental practice'],
 'voice':['can your assistant answer phone calls','can I hear an example conversation','voice receptionist']
}
WORK={
 'real-estate':'A buyer can ask for a viewing after hours. The assistant collects preferences and checks the agent’s diary. The agent verifies the listing and the seller’s availability before confirming.',
 'hospitality':'For a late arrival or checkout, the assistant checks the reservation and asks the duty manager to approve any exception. The night desk gets the decision with the request.',
 'medical':'Reception can give each missed call an owner. A staff member verifies the caller before changing an appointment. Clinical questions stay with the practice.',
 'other':'Elnova helps teams handle enquiries, follow up and arrange bookings. Which setting fits you best, a hotel, property agency or clinic?'
}
REPLIES={
 'person':('I can help prepare a request for the Elnova team. Nobody has been contacted. Would you like to open the call planner?', 'request'),
 'meeting':('The introductory call is free and lasts 30 minutes. You can propose a time to Elnova or try a practice slot. Which would you like?', 'meeting'),
 'cost':('The first 30 minutes are free. A build is quoted after scoping. The optional paid audit is credited in full if you proceed with the build. Would you like to discuss a quote?', 'request'),
 'audit':('An audit usually takes two to three weeks. It maps delays, estimates cost and recommends what to test. With a clear brief you can ask for a direct quote.', 'audit'),
 'privacy':('The website server processes this practice conversation. Please use fictional details. In a project, access and retention must be agreed before connecting your tools.', 'privacy'),
 'failure':('If availability cannot be verified, the request stays pending. A person checks the source record before retrying. Want to try an outage?', 'failure'),
 'integrations':('Which system do you use? A specialist needs to check its permissions, availability and duplicate handling before promising a connection.', 'request'),
 'impact':('Start with your monthly enquiry volume and what happens to missed requests. The calculator compares assumptions, without guaranteeing a return.', 'impact'),
 'team':('Elnova is based in India. Hiral Badhwar works with clients on operations. Deepshikha Chhaperia leads the engineering work. You can review both profiles.', 'team'),
 'voice':('You can listen to a fictional call now. Live phone answering would need a separate setup and a staffed escalation route.', 'voice')
}

class Matcher:
    def __init__(self):
        from tokenizers import Tokenizer
        import onnxruntime as ort
        import numpy as np
        self.np=np
        self.tokenizer=Tokenizer.from_file(str(ROOT/'model/tokenizer.json'))
        self.tokenizer.enable_truncation(max_length=96)
        self.tokenizer.enable_padding()
        opts=ort.SessionOptions()
        opts.intra_op_num_threads=2
        self.model=ort.InferenceSession(str(ROOT/'model/model_qint8_arm64.onnx'),opts,providers=['CPUExecutionProvider'])
        pairs=[(kind,s) for kind,examples in EXAMPLES.items() for s in examples]
        self.labels,texts=zip(*pairs)
        self.examples=self.embed(list(texts))

    def embed(self, texts):
        np=self.np
        tokens=self.tokenizer.encode_batch(texts)
        ids=np.asarray([x.ids for x in tokens],dtype=np.int64)
        mask=np.asarray([x.attention_mask for x in tokens],dtype=np.int64)
        output=self.model.run(None,{'input_ids':ids,'attention_mask':mask,'token_type_ids':np.zeros_like(ids)})[0]
        pooled=(output*mask[:,:,None]).sum(axis=1)
        return pooled/np.maximum(np.linalg.norm(pooled,axis=1,keepdims=True),1e-8)

    def match(self,text):
        scores=self.examples@self.embed([text])[0]
        idx=scores.argmax()
        return self.labels[idx] if scores[idx]>=.46 else 'unknown'

@lru_cache(maxsize=1)
def matcher():
    return Matcher()

def answer(text, sector,previous=''):
    s=text.lower().strip(' !?.')
    if sector not in SECTORS or not s or len(s)>500:
        raise ValueError()
    def result(message,action='none'):
        return dict(message=message,action=action,sector=sector)
    if re.search(r"\b(emergency|urgent medical|chest pain|cannot breathe|can[’'\u0020]?t breathe|difficulty breathing|trouble breathing|shortness of breath|ambulance|suicid\w*)\b",s):
        return result('This is a website demo. If someone is in immediate danger, contact local emergency services now. I cannot provide emergency help.')
    if re.search(r'\b(refund|dispute|medical advice|symptoms?|medicine|diagnos\w*|cancel|card number|password|prescri\w*)\b|\d{7}',s):
        return result('I can’t access accounts, change a booking, handle payments or give clinical advice. Please contact the responsible team directly. Nothing has changed.')
    if s in ('hello','hi','hey','good morning'):
        return result('Hello. I’m Elnova’s AI receptionist. What would you like your team to handle better?')
    if s in ('no','stop','bye','goodbye','no thanks'):
        return result('Of course. Nothing has been submitted. You can start again whenever you like.')
    if s in ('yes','sure','please','yes please','ok') and previous in ('meeting','request','failure','demo','impact','voice'):
        return result('Use the option below to continue. I haven’t made any changes.',previous)
    s=re.sub(r"\b(?:not|isn[’']t|no longer) (?:a |an |in )?(hotel|real estate|property|clinic|medical practice|dental practice|resort)\b",'',s)
    explicit=False
    for key,pattern in [('medical','clinic|medical practice|dental|patient'),('hospitality','hotel|hospitality|resort|guest|check.?out'),('real-estate','property|real estate|viewing|apartment')]:
        if re.search(pattern,s):
            explicit=True
            sector=key
            break
    if re.search(r'who can see|who can read|private|recording|store my|privacy|save my',s):return result(*REPLIES['privacy'])
    if re.search(r'are you (?:an? )?(?:ai|bot|human)|is (?:this|that) an ai|who are you',s):return result('I’m Elnova’s AI receptionist. I use a local language model to select answers from a curated guide. You can ask for a person at any time.')
    if re.search(r'practice slot|test slot|practice calendar|book a meeting|schedule a meeting',s):return result(*REPLIES['meeting'])
    kind=matcher().match(s)
    if re.search(r'\b(human|person|representative|talk to someone)\b',s): kind='person'
    elif re.search(r'\b(call me|book a call|schedule a call|consultation|availability for a call)\b',s):kind='meeting'
    elif re.search(r'\b(costs?|price|pricing|fees?|charge)\b',s):kind='cost'
    elif re.search(r'\b(outage|fail\w*|offline|downtime)\b',s):kind='failure'
    elif re.search(r'\b(calendly|whatsapp|salesforce|hubspot|integrat\w*)\b',s):kind='integrations'
    if kind in REPLIES:
        return result(*REPLIES[kind])
    if explicit or kind in ('hotel','property','clinic'):
        if not explicit:sector={'hotel':'hospitality','property':'real-estate','clinic':'medical'}[kind]
        kind='workflow'
    if kind=='workflow' or s in ('how','tell me more','what about that','how does it work'):
        return result(WORK[sector],'demo' if sector!='other' else 'none')
    return result('I’m unsure about that. I can explain a workflow, estimate the impact or help you reach a person. Which would help?', 'request' if previous=='clarify' else 'clarify')

def slots(now=None):
    now=now or datetime.now(TZ)
    days=[now+timedelta(days=i) for i in range(1,11)]
    return [day.replace(hour=h,minute=m,second=0,microsecond=0).isoformat() for day in days if day.weekday()<5 for h,m in [(10,0),(11,30),(14,0),(16,30)]]

class Calendar:
    def __init__(self,path):
        self.path=path
        with sqlite3.connect(path) as db:
            db.execute('CREATE TABLE IF NOT EXISTS practice (ref TEXT PRIMARY KEY, start TEXT UNIQUE, industry TEXT NOT NULL)')
    def open_times(self):
        with sqlite3.connect(self.path) as db:
            taken={r[0] for r in db.execute('SELECT start FROM practice')}
            return [s for s in slots() if s not in taken]
    def reserve(self,ref,start,sector,approved):
        if not re.fullmatch('[a-f0-9]{32}',ref) or sector not in SECTORS or approved is not True:
            raise ValueError()
        with sqlite3.connect(self.path) as db:
            db.execute('BEGIN IMMEDIATE')
            prior=db.execute('SELECT start,industry FROM practice WHERE ref=?',(ref,)).fetchone()
            if prior and prior!=(start,sector):return None
            if not prior:
                if start not in slots():return None
                try:db.execute('INSERT INTO practice VALUES (?,?,?)',(ref,start,sector))
                except sqlite3.IntegrityError:return None
            return dict(ref=ref,start=start,industry=sector,practice=True)

class Appointments:
    """One Elnova host, exact 30-minute blocks. Owner writes availability separately."""
    def __init__(self,path):
        self.path=path
        with sqlite3.connect(path) as db:
            db.execute('CREATE TABLE IF NOT EXISTS times (start TEXT PRIMARY KEY, ref TEXT UNIQUE, industry TEXT, name TEXT, email TEXT)')
        Path(path).chmod(0o600)

    def upcoming(self, public=False):
        columns='start' if public else 'start,ref,industry,name,email'
        where=' AND ref IS NULL' if public else ''
        with sqlite3.connect(self.path) as db:
            rows=db.execute('SELECT '+columns+' FROM times WHERE start>?'+where+' ORDER BY start',(datetime.now(TZ).isoformat(),)).fetchall()
        return [row[0] for row in rows] if public else rows

    def set_open(self,local,opened):
        dt=datetime.strptime(local,'%Y-%m-%dT%H:%M').replace(tzinfo=TZ)
        if dt.minute not in (0,30) or dt<=datetime.now(TZ):raise ValueError()
        start=dt.isoformat()
        with sqlite3.connect(self.path) as db:
            statement='INSERT OR IGNORE INTO times(start) VALUES (?)' if opened else 'DELETE FROM times WHERE start=? AND ref IS NULL'
            return db.execute(statement,(start,)).rowcount==1

    def reserve(self,ref,start,sector,approved,name,email):
        if (not re.fullmatch('[a-f0-9]{32}',ref) or sector not in SECTORS or approved is not True or
            not 1<=len(name.strip())<=65 or len(email)>160 or not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+',email)):
            raise ValueError()
        with sqlite3.connect(self.path) as db:
            db.execute('BEGIN IMMEDIATE')
            prior=db.execute('SELECT start,industry,name,email FROM times WHERE ref=?',(ref,)).fetchone()
            if prior and prior!=(start,sector,name,email):return None
            if not prior:
                if start<=datetime.now(TZ).isoformat():return None
                updated=db.execute('UPDATE times SET ref=?, industry=?, name=?, email=? WHERE start=? AND ref IS NULL',(ref,sector,name,email,start))
                if updated.rowcount!=1:return None
            return dict(ref=ref,start=start,industry=sector,practice=False)
