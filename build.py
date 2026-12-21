"""Build the single-file, offline MEWC Observatory. No package installs required."""
import base64
import html
import json
from pathlib import Path
import re
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent
TOKEN = re.compile(r"@@(include|base64|json|escape|svg):([a-zA-Z0-9_./-]+)@@")


def expand(match):
    kind, name = match.groups()
    path = (ROOT / name).resolve()
    if not path.is_relative_to(ROOT / "src") and not path.is_relative_to(ROOT / "assets"):
        raise ValueError(f"Bad asset path {name}")
    if kind == "base64":
        return base64.b64encode(path.read_bytes()).decode("ascii")

    text = path.read_text(encoding="utf-8")
    if kind == "json":
        compact = json.dumps(json.loads(text), ensure_ascii=False, separators=(",", ":"))
        return compact.replace("<", "\\u003c")
    if kind == "escape":
        return html.escape(text)
    if kind == "svg":
        return quote(text, safe="() /':=-.")
    return TOKEN.sub(expand, text)


def render():
    template = (ROOT / "src/template.html").read_text(encoding="utf-8")
    page = TOKEN.sub(expand, template)
    if "@@" in page or page.lower().count("</script>") != 1:
        raise ValueError("Unresolved token or invalid script boundary")
    return page.encode("utf-8")


if __name__ == "__main__":
    data = render()
    (ROOT / "index.html").write_bytes(data)
    print(f"Built index.html ({len(data):,} bytes)")
