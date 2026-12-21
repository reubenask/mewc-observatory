const surveyYears={...pastSnapshots,2024:{date:'2024-12-01',source:ipu,counts:Object.fromEntries(ids.filter(value).map(k=>[k,value(k)]))}}
function directory(){
 return `<div class=deskIntro>${pageTitle(T('Country','Fiches'),T('profiles','pays'))}<p>${T('Follow a country from its parliament to the election reports behind the figures.','Découvrez le parlement de chaque pays et consultez ses rapports électoraux.')}</p></div>
 <div class="findBar narrowBar"><label>${T('Search by name','Recherche par nom')}<input id=directoryQ type=search placeholder="${T('Find a country…','Trouver un pays…')}" oninput="updateDirectory()"></label><label>${T('Region','Région')}<select id=directoryR onchange="updateDirectory()"><option value="">${T('All regions','Toutes les régions')}</option>${regionOptions()}</select></label></div>
 <div class=bookMeta><span id=directoryTotal aria-live=polite></span><span>${T('Women in parliament','Femmes au parlement')} · ${date()}</span></div><div class=directory id=directoryRows></div>`
}
function updateDirectory(){
 const q=siteNorm($('directoryQ').value),r=$('directoryR').value
 const matches=ids.filter(k=>(!r||regionOf(k)===r)&&[countries[k].en,countries[k].fr,k].some(n=>siteNorm(n).includes(q))).sort((a,b)=>nameOf(a).localeCompare(nameOf(b),fr?'fr':'en'))
 $('directoryTotal').textContent=matches.length+' / 55 '+T('countries','pays')
 $('directoryRows').innerHTML=matches.map(k=>`<button onclick="openPage('profile','${k}')"><span>${nameOf(k)}<small>${regionName(regionOf(k))}</small></span><span>${pct(k)} ↗</span></button>`).join('')||`<p>${T('No matches. Try another spelling or region.','Aucun résultat. Essayez une autre orthographe ou région.')}</p>`
}
function profileView(r,arg){
 if(r==='profiles')return directory()
 const k=ids.includes(arg)?arg:selected,v=value(k),n=nameOf(k),rows=archiveData.reports.filter(d=>d.k===k)
 const selector=`<label class="selectText">${T('Country','Pays')}<select onchange="openPage('${r}',this.value)">${countryOptions(k)}</select></label>`
 const sourceLabel=sourceList(ipu,T('IPU Parline','UIP Parline'))
 if(r==='timeline')return `<div class=profileTop><div>${pageTitle(T('A seat','Une place'),T('over time','au fil du temps'))}<p>${T('How has the share of women in parliament changed?','Comment la part des femmes au parlement a-t-elle évolué ?')}</p></div>${selector}</div>${timeChart(k)}${profileReports(k,rows)}`
 return `<div class=profileTop><div><div class=eyebrow>${regionName(regionOf(k))} &nbsp; · &nbsp; ${date()}</div>${pageTitle(n,'')}</div>${selector}</div>
 <div class=countryFocus>
 <div><span class=eyebrow>${type()}</span><div class=bigFigure>${pct(k)}</div>
 <p>${v?T(`Women held ${v[1]} of ${v[0]} filled seats in this chamber.`,`Les femmes occupaient ${v[1]} des ${v[0]} sièges pourvus dans cette chambre.`):failure(k)}
 ${k==='NA'?T('Provisional count.','Décompte provisoire.'):k==='GH'?T('This was the parliament before the 7 December election.','Il s’agit du Parlement qui siégeait avant le scrutin du 7 décembre.'):''}</p>
 <div class=deskActions>${sourceLabel}${pageJump('compare',T('Compare','Comparer'),k)}<button class=moreLink onclick="goScene(1,'${k}')">${T('See in the atlas','Voir sur la carte')} ↗</button></div></div>
 <div class=seatFigure>${v?obsChart(k):`<div class=emptyData>${T('No verified figure for this date.','Aucun chiffre vérifié pour cette date.')}</div>`}</div>
 </div>
 <div class=deskActions><button class="pill primary" onclick="askCountry('${k}')">${dotMark()} ${T('Ask MEWC about this data','Interroger MEWC')}</button>
 <button class=pill onclick="window.print()">${T('Print fact sheet / PDF','Imprimer la fiche / PDF')}</button>${pageJump('timeline',T('See trends','Voir les tendances'),k)}</div>
 ${k==='GH'?ghanaNote()+electionFocus():''}${profileReports(k,rows)}`
}
function askCountry(k){ask(T('How many women were in parliament in ','Combien de femmes siégeaient au parlement en ')+nameOf(k)+T(' on 1 December 2024?',' le 1er décembre 2024 ?'))}
function ghanaNote(){
 return `<div class=focusNote><div><span class=eyebrow>${T('Reporting from Ghana','Ghana')} &nbsp; / &nbsp; 07.12.2024</span><h2>${T('A new constituency. <em>A new total.</em>','Une nouvelle circonscription. <em>Un nouveau total.</em>')}</h2></div><div><p>${T('Guan contested its first general election in 2024, bringing the number of seats from 275 to 276. Of the 801 parliamentary candidates, 119 were women. MEWC’s 23 December analysis still awaited a confirmed list of the new members.','Les premières élections générales à Guan, en 2024, ont porté le nombre de sièges de 275 à 276. Sur 801 candidatures législatives, 119 étaient féminines. Le 23 décembre, le MEWC attendait encore la liste officielle des élus.')}</p>${sourceList(gh,T('Read the original analysis','Lire l’analyse originale'))}</div></div>`
}
function profileReports(k,rows){
 return `<div class=bookHead><h2>${T('Election reports','Rapports électoraux')}</h2>${pageJump('archive',T('Search the archive','Rechercher dans les archives'),rows.length?k:'')}</div>${rows.length?rows.map(d=>reportLink(d,false)).join(''):`<p>${T('This index has no dedicated report for this country. Regional reports may provide context.','Aucun rapport spécifique à ce pays dans l’index. Les rapports régionaux peuvent apporter des précisions.')}</p>`}`
}
function timeChart(k){
 let ys=Object.keys(surveyYears), pts=ys.map(y=>{let d=surveyYears[y],n=d.counts[k];return {y,...d,n,p:n?100*n[1]/n[0]:null}})
 let peak=Math.max(20,...pts.map(p=>p.p??0)),cap=Math.ceil(peak/10)*10
 return `<div class=bookHead><h2>${nameOf(k)}</h2><span class=eyebrow>${type()}</span></div>
 <div class=trendPanel><div class=trendBars style="--bars:${ys.length}">${pts.map(t=>`<a class="trendCol ${t.y==='2024'?'highlight':''}" href="${siteEsc(t.source)}" target=_blank rel=noopener title="${dated(t.date)} · IPU Parline"><b style="height:${(t.p??0)*82/cap}%;--barw:${(t.p??0)*82/cap}%"><span>${t.n?fmt(t.p):'—'}</span></b><small>${t.y}</small></a>`).join('')}</div></div>
 <p class=caption>${T('Each column links to its dated IPU table. Percentages use filled seats. A dash indicates missing data.','Chaque colonne renvoie au tableau de l’UIP daté. Les pourcentages utilisent les sièges pourvus. Un tiret signale une donnée indisponible.')}</p>
 <div class=deskActions>${pageJump('profile',T('Country profile','Fiche pays'),k)}<button class=moreLink onclick="exportTrend('${k}')">Excel ↓</button><button class=moreLink onclick="window.print()">${T('Print','Imprimer')} / PDF</button></div>
 <details class=sourceTable><summary>${T('Inspect the counts and sources','Consulter les chiffres et les sources')}</summary>${pts.map(t=>`<div class=sourceLine><span>${dated(t.date)}</span><span>${t.n?t.n[1]+' / '+t.n[0]+' · '+fmt(t.p):'—'}</span>${sourceList(t.source,'IPU')}</div>`).join('')}</details>`
}
function exportTrend(k){
 excelFile([['country','iso2','chamber','date','women','filled_seats','percentage','source'],...Object.values(surveyYears).map(d=>{let n=d.counts[k];return [nameOf(k),k,'lower_or_single',d.date,n?n[1]:'',n?n[0]:'',n?+(100*n[1]/n[0]).toFixed(1):'',d.source]})],'MEWC-'+k+'-trend.xlsx')
}
