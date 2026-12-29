"""Synthetic records only. Run python3 -B -m unittest runtime.test_crm."""
import base64
from pathlib import Path
from tempfile import TemporaryDirectory
import time
from unittest import TestCase
from uuid import uuid4

from .crm import CRM, Refused, TOTP, hashes
from .leads import Inbox


def enrol(crm, name='Founder', role=None, token=None):
    invite = crm.bootstrap() if not role else crm.request(dict(action='invite',name=name,role=role),token)['invite']
    secret=crm.request(dict(action='setup',name=name,invite=invite))['secret']
    otp=TOTP(base64.b32decode(secret),6,hashes.SHA1(),30).generate(time.time()).decode()
    data=dict(action='enrol',name=name,invite=invite,password='synthetic-sign-in-only',code=otp)
    return crm.request(data)['token']


class CRMTest(TestCase):
    def setUp(self):
        tmp=TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        path=Path(tmp.name)/'leads.sqlite3'
        box=Inbox(path)
        self.ref=box.submit(dict(requestId=str(uuid4()),name='Example',email='guest@example.org',
                                  industry='hospitality',topic='Late checkout',source='/'))
        self.crm=CRM(path,None)
        self.admin=enrol(self.crm)

    def call(self,token,action='dashboard',**data):
        return self.crm.request(dict(action=action,reference=self.ref,**data),token)

    def change(self,token,action,**data):
        row=self.call(token)['leads'][0]
        return self.call(token,action,version=row['version'],**data)['leads'][0]

    def blocked(self,token,action,**data):
        prior=self.call(self.admin)
        with self.assertRaises(Refused):
            self.call(token,action,**data)
        self.assertEqual(prior,self.call(self.admin))

    def test_access(self):
        staff=enrol(self.crm,'Chloe','Consultant',self.admin)
        sales=enrol(self.crm,'Sam','Sales',self.admin)
        self.blocked('','dashboard')
        self.blocked(staff,'calendar')
        self.blocked(staff,'unknown')
        self.assertEqual(self.call(staff)['leads'],[])
        self.change(self.admin,'assign',consultant='Chloe',sales='Sam')
        self.assertNotIn('email',self.call(staff)['leads'][0])
        self.assertNotIn('counts',self.call(sales))
        self.blocked(staff,'assign',version=1)
        self.blocked(sales,'update',version=0,stage='Qualified')
        row=self.change(staff,'draft',kind='Review',title='Late checkout',body='Confirm decision')
        doc=row['docs'][0]['id']
        self.blocked(sales,'approve',doc=doc,version=2)
        row=self.change(staff,'approve',doc=doc)
        self.assertEqual(row['docs'][0]['approved'],'Chloe')
        self.change(self.admin,'assign',sales='Sam')
        self.assertFalse(self.call(staff)['leads'])
        self.blocked(staff,'draft',kind='Review',title='x',body='y',version=4)
        self.call(self.admin,'suspend',name='Sam')
        self.blocked(sales,'dashboard')

    def test_version_and_outbox(self):
        draft=dict(kind='Implementation',title='Checkouts',body='First offer',currency='INR',fee='150')
        send=dict(doc=1,subject='Checkouts',recipient='guest@example.org',body='Hello',confirmed=True,simulation='Simulated')
        self.change(self.admin,'draft',**draft)
        self.blocked(self.admin,'send',version=1,**send)
        self.change(self.admin,'approve',doc=1)
        row=self.change(self.admin,'draft',**dict(draft,body='Second offer'))
        self.assertTrue(row['docs'][1]['approved'])
        self.assertFalse(row['docs'][0]['approved'])
        self.blocked(self.admin,'send',version=3,**send)
        send.update(doc=2)
        self.change(self.admin,'approve',doc=2)
        self.blocked(self.admin,'send',version=4,**dict(send,recipient='someone@example.org'))
        self.change(self.admin,'send',**dict(send,simulation='Uncertain'))
        self.blocked(self.admin,'send',version=5,**send)
        self.change(self.admin,'reconcile',doc=2,evidence='No matching message')
        row=self.change(self.admin,'send',**send)
        self.blocked(self.admin,'send',version=row['version'],**send)
        self.assertEqual(len(row['docs'][0]['messages']),1)

        msg=row['docs'][0]['messages'][0]
        receipt=dict(doc=2,address=msg['recipient'],providerId=msg['provider_id'],event='Delivery receipt',evidence='Test receipt')
        self.blocked(self.admin,'simulation_event',version=row['version'],**dict(receipt,address='other@example.org'))
        row=self.change(self.admin,'simulation_event',**receipt)
        self.assertFalse(row['docs'][0]['signed'])
        self.blocked(self.admin,'simulation_event',version=row['version'],**receipt)

    def test_fresh_code(self):
        from unittest.mock import patch
        invite=self.call(self.admin,'invite',name='Robin',role='Sales')['invite']
        with patch('time.time',return_value=int(time.time())):
            key=self.crm.request(dict(action='setup',name='Robin',invite=invite))['secret']
            otp=TOTP(base64.b32decode(key),6,hashes.SHA1(),30).generate(time.time()).decode()
            form=dict(name='Robin',password='test-only-passphrase',code=otp)
            token=self.crm.request(dict(action='enrol',invite=invite,**form))['token']
            self.assertEqual(self.call(token)['me']['role'],'Sales')
            self.blocked('','login',**form)
            self.blocked('','setup',name='Robin',invite=invite)
            self.call(token,'logout')
            self.blocked(token,'dashboard')

    def test_credit(self):
        for num,kind,fee in [(1,'Audit','100'),(2,'Implementation','350')]:
            self.change(self.admin,'draft',kind=kind,title=kind,body='Scope',currency='INR',fee=fee)
            self.change(self.admin,'approve',doc=num)
            self.change(self.admin,'sign',doc=num,evidence='Signed sample')
            row=self.change(self.admin,'payment',doc=num,amount='50',receipt='R'+str(num))
        self.assertEqual(sum(d['cents']-d['credit'] for d in row['docs']),35000)
        self.blocked(self.admin,'payment',version=row['version'],doc=2,amount='50',receipt='R2')
        self.blocked(self.admin,'payment',version=row['version'],doc=2,amount='210',receipt='R3')
