# MEWC editorial desk

This local demonstration lets one reviewer change a parliamentary record, prepare election briefs in English and French and see the result in a private copy of the website. It uses Python’s standard library and the same page builder as the prototype. The production CMS, sign-in, staff roles, external source verification and backups remain separate work.

![The private desk showing the dated Ghana record](preview.png)

## Start a session

Use Python 3.9 or newer. From the extracted project folder, run `python3 editor/run.py`. On Windows, use `py editor/run.py`. Open the whole address printed in the terminal on the same computer. Keep the terminal open. Choose **Français** at any point to change the interface language.

### Update a figure

1. Choose **Parliamentary seats** and a country. Follow the dated IPU link and check the lower or single chamber. The date and source are shared across countries, so one correction cannot change them.
2. Enter the number of women and total filled seats. A missing observation should remain missing until a source confirms the counts. Use zero only if the source explicitly reports zero women.
3. Select **Build preview**. Check each language using **English** and **Français**. Review the date, counts and percentage before ticking the confirmation and selecting **Publish locally**.

### Update several countries from a spreadsheet

1. Choose **Spreadsheet import** and download the **XLSX** or **CSV** template. It contains all 55 countries and the latest IPU snapshot in this local edition. Both languages work with either interface. Start with a new template after each release.
2. Only change columns **D** (women) and **E** (total filled seats). In Excel these are shaded gold. Leave both blank for a missing observation unless the dated IPU source confirms a value. An existing observation cannot be erased. Keep every country, original label, date in YYYY-MM-DD format, previous count and source. This workflow corrects the existing snapshot. A new IPU reporting date needs a separate snapshot.
3. Save one visible sheet as XLSX or use UTF-8 CSV with commas or semicolons. Use whole numbers without formulas. The size limits are 256 KB for the file and 2 MB after decompression. Choose **Check for changes**. A file with any errors is blocked in full. Correct the indicated rows and select the file again.
4. Compare the current and proposed counts and percentages. Check each change against the original IPU table before ticking its box. **Build preview** opens the review controls. Choose a changed country, a comparison (up to five countries) or the open data table. Check the English and French versions.
5. Confirm all changes and select **Publish locally**. **Undo last release** reverses the whole batch. Download the new template for the latest figures or use **Download records** to export the approved data as a ZIP. The editor keeps only the reviewed counts in this local session. It never stores the original spreadsheet on disk.

### Prepare an election brief

1. Choose **Election reports**. Pick an existing bilingual brief, select a source in **Bring in from archive** or use **Add a new source**. New sources require the original HTTPS report address on mewc.org. The demonstration covers election years in the 2011–2026 index.
2. Check the election date and publication date separately. Enter the number of women among parliamentary candidates and the total number of candidates, or leave both empty when unreported. The 2024 Ghana candidate counts and election date are locked because the historical case study also quotes them.
3. Supply titles and summaries in both languages. Add context and limitations in both languages as needed. These fields accept plain text. Keep the English title faithful to the original publication for the citation.
4. Build the preview, check both versions and publish locally. **Open site** opens the reviewed copy. **Undo last release** reverses one publication. **Download records** exports the released archive, history and reports in a ZIP. Keep practice data separate from verified records.

### Verify a research finding

1. Open **Research Assistant**. Use one of five English excerpts, paste English or French text, or choose a UTF-8 text file. Searchable PDF input is available when the local Poppler command `pdftotext` is installed. For scans, paste verified text. Each analysis supports up to 6 MB, 80 PDF pages and 120,000 characters. Short sections work best.
2. For your own text, select the country and the original archive entry or supply the MEWC report link. This tool does not fetch the URL. A local sentence classifier and numeric rules suggest evidence for human review. They can overlook a measure, assign the wrong group or omit context.
3. Read the original sentence and check the indicator, date and counts. When an excerpt lacks a date, use the matching report’s election date only if that is when this measure applies. In the Ghana example, 119 of 801 parliamentary candidates were women on 7 December 2024. These are candidacies. No count of women elected was available at the report’s cutoff.
4. Choose **Approve** for an accurate suggestion, **Correct & approve** for a verified correction or **Reject** to exclude a passage. Changing a field reopens review. You can add a short note that will accompany the quotation. Check every suggestion and retain at most one value per indicator from this report.
5. Build a preview and inspect **Reviewed election evidence** on the country profile. Once confirmed, **Publish locally** adds the approved rows to the private copy. A newer review of the same source and indicator replaces the previous finding. A matching candidate count also updates the election brief. The IPU parliamentary data remain independent. Downloaded records include `evidence.json` and omit rejected passages.

