"""Serve the portfolio locally with clean URLs. Run python3 preview.py [port]."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
from urllib.parse import urlsplit, urlunsplit


class PortfolioHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        url = urlsplit(self.path)
        path = Path(self.translate_path(url.path))

        if url.path != "/" and url.path.endswith(".html") and path.is_file():
            clean_path = url.path.removesuffix(".html")
            if clean_path == "/index":
                clean_path = "/"
            self.send_response(308)
            self.send_header("Location", urlunsplit(("", "", clean_path, url.query, "")))
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None

        if not path.suffix and not path.exists() and path.with_suffix(".html").is_file():
            self.path = url.path + ".html"
        return super().send_head()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8041
    handler = partial(PortfolioHandler, directory=Path(__file__).resolve().parent)
    with ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
        print(f"Portfolio preview at http://127.0.0.1:{port}/", flush=True)
        server.serve_forever()
