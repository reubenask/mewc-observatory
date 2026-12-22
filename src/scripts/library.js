const mewcWeb='https://www.mewc.org/index.php/'
// Edition keys may include a year and sequence when a country has multiple reports.
// The archive remains the canonical index. Its original URLs also work in exports.
const migratedReports=@@json:src/data/reports.json@@
const reportCountry=key=>String(key).split('-')[0]
const editionKeys=Object.keys(migratedReports)
 .filter(key=>/^[A-Z]{2}(?:-\d{4}(?:-\d{2,})?)?$/.test(key)&&ids.includes(reportCountry(key)))
 .sort((a,b)=>migratedReports[b].published.localeCompare(migratedReports[a].published))
const editionIndex=new Map(editionKeys.map(key=>[migratedReports[key].url,key]))
const reportEditionList=()=>editionKeys.slice()
function reportKeyFor(d){
 const key=editionIndex.get(d.url)
 return key&&reportCountry(key)===d.k?key:''
}
function reportAnchor(key,label,cls){
 const suffix='?lang='+T('en','fr')+'&amp;year='+snapshotYear()
 return `<a class="${cls}" href="#report/${key}${suffix}" onclick="if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){event.preventDefault();openPage('report','${key}')}">${label}</a>`
}
function reportShelf(){
 const keys=reportEditionList()
 if(!keys.length)return ''
 const links=keys.slice(0,5).map(key=>reportAnchor(key,
  `${siteEsc(nameOf(reportCountry(key)))} <span>${siteEsc(migratedReports[key].date.slice(0,4))}</span>`,'editionLink'))
 return `<div class=reportShelf><span class=eyebrow>${T('Bilingual briefs','Fiches bilingues')}</span>${links.join('')}</div>`
}
function electionBrief(requested){
 const keys=reportEditionList()
 const key=keys.includes(requested)?requested:keys.includes('GH')?'GH':keys[0]
 if(!key)return `<div>${pageTitle(T('Election','Fiches'),T('briefs','électorales'))}${pageJump('archive',T('Browse the archive','Explorer les archives'),'')}</div>`
 const r=migratedReports[key],k=reportCountry(key)
 const local=obj=>siteEsc(obj?.[fr?'fr':'en']||'')
 const title=local(r.title),published=dated(r.published),poll=dated(r.date)
 const available=Number.isInteger(r.total)&&Number.isInteger(r.women)&&r.total>0&&r.women>=0&&r.women<=r.total
 const share=available?100*r.women/r.total:null
 const num=x=>x.toLocaleString(fr?'fr-FR':'en-GB')
 const menu=keys.map(id=>`<option value="${id}" ${key===id?'selected':''}>${local(migratedReports[id].title)}</option>`).join('')
 const count=available?T(`Women accounted for ${num(r.women)} of ${num(r.total)} parliamentary candidates.`,`Parmi les ${num(r.total)} candidats aux élections législatives, on comptait ${num(r.women)} femmes.`):''
 const link=/^https:\/\/[^\s]+$/i.test(r.url)?sourceList(r.url,T('Read the original report','Consulter le rapport original')):''
 const original=archiveData.reports.find(d=>d.url===r.url&&d.k===k)
 return `<article class=localReport>
  <div class=profileTop><div><div class=eyebrow>${T('Election brief','Fiche électorale')} · ${siteEsc(regionName(regionOf(k)))}</div>
  ${pageTitle(siteEsc(nameOf(k)),siteEsc(r.date.slice(0,4)))}</div>
  <label class=selectText>${T('Read another brief','Consulter une autre fiche')}<select onchange="openPage('report',this.value)">${menu}</select></label></div>
  <div class=briefMeta><span>${T('Election','Scrutin')} · <time datetime="${siteEsc(r.date)}">${poll}</time></span><span>${T('MEWC report published','Rapport du MEWC publié le')} <time datetime="${siteEsc(r.published)}">${published}</time></span></div>
  <div class=briefReading>
   ${available?`<div class=briefStatistic><span class=eyebrow>${T('Women among candidates','Part des candidates')}</span>
   <div class=bigFigure>${fmt(share)}</div><p>${count}</p>
   <div class=briefDots aria-hidden=true>${Array.from({length:100},(_,i)=>i<Math.round(share)?'<b></b>':'<i></i>').join('')}</div>
   <p class=caption>${T(`About ${Math.round(share)} in every 100 candidates were women.`,`Sur 100 candidatures, environ ${Math.round(share)} étaient féminines.`)}</p></div>`:''}
   <div class=briefCopy><h2>${title}</h2><p>${local(r.summary)}</p>
   ${local(r.note)?`<p>${local(r.note)}</p>`:''}
   ${local(r.caveat)?`<aside><span class=eyebrow>${T('Reading the figures','Lire les chiffres')}</span><p>${local(r.caveat)}</p></aside>`:''}</div>
  </div>
  <div class=briefSource><span class=eyebrow>Source</span>
   <p>Make Every Woman Count. <cite lang=en>${siteEsc(original?.title||r.title.en)}</cite>. ${published}.</p>${link} ${typeof citationButton==='function'?citationButton('',key):''}
   <span class=reportPrintURL>${siteEsc(r.url)}</span>
   <p class=caption>${T('This bilingual summary was prepared for the design preview.','Cette synthèse bilingue a été préparée pour la maquette.')}</p>
  </div>
  <div class=deskActions><button class="pill primary" onclick="window.print()">${T('Print or save as PDF','Imprimer ou enregistrer en PDF')}</button>
    ${pageJump('profile',T('Country profile','Fiche pays'),k)}${pageJump('archive',T('All election reports','Tous les rapports électoraux'),'')}</div>
 </article>`
}
function reportLink(d,profile=true){
 const key=reportKeyFor(d)
 if(key){
  const local=siteEsc(migratedReports[key].title[fr?'fr':'en'])
  return `<div class=reportItem><span class=rYear>${d.year}</span><div>${reportAnchor(key,local+' <span aria-hidden=true>→</span>','reportTitle')}<small><strong class=briefTag>${T('Bilingual brief','Fiche bilingue')}</strong> · MEWC · ${dated(d.date)} · ${regionName(regionOf(d.k))}</small></div>${profile?pageJump('profile',nameOf(d.k),d.k):''}</div>`
 }
 const title=d.title===d.title.toUpperCase()?d.title.toLowerCase().replace(/\b\p{L}/gu,s=>s.toUpperCase()):d.title
 return `<div class=reportItem><span class=rYear>${d.year}</span><div><a class=reportTitle lang=en target=_blank rel=noopener href="${siteEsc(d.url)}">${siteEsc(title)} <span>↗︎</span></a><small>MEWC · ${T('Published','Publié le')} ${dated(d.date)}${d.k?' · '+regionName(regionOf(d.k)):''}</small></div>${profile&&d.k?pageJump('profile',nameOf(d.k),d.k):''}</div>`
}
const filterKeys={bookQ:'q',bookC:'country',bookR:'region',bookY:'poll',bookT:'theme'}
let bookFilters={},bookPage=0
function archiveDefaults(arg,params){
 bookFilters={}
 for(const [id,key] of Object.entries(filterKeys)){
  const fallback=id==='bookC'&&ids.includes(arg)||id==='bookY'&&Object.hasOwn(archiveData.years,arg)?arg:''
  const value=params?.get(key)??fallback
  bookFilters[id]=id==='bookQ'?value.slice(0,140):value.slice(0,6)
 }
 bookPage=Math.max(0,(Number.parseInt(params?.get('page'),10)||1)-1)
}
function archiveParams(){
 return Object.entries(filterKeys).map(([id,key])=>bookFilters[id]?'&'+key+'='+encodeURIComponent(bookFilters[id]):'').join('')+(bookPage?'&page='+(bookPage+1):'')
}
function restoreFilters(){
 for(const id in filterKeys){
  const node=$(id)
  node.value=bookFilters[id]||''
  if(node.selectedIndex===-1)node.selectedIndex=0
 }
 updateArchive(bookPage)
}