### Review quality and usage

**Quality & controls** lists coverage gaps, consistency checks, session usage and a downloadable activity log. Change the extraction limit or pause analysis without disabling manual editing. These controls and the log are session-specific. The counter also resets each UTC month. No paid API is called.

The editor binds to this computer only and uses a fresh private address per session. The review checkbox records your own check. It does not verify sources automatically. Avoid confidential content. A draft preview never replaces the original project or the public website. Local releases last until the server stops. Download records before using **Ctrl+C** to close the session. Starting again loads the original project data.

## Guide rapide

Dans le dossier du projet, lancez `python3 editor/run.py` ou, sous Windows, `py editor/run.py`. Ouvrez l’adresse complète indiquée sur cet ordinateur et sélectionnez **Français**. Gardez le terminal ouvert.

1. Dans **Sièges parlementaires**, choisissez un pays et consultez la source datée. Vérifiez le nombre de femmes et le total des sièges pourvus dans la chambre basse ou unique. La date est commune à tous les pays. L’absence de données ne signifie pas zéro.
2. Dans **Rapports électoraux**, sélectionnez une fiche, importez un rapport des archives ou ajoutez une nouvelle source. Distinguez la date du scrutin de la date de publication. Renseignez les deux chiffres des candidatures ou laissez-les tous les deux vides si la source ne les indique pas. Préparez les textes anglais et français.
3. Dans **Assistant de recherche**, sélectionnez un exemple ou collez un extrait français ou anglais avec sa source. Vous pouvez aussi ouvrir un texte UTF-8 ou, si `pdftotext` est installé, un PDF contenant du texte sélectionnable. L’analyse locale accepte 6 Mo, 80 pages et 120 000 caractères au maximum.
4. Comparez chaque proposition avec la phrase originale. Si la date manque, utilisez celle du scrutin uniquement lorsque le chiffre s’y rapporte. Choisissez **Valider**, **Corriger et valider** ou **Écarter** pour chaque proposition. Conservez une seule valeur par indicateur et par source.
5. Cliquez sur **Créer l’aperçu**, lisez les deux versions, vérifiez les sources, cochez la confirmation et sélectionnez **Publier en local**. Les données validées apparaissent dans la fiche du pays. Les chiffres de l’UIP restent distincts. Vous pouvez annuler la dernière publication.
6. Dans **Qualité et contrôles**, consultez les données manquantes, les alertes et le journal d’activité. Vous pouvez suspendre l’analyse sans bloquer la saisie manuelle.
7. Sélectionnez **Télécharger les données** avant d’arrêter le serveur avec **Ctrl+C**. La prochaine session reprendra les données initiales du projet.

### Importer plusieurs pays

Dans **Importer un tableau**, téléchargez le modèle **XLSX** ou **CSV** de l’édition actuelle. Modifiez uniquement les colonnes **D** (femmes) et **E** (total des sièges pourvus). Conservez les 55 pays, la date au format AAAA-MM-JJ, les relevés précédents et la source. Laissez les chiffres inconnus vides. Ce mode corrige le relevé existant sans changer sa date.

Enregistrez une seule feuille visible sans formules, ou un CSV UTF-8 séparé par des virgules ou des points-virgules. Limites de 256 Ko et de 2 Mo après décompression. Cliquez sur **Vérifier les modifications**. Toute erreur bloque le lot. Corrigez les lignes signalées et sélectionnez de nouveau le fichier.

Vérifiez chaque écart dans la source de l’UIP et cochez chaque confirmation. Sélectionnez **Créer l’aperçu**. Consultez les profils, la comparaison ou les données ouvertes dans les deux langues. Confirmez puis choisissez **Publier en local**. Vous pouvez annuler le lot entier et télécharger les données validées. Utilisez un nouveau modèle après chaque publication.

## Check the demonstration

Run `python3 -B editor/test.py` from the project folder. The tests use a temporary local server and isolated copies to exercise input validation, bilingual report creation, draft review, publication, export, stale requests, undo and source isolation.
