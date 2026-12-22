'use strict'
// Values are calculated from the published local copy on the server.
function showQuality(){
 const d=state.dashboard, root=$('qualityPanel')
 const issues={
  age:t('The most recent snapshot is over 90 days old. Check for updates.','Dernier relevé de plus de 90 jours. Vérifiez la disponibilité de données récentes.'),
  source:t('Review the source, date or archive match.','Vérifier la source, la date ou la correspondance dans les archives.'),
  range:t('Check the count and denominator.','Contrôler l’effectif et le dénominateur.'),
  duplicate:t('Duplicate archive address.','Adresse en double dans les archives.'),
  copy:t('Missing title or summary in one language.','Titre ou résumé manquant dans une langue.'),
  date:t('The election and publication dates need review.','Vérifier les dates du scrutin et de publication.'),
  absent:t('Candidate counts have not been reported.','Les chiffres des candidatures manquent.'),
  passage:t('Candidate numbers have no attached passage.','Il manque le passage qui justifie les chiffres.'),
  conflict:t('Two records disagree on the same indicator.','Deux relevés divergent pour le même indicateur.')
 }
 const words={extract:t('Analysis','Analyse'),controls:t('Settings saved','Réglages enregistrés'),publish:t('Local release','Publication locale'),undo:t('Release undone','Publication annulée')}
 const metric=(value,text)=>`<div><b>${esc(value)}</b><small>${text}</small></div>`
 const details=x=>x.action==='publish'&&x.approved&&!x.country?t(`Spreadsheet · ${x.approved} approved`,`Tableau · ${x.approved} validé(s)`):x.action==='extract'?t(`${x.count} suggestions`,`${x.count} propositions`):x.country?`${esc(countryName(x.country))} · ${x.approved} ${t('approved','approuvé(s)')} · ${x.corrected} ${t('corrected','corrigé(s)')} · ${x.rejected} ${t('rejected','rejeté(s)')}`:''
 root.innerHTML=`<div class="qGrid">
 <section><div class="tag">${esc(dateName(d.date))} · IPU Parline</div>
 <h2>${t('Evidence quality','Qualité des données')}</h2>
 <div class="qTotals">${metric(`${d.observed}/${d.total}`,t('Countries with counts','Pays renseignés'))}${metric(`${d.briefs}/${d.archive}`,t('Bilingual briefs in the archive','Fiches bilingues dans les archives'))}${metric(d.evidence,t('Reviewed findings in this copy','Données validées dans cette copie'))}</div>
 <h3>${t('Coverage gaps','Données manquantes')} · ${d.missing.length}</h3>
 <p>${t('A missing observation is never treated as zero. Check the original record before editing.','Une donnée absente ne vaut jamais zéro. Consultez le relevé original avant toute modification.')}</p>
 ${d.missing.map(m=>`<div class="qLine"><span>${esc(countryName(m.code))}</span><small>${m.last?t('Last count','Dernier relevé')+' · '+esc(dateName(m.last)):t('No count in history','Aucun relevé')}</small></div>`).join('')}
 <a href="${esc(state.latest.source)}" target="_blank" rel="noopener noreferrer">${t('Open source table','Consulter le tableau source')} ↗︎</a>
 <h3>${t('Review flags','Points à vérifier')} · ${d.flags.length}</h3>
 ${d.flags.length?d.flags.map(x=>`<div class="qFlag">${esc(x.code?countryName(x.code)+' · ':'')}${esc(x.label)}<br>${issues[x.reason]} ${x.ref?`<a href="${esc(x.ref)}" target="_blank" rel="noopener noreferrer">Source ↗︎</a>`:''}</div>`).join(''):`<p>${t('No additional issues found in the format, dates, counts, source references or paired translations.','Les contrôles de format, dates, effectifs, références et traductions n’ont relevé aucune autre anomalie.')}</p>`}
 <p>${t('These are consistency checks. A researcher still verifies every source.','Ces contrôles portent sur la cohérence. La vérification des sources reste humaine.')}</p>
 </section>
 <section><div class="tag">${t('Private session','Session privée')}</div>
 <h2>${t('Assistant controls','Réglages de l’assistant')}</h2>
 <p>${t('The local classifier and number rules use no paid API. Switching analysis off leaves manual editing, public search, briefs and local answers available.','Le classifieur local et les règles numériques n’utilisent aucune API payante. Désactiver l’analyse conserve la saisie manuelle, la recherche, les fiches et les réponses locales.')}</p>
 <form id="qForm">
 <label class="qCheck"><input type="checkbox" id="qEnabled" ${d.enabled?'checked':''}>${t('Allow report analysis','Autoriser l’analyse des rapports')}</label>
 <label>${t('Maximum analyses this session','Nombre maximal d’analyses par session')}<input type="number" id="qCap" min="0" max="1000" step="1" required value="${d.limit}"></label>
 <progress max="${Math.max(1,d.limit,d.used)}" value="${d.used}" aria-label="${t('Analyses used','Analyses effectuées')}"></progress>
 <div class="qLine"><span>${d.used} / ${d.limit} · ${d.enabled?d.used>=d.limit?t('Limit reached','Limite atteinte'):t('On','Actif'):t('Off','Désactivé')}</span><span>${t('API spend','Frais d’API')} · $0</span></div>
 <button class="primary">${t('Save controls','Enregistrer les réglages')}</button>
 <span role="status" id="qResult"></span></form>
 <p>${t('Limits, settings and history reset when this private desk closes. Analysis counts also reset at the start of each UTC month.','La fermeture du serveur efface les réglages, l’historique et les limites. Le compteur repart aussi à zéro au début du mois UTC.')}</p>
 <h3>${t('Maintenance checklist','Suivi des données')}</h3>
 <p>${t('Check the monthly IPU release, investigate flagged rows, review both languages and export the approved records before closing.','Vérifiez le relevé mensuel de l’UIP, les alertes et les deux langues. Exportez les données approuvées avant de fermer.')}</p>
 </section></div>
 <section class="qLog"><div class="bar"><h2>${t('Activity log','Journal d’activité')}</h2>
 <button type="button" id="qExport" ${d.events.length?'':'disabled'}>${t('Export log','Exporter le journal')} · JSON ↓</button></div>
 <p>${t('Up to 200 recent events, without uploaded text or questions.','Les 200 derniers événements au maximum, sans texte importé ni questions.')}</p>
 ${d.events.length?d.events.map(x=>`<div class="qLine"><time>${esc(new Date(x.at).toLocaleString(t('en-GB','fr-FR')))}</time><span>${words[x.action]}</span><small>${details(x)}</small></div>`).join(''):`<p>${t('No actions yet.','Aucune activité.')}</p>`}</section>`
 $('qForm').onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  try{
   busy=true
   state=await api('controls',{enabled:$('qEnabled').checked,limit:Number($('qCap').value)})
   if(kind==='quality'){showQuality();$('qResult').textContent=t('Saved','Enregistré');$('qForm').querySelector('button').focus({preventScroll:true})}
  }catch(error){describeError(error)}finally{busy=false}
 }
 $('qExport').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(d.events,null,2)],{type:'application/json'}))
  a.download='MEWC-activity-'+d.month+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
}
