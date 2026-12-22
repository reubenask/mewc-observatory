"""Generate static pages that link-preview crawlers can read without JavaScript."""
from html import escape
import json
from pathlib import Path
from urllib.parse import urlsplit
from datetime import date
from decimal import Decimal, ROUND_HALF_UP


def generate(root: Path, base: str):
    from PIL import Image, ImageDraw, ImageFont
    parsed = urlsplit(base)
    if parsed.scheme not in ('http','https') or not parsed.netloc or parsed.query or parsed.fragment:
        raise ValueError('Supply the public website base URL')
    base = base.rstrip('/') + '/'
    data = root / 'src/data'
    names = json.loads((data/'countries.json').read_text())
    history = json.loads((data/'history.json').read_text())
    stamp = history[max(history)]
    day = date.fromisoformat(stamp['date'])
    source = escape(stamp['source'], quote=True)
    fonts = root/'assets/fonts'
    def font(size, italic=False):
        return ImageFont.truetype(str(fonts/('InstrumentSerif-Italic.ttf' if italic else 'InstrumentSerif-Regular.ttf')),size)
    for lang in ('en','fr'):
        fr = lang=='fr'
        month = ('janvier février mars avril mai juin juillet août septembre octobre novembre décembre' if fr else 'January February March April May June July August September October November December').split()[day.month-1]
        when = f"{day.day}{'er' if fr and day.day==1 else ''} {month} {day.year}"
        heading = 'Femmes au parlement' if fr else 'Women in parliament'
        for code, labels in names.items():
            name = labels[lang]
            path = f"share/{lang}/{code}/"
            page = root/path
            page.mkdir(parents=True,exist_ok=True)
            url = escape(base+path,quote=True)
            target = f'../../../#profile/{code}?lang={lang}&year={day.year}'
            title = f"{name} · {heading} · MEWC"
            counts = stamp['counts'].get(code)
            if counts:
                seats, women = counts
                percent = (Decimal(women)*100/seats).quantize(Decimal('0.1'),rounding=ROUND_HALF_UP)
                share = str(percent).replace('.',',')+' %' if fr else str(percent)+'%'
                detail = f'{women} femmes sur {seats} sièges pourvus' if fr else f'{women} women in {seats} filled seats'
            else:
                share = '—'
                detail = 'Chiffres indisponibles' if fr else 'No verified seat count'
            chamber = 'Chambre basse ou unique' if fr else 'Lower or single chamber'
            desc = f'{detail} · {share} · {chamber} · IPU Parline · {when}'
            img = Image.new('RGB',(1200,630),'#160e10')
            g = ImageDraw.Draw(img)
            paper,gold,muted = '#fff3dd','#ffc272','#d9cbbd'
            g.text((60,36),'MEWC     /     '+heading,font=font(45),fill=gold)
            g.line((60,117,1140,117),fill='#684933',width=2)
            fs = 96
            while g.textlength(name,font(fs))>1070:
                fs -= 3
            g.text((60,130),name,font=font(fs),fill=paper)
            g.text((54,233),share,font=font(152,True),fill=gold)
            g.text((60,423),detail,font=font(46),fill=paper)
            if counts:
                for i in range(100):
                    x,y=632+(i//5)*25,294+(i%5)*25
                    on = i < int((Decimal(women)*100/seats).quantize(Decimal('1'),rounding=ROUND_HALF_UP))
                    g.rounded_rectangle((x,y,x+16,y+16),radius=4,fill=gold if on else None,outline=gold if on else '#a08a82',width=2)
            g.line((60,516,1140,516),fill='#684933',width=2)
            g.text((60,538),f'IPU Parline    ·    {when}    ·    {chamber}',font=font(37),fill=muted)
            img.save(page/'preview.png',optimize=True)
            label = 'Consulter la fiche' if fr else 'View country profile'
            (page/'index.html').write_text(f"""<!doctype html><html lang="{lang}"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}</title><meta name="description" content="{escape(desc)}">
<link rel="canonical" href="{url}"><meta property="og:url" content="{url}">
<meta property="og:type" content="website"><meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(desc)}"><meta property="og:image" content="{url}preview.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{escape(desc)}"><meta name="twitter:card" content="summary_large_image">
<style>body{{font:1.2em/1.6 system-ui;background:#160e10;color:#fff3dd;margin:8vw}}a{{color:#ffc272}}</style>
<h1>{escape(title)}</h1><p>{escape(desc)}</p>
<a href="{escape(target)}">{label}</a> · <a href="{source}">IPU Parline</a>
<script>location.replace({json.dumps(target)})</script></html>""")
    print(f'Built {len(names)*2} share pages with bilingual preview images.')
