# Verification notes

## Cold start

A local Chromium 138 run compared the previous 9018447 HTML with the updated asset-split page. Both were served over loopback with gzip-compressed HTML, caching disabled, a 390 × 844 touch viewport, 150 ms simulated latency, 1.6 Mbit/s downstream and 4× CPU slowdown. The test waited for the browser load event and then checked the portrait controller, closed-eye pixels and loaded fonts.

| Metric | Previous | Updated |
| --- | ---: | ---: |
| Initial response bodies, approximate | 4.14 MB | 475 KB |
| Load event, single simulated run | 22.19 s | 3.22 s |
| Loaded, eye textures and fonts checked | 22.35 s | 3.31 s |

Initial bytes are the compressed HTML plus the two web fonts, portrait, blink patch and small map. Measured sizes exclude protocol headers, subsequent requests and the offline HTML package. The full map adds about 408 KB on approach, unless data saver is active. The previous HTML took 4,140,029 compressed bytes. This build used 474,517 bytes for the normal first load and 237,915 bytes with low data enabled, including the small map and both fonts. The low-data result is a byte count from the intercepted resource test, without a timed network run. The first-load goal of 500 KB was met. The optional 200 KB target is still 38 KB away in low data mode. The portable offline HTML includes the deferred assets and is larger. These timings describe a single simulated run. Real devices, hosting and browser caches can change the outcome.

## Checks

- Run `python3 test.py` with Node 18+ installed for the build check, menu interactions, 368 view renders, Ask MEWC, eye controls and archive checks.
- Run `python3 -B editor/test.py` for isolated report and data edits, preview, undo, export and local publication. It covers the 55-country spreadsheet templates, CSV and XLSX checks, source and date mismatches, individual sign-off and batch reversal.
- The parity tests in `python3 test.py` cover 1,560 country and region scorecards and 234 filter views. Ghana, Rwanda, Algeria, South Africa and Cameroon were exported as a single PNG in each language. This checks arithmetic and display against the supplied data. External source approval remains a separate review.
- With Python Playwright and Chromium installed, run `python3 tests/touch.py chromium` and `python3 tests/journey.py`. Set MEWC_CHROMIUM_PATH to an alternative Chromium executable if needed. The latter test intercepts all requests with local files. It checks date changes, every regional filter, missing data handling through the rendered views, mixed selections, restored links, PNG and JSON export, chat and the first-load byte budget.
- Use `python3 tests/access.py` for keyboard navigation in the atlas, global search, restoring filtered archive links, copying citations, story position, display preferences and low data requests. Set MEWC_AXE_PATH for automated accessibility diagnostics and MEWC_QA_DIR for optional screenshots. The sampled mobile opening, atlas, search, low-data and 13 ivory screens had no automated A/AA violations in the local Chromium run. Media and research search returned 16 entries in both languages and the election index returned 207. The news, publications and audio listings link to publishers. External playback and email delivery were outside the offline test.
- The touch tests passed at 320 × 568, 390 × 844, 768 × 1024 and 1024 × 1366, including rotation. Simulated devices do not guarantee compatibility with every physical handset or browser.
- Set MEWC_AXE_PATH to a local axe-core 4.10.3 script for the automated accessibility checks in tests/journey.py. The English homepage, atlas, parliament, comparison, chat, observatory and archive and the French regions, election brief and profile screens returned no automated A/AA violations in the sampled states. Additional manual checks with assistive technology, keyboard and zoom are needed before claiming WCAG 2.2 AA conformance.
- Run `python3 tests/citations.py` with Chromium and Playwright for the Ghana chat checks. English at 390 pixels and French at 768 pixels both retained the original answer, source and cutoff on follow-up. Changing indicator, country or year changed the result. Clearing the chat removed the previous evidence. Both French and English Senegal 2026 questions returned the November observation of 68 of 165 filled seats.
- `python3 test.py` covers 1,430 country, date and language combinations for the advocacy brief. Two earlier sample PDFs were checked for single-page layout and links to the dated IPU table. The dashboard, review row and brief builder also passed automated axe checks in the sampled states. Manual publication was tested with analysis paused.
- Run `python3 -B editor/evaluate.py` for the bundled candidate excerpts. See [the benchmark](BENCHMARK.md) for article-level checks and limitations.
- Click-to-share destinations were checked locally without sending messages. Verify live preview caching after release. No public deployment is needed for the local tests.
