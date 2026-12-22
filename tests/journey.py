"""Offline integration tests. Chromium plus optional axe-core and visual captures."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
import gzip, os, json

base = Path(__file__).resolve().parents[1]
origin = 'https://mewc.test/'
shots = os.environ.get('MEWC_QA_DIR')
axe = os.environ.get('MEWC_AXE_PATH')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('MEWC_CHROMIUM_PATH'))
    page=browser.new_page(viewport={'width':1366,'height':940}, reduced_motion='reduce')
    page.set_default_timeout(4500)
    requests=[]
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    def fetch(route):
        url=route.request.url
        assert url.startswith(origin),url
        name=urlsplit(url).path.lstrip('/')
        f=base/name
        if f.is_dir():f=f/'index.html'
        requests.append(f)
        route.fulfill(path=f)
    page.route('**/*',fetch)
    page.goto(origin)
    page.evaluate('document.fonts.ready')
    page.wait_for_function('eyeReady&&!!closedPixels')
    payload=sum(len(gzip.compress(f.read_bytes(),6)) if f.suffix=='.html' else f.stat().st_size for f in requests)
    print('Estimated compressed first page',payload,[f.name for f in requests],flush=True)
    assert payload<500000 and not any(f.name=='weave.webp' for f in requests)
    def view(label):
        page.evaluate('document.fonts.ready')
        if shots:
            page.screenshot(path=Path(shots)/(label+'.png'))
        if axe:
            if not page.evaluate('!!window.axe'):page.add_script_tag(path=axe)
            print(label,page.evaluate("""async()=>{const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary.slice(0,150)])}"""),flush=True)
    view('intro')
    page.locator('#lead .pill').click()
    page.wait_for_function("$('fabric').naturalWidth===1740")
    view('atlas')
    page.locator('#p0 .link').click()
    assert page.evaluate("seats.length===276 && activeYear==='2026'")
    page.locator('#p1 select').select_option('2024')
    assert page.evaluate("seats.length===275 && activeYear==='2024'")
    assert '2024-12-01' in page.locator('#p1 [download]').get_attribute('download')
    page.locator('#p1 select').select_option('2026')
    view('parliament')
    page.evaluate('jump(2,true)')
    page.locator('#p2 .openCompare').click()
    assert page.locator('#places .spot').count()==5
    view('compare')
    for area in 'WENSC':
        page.locator('#compareArea').select_option(area)
        assert page.evaluate("a=>[...document.querySelectorAll('.pickName select')].every(x=>regionOf(x.value)===a)",area)
    page.locator('#kind-regions').click()
    assert page.locator('.bench path').count()==500
    page.locator('#place0').select_option('E')
    assert page.locator('#place1').input_value()=='W'
    page.locator('#kind-mixed').click()
    page.locator('#place0').select_option('KE')
    page.locator('#place1').select_option('W')
    page.locator('#place2').select_option('DZ')
    page.locator('#place3').select_option('ZA')
    page.locator('#place4').select_option('CM')
    page.locator('#odScore .whenME select').select_option('2019')
    page.locator('#mast [lang=fr]').click()
    link=page.url
    assert 'KE,W,DZ,ZA,CM' in link and '2019' in link and 'lang=fr' in link
    page.reload()
    assert page.locator('#place1').input_value()=='W'
    assert page.locator('#odScore .whenME select').input_value()=='2019'
    assert page.evaluate('fr')
    with page.expect_download() as dl:
        page.locator('#odScore .od-fill').click()
    assert '2019-12-01' in dl.value.suggested_filename
    assert Path(dl.value.path()).read_bytes().startswith(b'\x89PNG')
    page.set_viewport_size({'width':390,'height':844})
    page.locator('#kind-regions').click()
    page.evaluate("$('deskScroll').scrollTop=0")
    view('regions-fr')
    for n in range(3):
        page.locator('.dropPlace').last.click()
    assert page.locator('.spot').count()==2
    assert page.evaluate("document.activeElement.getBoundingClientRect().top>0")
    page.locator('#addPlace').click()
    assert page.locator('.spot').count()==3
    page.locator('#kind-elections').click()
    assert page.locator('.spotNumber').filter(has_text='119 sur 801').count()==1
    page.locator('.spotName small button').first.click()
    assert '#report/' in page.url
    view('report-fr')
    page.goto(origin+'share/fr/GH/')
    page.wait_for_selector('.countryFocus')
    assert '276' in page.locator('.countryFocus').inner_text() and page.evaluate('fr')
    view('profile-fr')
    page.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>window.copied=url},configurable:true})")
    page.locator('.shareTools').get_by_text('Copier le lien').click()
    assert page.evaluate('window.copied')==origin+'share/fr/GH/'
    with page.expect_download() as card:
        page.locator('.shareTools').get_by_text('PNG').click()
    assert card.value.suggested_filename=='MEWC-GH-2026-11-01.png'
    page.locator('#pageContent .whenME select').select_option('2024')
    page.locator('.shareTools').get_by_text('Copier le lien').click()
    assert '#profile/GH?lang=fr&year=2024' in page.evaluate('window.copied')
    page.locator('#pageContent .whenME select').select_option('2026')
    page.locator('#mast [lang=en]').click()
    page.locator('.askTop').click()
    for q,answer in [("What is Senegal's latest 2026 figure?",'41.2%'),("Quel pourcentage de femmes au parlement du Sénégal en 2026 ?",'41,2')]:
        page.locator('#chatBox textarea').fill(q)
        page.locator('#chatSend').click()
        assert answer in page.locator('.mc-turn').last.inner_text()
    view('chat')
    page.locator('#chatClose').click()
    page.evaluate("openPage('downloads','GH')")
    page.locator('#odYear').select_option('2024')
    assert '275' in page.locator('#odPreview').inner_text()
    with page.expect_download() as download:
        page.locator('#odFiles button').filter(has_text='JSON').click()
    record=json.loads(Path(download.value.path()).read_bytes())[0]
    assert record['filled_seats']==275 and record['date']=='2024-12-01'
    page.evaluate("openPage('observatory')")
    assert page.locator('#pageContent .whenME select').input_value()=='2024'
    view('observatory')
    page.evaluate("openPage('archive')")
    view('archive')
    assert not errors,errors
    browser.close()
    print('Comparison, share previews, report, chat UI, date and downloads passed.')
