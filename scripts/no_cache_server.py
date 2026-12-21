#!/usr/bin/env python3
"""Servidor HTTP local com Cache-Control: no-store para evitar imagens/scripts antigos em cache."""
import functools
import http.server
import socketserver
import sys

DIRECTORY = sys.argv[1] if len(sys.argv) > 1 else "."
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8095


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


handler = functools.partial(NoCacheHandler, directory=DIRECTORY)
with ThreadingTCPServer(("127.0.0.1", PORT), handler) as httpd:
    print(f"Serving {DIRECTORY} cleanly on http://127.0.0.1:{PORT} (no-store)", flush=True)
    httpd.serve_forever()
