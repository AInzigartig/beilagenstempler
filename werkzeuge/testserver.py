"""Kleiner Testserver mit denselben Sicherheits-Headern wie auf dem Webserver.

Liest die Zeilen „AddType …“ und „Header always set …“ direkt aus der .htaccess und sendet sie mit
(Content-Security-Policy, X-Frame-Options usw., WebAssembly als application/wasm). So gilt beim Testen
dieselbe Content-Security-Policy wie auf dem Server, auch für den Web Worker, für den die Meta-CSP in
index.html nicht gilt. Zusätzlich wird das Zwischenspeichern abgeschaltet, damit jeder Test die
aktuellen Dateien lädt.

Aufruf im Projektordner:  python werkzeuge/testserver.py [Port]     (Standard: 8000)
Dann im Browser:          http://localhost:8000

Nur zum Testen auf dem eigenen Rechner gedacht (lauscht nur auf 127.0.0.1). Nicht auf den Webserver laden.
"""
import http.server
import shlex
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
GESPERRT = (".git", "werkzeuge", "docs")      # gehört nicht auf den Webserver, wird hier auch nicht ausgeliefert


def htaccess_lesen(pfad):
    """Gibt (Header-Liste, Endung->Typ, Endungen mit utf-8) aus der .htaccess zurück. Auskommentiertes zählt nicht."""
    header, typen, utf8 = [], {}, set()
    for zeile in pfad.read_text(encoding="utf-8").splitlines():
        z = zeile.strip()
        if not z or z.startswith("#"):
            continue
        try:
            teile = shlex.split(z)
        except ValueError:
            continue
        if teile[:3] == ["Header", "always", "set"] and len(teile) >= 5:
            header.append((teile[3], teile[4]))
        elif teile[0] == "AddType" and len(teile) >= 3:
            for endung in teile[2:]:
                typen[endung if endung.startswith(".") else "." + endung] = teile[1]
        elif teile[0] == "AddCharset" and len(teile) >= 3 and teile[1].lower() == "utf-8":
            utf8.update(e if e.startswith(".") else "." + e for e in teile[2:])
    return header, typen, utf8


HEADER, TYPEN, UTF8 = htaccess_lesen(WURZEL / ".htaccess")


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, **TYPEN}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WURZEL), **kwargs)

    def guess_type(self, path):
        typ = super().guess_type(path)
        if Path(path).suffix.lower() in UTF8 and "charset" not in typ:
            typ += "; charset=utf-8"
        return typ

    def send_head(self):
        teile = [t for t in self.path.split("?", 1)[0].split("/") if t]
        if teile and teile[0] in GESPERRT:
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):       # wie „Options -Indexes“
        self.send_error(404)
        return None

    def end_headers(self):
        for name, wert in HEADER:
            self.send_header(name, wert)
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s %s\n" % (self.log_date_time_string(), fmt % args))


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"Beilagenstempler-Testserver: http://localhost:{port}  (Header aus .htaccess: {len(HEADER)}, Strg+C beendet)")
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler) as server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
