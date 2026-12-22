# From an election report to a reviewed figure

This is a small development evaluation of the private MEWC prototype. It measures two tasks in English. Can the tool surface the number of women and the total number of national parliamentary candidates together? Can it identify the date of the relevant parliamentary vote? Each result is a suggestion. A person still has to match the passage to the correct election and confirm its date.

## Five development reports

I used the main text of the five linked MEWC articles, excluding site navigation. The English text was converted to plain text, preserving the article paragraphs. I checked the target counts and dates against each article and compared the output with those targets. I used the same five articles to refine the extraction rules. For example, an earlier version confused regional candidates with national ones and read a legislative reference as a count.

| MEWC report | Target election date | Women / all parliamentary candidates | What to check |
| --- | --- | ---: | --- |
| [Ghana](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2024-elections-monitoring/12396-ghana-presidential-and-parliamentary-elections) | 7 December 2024 | 119 / 801 | The outgoing parliament had 40 women in 275 filled seats on 1 December. The report gives no count of women elected by its 23 December cutoff. |
| [Botswana](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2024-elections-monitoring/12395-botswana-parliamentary-elections-2024) | 30 October 2024 | 28 / 264 | Only the contest for directly elected seats. |
| [Central African Republic](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2025-elections-monitoring/12416-central-african-republic-general-elections-2025) | 28 December 2025 | 86 / 687 | National first round. Exclude the regional contest. |
| [Algeria](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2026-elections-monitoring/12427-algeria-parliamentary-elections-2026) | 2 July 2026 | 2,032 / 9,854 | Candidates admitted to the ballot. |
| [Ethiopia](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2026-elections-monitoring/12430-ethiopia-parliamentary-elections-2026) | 1 June 2026 | 481 / 2,080 | Certified candidates for the lower house. |

The final run had **0 mismatches out of 5 candidate pairs (0%)** and **0 mismatches out of 5 election dates (0%)**. There was one suggestion per target in each article. All five candidate sentences needed a separate date check. These are development results. They give no estimate of accuracy across the archive.

## Four additional articles

The first pass on four further reports found all four target dates. Of six suggested dates, two were unrelated to the target, so **2 of 6 suggestions (33%) were out of scope**. Both came from Benin. One was a presidential election, the other was an attempted coup. I narrowed the rule to look for a nearby voting event and exclude a separate presidential vote. A repeat run returned the four target dates alone. These four articles now also inform the implementation.

| MEWC report | Target parliamentary date | Candidate review in the final run |
| --- | --- | --- |
| [Benin](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2026-elections-monitoring/12429-benin-parliamentary-local-and-presidential-elections-2026) | 11 January 2026 | 146 / 545 is the target. The tool also surfaces 201 / 763 from a previous election and 86 / 218 for one party. Reject both for the national 2026 figure. |
| [Senegal](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2024-elections-monitoring/12398-senegal-parliamentary-election-2024) | 17 November 2024 | No complete candidate pair suggested. |
| [Malawi](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2025-elections-monitoring/12413-malawi-presidential-parliamentary-elections-2025) | 16 September 2025 | No complete pair suggested. A rounded percentage is insufficient to infer the denominator. |
| [Zambia](https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2026-elections-monitoring/12428-zambia-general-elections-2026) | 13 August 2026 | No complete pair suggested. A rounded percentage is insufficient to infer the number of women. |

Only **one of three** candidate suggestions in this second group matched the target. All three came from Benin. The two other ratios appeared in the text but addressed different questions. This shows why the tool keeps the original passage visible and requires a decision on every row. A missing pair does not mean zero candidates.

## Reproduce the checks

- Run `python3 -B editor/evaluate.py` from the project folder to check the five short published excerpts bundled with the demo. This quick check covers the candidate pairs only.
- To check article text, save the relevant English article bodies as UTF-8 text in a separate folder. Use GH.txt, BW.txt, CF.txt, DZ.txt, ET.txt, BJ.txt, SN.txt, MW.txt and ZM.txt. Run `python3 -B editor/evaluate.py /path/to/folder`. It lists the inputs used and flags additional suggestions separately. There is no automated download. Page edits and PDF line breaks can change the results. Full articles are excluded from the package.
- The local tool scores sentences with a small classifier trained on English and French example phrases and applies number and date rules. It can propose quota passages, seat counts, registered voters and election outcomes. Those fields, French-language accuracy, OCR quality and source authenticity were outside this evaluation. A second reviewer and an independent sample would be needed to estimate real-world error rates.
