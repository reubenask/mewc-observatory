"""Verify dated Ghana citations via the actual bilingual chat in the private preview."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('MEWC_CHROMIUM_PATH'))
    for fr,width in [(False,390),(True,768)]:
        page=browser.new_page(viewport={'width':width,'height':844},has_touch=True,reduced_motion='reduce')
        page.set_default_timeout(4000)
        page.goto((root/'index.html').as_uri()+'#profile/GH'+('?lang=fr' if fr else ''))
        page.locator('.askTop').click()
        def send(question):
            page.locator('#chatBox textarea').fill(question)
            page.locator('#chatSend').click()
            turn=page.locator('.mc-turn').last
            return turn.locator('.mc-author + p').inner_text(),turn.locator('a[href^="https://"]').evaluate_all('as=>as.map(a=>a.href)')
        source='Quelle est la source ?' if fr else 'What is the source?'
        r=send('Combien de femmes candidates aux législatives au Ghana en 2024 ?' if fr else 'How many women were parliamentary candidates in Ghana in 2024?')
        assert '119' in r[0] and '801' in r[0] and ('7 décembre 2024' if fr else '7 December 2024') in r[0],r
        assert any('/12396-ghana' in l for l in r[1]) and send(source)==r,r
        turn=page.locator('.mc-turn').last
        turn.locator('summary').click()
        passage=turn.locator('blockquote').inner_text()
        assert '119' in passage and '801' in passage,passage
        elected=send('Combien de femmes ont été élues ?' if fr else 'How many women were elected?')
        assert ('23 décembre 2024' if fr else '23 December 2024') in elected[0] and ('ne confirme pas le nombre' if fr else 'can’t confirm how many') in elected[0],elected
        assert send(source)==elected and elected[1]==r[1],elected
        seats=send('Source pour les sièges avant le scrutin ?' if fr else 'Source for pre-election seats?')
        assert '40' in seats[0] and '275' in seats[0] and ('1ᵉʳ décembre 2024' if fr else '1 December 2024') in seats[0],seats
        assert send(source)==seats and any('ipu.org' in l for l in seats[1]),seats
        changed=send('Source pour le Rwanda ?' if fr else 'Source for Rwanda?')
        assert 'Rwanda' in changed[0] and not any('/12396-ghana' in l for l in changed[1]),changed
        dated=send('Source pour 2022 ?' if fr else 'Source for 2022?')
        assert '2022' in dated[0] and 'Rwanda' in dated[0] and send(source)==dated,dated
        page.locator('#chatClear').click()
        empty=send(source)
        assert not empty[1] and ('Pour quel chiffre' if fr else 'Which figure') in empty[0],empty
        print('Passed',width, 'French' if fr else 'English','chat citations, cutoff, metric, country, year and reset')
        page.close()
    browser.close()