let filteredBooks=[],bookIndex=0
function libraryView(r,arg){
 if(r==='brief')return briefView(arg)
 if(r==='report')return electionBrief(arg)
 if(r==='publications')return newsroomView(r)
 if(r==='resources')return `<div class=deskIntro>${pageTitle(T('Advocacy','Outils de'),T('toolkit','plaidoyer'))}<p>${T('Prepare a fact sheet for a community meeting or download a chart for your next briefing.','Préparez une fiche pour une réunion locale ou téléchargez un graphique pour votre prochain exposé.')}</p></div>
 <div class=countryFocus><div><h2>${T('Build a country brief','Créer une fiche pays')}</h2><div class=deskActions><label class=selectText>${T('Country','Pays')}<select id=briefCountry>${countryOptions(selected)}</select></label></div>
 <div class=deskActions><button class="pill primary" onclick="openPage('brief',$('briefCountry').value)">${T('Build a brief','Créer une fiche')} →</button>
 <button class=moreLink onclick="openPage('compare',$('briefCountry').value)">${T('Create a chart','Créer un graphique')} ↗︎</button></div></div>
 <div><h3>${T('Before you share a figure','Avant de partager un chiffre')}</h3><br><p>${T('State the date and chamber. Include the number of women, the number of filled seats and the source. Check that any comparison uses the same definition.','Indiquez la date, la chambre, le nombre de femmes, le nombre de sièges pourvus et la source. Utilisez la même définition pour toute comparaison.')}</p></div></div>
 ${softList([[T('Guides and handouts','Guides et fiches'),T('Browse MEWC’s collection of practical advocacy materials.','Consultez les supports pratiques de plaidoyer du MEWC.'),mewcWeb+'tools/advocacy-tools/handouts-a-guides-1'],[T('Resource library','Bibliothèque'),T('Find background reading on rights and political participation.','Trouvez des textes de référence sur les droits et la participation politique.'),mewcWeb+'tools/resources']])}`
 return `<div class=deskIntro>${pageTitle(T('Election','Archives'),T('archive','électorales'))}<p>${T('Search 16 years of MEWC election monitoring. Read bilingual briefs here or follow the ↗︎ links to MEWC’s original reports.','Explorez 16 ans de suivi électoral. Lisez les fiches bilingues ici ou suivez les liens ↗︎ vers les rapports originaux du MEWC.')}</p></div>
 ${reportShelf()}<div class=archiveShare>${typeof shareActions==='function'?shareActions():''}</div>
 <div class=findBar>
 <label>${T('Search reports','Recherche')}<input id=bookQ maxlength=140 type=search placeholder="${T('Title or country…','Titre ou pays…')}" oninput="updateArchive()"></label>
 <label>${T('Country','Pays')}<select id=bookC onchange="updateArchive()"><option value="">${T('All countries','Tous les pays')}</option>${countryOptions(arg)}</select></label>
 <label>${T('Region','Région')}<select id=bookR onchange="updateArchive()"><option value="">${T('All regions','Toutes les régions')}</option>${regionOptions()}</select></label>
 <label>${T('Election year','Année du scrutin')}<select id=bookY onchange="updateArchive()"><option value="">2011 – 2026</option>${Object.keys(archiveData.years).reverse().map(y=>`<option ${arg===y?'selected':''}>${y}</option>`).join('')}</select></label>
 <label>${T('Theme','Thème')}<select id=bookT onchange="updateArchive()"><option value="">${T('All themes','Tous les thèmes')}</option>${T(['Presidential','Parliamentary','General','Local','Overview','Referendum','Postponements','Bilingual briefs'],['Présidentielle','Législatives','Générales','Locales','Synthèses','Référendum','Reports de scrutin','Fiches bilingues']).map((t,i)=>`<option value="${i}">${t}</option>`).join('')}</select></label></div>
 <div class=bookMeta><span id=bookTotal aria-live=polite></span><button class=moreLink onclick="openPage('archive')">${T('Reset filters','Réinitialiser')} ↺</button><button class=moreLink id=bookExport onclick="exportBooks()">${T('Download index','Télécharger l’index')} · Excel ↓</button></div>
 <div id=reportsList></div>
 <div class=bookHead><h2>${T('Browse by year','Parcourir par année')}</h2></div>
 <div class=annualShelf>${Object.entries(archiveData.years).map(([y,url])=>`<a target=_blank rel=noopener href="${url}">${y} ↗︎</a>`).join('')}</div>`
}
function updateArchive(page=0){
 let q=siteNorm($('bookQ').value),c=$('bookC').value,r=$('bookR').value,y=$('bookY').value,t=$('bookT').value
 const rx=[/presiden|tripartite/,/parliar?m|legislat|senat|assembl|national conference|tripartite/,/general|tripartite/,/local|municipal|regional|tripartite/,/overview|review|year of independence/,/referendum/,/postponed|cancelled/]
 filteredBooks=archiveData.reports.filter(d=>{let k=d.k,title=siteNorm(d.title),edition=reportKeyFor(d)
 const names=edition?Object.values(migratedReports[edition].title):[]
 return (!q||siteNorm([d.title,...names,k?countries[k].en:'',k?countries[k].fr:'',k,d.year].join(' ')).includes(q))&&(!c||c===k)&&(!r||regionOf(k)===r)&&(!y||Number(y)===d.year)&&(t===''||(t==='7'?!!edition:rx[t]?.test(title)))})
 $('bookTotal').textContent=filteredBooks.length+' / '+archiveData.reports.length+T(' reports',' rapports')
 $('bookExport').disabled=!filteredBooks.length
 renderArchivePage(page)
}
function renderArchivePage(i,bring=false){
 let n=filteredBooks.length,max=Math.ceil(n/10)
 bookIndex=Math.max(0,Math.min(i,max-1))
 $('reportsList').innerHTML=n?filteredBooks.slice(bookIndex*10,bookIndex*10+10).map(d=>reportLink(d)).join('')+(max>1?`<div class=archiveSteps><button ${bookIndex===0?'disabled':''} onclick="renderArchivePage(bookIndex-1,true)">← ${T('Previous','Précédent')}</button>${bookIndex+1} / ${max}<button ${bookIndex+1===max?'disabled':''} onclick="renderArchivePage(bookIndex+1,true)">${T('Next','Suivant')} →</button></div>`:''):`<p>${T('No report matches these filters. Try a broader search or browse a full year below.','Aucun résultat. Élargissez votre recherche ou consultez les archives annuelles ci-dessous.')}</p>`
 if(routeNow==='archive'){
  bookPage=bookIndex
  for(const id in filterKeys)bookFilters[id]=$(id).value
  argNow=bookFilters.bookC||bookFilters.bookY||''
  syncRoute()
 }
 if(bring){$('reportsList').querySelector('a')?.focus({preventScroll:true});$('deskScroll').scrollTop=$('reportsList').offsetTop-56}
}
function exportBooks(){
 excelFile([['election_year','country','iso2','published','title','source'],...filteredBooks.map(d=>[d.year,d.k?nameOf(d.k):'',d.k,d.date,d.title,d.url])],'MEWC-reports.xlsx')
}
