"""Build the mobile-first site, share cards, and optional single-file preview."""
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


def standalone():
    """Bundle the same experience for reviewers with no server or internet."""
    def embed(m):
        name = m.group(0)
        mime = {'.webp':'image/webp','.jpg':'image/jpeg','.woff':'font/woff','.woff2':'font/woff2'}[Path(name).suffix]
        return 'data:' + mime + ';base64,' + base64.b64encode((ROOT / name).read_bytes()).decode()
    page = render().decode().replace('<html lang=en>', '<html lang=en data-standalone>')
    return re.sub(r'assets/(?:images|web)/[\w.-]+\.(?:woff2?|webp|jpg)', embed, page).encode()


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('--no-share', action='store_true', help='Omit standalone social landing pages')
    parser.add_argument('--offline', type=Path, help='Also create a portable offline preview')
    parser.add_argument('--base', default='https://reubenask.github.io/mewc-observatory/')
    args = parser.parse_args()
    data = render()
    (ROOT / "index.html").write_bytes(data)
    print(f"Built index.html ({len(data):,} bytes)")
    if args.offline:
        args.offline.write_bytes(standalone())
    if not args.no_share:
        from cards import generate
        generate(ROOT, args.base)
