# MEWC Observatory

An independent English and French website prototype for Make Every Woman Count. The opening portrait leads into a map of Africa. Choose a country to see its parliament, explore the evidence behind the figures, and compare countries.

## GitHub Pages

The site is ready to serve from the root of the `main` branch. In the repository's **Settings → Pages**, select **Deploy from a branch**, **main**, and **/ (root)**. The included `.nojekyll` file lets GitHub serve the prebuilt page directly. Each update to `index.html` on that branch will update the website once Pages is enabled.

## Run locally

Open `index.html` in a modern browser. The page embeds its data, images and fonts. External publications require an internet connection. Voice features depend on browser support, microphone permission and, in some browsers, a network connection.

Try asking **“What percentage of parliamentarians in Ghana were women before the 2024 elections?”** Ask MEWC looks up the bundled records and links to sources. The prototype has no live AI service or connection to MEWC’s internal database.

## Edit and verify

Edit the page shell in `src/template.html`, behaviour in `src/scripts/`, styles in `src/styles/`, records in `src/data/` and images or fonts in `assets/`. Rebuild the single-file page after editing. Python 3.9+ and Node.js 18+ are sufficient. No dependency installation is needed.

```sh
python3 build.py
python3 test.py
```

The tests compare the generated HTML byte for byte, exercise all seven dropdowns, and check bilingual views and chat responses. Commit the regenerated `index.html` with its sources.

For optional touch testing, run `python3 tests/touch.py` in an environment with Python Playwright and its Chromium and WebKit browsers installed. The test loads the built HTML offline, checks the portrait and follows the country, menu and chat flows in both orientations at phone and tablet sizes.

## Evidence

- The 55 country profiles use the [December 2024 IPU Parline ranking](https://data.ipu.org/women-ranking/?date_month=12&date_year=2024) as a common reference. The additional dated snapshots in `src/data/history.json` link to their sources. Missing observations appear as gaps.
- The [MEWC Ghana election report](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2024-elections-monitoring/12396-ghana-presidential-and-parliamentary-elections) distinguishes the outgoing parliament from the new legislature. Keep the chamber and date attached to each figure.
- `src/data/archive.json` indexes 207 report links across the 2011–2026 election archive. The publications remain on their original sites.

## Credits

Geography comes from [Natural Earth](https://www.naturalearthdata.com/). Instrument Serif is distributed under the [SIL Open Font License](assets/fonts/OFL.txt). The opening portrait is AI-generated. Supporting photographs come from Unsplash ([technology](https://images.unsplash.com/photo-1573164713714-d95e436ab8d6), [students](https://images.unsplash.com/photo-1522202176988-66273c2fd55f), [team](https://images.unsplash.com/photo-1521737711867-e3b97375f902)).
