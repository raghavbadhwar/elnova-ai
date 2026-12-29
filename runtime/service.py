from pathlib import Path
from functools import lru_cache
import os, json, shutil, subprocess, threading
from .leads import Inbox
from .desk import Calendar, Appointments, answer, ROOT

microphone=threading.BoundedSemaphore(1)

@lru_cache(maxsize=2)
def calendar(practice=True):
    folder=Path(os.getenv('ELNOVA_RECORDS', ROOT))
    return Calendar(folder/'practice.sqlite3') if practice else Appointments(folder/'appointments.sqlite3')

@lru_cache(maxsize=1)
def inbox(folder):
    return Inbox(folder/'leads.sqlite3')

def listen(clip):
    tool=shutil.which('whisper')
    if not tool or not microphone.acquire(blocking=False):
        return ''
    try:
        python=Path(tool).resolve().read_text().splitlines()[0].removeprefix('#!')
        return subprocess.run([python,ROOT/'hear.py'],input=clip,capture_output=True,timeout=35,check=True).stdout.decode().strip()
    finally:microphone.release()

def handle(request):
    def send(data,status=200):
        body=json.dumps(data).encode()
        request.send_response(status)
        request.send_header('Content-Type','application/json')
        request.send_header('Content-Length',str(len(body)))
        request.end_headers()
        request.wfile.write(body)
    host=request.headers.get('Host','')
    if host!=f'127.0.0.1:{request.server.server_port}' or request.headers.get('Origin')!='http://'+host:
        return send({},403)
    try:
        size=int(request.headers.get('Content-Length','-1'))
    except ValueError:
        return send({},400)
    send(*dispatch(request.path, size, request.headers.get_content_type(), request.rfile.read))


def dispatch(path, size, content_type, read):
    def send(data, status=200):
        return data, status

    try:
        audio=path=='/practice/listen'
        expected='application/octet-stream' if audio else 'application/json'
        limit=520000 if audio else (32768 if path=='/enquiry' else 4096)
        if not 0<size<=limit or content_type!=expected:
            return send({},400)
        raw=read(size)
        if audio:
            if len(raw)%2:return send({},400)
            return send({'text':listen(raw)})
        data=json.loads(raw)
        if not isinstance(data,dict):raise ValueError()
        if path in ('/enquiry','/event','/review-status'):
            store=inbox(Path(os.getenv('ELNOVA_RECORDS',ROOT)))
            if path=='/review-status':
                status=store.review_status(data)
                return send({'status':status}) if status else send({},404)
            if path=='/event':
                store.count(data)
                return send({})
            reference=store.submit(data)
            return send({'reference':reference}) if reference else send({},409)
        if path=='/practice/ask':
            return send(answer(data['text'],data['sector'],data.get('previous','')))
        if path=='/calendar/times':
            return send({'times':calendar(False).upcoming(public=True),'practice':False})
        if path=='/calendar/reserve':
            receipt=calendar(False).reserve(data['ref'],data['start'],data['sector'],data['approved'],data['name'],data['email'])
            return send(receipt or {},200 if receipt else 409)
        if path=='/practice/times':
            return send({'times':calendar().open_times(),'practice':True})
        if path=='/practice/reserve':
            receipt=calendar().reserve(data['ref'],data['start'],data['sector'],data['approved'])
            return send(receipt or {},200 if receipt else 409)
        return send({},404)
    except (KeyError,TypeError,ValueError,AttributeError):return send({},400)
    except Exception:return send({},503)
