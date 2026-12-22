"""Run with python3 -B editor/test.py from the project folder."""
from contextlib import contextmanager
import base64
import csv
import http.client
import io
import json
import tempfile
import threading
import zipfile

from run import EDITOR, read, serve, report_change
from research import extract
import sheets


@contextmanager
def instance():
    with tempfile.TemporaryDirectory(dir=EDITOR, prefix=".workspace-") as workspace, serve(workspace) as server:
        runner = threading.Thread(target=server.serve_forever, daemon=True)
        runner.start()
        try:
            yield server
        finally:
            server.shutdown()
            runner.join()


def check(server):
    def request(action, body=None, status=200, host=None, origin=None, raw=False):
        conn = http.client.HTTPConnection(server.host, timeout=50)
        method = "GET" if body is None else "POST"
        headers = {"Content-Type": "application/json", "Host": host or server.host,
                   "Origin": origin or "http://" + server.host}
        conn.request(method, server.prefix + action, json.dumps(body) if body is not None else None, headers)
        response = conn.getresponse()
        data = response.read()
        conn.close()
        assert response.status == status, (response.status, action, data[:130])
        return data if raw or not data else json.loads(data)

    assert server.server_address[0] == "127.0.0.1"
    request("state", host="invalid.invalid", status=404)
    request("preview", {}, origin="https://invalid.invalid", status=403)
    request("assets/../build.py", status=404)
    request("run.py", status=404)
    data = request("state")
    # A manual edit invalidates an old excerpt. A copy edit preserves it.
    sample_report = read("reports")["BW"]
    def revised_excerpt(change):
        fields = {k+"_"+lang:x for k,v in sample_report.items() if isinstance(v,dict) for lang,x in v.items()}
        fields.update({k:str(sample_report[k]) for k in ("date","published","women","total","url")})
        trial = {"reports":read("reports"),"archive":read("archive"),"evidence":[]}
        report_change(trial, dict(fields, id="BW", **change),"BW")
        return trial["reports"]["BW"].get("passage")
    assert revised_excerpt({"summary_en":"Revised summary"}) == sample_report["passage"]
    assert revised_excerpt({"women":"17"}) is None
    assert not extract("On 12 April 2026, three months after parliamentary polls, the country held its presidential elections.")
    assert not extract("Elections took place after a constitutional amendment and a series of negotiations, amid a crisis that began on 7 December 2025.")
    assert extract("Elections took place on 11 January 2026.")[0]["date"] == "2026-01-11"
    counts = data["latest"]["counts"]["GH"]
    seat = dict(kind="seats", country="GH", date=data["latest"]["date"],
                women=str(counts[1]+1), total=str(counts[0]), rev=0)
    for change in ({"women": "-1"}, {"total": "0"}, {"date": "1999-12-31"}, {"country": "QQ"}):
        request("preview", {**seat, **change}, status=400)
    preview = request("preview", seat)
    assert preview["route"] == "profile/GH"
    html = request(preview["id"] + "/", raw=True)
    assert b"data-standalone" in html and f'"GH":[{counts[0]},{counts[1]+1}]'.encode() in html
    assert request("state")["latest"]["counts"]["GH"] == counts
    request("publish", dict(rev=0, id=preview["id"]), status=400)
    revised = request("publish", dict(rev=0, id=preview["id"], checked=True))
    request("preview", seat, status=400)
    assert revised["latest"]["counts"]["GH"] == [counts[0], counts[1]+1]
    r = dict(kind="report", id="", country="GH", rev=1, date="2024-12-07", published="2024-12-29",
             title_en="Draft for local testing", title_fr="Brouillon local",
             summary_en="Test copy only.", summary_fr="Texte d’essai.",
             url="https://www.mewc.org/editor-test", women="", total="")
    for change in ({"women": "1"}, {"summary_fr": ""}, {"url": "javascript:void(0)"},
                   {"note_en": "No translation"}, {"title_en": "<img>"}, {"total": "123"},
                   {"url": data["reports"]["GH"]["url"]}):
        request("preview", {**r, **change}, status=400)
    preview = request("preview", r)
    assert preview["route"].startswith("report/GH-2024")
    assert r["summary_fr"].encode() in request(preview["id"]+"/", raw=True)
    published = request("publish", dict(rev=1, id=preview["id"], checked=True))
    assert len(published["archive"]) == 1 + len(data["archive"])
    assert published["archive"][0]["url"] == r["url"]
    key = preview["route"].split("/")[1]
    assert published["reports"][key]["women"] is None
    updated = request("preview", {**r, "id": key, "rev": 2, "summary_fr": "Version 2"})
    assert updated["route"] == preview["route"]
    assert b"Version 2" in request(updated["id"]+"/", raw=True)
    archive = zipfile.ZipFile(io.BytesIO(request("records.zip", raw=True)))
    assert json.loads(archive.read("src/data/reports.json"))[key]["summary"]["fr"] == r["summary_fr"]
    restored = request("undo", dict(rev=2))
    assert restored["reports"] == data["reports"] and restored["latest"] == revised["latest"]
    assert read("reports") == data["reports"] and read("archive")["reports"] == data["archive"]
    assert read("history")[data["latest"]["date"][:4]] == data["latest"]
    print("Passed local editing, EN/FR report, preview, review gate, archive, undo, export and isolation checks.")

    sample = dict(mode="example", country="GH", rev=restored["rev"])
    reference = data["reports"]["GH"]
    for code in ("GH", "CF", "DZ", "BW", "ET"):
        item = request("extract", dict(sample, country=code))
        assert item["url"] == data["reports"][code]["url"]
        assert any(s["metric"] == "candidates" and s["women"] == data["reports"][code]["women"]
                   for s in item["rows"])
    request("extract", dict(sample, mode="text", text="abc", url="https://invalid.invalid/"), 400)
    request("extract", dict(sample, mode="file", format="pdf", bytes="YWJj", url=reference["url"]), 400)
    passage = ("On 7 December 2024, voters elected the new parliament. " + data["examples"]["GH"] +
               "\fOn 1 December 2024, women held 40 of 275 seats in the outgoing parliament.")
    batch = request("extract", dict(sample, mode="file", format="txt",
                    bytes=base64.b64encode(passage.encode()).decode(), url=reference["url"]))
    assert batch["rows"][-1]["page"] == 2 and len(batch["rows"]) == 3
    rows = [dict(r, i=i, decision="approve") for i, r in enumerate(batch["rows"])]
    rows[0]["decision"] = "reject"
    payload = dict(kind="research", rev=sample["rev"], token=batch["token"], decisions=rows)
    request("preview", dict(payload, decisions=rows[:-1]), 400)
    request("preview", dict(payload, token=item["token"]), 400)
    request("preview", payload, 400)
    rows[1]["date"] = reference["date"]
    request("preview", payload, 400)  # Edited rows require explicit correction.
    rows[1].update(decision="correct", women=120)
    request("preview", payload, 400)  # Conflicting historical figure.
    rows[1].update(women=119, passage="forged text", page=9)
    prepared = request("preview", payload)
    assert prepared["route"] == "profile/GH" and request("state")["evidence"] == data["evidence"]
    request("publish", dict(rev=sample["rev"], id=prepared["id"], checked=False), 400)
    release = request("publish", dict(rev=sample["rev"], id=prepared["id"], checked=True))
    assert release["latest"] == revised["latest"]
    assert release["evidence"][-2]["passage"] == data["examples"]["GH"]
    assert release["evidence"][-2]["page"] == 1
    assert [r["metric"] for r in release["evidence"][-2:]] == ["candidates", "seats"]
    assert release["dashboard"]["events"][0]["corrected"] == 1
    with zipfile.ZipFile(io.BytesIO(request("records.zip", raw=True))) as z:
        assert json.loads(z.read("src/data/evidence.json")) == release["evidence"]
    reset = request("undo", dict(rev=release["rev"]))
    assert reset["evidence"] == data["evidence"] and read("evidence") == data["evidence"]
    sample["rev"] = reset["rev"]
    for enabled, code in ((False, "disabled"), (True, "limit")):
        request("controls", dict(enabled=enabled, limit=0, rev=reset["rev"]))
        assert request("extract", sample, 400)["error"] == code
    request("preview", dict(seat, rev=reset["rev"]))
    print("Passed five samples, dated review, rejection, quote integrity, conflicts, publication, policy and undo checks.")


    check_sheets(request, reset)


