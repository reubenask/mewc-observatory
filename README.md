# MEWC Observatory · bilingual prototype

This English and French prototype shows the original portrait and story, an interactive atlas, a parliamentary comparison tool, five bilingual election briefs and a local editorial demonstration.

**© 2026 Reuben Seyram Komla Agbozo**

Independent design concept prepared exclusively for MEWC’s evaluation. Reproduction, redistribution or implementation of the original design and software requires written permission. MEWC publications, data and third-party assets remain subject to their own terms.

**© 2026 Reuben Seyram Komla Agbozo**

Maquette indépendante réservée à l’évaluation du MEWC. Toute reproduction, redistribution ou mise en œuvre du design et du logiciel d’origine nécessite une autorisation écrite. Les publications du MEWC, les données et les éléments de tiers restent soumis à leurs conditions respectives.

## Try the website

[Explore the prototype](https://reubenask.github.io/mewc-observatory/) · [Français](https://reubenask.github.io/mewc-observatory/?lang=fr) · [Low data](https://reubenask.github.io/mewc-observatory/?lite=1)

This is an independent design demonstration for Make Every Woman Count. The [official MEWC website](https://www.mewc.org/) hosts the original research.

To review offline, download the project and open index.html in its folder with assets beside it. The build instructions below also produce a portable HTML file. Source publications need a connection.

- Use the magnifying glass, Ctrl/Command + K or / to search. Filter by country, report, media or tool. Search **Ghana 2024** to find a local election brief. Use the arrow keys and Enter to choose a result. Escape closes search.
- On the textile atlas, Tab to a country, use the arrow keys to move between countries, then Enter or Space to select. You can also type the country name. The mobile Data tab opens the Observatory directly.
- Open Search → **Display & data**. Low data mode uses a small map on the opening page, avoids large photos and reduces motion. The hosted version also respects a device's data saver setting when exposed by the browser. Add `?lite=1` before the route to request a lighter first visit. Ivory mode gives the reading and data screens a light background while preserving the opening story.
- Open Compare → Compare & chart. Use Countries and choose a region to start with its five highest shares. Select any name to change it. Use × to remove a row or + to add it back. Choosing a country already present swaps the two rows.
- Regions combines the reported filled seats across each region. Mix both lets you put a country next to any region or another country. If a country is in a region being compared, it still contributes to the regional figure.
- Every row depicts 100 seats, rounded directly from the counts. The exact numerator and denominator appear with the percentage. Missing data is excluded from totals and shown explicitly. Save an image or print the result.
- Choose **Parity tracker** on the same screen. Read each row as a question about the current number of filled seats. With 40 women among 276 filled seats on 1 November 2026, Ghana needed 43 more women to hold at least 30% of those seats and 98 more to hold half. The calculation rounds the target up to the next whole seat, keeping the chamber size fixed. It does not predict an election or state a legal quota. Change uses unrounded observations. Only countries counted on both dates contribute to regional change.
- In Data Observatory, combine a region with a representation filter. Try West Africa and Rising share, then inspect the corresponding rows and sources. Missing observations stay visible under the missing data filter. Use Copy citation for the source details. The kit includes two example exports in `examples`.
- Use **Build a brief** on the comparison screen for a one-page English or French handout. Select one to five countries or regions, a date and an audience. Read the exact counts under each rounded illustration. Download the PNG, use Print for a PDF or copy the short WhatsApp text. The text and chart come directly from the observations. No message is sent.
- Candidates compares the five election briefs. The dates refer to distinct elections. Select a date to see the context, source and limitations. These figures do not indicate how many candidates won.
- Under Parliament or Data, change the observation date. Ghana's 1 December 2024 pre-election parliament had 40 women among 275 filled seats. On 1 November 2026 the snapshot shows 40 among 276. Both round to 14.5% at one decimal. The whole-seat illustrations round independently.
- Ask MEWC accepts English and French. Try “What is Senegal’s latest 2026 figure?”, “Quelle est la source ?”, or “How many women were parliamentary candidates in Ghana in 2024?” The tool uses bundled records. It cannot verify live figures or access private databases. Voice support depends on browser capabilities.

## Demonstrate staff editing

From the extracted project folder with Python 3.9 or later installed, run `python3 editor/run.py`. Open the temporary address printed in the terminal. The [bilingual guide](editor/README.md) covers preview, publication to an isolated local copy, undo and export. No production credentials are needed. Do not enter personal information. The demo has no public admin, and changes end when the local process stops unless you export the records.

For a quick staff demonstration, try **Spreadsheet import**. Download the current 55-country template, correct the counts in columns D and E, then review every difference against the dated source. Preview profiles, comparisons and downloads in both languages before accepting the batch locally. Undo and export are available. The workflow accepts corrections to the current snapshot. A new reporting period requires a new dated snapshot.

Try **Research Assistant** with the Ghana excerpt. Check the passage, add the correct election date, review the suggestion and preview the country page. Approving a record and publishing the reviewed draft locally makes the finding available to Ask MEWC in that copy. A follow-up about sources keeps the same indicator, date and limitations. Conflicting records need review. This local demonstration runs without remote AI services.

**Quality & controls** shows missing data, source and translation issues and a session log. The switch and limit apply to local report analysis. Manual editing, search, charts and briefs remain available. This prototype uses a small sentence classifier and number rules. It has no provider connection, paid usage, persistent accounts or billing controls. A production CMS and its permissions would need to be implemented separately.

See the [extraction benchmark](BENCHMARK.md) for the five development reports, four further checks, known failures and steps to reproduce the tests.

## Build and deploy

The prebuilt website is in index.html, assets and share. The hosted version loads the full textile only when the visitor approaches the atlas. The hero uses compressed web copies with a small patch for blinking. The original image files remain in assets/images.

- `python3 build.py --no-share` rebuilds the main document with standard Python.
- With Pillow installed, run `python3 build.py --offline ../MEWC-Atlas.html` to also create the portable file and all 110 static social previews. The default base is https://reubenask.github.io/mewc-observatory/. Set `--base` for a different host. Regenerate the cards when the latest record changes.
- Serve index.html, assets/web, the three JPEGs in assets/images, the font licence and share/ on the same origin. The editor source is included for local use. GitHub Pages serves static files and cannot run the Python editor. Keep working copies, uploaded files, staff activity logs and exports outside the public website.
- Latest country links use static preview pages. Dated comparisons, the parity tracker, archive filters and Observatory filters preserve selections in the URL. These link features are enabled on a hosted copy. Offline and local editorial copies support image and PDF export without distributing private links. External preview caches require a deployed URL for end-to-end testing.

## Evidence and scope

The 55 profiles use 13 [IPU Parline observations](https://data.ipu.org/women-ranking/), sourced in src/data/history.json and src/data/countries.json. The [Ghana report](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2024-elections-monitoring/12396-ghana-presidential-and-parliamentary-elections) distinguishes candidates from the outgoing parliament and the incoming chamber.

The 207-entry index links to original reports. Five local bilingual summaries, figures and citations are in src/data/reports.json. They cover Ghana, Algeria, Ethiopia, Botswana and the Central African Republic. Full archive migration, official translations and data approval remain delivery work.

The newsroom, publications and audio pages include 16 dated items with bilingual descriptions. Original material may open on a third-party website in the publisher's language. The partnership and contact tools prepare an email for the visitor to review. Proposed community projects are ideas for discussion. They do not imply a confirmed partnership or programme.

## Before a production handover

1. Agree the CMS, staff permissions, French editorial workflow, sign-off rules and recovery plan with MEWC and its maintenance consultant. The local editor demonstrates the workflow. It has no WordPress backend.
2. Inventory original pages, PDFs, data tables and media rights. Treat content transfer and correcting numbers inside reports as separate tasks. Map old addresses to redirects. Test both languages, dated links and downloads before retiring any source.
3. Have a named reviewer confirm each snapshot, the source terms and the handling of AI imagery and draft translations. Recheck external publications, partner credits and social previews. Test screen readers, zoom, touch, slow connections and keyboard flows on target devices.
4. Rehearse a full backup and restore, hand over the editable material and run a staff-led publishing session with the maintenance consultant.

See [verification notes](CHECKS.md) for performance assumptions and test coverage.

## Credits


Geography comes from [Natural Earth](https://www.naturalearthdata.com/). Instrument Serif is distributed under the [SIL Open Font License](assets/fonts/OFL.txt). The opening portrait is AI-generated. Supporting photographs come from Unsplash ([technology](https://images.unsplash.com/photo-1573164713714-d95e436ab8d6), [students](https://images.unsplash.com/photo-1522202176988-66273c2fd55f), [team](https://images.unsplash.com/photo-1521737711867-e3b97375f902)).
