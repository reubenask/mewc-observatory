"""Value-only import of the desk's own one-sheet templates. No Excel runtime."""
import base64
import csv
import datetime
import io
import re
import secrets
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape
import zipfile
import zlib

HEADERS = {
    "en": ["Code", "Country", "Date", "Women", "Filled seats", "Previous count", "Source"],
    "fr": ["Code", "Pays", "Date", "Femmes", "Sièges pourvus", "Relevé précédent", "Source"],
}
LIMIT = 256 * 1024
NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PKG = "http://schemas.openxmlformats.org/package/2006/relationships"


def check(condition, message="sheetFormat"):
    if not condition:
        raise ValueError(message)


def previous(pair, lang):
    if not pair:
        return "Absent" if lang == "fr" else "Missing"
    n, w = pair
    return f"{w} sur {n}" if lang == "fr" else f"{w} of {n}"


def template(snapshot, countries, lang, ext):
    rows = [HEADERS[lang]]
    for code in sorted(countries, key=lambda k: countries[k][lang].casefold()):
        pair = snapshot["counts"].get(code)
        n, w = pair or ("", "")
        rows.append([code, countries[code][lang], snapshot["date"], w, n,
                     previous(pair, lang), snapshot["source"]])
    if ext == "csv":
        buf = io.StringIO(newline="")
        csv.writer(buf, delimiter=";" if lang == "fr" else ",").writerows(rows)
        return buf.getvalue().encode("utf-8-sig")
    return workbook(rows)


def workbook(rows):
    """Create a compact workbook with frozen headings and highlighted inputs."""
    parts = []
    for i, row in enumerate(rows, 1):
        cells = []
        for col, val in zip("ABCDEFG", row):
            style = 1 if i == 1 else (2 if col in "DE" else 0)
            data = f'<v>{val}</v>' if type(val) is int else f'<is><t>{escape(val)}</t></is>'
            kind = "n" if type(val) is int else "inlineStr"
            cells.append(f'<c r="{col}{i}" s="{style}" t="{kind}">{data}</c>')
        parts.append(f'<row r="{i}">{"".join(cells)}</row>')
    cols = "".join(f'<col min="{j}" max="{j}" width="{w}" customWidth="1"/>'
                   for j, w in enumerate([9, 33, 15, 14, 19, 22, 74], 1))
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", """<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>""")
        z.writestr("_rels/.rels", f'<Relationships xmlns="{PKG}"><Relationship Id="rId1" Type="{REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>')
        z.writestr("xl/workbook.xml", f'<workbook xmlns="{NS}" xmlns:r="{REL}"><sheets><sheet name="IPU" sheetId="1" r:id="rId1"/></sheets></workbook>')
        z.writestr("xl/_rels/workbook.xml.rels", f'<Relationships xmlns="{PKG}"><Relationship Id="rId1" Type="{REL}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="{REL}/styles" Target="styles.xml"/></Relationships>')
        z.writestr("xl/styles.xml", f"""<styleSheet xmlns="{NS}">
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFF3DD"/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF30211E"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFE2AE"/></patternFill></fill></fills>
<borders count="1"><border/></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFill="1" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="3" borderId="0" xfId="0" applyFill="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>""")
        z.writestr("xl/worksheets/sheet1.xml", f'<worksheet xmlns="{NS}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>{cols}</cols><sheetData>{"".join(parts)}</sheetData></worksheet>')
    return buf.getvalue()


