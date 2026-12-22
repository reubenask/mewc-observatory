const catalog=(()=>{
 let entries=[],cap=14
 const groups=()=>({country:T('Countries','Pays'),report:T('Election reports','Rapports électoraux'),library:T('Media & research','Médias et recherche'),data:T('Data & tools','Données et outils'),page:T('Other pages','Autres pages')})
 const themeLabels=[
  [/presiden|tripartite/,'presidential présidentielle'],[/parliar?m|legislat|assembl|senat|tripartite/,'parliamentary législatives parlement'],[/local|municipal/,'local locales'],[/general|tripartite/,'general générales'],[/referend/,'referendum référendum']
 ]
 function index(){
  entries=[]
  const add=(group,title,sub,keywords,target)=>{
   entries.push({group,title,sub,target,haystack:siteNorm([title,sub,keywords].join(' ')),heading:siteNorm(title)})
  }
  for(const k of ids){
   let tags=[countries[k].en,countries[k].fr,regionName(regionOf(k),'en'),regionName(regionOf(k),'fr'),k].join(' ')
   add('country',nameOf(k),`${regionName(regionOf(k))} · ${date()} · ${value(k)?pct(k):T('No count','Sans données')}`,tags,['profile',k])
  }
  for(const [i,links] of deskGroups().entries())for(const [route,en,fn] of links){
   let extra=({downloads:'csv xlsx excel json datasets télécharger fichiers',archive:'2011 2026 archive elections élections',parity:'gender 50 30 women women in parliament parité femmes parlement',brief:'pdf print whatsapp advocacy plaidoyer',compare:'countries regions comparer pays région',observatory:'map carte atlas statistics chiffres'})[route]||''
   add(i===3||['brief','archive','timeline'].includes(route)?'data':'page',T(en,fn),sectionName(i),en+' '+fn+' '+extra,[route])
  }
  const mediaByURL=new Map()
  if(typeof newsIndex==='function')for(const a of newsIndex()){
   if(!/^https:\/\//.test(a.url))continue
   mediaByURL.set(a.url,[a.title,a.summary,a.kind,a.publisher,a.date].join(' '))
   add('library',a.title,[a.kind,a.publisher,a.date].filter(Boolean).join(' · '),a.summary,a.url)
  }
  const reportURLs=new Set(archiveData.reports.map(r=>r.url))
  for(const e of entries)if(e.group==='library'&&reportURLs.has(e.target))e.alsoReport=true
  for(const d of archiveData.reports){
   const key=reportKeyFor(d),r=key?migratedReports[key]:null
   const place=d.k&&countries[d.k],localized=place?[place.en,place.fr,regionName(regionOf(d.k),'fr'),regionName(regionOf(d.k),'en')]:[]
   const theme=themeLabels.filter(([pattern])=>pattern.test(siteNorm(d.title))).map(pair=>pair[1])
   const words=[d.title,mediaByURL.get(d.url),...localized,...theme,'election élections MEWC',d.year, ...(r?[r.title.fr,r.summary.en,r.summary.fr]:[])]
   add('report',r?r.title[fr?'fr':'en']:d.title,[d.year,place?nameOf(d.k):'',r?T('Bilingual brief','Fiche bilingue'):T('Original report','Rapport original')].filter(Boolean).join(' · '),words.join(' '),r?['report',key]:d.url)
  }
 }
 function update(reset=true){
  const q=siteNorm($('lookup').value),terms=q.split(' '),tag=$('lookupGroup').value
  if(reset)cap=14
  const names=groups()
  const filtered=entries.filter(e=>(tag?e.group===tag:!e.alsoReport)&&terms.every(word=>e.haystack.includes(word)))
  if(!q&&!tag){
   const top=['observatory','parity','compare','archive','downloads','brief','news','audio','publications']
   filtered.splice(0,filtered.length,...top.map(x=>entries.find(e=>Array.isArray(e.target)&&e.target[0]===x)).filter(Boolean))
  }else if(q){
   const rank=e=>(e.group==='report'&&Array.isArray(e.target)?3:0)+(e.heading===q?15:0)+(e.heading.startsWith(q)?5:0)+terms.filter(s=>e.heading.includes(s)).length+(e.group==='country'?1:0)
   filtered.sort((a,b)=>rank(b)-rank(a))
  }
  $('lookupCount').textContent=(!tag&&!q)?T('Popular destinations','Accès rapides'):filtered.length+T(' results',' résultats')
  const cards=filtered.slice(0,cap).map(e=>{
   let content=`<span><small>${siteEsc(names[e.group])} · ${siteEsc(e.sub)}</small><strong>${siteEsc(e.title)}</strong></span>`
   return Array.isArray(e.target)?`<button type="button" class="resultItem" data-ref="${entries.indexOf(e)}">${content}<span aria-hidden=true>→</span></button>`:`<a class="resultItem" target="_blank" rel="noopener noreferrer" href="${siteEsc(e.target)}">${content}<span aria-hidden=true>↗︎</span></a>`
  })
  $('lookupList').innerHTML=(cards.join('')||`<p>${T('No matches. Try a country, topic or year.','Aucun résultat. Essayez un pays, un thème ou une année.')}</p>`)+(filtered.length>cap?`<button id="lookupMore" class="moreLink">${T('More results','Plus de résultats')} ↓</button>`:'')
  if($('lookupMore'))$('lookupMore').onclick=()=>{const next=cap;cap+=20;update(false);$('lookupList').children[next]?.focus()}
  if(reset)$('lookupList').scrollTop=0
 }
 function open(){
  closeMenus()
  const dialog=$('finder')
  dialog.innerHTML=`<div class="lookupBar"><h2 id="searchTitle">${T('Search MEWC','Rechercher sur MEWC')}</h2><button class="close" aria-label="${T('Close','Fermer')}" onclick="$('finder').close()">×</button></div>
    <div class="lookupFields"><label>${loop}<input id="lookup" type="search" aria-label="${T('Search by keyword','Recherche par mot-clé')}" maxlength="140" autocomplete="off" placeholder="${T('Country, report, year…','Pays, rapport, année…')}"></label>
    <select id="lookupGroup" aria-label="${T('Filter results','Filtrer les résultats')}"><option value="">${T('All sections','Toutes les rubriques')}</option>${Object.entries(groups()).map(([key,t])=>`<option value="${key}">${t}</option>`).join('')}</select></div>
    <div class="lookupMeta"><span role="status" id="lookupCount"></span><button onclick="$('finder').close();preferences()">${T('Display & data','Affichage et données')} ↗︎</button></div>
    <div id="lookupList"></div>`
  index();update()
  $('lookup').oninput=()=>update()
  $('lookupGroup').onchange=()=>update()
  $('lookupList').onclick=e=>{
    const card=e.target.closest('button[data-ref]')
    if(!card)return
    const [route,k]=entries[Number(card.dataset.ref)].target
    dialog.close()
    openPage(route,k)
  }
  dialog.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();return}
   if(e.isComposing||e.target===$('lookupGroup'))return
   if(e.key==='Enter'&&e.target===$('lookup')){e.preventDefault();$('lookupList').querySelector('.resultItem')?.click();return}
   if(!['ArrowDown','ArrowUp'].includes(e.key))return
   const controls=[$('lookup'),...$('lookupList').querySelectorAll('button,a')]
   let i=controls.indexOf(e.target)
   if(i<0)return
   e.preventDefault()
   controls[Math.max(0,Math.min(controls.length-1,i+(e.key==='ArrowDown'?1:-1)))].focus()
  }
  dialog.showModal()
  $('lookup').focus()
 }
 return {open}
})()
addEventListener('keydown',event=>{
 if(document.querySelector('dialog[open]')||event.defaultPrevented||event.isComposing)return
 if(event.target.closest('input,textarea,select,[contenteditable]'))return
 if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'||event.key==='/'&&!event.altKey&&!event.ctrlKey&&!event.metaKey){
   event.preventDefault();catalog.open()
 }
})
