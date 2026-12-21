const mewcWeb='https://www.mewc.org/index.php/'
function reportLink(d,profile=true){
 const title=d.title===d.title.toUpperCase()?d.title.toLowerCase().replace(/\b\p{L}/gu,s=>s.toUpperCase()):d.title
 return `<div class=reportItem><span class=rYear>${d.year}</span><div><a class=reportTitle lang=en target=_blank rel=noopener href="${siteEsc(d.url)}">${siteEsc(title)} <span>↗</span></a><small>MEWC · ${T('Published','Publié le')} ${dated(d.date)}${d.k?' · '+regionName(regionOf(d.k)):''}</small></div>${profile&&d.k?pageJump('profile',nameOf(d.k),d.k):''}</div>`
}
let filteredBooks=[],bookIndex=0
function libraryView(r,arg){
 if(r==='publications'){
 let base=mewcWeb+'community/mewc-publication/'
 return `<div class=deskIntro>${pageTitle(T('Selected','Choix de'),T('publications','publications'))}<p>${T('Read original MEWC research on the decisions women shape, from the ballot to public policy.','Découvrez les travaux du MEWC sur la place des femmes dans les urnes et dans l’élaboration des politiques publiques.')}</p></div>${softList([
 [T('Women in policy-making','Les femmes et les politiques publiques'),T('What connects the presence of women in political institutions to the design of national COVID-19 policies?','Quel lien existe-t-il entre la présence de femmes dans les institutions et les politiques nationales face à la COVID-19 ?'),base+'11554-women-in-policy-making-why-every-woman-counts-the-correlation-between-women-s-participation-in-politics-and-gender-sensitive-covid-19-policies-in-africa'],
 [T('The African Women’s Decade','La Décennie de la femme africaine'),T('A review of action on equality in the early years of the African Women’s Decade.','Un bilan des avancées des premières années de la Décennie de la femme africaine.'),base+'6344-africa-african-womens-decade-2-years-on-1'],
 [T('Political participation in 2012','Participation politique en 2012'),T('Explore the second annual review of women in elections across Africa.','Consultez le deuxième bilan annuel de la participation des femmes aux élections en Afrique.'),base+'5166-womens-political-participation-report-2012']
 ])}<div class=deskActions>${sourceList(base.slice(0,-1),T('MEWC publications','Publications du MEWC'))}${sourceList('https://issuu.com/mewc',T('Digital bookshelf','Bibliothèque numérique'))}</div>`
 }
 if(r==='resources')return `<div class=deskIntro>${pageTitle(T('Advocacy','Outils de'),T('toolkit','plaidoyer'))}<p>${T('Prepare a fact sheet for a community meeting or download a chart for your next briefing.','Préparez une fiche pour une réunion locale ou téléchargez un graphique pour votre prochain exposé.')}</p></div>
 <div class=countryFocus><div><h2>${T('Build a country brief','Créer une fiche pays')}</h2><div class=deskActions><label class=selectText>${T('Country','Pays')}<select id=briefCountry>${countryOptions(selected)}</select></label></div>
 <div class=deskActions><button class="pill primary" onclick="openPage('profile',$('briefCountry').value)">${T('Open printable brief','Fiche à imprimer')} →</button>
 <button class=moreLink onclick="openPage('compare',$('briefCountry').value)">${T('Create a chart','Créer un graphique')} ↗</button></div></div>
 <div><h3>${T('Before you share a figure','Avant de partager un chiffre')}</h3><br><p>${T('State the date and chamber. Include the number of women, the number of filled seats and the source. Check that any comparison uses the same definition.','Indiquez la date, la chambre, le nombre de femmes, le nombre de sièges pourvus et la source. Utilisez la même définition pour toute comparaison.')}</p></div></div>
 ${softList([[T('Guides and handouts','Guides et fiches'),T('Browse MEWC’s collection of practical advocacy materials.','Consultez les supports pratiques de plaidoyer du MEWC.'),mewcWeb+'tools/advocacy-tools/handouts-a-guides-1'],[T('Resource library','Bibliothèque'),T('Find background reading on rights and political participation.','Trouvez des textes de référence sur les droits et la participation politique.'),mewcWeb+'tools/resources']])}`
 return `<div class=deskIntro>${pageTitle(T('Election','Archives'),T('archive','électorales'))}<p>${T('Search 16 years of MEWC election monitoring. Reports open in their original language on MEWC’s website.','Explorez 16 ans de suivi électoral. Les rapports s’ouvrent dans leur langue d’origine sur le site du MEWC.')}</p></div>
 <div class=findBar>
 <label>${T('Search reports','Recherche')}<input id=bookQ type=search placeholder="${T('Title or country…','Titre ou pays…')}" oninput="updateArchive()"></label>
 <label>${T('Country','Pays')}<select id=bookC onchange="updateArchive()"><option value="">${T('All countries','Tous les pays')}</option>${countryOptions(arg)}</select></label>
 <label>${T('Region','Région')}<select id=bookR onchange="updateArchive()"><option value="">${T('All regions','Toutes les régions')}</option>${regionOptions()}</select></label>
 <label>${T('Election year','Année du scrutin')}<select id=bookY onchange="updateArchive()"><option value="">2011 – 2026</option>${Object.keys(archiveData.years).reverse().map(y=>`<option ${arg===y?'selected':''}>${y}</option>`).join('')}</select></label>
 <label>${T('Theme','Thème')}<select id=bookT onchange="updateArchive()"><option value="">${T('All themes','Tous les thèmes')}</option>${T(['Presidential','Parliamentary','General','Local','Overview'],['Présidentielle','Législatives','Générales','Locales','Synthèses']).map((t,i)=>`<option value="${i}">${t}</option>`).join('')}</select></label></div>
 <div class=bookMeta><span id=bookTotal aria-live=polite></span><button class=moreLink onclick="openPage('archive')">${T('Reset filters','Réinitialiser')} ↺</button><button class=moreLink id=bookExport onclick="exportBooks()">${T('Download index','Télécharger l’index')} · Excel ↓</button></div>
 <div id=reportsList></div>
 <div class=bookHead><h2>${T('Browse by year','Parcourir par année')}</h2></div>
 <div class=annualShelf>${Object.entries(archiveData.years).map(([y,url])=>`<a target=_blank rel=noopener href="${url}">${y} ↗</a>`).join('')}</div>`
}
function updateArchive(){
 let q=siteNorm($('bookQ').value),c=$('bookC').value,r=$('bookR').value,y=$('bookY').value,t=$('bookT').value
 const rx=[/presiden/,/parliam|legislat|senat|assembl/,/general/,/local|municipal|regional/,/overview|review/]
 filteredBooks=archiveData.reports.filter(d=>{let k=d.k,title=siteNorm(d.title)
 return (!q||siteNorm([d.title,k?countries[k].en:'',k?countries[k].fr:'',k,d.year].join(' ')).includes(q))&&(!c||c===k)&&(!r||regionOf(k)===r)&&(!y||Number(y)===d.year)&&(t===''||rx[t].test(title))})
 $('bookTotal').textContent=filteredBooks.length+' / '+archiveData.reports.length+T(' reports',' rapports')
 $('bookExport').disabled=!filteredBooks.length
 renderArchivePage(0)
}
function renderArchivePage(i,bring=false){
 let n=filteredBooks.length,max=Math.ceil(n/10)
 bookIndex=Math.max(0,Math.min(i,max-1))
 $('reportsList').innerHTML=n?filteredBooks.slice(bookIndex*10,bookIndex*10+10).map(d=>reportLink(d)).join('')+(max>1?`<div class=archiveSteps><button ${bookIndex===0?'disabled':''} onclick="renderArchivePage(bookIndex-1,true)">← ${T('Previous','Précédent')}</button>${bookIndex+1} / ${max}<button ${bookIndex+1===max?'disabled':''} onclick="renderArchivePage(bookIndex+1,true)">${T('Next','Suivant')} →</button></div>`:''):`<p>${T('No report matches these filters. Try a broader search or browse a full year below.','Aucun résultat. Élargissez votre recherche ou consultez les archives annuelles ci-dessous.')}</p>`
 if(bring){$('reportsList').querySelector('a')?.focus({preventScroll:true});$('deskScroll').scrollTop=$('reportsList').offsetTop-56}
}
function exportBooks(){
 excelFile([['election_year','country','iso2','published','title','source'],...filteredBooks.map(d=>[d.year,d.k?nameOf(d.k):'',d.k,d.date,d.title,d.url])],'MEWC-reports.xlsx')
}
