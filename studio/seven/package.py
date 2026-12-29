"""Package only reviewed source files and public assets, verifying the clean rebuild."""
from zipfile import ZipFile,ZIP_DEFLATED
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
import sys
root=Path('studio/seven')
archive=root/'Elnova-AI.zip'
files=[Path(s) for s in (root/'manifest.txt').read_text().splitlines()]
assert all(f.is_file() and not f.is_symlink() and not f.is_absolute() and '..' not in f.parts and (f==Path('.dockerignore') or not any(p.startswith('.') for p in f.parts)) and f.suffix not in ('.sqlite3','.env','.db') for f in files)
with ZipFile(archive.with_suffix('.tmp'),'w',ZIP_DEFLATED) as z:
    for f in files:z.write(f)
with ZipFile(archive.with_suffix('.tmp')) as z,TemporaryDirectory() as tmp:
    assert z.testzip() is None
    z.extractall(tmp)
    for f in files:
        if f.suffix=='.html' and f.parts[0]=='site' and f.name!='voice.html':
            (Path(tmp)/f).unlink()
    run([sys.executable,'-B','build.py'],cwd=tmp,check=True)
    for f in files:
        if f.suffix=='.html' and f.parts[0]=='site':
            assert (Path(tmp)/f).read_bytes()==f.read_bytes(),f
    run([sys.executable,'-B','-m','unittest','runtime.test_crm','runtime.test_leads'],cwd=tmp,check=True)
archive.with_suffix('.tmp').replace(archive)
print(len(files),'files',archive,archive.stat().st_size)