def excel_rows(raw, size):
    # Never extract files, follow links, evaluate formulas or read arbitrary paths.
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        files = z.infolist()
        check(len(files) <= 64 and sum(i.file_size for i in files) <= 2 * 1024**2, "sheetLimit")
        check(len(files) == len(set(z.namelist())))
        check(all(i.compress_type in (0, 8) and not i.flag_bits & 1 and
                  not i.filename.lower().endswith(".bin") for i in files))

        def xml(name):
            text = z.read(name).decode("utf-8-sig")
            check("<!" not in text and "\x00" not in text)
            return ET.fromstring(text)

        book = xml("xl/workbook.xml")
        tabs = book.findall(f"{{{NS}}}sheets/{{{NS}}}sheet")
        check(len(tabs) == 1 and tabs[0].get("state", "visible") == "visible", "sheetTabs")
        links = xml("xl/_rels/workbook.xml.rels")
        targets = [r.get("Target") for r in links if r.get("Id") == tabs[0].get(f"{{{REL}}}id")]
        check(targets in (["worksheets/sheet1.xml"], ["/xl/worksheets/sheet1.xml"]))
        sheet = xml("xl/worksheets/sheet1.xml")
        check(sheet.tag == f"{{{NS}}}worksheet" and len(sheet.findall("{*}sheetData")) == 1)
        check(sheet.find(".//{*}f") is None, "sheetFormula")
        check(sheet.find("{*}mergeCells") is None)
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            for item in xml("xl/sharedStrings.xml").findall("{*}si"):
                value = "".join(item.itertext())
                check(len(value) <= 512)
                shared.append(value)
        settings = book.find("{*}workbookPr")
        epoch = "1904-01-01" if settings is not None and settings.get("date1904") in ("1", "true") else "1899-12-30"
        rows = []
        for i, row in enumerate(sheet.findall("{*}sheetData/{*}row"), 1):
            check(i <= size+1, "sheetRows")
            check(row.get("r") == str(i) and row.get("hidden", "0") in ("0", "false"), "sheetRows")
            values = [""]*7
            used = set()
            for cell in row.findall("{*}c"):
                ref = cell.get("r", "")
                check(re.fullmatch("[A-G]"+str(i), ref) and ref not in used, "sheetColumns")
                used.add(ref)
                kind = cell.get("t", "n")
                value = cell.findtext("{*}v", "") or ""
                if kind == "s":
                    check(re.fullmatch("[0-9]{1,6}", value) and int(value) < len(shared))
                    value = shared[int(value)]
                elif kind == "inlineStr":
                    value = "".join(cell.itertext())
                elif kind == "n":
                    value = re.sub(r"\.0+$", "", value)
                    if ref[0] == "C" and re.fullmatch("[0-9]{5}", value):
                        value = (datetime.date.fromisoformat(epoch) + datetime.timedelta(days=int(value))).isoformat()
                else:
                    check(kind in ("str", "d"))
                values[ord(ref[0])-65] = value
            rows.append(values)
        return rows


def parse(body, size):
    encoded = body.get("bytes")
    check(isinstance(encoded, str) and 0 < len(encoded) <= 4*((LIMIT+2)//3), "sheetLimit")
    try:
        raw = base64.b64decode(encoded, validate=True)
        check(len(raw) <= LIMIT, "sheetLimit")
        if body.get("format") == "xlsx":
            return excel_rows(raw, size)
        check(body.get("format") == "csv")
        text = raw.decode("utf-8-sig")
        delimiter = ";" if ";" in text.partition("\n")[0] else ","
        rows = []
        for row in csv.reader(io.StringIO(text, newline=""), delimiter=delimiter, strict=True):
            check(len(rows) <= size, "sheetRows")
            rows.append(row)
        return rows
    except ValueError as e:
        if str(e) in {"sheetFormat", "sheetLimit", "sheetTabs", "sheetRows", "sheetFormula", "sheetColumns"}:
            raise
        raise ValueError("sheetFormat") from None
    except (OSError, EOFError, RuntimeError, KeyError, ET.ParseError, zipfile.BadZipFile,
            csv.Error, LookupError, OverflowError, zlib.error) as e:
        raise ValueError("sheetFormat") from e


def inspect(body, snapshot, countries):
    rows = parse(body, len(countries))
    lang = next((k for k, header in HEADERS.items() if rows and rows[0] == header), None)
    check(lang, "sheetColumns")
    errors, changes, seen = [], [], set()
    for i, row in enumerate(rows[1:], 2):
        code = row[0] if row and row[0] in countries else ""
        def problem(reason):
            errors.append(dict(row=i, country=code, reason=reason))
        if len(row) != 7 or any(len(v) > 512 for v in row):
            problem("sheetColumns")
            continue
        _, label, date, w, n, before, source = row
        if not code:
            problem("code")
            continue
        if code in seen:
            problem("repeat")
            continue
        seen.add(code)
        current = snapshot["counts"].get(code)
        if any(v.lstrip().startswith(("=", "+", "@")) for v in row):
            problem("sheetFormula")
        elif label != countries[code][lang]:
            problem("name")
        elif date != snapshot["date"] or source != snapshot["source"]:
            problem("reference")
        elif before != previous(current, lang):
            problem("old")
        elif not w and not n and current is None:
            continue
        elif not w or not n:
            problem("empty")
        elif not (re.fullmatch("[0-9]{1,4}", w) and re.fullmatch("[0-9]{1,4}", n)
                  and int(w) <= int(n) and 0 < int(n) <= 2000):
            problem("range")
        elif [int(n), int(w)] != current:
            changes.append(dict(row=i, country=code, old=current, new=[int(n), int(w)]))
    errors.extend(dict(row=None, country=k, reason="absent") for k in countries if k not in seen)
    return dict(errors=errors, changes=changes, token=secrets.token_hex(16) if changes and not errors else None)


def approve(batch, body, snapshot):
    check(batch and batch["token"] and body.get("token") == batch["token"], "stale")
    codes = [c["country"] for c in batch["changes"]]
    check(body.get("verified") == codes, "sheetVerify")
    for change in batch["changes"]:
        snapshot["counts"][change["country"]] = change["new"]
    return codes
