"""Local file reading and server-side review of a single immutable extraction batch."""
import base64
from datetime import date
import re
import secrets
import shutil
import subprocess

MAX_CHARS = 120000
MAX_BYTES = 6 * 1024 * 1024
MAX_ROWS = 80
METRICS = ("candidates", "seats", "voters", "elected", "quota", "election_date")
COUNTS = METRICS[:4]


def check(ok, code):
    if not ok:
        raise ValueError(code)


def document_text(payload):
    """Use stdin only. No uploaded filename is passed to the OS."""
    if payload.get("mode") == "text":
        text = payload.get("text")
    else:
        check(payload.get("mode") == "file" and isinstance(payload.get("bytes"), str), "upload")
        try:
            raw = base64.b64decode(payload["bytes"], validate=True)
        except ValueError:
            raise ValueError("upload") from None
        check(len(raw) <= MAX_BYTES, "tooLarge")
        if payload.get("format") == "pdf":
            check(raw.startswith(b"%PDF-"), "upload")
            program = shutil.which("pdftotext")
            check(program, "pdfTool")
            try:
                result = subprocess.run([program, "-q", "-l", "81", "-enc", "UTF-8", "-", "-"],
                                        input=raw, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                        check=True, timeout=12)
                raw = result.stdout
            except (OSError, subprocess.SubprocessError):
                raise ValueError("pdf") from None
            check(raw.count(b"\f") <= 80, "tooLarge")
        else:
            check(payload.get("format") == "txt", "upload")
        try:
            text = raw.decode("utf-8-sig")
        except UnicodeDecodeError:
            raise ValueError("upload") from None
    check(isinstance(text, str) and text.strip(), "empty")
    check(len(text) <= MAX_CHARS, "tooLarge")
    check(not re.search(r"[\x00-\x08\x0b\x0e-\x1f\ud800-\udfff]", text), "upload")
    return text


def batch_for(body, data, countries, engine, monitor):
    monitor.check()
    country = body.get("country")
    check(isinstance(country, str) and country in countries, "source")
    if body.get("mode") == "example":
        text = engine.examples().get(country)
        check(text and country in data["reports"], "source")
        url = data["reports"][country]["url"]
    else:
        url = body.get("url")
        check(isinstance(url, str) and len(url) <= 1000 and
              re.fullmatch(r"https://(?:www\.)?mewc\.org/[a-zA-Z0-9_./?&=%~:#,+-]+", url), "source")
        indexed = next((r for r in data["archive"]["reports"] if r["url"] == url), None)
        check(not indexed or indexed["k"] == country, "source")
        check(all(r["country"] == country for r in data["evidence"] if r["url"] == url), "source")
        text = document_text(body)
    rows = engine.extract(text)
    monitor.log("extract", len(rows))
    check(len(rows) <= MAX_ROWS, "tooMany")
    return {"token": secrets.token_hex(16), "country": country, "url": url, "rows": rows}


def parsed_row(row, metric):
    check(metric in METRICS, "metric")
    stamp = row.get("date", "")
    try:
        check(isinstance(stamp, str) and date.fromisoformat(stamp).isoformat() == stamp, "observationDate")
    except ValueError:
        raise ValueError("observationDate") from None
    if metric in COUNTS:
        raw = [str(row.get(k, "")) for k in ("women", "total")]
        check(all(re.fullmatch(r"[0-9]{1,9}", x) for x in raw), "counts")
        w, n = map(int, raw)
        check(0 <= w <= n and n > 0, "counts")
    else:
        w = n = None
    return metric, w, n, stamp or ""


def sync_report(data, evidence):
    """Candidate ratios affect the matching election only. Never mutate IPU snapshots."""
    metric, url = evidence["metric"], evidence["url"]
    w, n, stamp = evidence["women"], evidence["total"], evidence["date"]
    for key, report in data["reports"].items():
        if report["url"] != url:
            continue
        if metric in ("candidates", "election_date"):
            check(stamp == report["date"], "conflict")
        if key == "GH":
            # The dated comparison and narrative quote this Ghana report independently.
            check(metric != "elected", "ghCutoff")
            if metric == "candidates":
                check((w, n) == (report["women"], report["total"]), "conflict")
            if metric == "seats":
                check((w, n, stamp) == (40, 275, "2024-12-01"), "conflict")
            if metric == "voters":
                check((w, n) == (9689980, 18774159), "conflict")
        if metric == "candidates":
            report.update(women=w, total=n, passage=evidence["passage"])


def apply_review(data, batch, body):
    """Only the original server-side quote, citation and page can reach a build."""
    check(batch and batch["token"] == body.get("token"), "stale")
    rows, decisions = batch["rows"], body.get("decisions")
    check(rows and isinstance(decisions, list) and len(rows) == len(decisions), "pending")
    approved = {}
    stats = dict(approved=0, corrected=0, rejected=0, country=batch["country"])
    for i, (original, row) in enumerate(zip(rows, decisions)):
        check(isinstance(row, dict) and row.get("i") == i, "pending")
        action = row.get("decision")
        if action == "reject":
            stats["rejected"] += 1
            continue
        check(action in ("approve", "correct"), "pending")
        metric, w, n, stamp = parsed_row(row, row.get("metric"))
        changed = (metric, w, n, stamp) != tuple(original.get(k) for k in ("metric", "women", "total", "date"))
        check(changed == (action == "correct"), "correction")
        check(metric not in approved, "repeated")
        note = row.get("note", "")
        check(isinstance(note, str) and len(note) <= 600, "plain")
        passage = original["passage"]
        check(not re.search(r"[\x00-\x08\x0b\x0e-\x1f\ud800-\udfff<>]|@@", note + passage), "plain")
        evidence = dict(metric=metric, women=w, total=n, date=stamp, passage=passage,
                        page=original["page"], country=batch["country"], url=batch["url"])
        if note.strip():
            evidence["note"] = note.strip()
        sync_report(data, evidence)
        approved[metric] = evidence
        stats["corrected" if changed else "approved"] += 1
    check(approved, "noApproval")
    data["evidence"] = [r for r in data["evidence"] if r["url"] != batch["url"] or r["metric"] not in approved]
    data["evidence"].extend(approved.values())
    return stats