def check_sheets(request, start):
    rev = start["rev"]
    snap = start["latest"]
    def send(raw, ext="csv", status=200):
        return request("inspect", dict(format=ext, rev=rev, bytes=base64.b64encode(raw).decode()), status)
    def csv_data(rows):
        buf = io.StringIO(newline="")
        csv.writer(buf).writerows(rows)
        return buf.getvalue().encode("utf-8-sig")
    for lang in ("en", "fr"):
        for ext in ("csv", "xlsx"):
            sample = request(f"seats-{lang}.{ext}", raw=True)
            assert send(sample, ext) == dict(changes=[], errors=[], token=None)
    raw = request("seats-en.csv", raw=True)
    table = list(csv.reader(io.StringIO(raw.decode("utf-8-sig"))))
    assert len(table) == 56 and len({row[0] for row in table[1:]}) == 55
    codes = [r[0] for r in table]
    gh = codes.index("GH")
    for col, value, reason in [(0, "XX", "code"), (0, "RW", "repeat"), (1, "Test", "name"),
                               (2, "2020-12-01", "reference"), (6, "https://example.org/", "reference"),
                               (5, "other", "old"), (3, "", "empty"), (3, "1.5", "range"),
                               (3, "-1", "range"), (4, "1", "range"), (4, "2001", "range"),
                               (4, "0", "range"), (3, "=2+2", "sheetFormula")]:
        invalid = [r.copy() for r in table]
        invalid[gh][col] = value
        found = send(csv_data(invalid))
        assert reason in [e["reason"] for e in found["errors"]] and not found["token"]
    assert send(csv_data(table[:-1]))["errors"][0]["reason"] == "absent"
    assert send(csv_data(table + [table[1]]), status=400)["error"] == "sheetRows"
    assert send(b"bad workbook", "xlsx", 400)["error"] == "sheetFormat"
    assert send(b"x"*(sheets.LIMIT+1), status=400)["error"] == "sheetLimit"
    assert send(b"bad header", status=400)["error"] == "sheetColumns"
    missing = next(c for c in codes[1:] if c not in snap["counts"])
    table[gh][3] = str(int(table[gh][3])+1)
    table[codes.index(missing)][3:5] = ["0", "50"]
    checked = send(csv_data(table))
    assert len(checked["changes"]) == 2
    file = sheets.workbook(table)
    result = send(file, "xlsx")
    assert result["changes"] == checked["changes"] and not result["errors"]
    codes = [c["country"] for c in result["changes"]]
    body = dict(kind="sheet", token=result["token"], verified=codes, rev=rev)
    request("preview", dict(body, token=checked["token"]), 400)
    request("preview", dict(body, verified=codes[:1]), 400)
    draft = request("preview", dict(body, changes=[dict(country="GH", new=[1, 1])]))
    assert request("state")["latest"] == snap and draft["stats"]["approved"] == 2
    assert f'"{missing}":[50,0]'.encode() in request(draft["id"]+"/", raw=True)
    request("publish", dict(rev=rev, id=draft["id"], checked=False), 400)
    published = request("publish", dict(rev=rev, id=draft["id"], checked=True))
    assert published["latest"]["counts"][missing] == [50, 0]
    assert published["latest"]["counts"]["GH"][1] == int(table[gh][3])
    assert published["dashboard"]["events"][0]["approved"] == 2
    assert published["evidence"] == start["evidence"] and published["reports"] == start["reports"]
    rev = published["rev"]
    assert send(raw)["errors"][0]["reason"] == "old"
    request("preview", dict(body, rev=rev), 400)
    with zipfile.ZipFile(io.BytesIO(request("records.zip", raw=True))) as z:
        history = json.loads(z.read("src/data/history.json"))
        assert history[max(history)] == published["latest"]
        assert all(v == read("history")[k] for k, v in history.items() if k != max(history))
    assert request("undo", dict(rev=rev))["latest"] == snap
    print("Passed bilingual XLSX and CSV templates, row validation, provenance, review, release, export and undo.")


if __name__ == "__main__":
    with instance() as local:
        check(local)
