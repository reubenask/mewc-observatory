"""Private, single-session editorial playground. No installation or public deployment."""
import copy
import datetime as dt
import io
import json
import mimetypes
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
from urllib.parse import urlsplit
import zipfile
import quality
import research
import review
import sheets

EDITOR = Path(__file__).resolve().parent
SITE = EDITOR.parent
DATA = SITE / "src" / "data"


def require(condition, code="invalid"):
    if not condition:
        raise ValueError(code)


def read(name):
    return json.loads((DATA / (name + ".json")).read_text(encoding="utf-8"))


def encode(obj):
    return json.dumps(obj, ensure_ascii=False).encode("utf-8")


def field(data, key, limit, required=True):
    s = data.get(key, "")
    require(isinstance(s, str))
    s = s.strip()
    require((s or not required) and len(s) <= limit, "missing")
    require(not re.search(r"[\x00-\x08\x0b-\x1f<>]|@@", s), "plain")
    return s


def counts(body, seats=False):
    w, n = (field(body, k, 8, seats) for k in ("women", "total"))
    if not (w or n):
        return None, None
    require(w.isascii() and n.isascii() and w.isdecimal() and n.isdecimal(), "counts")
    require(0 <= int(w) <= int(n) and 0 < int(n) <= (2000 if seats else 9999999), "counts")
    return int(w), int(n)


def report_change(data, body, country):
    reports, archive = data["reports"], data["archive"]
    key = field(body, "id", 18, False)
    require(not key or key in reports and key.split("-")[0] == country)
    url = field(body, "url", 1000)
    require(re.fullmatch(r"https://(?:www\.)?mewc\.org/[a-zA-Z0-9_./?&=%~:#,+-]+", url), "source")
    require(not key or url == reports[key]["url"], "source")
    require(not any(r["url"] == url and k != key for k, r in reports.items()), "duplicate")
    entry = next((r for r in archive["reports"] if r["url"] == url), None)
    require(not entry or entry["k"] == country, "source")
    dates = {}
    for k in ("date", "published"):
        raw = field(body, k, 10)
        try:
            dates[k] = dt.date.fromisoformat(raw).isoformat()
        except ValueError:
            raise ValueError("date") from None
    year = dates["date"][:4]
    require(year in archive["years"] and dates["published"] >= dates["date"], "date")
    w, n = counts(body)
    for ev in data["evidence"]:
        if ev["url"] == url and ev["metric"] == "election_date":
            require(ev["date"] == dates["date"], "conflict")
        if ev["url"] == url and ev["metric"] == "candidates":
            require((ev["women"], ev["total"], ev["date"]) == (w, n, dates["date"]), "conflict")
    # This historical case is also cited explicitly by the independently written story and chat.
    if key == "GH":
        r = reports[key]
        require((w, n, dates["date"]) == (r["women"], r["total"], r["date"]), "fixed")
    if not key:
        key = country
        if key in reports:
            key = country + "-" + year
            suffix = 2
            while key in reports:
                key = f"{country}-{year}-{suffix:02d}"
                suffix += 1
    row = dict(url=url, women=w, total=n, **dates)
    previous = reports.get(key, {})
    # A quotation may only travel with the exact observation it was taken from.
    if previous.get("passage") and all(row[k] == previous[k] for k in ("date", "women", "total")):
        row["passage"] = previous["passage"]
    for k, size in (("title", 240), ("summary", 3000), ("note", 1200), ("caveat", 1200)):
        row[k] = {l: field(body, k + "_" + l, size, k in ("title", "summary")) for l in ("en", "fr")}
        require(bool(row[k]["en"]) == bool(row[k]["fr"]), "translation")
    require(row["title"]["en"][0] not in "=+-@" and row["title"]["fr"][0] not in "=+-@", "plain")
    reports[key] = row
    if entry is None:
        entry = {}
        archive["reports"].insert(0, entry)
    entry.update(k=country, title=row["title"]["en"], url=url, year=int(year), date=row["published"])
    return "report/" + key


