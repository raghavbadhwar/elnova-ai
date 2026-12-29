"""Serve only this project's generated site to a local browser."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path

class Server(ThreadingHTTPServer):
    request_queue_size = 128

class Preview(SimpleHTTPRequestHandler):
    def do_POST(self):
        from runtime.service import handle
        handle(self)

    def send_error(self, code, message=None, explain=None):
        if code != 404 or "text/html" not in self.headers.get("Accept", ""):
            return super().send_error(code, message, explain)
        data = (Path(self.directory) / "404.html").read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

if __name__ == "__main__":
    import sys, os
    venv=Path(__file__).resolve().parent/'runtime/.venv'
    if venv.exists() and Path(sys.prefix)!=venv:
        os.execv(str(venv/'bin/python'),['python','-B',*sys.argv])
    handler = partial(Preview, directory=str(Path(__file__).resolve().parent / "site"))
    Server(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8787), handler).serve_forever()
