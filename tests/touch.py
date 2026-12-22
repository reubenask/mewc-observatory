"""Optional touch and rotation tests against the built HTML, fully offline."""
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from build import standalone
PAGE = standalone().decode()


def exercise(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height),
                            has_touch=True, is_mobile=True, offline=True,
                            reduced_motion="no-preference")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(6000)
    page.set_content(PAGE)
    page.evaluate("document.fonts.ready")
    page.wait_for_function("eyeReady && !!closedPixels")
    # Observe the blink in the actual canvas. Pointer movement alone does
    # not close the lids, so this also catches a frozen idle animation.
    page.wait_for_function("""() => {
      const pixels=gc.getImageData(92,75,26,12).data
      let changed=0
      for(let n=0;n<pixels.length;n+=4){
        const idx=idxAt(464+(n/4)%26,510+Math.floor(n/104))
        if(Math.abs(pixels[n]-openPixels[idx])>30)changed++
      }
      return changed>140
    }""")
    page.touchscreen.tap(width*.05, height*.38)
    page.wait_for_function("gx < -.6")
    page.touchscreen.tap(width*.95, height*.38)
    page.wait_for_function("gx > .6")
    page.locator('#mast [lang=fr]').tap()
    assert 'Chaque femme compte' in page.locator('#lead h1').text_content()
    if width in (320, 768):
        page.emulate_media(reduced_motion="reduce")
        page.wait_for_function("quiet")
    page.locator('#lead .pill').tap()
    page.wait_for_function("active===0 && !anim")
    page.locator('#p0 .search').tap()
    page.locator('#find').fill('Ghana')
    page.locator('#matches button').tap()
    page.wait_for_function("active===1 && !anim")
    assert '14,5 %' in page.locator('#stat').text_content()
    page.set_viewport_size(dict(width=height, height=width))
    page.wait_for_function("storyWidth===innerWidth")
    assert page.evaluate('active===1 && Math.abs(progress-1)<.01'), "rotation changed chapter"
    # A real tap on the visible control. Locator.tap() may auto-scroll
    # the sticky story while a browser is settling its new viewport.
    profile = page.locator('#p1 .dataLinks button').nth(1).bounding_box()
    assert profile and 0 <= profile['y'] <= width - profile['height']
    page.touchscreen.tap(profile['x'] + profile['width']/2, profile['y'] + profile['height']/2)
    page.wait_for_function("routeNow==='profile'")
    page.set_viewport_size(dict(width=width, height=height))
    page.wait_for_function("storyWidth===innerWidth")
    page.locator('.exitPage').tap()
    page.wait_for_function("!inPage() && active===1")
    page.locator('#menuKey').tap()
    data = page.locator('#mobileNav details').filter(has_text='Données ouvertes')
    # Both the comparison and data menus offer open data.
    data = data.filter(has_text='Observatoire').last
    data.locator('summary').tap()
    data.locator('button').first.tap()
    page.wait_for_function("routeNow==='observatory'")
    page.locator('.askTop').tap()
    page.locator('#chatBox textarea').fill('Comparer Ghana et Rwanda')
    page.locator('#chatSend').tap()
    page.locator('.mc-turn .mc-chart').wait_for()
    assert page.locator('.mc-line').count() == 2
    page.set_viewport_size(dict(width=height, height=width))
    page.wait_for_function("storyWidth===innerWidth")
    for button in ('#chatSend', '#chatClose'):
        box = page.locator(button).bounding_box()
        assert box and box['y'] >= 0 and box['y'] + box['height'] <= width + 1, box
    page.locator('#chatClose').tap()
    page.locator('#mast [lang=en]').tap()
    assert page.evaluate("!fr && routeNow==='observatory'")
    page.locator('.deskLinks').get_by_role('button', name='Open data', exact=True).tap()
    page.wait_for_function("routeNow==='downloads'")
    page.set_viewport_size(dict(width=width, height=height))
    page.wait_for_function("storyWidth===innerWidth")
    assert page.evaluate("""() => {
        const rail=document.querySelector('.deskLinks')
        const tab=rail.querySelector('[aria-current=true]').getBoundingClientRect()
        const limit=rail.getBoundingClientRect()
        return tab.left>=limit.left-1 && tab.right<=limit.right+1
    }"""), 'selected data tab cropped on rotation'
    assert not errors, errors
    page.close()
    print(browser.browser_type.name, width, height, "touch and rotation passed", flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        for engine in sys.argv[1:] or ('chromium', 'webkit'):
            options = {}
            path = os.getenv('MEWC_' + engine.upper() + '_PATH')
            if path:
                options['executable_path'] = str(Path(path).resolve())
            browser = getattr(pw, engine).launch(**options)
            for dimensions in ((320, 568), (390, 844), (768, 1024), (1024, 1366)):
                exercise(browser, *dimensions)
            browser.close()