class Session:
    """Build immutable copies in a scratch directory. Switch versions only after review."""

    def __init__(self, root):
        self.root = Path(root)
        self.build = self.root / "build"
        self.build.mkdir()
        for name in ("src", "assets"):
            shutil.copytree(SITE / name, self.build / name)
        shutil.copyfile(SITE / "build.py", self.build / "build.py")
        self.countries = {k: {l: d[l] for l in ("en", "fr")} for k, d in read("countries").items()}
        self.data = {name: read(name) for name in ("history", "archive", "reports", "evidence")}
        self.monitor = quality.Monitor()
        self.batch = self.sheet = None
        self.year = max(self.data["history"])
        self.current = self.previous = self.draft = None
        self.rev = 0
        self.lock = threading.Lock()

    def state(self):
        return dict(rev=self.rev, countries=self.countries, latest=self.data["history"][self.year],
                    reports=self.data["reports"], archive=self.data["archive"]["reports"],
                    evidence=self.data["evidence"], dashboard=self.monitor.dashboard(self.data, self.countries),
                    examples=research.examples(), pdf=bool(shutil.which("pdftotext")),
                    current=self.current, undo=self.previous is not None)

    def preview(self, body):
        next_data = copy.deepcopy(self.data)
        stats = {}
        if body.get("kind") == "sheet":
            codes = sheets.approve(self.sheet, body, next_data["history"][self.year])
            stats = dict(approved=len(codes), spreadsheet=True)
            code = codes[0]
        elif body.get("kind") == "research":
            stats = review.apply_review(next_data, self.batch, body)
            code = stats["country"]
        else:
            code = field(body, "country", 2)
        require(code in self.countries)
        if stats:
            route = "profile/" + code
        elif body.get("kind") == "seats":
            row = next_data["history"][self.year]
            require(body.get("date") == row["date"], "date")
            w, n = counts(body, seats=True)
            row["counts"][code] = [n, w]
            route = "profile/" + code
        else:
            require(body.get("kind") == "report")
            route = report_change(next_data, body, code)
        tmp = self.build
        for name, value in next_data.items():
            (tmp / "src" / "data" / (name + ".json")).write_bytes(encode(value))
        subprocess.run([sys.executable, "-B", "build.py", "--no-share"], cwd=tmp, check=True,
                       timeout=45, stdout=subprocess.DEVNULL)
        target = secrets.token_hex(10)
        # A local review URL should never become a social sharing link.
        html = (tmp / "index.html").read_bytes()
        (self.root / target).write_bytes(html.replace(b"<html ", b"<html data-standalone ", 1))
        if self.draft:
            (self.root / self.draft[0]["id"]).unlink(missing_ok=True)
        description = dict(id=target, route=route, stats=stats)
        self.draft = (description, next_data)
        return description

    def action(self, action, body):
        require(isinstance(body, dict) and body.get("rev") == self.rev, "stale")
        if action == "controls":
            self.monitor.configure(body)
            return self.state()
        if action in ("extract", "inspect"):
            self.sheet = self.batch = None
            if self.draft:
                (self.root / self.draft[0]["id"]).unlink(missing_ok=True)
                self.draft = None
            if action == "inspect":
                self.sheet = sheets.inspect(body, self.data["history"][self.year], self.countries)
                return self.sheet
            self.batch = review.batch_for(body, self.data, self.countries, research, self.monitor)
            return dict(**self.batch, dashboard=self.monitor.dashboard(self.data, self.countries))
        if action == "preview":
            return self.preview(body)
        if action == "publish":
            require(self.draft and body.get("id") == self.draft[0]["id"], "stale")
            require(body.get("checked") is True, "review")
            if self.previous and self.previous[0]:
                (self.root / self.previous[0]["id"]).unlink(missing_ok=True)
            self.previous = (self.current, self.data)
            self.current, self.data = self.draft
            self.monitor.log("publish", 1, **self.current["stats"])
        elif action == "undo":
            require(self.previous, "stale")
            (self.root / self.current["id"]).unlink(missing_ok=True)
            if self.draft:
                (self.root / self.draft[0]["id"]).unlink(missing_ok=True)
            self.current, self.data = self.previous
            self.previous = None
            self.monitor.log("undo", 1)
        else:
            raise ValueError("invalid")
        self.draft = None
        self.batch = self.sheet = None
        self.rev += 1
        return self.state()

    def export(self):
        out = io.BytesIO()
        with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED) as z:
            for name, value in self.data.items():
                z.writestr("src/data/" + name + ".json", json.dumps(value, ensure_ascii=False, indent=2) + "\n")
        return out.getvalue()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # Keep the private session URL out of request logs.

    def send(self, code, data=b"", mime="text/plain", editor=False):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        if mime.startswith("font/"):
            self.send_header("Access-Control-Allow-Origin", "*")
        csp = "frame-ancestors 'none'; default-src 'self'; object-src 'none'; base-uri 'none'" if editor else "frame-ancestors 'self'; object-src 'none'; base-uri 'none'"
        self.send_header("Content-Security-Policy", csp)
        self.end_headers()
        self.wfile.write(data)

    def dispatch(self):
        server = self.server
        path = urlsplit(self.path).path
        if self.headers.get("Host") != server.host or not path.startswith(server.prefix):
            return self.send(404)
        key = path[len(server.prefix):]
        session = server.session
        if self.command == "POST":
            if self.headers.get("Origin") != "http://" + server.host or self.headers.get_content_type() != "application/json":
                return self.send(403)
            size = int(self.headers.get("Content-Length", "-1"))
            require(1 <= size <= (9 * 1024**2 if key == "extract" else 512 * 1024), "tooLarge")
            body = json.loads(self.rfile.read(size))
            with session.lock:
                result = session.action(key, body)
            return self.send(200, encode(result), "application/json")
        if key == "state":
            with session.lock:
                return self.send(200, encode(session.state()), "application/json")
        match = re.fullmatch(r"seats-(en|fr)\.(csv|xlsx)", key)
        if match:
            lang, ext = match.groups()
            mime = "text/csv; charset=utf-8" if ext == "csv" else "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            with session.lock:
                data = sheets.template(session.data["history"][session.year], session.countries, lang, ext)
            return self.send(200, data, mime)
        if key == "records.zip":
            with session.lock:
                return self.send(200, session.export(), "application/zip")
        if key in ("", "editor.js", "editor.css", "quality.js", "quality.css", "research.js", "research.css", "sheets.js"):
            f = EDITOR / (key or "editor.html")
            mime = {".html": "text/html", ".js": "text/javascript", ".css": "text/css"}[f.suffix]
            return self.send(200, f.read_bytes(), mime + "; charset=utf-8", editor=True)
        if re.fullmatch("[a-f0-9]{20}/", key):
            return self.send(200, (session.root / key[:-1]).read_bytes(), "text/html; charset=utf-8")
        if re.fullmatch(r"(?:[a-f0-9]{20}/)?assets/[a-zA-Z0-9_./-]+", key):
            assets = session.build / "assets"
            f = (assets / key.split("assets/", 1)[1]).resolve()
            if f.is_relative_to(assets) and f.is_file():
                return self.send(200, f.read_bytes(), mimetypes.guess_type(f.name)[0] or "application/octet-stream")
        return self.send(404)

    def do_GET(self):
        try:
            self.dispatch()
        except FileNotFoundError:
            self.send(404)
        except (OSError, subprocess.SubprocessError):
            self.send(500, encode({"error": "build"}), "application/json")
        except (ValueError, TypeError):
            self.send(400)

    def do_POST(self):
        try:
            self.dispatch()
        except (ValueError, TypeError, RecursionError) as e:
            self.send(400, encode({"error": str(e)[:32]}), "application/json")
        except (OSError, subprocess.SubprocessError):
            self.send(500, encode({"error": "build"}), "application/json")


def serve(root):
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    server.session = Session(root)
    server.host = "127.0.0.1:" + str(server.server_port)
    server.prefix = "/" + secrets.token_urlsafe(24) + "/"
    return server


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix=".workspace-", dir=EDITOR) as path, serve(path) as httpd:
        print("Open the private editorial desk on this computer", flush=True)
        print("http://" + httpd.host + httpd.prefix, flush=True)
        print("Download your records before stopping with Ctrl+C. Changes are session-only.", flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
