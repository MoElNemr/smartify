import http.server
import socketserver
import os
import sys

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class SmartifyHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_GET(self):
        # Parse path without query or hash
        url_path = self.path.split('?')[0].split('#')[0]

        # Check clean URLs (e.g. /quote -> /quote.html)
        if url_path != '/' and not os.path.splitext(url_path)[1]:
            clean_rel = url_path.lstrip('/') + '.html'
            clean_full = os.path.join(DIRECTORY, clean_rel)
            if os.path.isfile(clean_full):
                # Preserve query string if any
                query = self.path[len(url_path):]
                self.path = '/' + clean_rel + query

        return super().do_GET()

    def end_headers(self):
        # Prevent browser caching during local development & testing
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

def run():
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), SmartifyHandler) as httpd:
        print(f"Smartify local server running at http://localhost:{PORT}")
        print(f"Clean URLs supported: /quote, /services, /about, etc.")
        sys.stdout.flush()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == '__main__':
    run()
