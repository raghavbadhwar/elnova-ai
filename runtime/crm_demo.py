"""Temporary CRM workshop. This process never opens the operational lead store."""
from datetime import datetime, timedelta
from http.server import HTTPServer
from pathlib import Path
import os
from tempfile import TemporaryDirectory
from uuid import uuid4
from owner import Console, CRM, Appointments
from leads import Inbox, TZ


def seed(folder):
    box=Inbox(folder/'leads.sqlite3')
    for i,(name,company,industry,topic,stage) in enumerate([
      ('Sam Lee','Linden & Co','real-estate','Viewing requests','New'),
      ('Mira Jain','Pinehouse Hotel','hospitality','Late checkouts','Qualified'),
      ('Elliot Gray','Parkway Dental','medical','Visit changes','Consulted'),
      ('Jamie Lin','Northbank Homes','real-estate','After-hours leads','Proposal'),
      ('Jo Ellis','Orchard Inn','hospitality','Direct bookings','New'),
    ]):
        ref=box.submit(dict(requestId=str(uuid4()),name=name,company=company,email=f'demo{i}@example.org',
                            industry=industry,topic=topic,source='/services/',brief=f'Explore {topic.lower()} and measure staff time saved.'))
        day=(datetime.now(TZ)+timedelta(days=i-1)).date().isoformat()
        box.update(ref,0,dict(stage=stage,owner='',followup=day,loss='',notes='Synthetic workshop record'))
    return CRM(box.path,Appointments(folder/'appointments.sqlite3'))


if __name__=='__main__':
    with TemporaryDirectory() as temp:
        server=HTTPServer(('127.0.0.1',int(os.getenv('DEMO_PORT','8794'))),Console)
        server.crm=seed(Path(temp))
        print(f'Synthetic workspace at http://127.0.0.1:{server.server_port}/')
        print('Account: Founder\nPrivate invitation (15 minutes):',server.crm.bootstrap(),flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
