"""Run from the project root with runtime/.venv/bin/python -B runtime/checks.py."""
from pathlib import Path
from tempfile import TemporaryDirectory
from desk import Calendar, answer

assert answer('Actually a hotel, not a clinic','medical')['sector']=='hospitality'
assert answer('I want a person','other')['action']=='request'
assert answer('Can I schedule a call with your team?', 'other')['action']=='meeting'
assert answer('Are you a human?', 'other')['action']=='none'
assert 'emergency' in answer("I can't breathe", 'medical')['message']
assert answer('Cancel my visit','medical')['action']=='none'
with TemporaryDirectory() as tmp:
    book=Calendar(Path(tmp)/'sample.sqlite3')
    slot=book.open_times()[0]
    request=('a'*32,slot,'other')
    try:
        book.reserve(*request,False)
    except ValueError:
        pass
    else:
        raise AssertionError('Accepted without review')
    receipt=book.reserve(*request,True)
    assert receipt and receipt==book.reserve(*request,True)
    assert book.reserve('b'*32,slot,'other',True) is None
print('Receptionist and calendar checks passed')
