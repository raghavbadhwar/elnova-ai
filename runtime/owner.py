"""Private console for loopback only. Run 'owner.py invite' locally to bootstrap."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import json
import os
import sqlite3
import sys

if __package__:
    from .desk import Appointments, ROOT
    from .crm import CRM, Refused
else:
    from desk import Appointments, ROOT
    from crm import CRM, Refused


class Console(BaseHTTPRequestHandler):
    def reply(self,data,code=200,mime='application/json'):
        body=data if isinstance(data,bytes) else json.dumps(data).encode()
        self.send_response(code)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Security-Policy',"default-src 'none'; connect-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def origin(self):
        return '127.0.0.1:'+str(self.server.server_port)

    def do_GET(self):
        assets={'/':('owner.html','text/html; charset=utf-8'),'/crm.css':('crm.css','text/css'),'/crm.js':('crm.js','text/javascript')}
        if self.headers['Host']!=self.origin() or self.path not in assets:
            return self.reply({},404)
        file,mime=assets[self.path]
        self.reply((ROOT/file).read_bytes(),mime=mime)

    def do_POST(self):
        if self.headers['Host']!=self.origin() or self.headers['Origin']!='http://'+self.origin() or self.path!='/':
            return self.reply({},403)
        try:
            length=int(self.headers['Content-Length'])
            if not 0<length<=32768 or self.headers.get_content_type()!='application/json':
                raise ValueError()
            data=json.loads(self.rfile.read(length))
            if not isinstance(data,dict):
                raise ValueError()
            auth=self.headers.get('Authorization','')
            self.reply(self.server.crm.request(data,auth.removeprefix('Bearer ') if auth.startswith('Bearer ') else ''))
        except Refused as error:
            self.reply({'error':error.message},error.code)
        except (TypeError,AttributeError,KeyError,ValueError,OverflowError,RecursionError):
            self.reply({'error':'Check the form values'},400)
        except (OSError,sqlite3.Error):
            self.reply({'error':'Storage unavailable. Refresh before retrying.'},503)


if __name__=='__main__':
    os.umask(0o077)
    folder=Path(os.getenv('ELNOVA_RECORDS',ROOT))
    crm=CRM(folder/'leads.sqlite3',Appointments(folder/'appointments.sqlite3'))
    if sys.argv[1:]==['invite']:
        try:
            print('Account: Founder\nPrivate invitation (15 minutes):',crm.bootstrap())
        except Refused as error:
            sys.exit(error.message)
    elif len(sys.argv)>1:
        sys.exit('Usage: owner.py [invite]')
    else:
        server=HTTPServer(('127.0.0.1',int(os.getenv('OWNER_PORT','8792'))),Console)
        server.crm=crm
        server.serve_forever()
