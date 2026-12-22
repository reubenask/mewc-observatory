const geoSets={N:'DZ EG LY MA SD TN EH',W:'BJ BF CV CI GM GH GN GW LR ML MR NE NG SN SL TG',C:'AO BI CM CF TD CD CG GQ GA ST',E:'KM DJ ER ET KE MG RW SC SO SS TZ UG',S:'BW LS MW MU MZ NA ZA SZ ZM ZW'}
function regionOf(k){return Object.keys(geoSets).find(t=>geoSets[t].split(' ').includes(k))}
function regionName(c,language=fr?'fr':'en'){const T=(a,b)=>language==='fr'?b:a;return ({W:T('West Africa','Afrique de l’Ouest'),N:T('North Africa','Afrique du Nord'),E:T('East Africa','Afrique de l’Est'),S:T('Southern Africa','Afrique australe'),C:T('Central Africa','Afrique centrale')})[c]}
const siteEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const siteNorm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
function dotMark(){return '<svg class="dotsME" viewBox="0 0 26 22" aria-hidden="true"><circle cx="5" cy="13" r="3.2"/><circle cx="13" cy="8.5" r="3.5"/><circle cx="21" cy="13" r="3.2"/></svg>'}
const downMark='<svg viewBox="0 0 10 7" width="10" height="7" aria-hidden="true"><path d="M1 1L5 5L9 1" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
function navHint(i){return [T('About','Organisation'),T('Countries','Pays'),T('Research','Recherche'),T('Scorecards','Comparaisons'),T('Media','Médias'),T('Community','Communauté'),T('Observatory','Observatoire')][i]}
const deskGroups=()=>[
 [['about','About MEWC','À propos'],['work','Our work','Notre travail'],['partners','Partners','Partenaires'],['contact','Contact','Contact']],
 [['profiles','Country profiles','Fiches pays'],['profile','Country spotlight','Portrait du pays'],['timeline','Historical timeline','Chronologie']],
 [['archive','Election reports','Rapports électoraux'],['publications','Publications','Publications'],['resources','Advocacy toolkit','Outils de plaidoyer'],['brief','Build a brief','Créer une fiche']],
 [['observatory','Data Observatory','Observatoire'],['compare','Compare & chart','Comparer et visualiser'],['downloads','Open data','Données ouvertes'],['parity','Parity tracker','Suivi de la parité']],
 [['news','News & blog','Actualités et blog'],['audio','Podcasts & film','Podcasts et film'],['features','Girls & technology','Filles et technologie']],
 [['projects','Community projects','Projets locaux'],['mentor','Career circles','Mentorat'],['opportunities','Opportunities','Opportunités'],['network','Partnerships','Collaborations']]
]
const sectionName=i=>[T('About','Organisation'),T('Atlas','Atlas'),T('Research','Recherche'),T('Data','Données'),T('Stories','Récits'),T('Get involved','Participer')][i]
const mainLabels=()=>[T('Home','Accueil'),...titleButtons()]
let routeNow='',argNow='',flySlot=-1,flyTimer,lastFocus,mobileOpen=false,storyPosition=0
function inPage(){return !!routeNow}
function flyOpen(){return flySlot>=0||mobileOpen}
function pageGroup(r){if(r==='report')return 2;return deskGroups().findIndex(g=>g.some(i=>i[0]===r))}
function menuItems(i){
 const links=i===6?[deskGroups()[3][0],deskGroups()[1][0],deskGroups()[1][2],deskGroups()[2][0],deskGroups()[3][2],deskGroups()[3][3]]:deskGroups()[i]
 return links.map(([s,a,b])=>`<button onclick="openPage('${s}')">${T(a,b)}<span aria-hidden="true">↗︎</span></button>`).join('')
}
function renderMast(){
 clearTimeout(flyTimer)
 $('skipMain').textContent=T('Skip to main content','Aller au contenu principal')
 const mast=$('mast');flySlot=-1;mobileOpen=false;hoveredFly=false
 const labels=[...mainLabels(),T('Data','Données')],order=[0,1,2,3,6,4,5]
 mast.innerHTML=`<button class=brand aria-label="Make Every Woman Count" onclick="goScene(-1)">${logo}<span>Make Every<br>Woman<br>Count</span></button>
 <nav id=topTabs aria-label="${T('Chapters','Chapitres')}">${order.map(i=>`<div data-pos=${i} class="splitTab ${i===6?'extraData':''}"  onpointerenter="hoverTab(event,${i})" onpointerleave="leaveTab(event)"><button class=chapter onclick="${i===6?"openPage('observatory')":'goScene('+(i-1)+')'}">${i===5?'<span class="wideJoin">'+labels[i]+'</span><span class="shortJoin">'+T('Join','Agir')+'</span>':labels[i]}</button><button class=chev id=chev${i} aria-label="${labels[i]} · ${navHint(i)} · Menu" aria-expanded="false" aria-controls=fly${i} onclick="swapFly(${i})">${downMark}</button>
 <div class="flyout ${i>=4?'atEnd':''}" id=fly${i} hidden><div>${navHint(i)}</div>${menuItems(i)}${i===0?settingsAccess():''}</div></div>`).join('')}</nav>
 <div class=tools><button type=button id=globalSearch aria-label="${T('Search MEWC','Rechercher sur MEWC')}" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k /" onclick="catalog.open()">${loop}</button><div class=line><button lang=en aria-label="English" aria-pressed="${!fr}" onclick="siteLang(false)">EN</button><i></i><button lang=fr aria-label="Français" aria-pressed="${fr}" onclick="siteLang(true)">FR</button></div>
 <button class="pill askTop" aria-label="${T('Ask MEWC','Interroger MEWC')}" onclick="startAsk()">${dotMark()} ${T('Ask MEWC','Question')}</button>
 <button class=menuKey id=menuKey aria-expanded=false aria-controls=mobileNav aria-label="Menu" onclick="toggleMobile()"><svg width=24 height=20 viewBox="0 0 24 20" stroke="currentColor" stroke-width="1.45" aria-hidden="true"><path d="M2 4h20M2 10h20M2 16h20"/></svg></button></div>
 <div hidden id=mobileNav><div class=mobHead>${T('Explore MEWC','Explorer MEWC')}<button aria-label="${T('Close','Fermer')}" onclick="closeMenus(true)">×</button></div><div class=quickTools><button onclick="openPage('observatory')">${T('Data Observatory','Observatoire')} ↗︎</button>${settingsAccess()}</div>${order.map(i=>`<details name=mobile-chapter><summary>${labels[i]}<small>${navHint(i)}</small>${downMark}</summary>${i===6?'':`<button onclick="goScene(${i-1})">${T('Go to chapter','Voir le chapitre')} ↗︎</button>`}${menuItems(i)}</details>`).join('')}</div>`
 syncMast()
}
function settingsAccess(){return `<button onclick="preferences()">${T('Display & data','Affichage et données')} <span aria-hidden="true">↗︎</span></button>`}
function syncMast(){
 let i=['observatory','downloads'].includes(routeNow)?6:routeNow?pageGroup(routeNow):active+1
 document.querySelectorAll('#topTabs .chapter').forEach((el,j)=>el.setAttribute('aria-current',String(Number(el.parentNode.dataset.pos)===i)))
}
function closeMenus(focus=false){
 clearTimeout(flyTimer)
 hoveredFly=false
 if(flySlot>=0){let trig=$('chev'+flySlot);$('fly'+flySlot).hidden=true;trig.setAttribute('aria-expanded','false');if(focus)trig.focus();flySlot=-1}
 if(mobileOpen){$('mobileNav').hidden=true;$('menuKey').setAttribute('aria-expanded','false');mobileOpen=false;if(focus)$('menuKey').focus()}
}
let hoveredFly=false
// Pointer movement may dismiss a preview, but never a click or keyboard selection.
function menuPinned(){return mobileOpen||(flySlot>=0&&!hoveredFly)}
function showFly(i,hover=false){
 if(hover&&menuPinned())return
 if(flySlot===i){clearTimeout(flyTimer);hoveredFly=hover;return}
 closeMenus();hoveredFly=hover;flySlot=i;$('fly'+i).hidden=false;$('chev'+i).setAttribute('aria-expanded','true')
}
function hoverTab(ev,i){
 if(ev.pointerType!=='mouse'||menuPinned()||!$('chev'+i).offsetWidth)return
 clearTimeout(flyTimer)
 if(flySlot===i)return
 flyTimer=setTimeout(()=>{if(!document.querySelector('dialog[open]')&&$('chev'+i).offsetWidth)showFly(i,true)},210)
}
function leaveTab(ev){
 if(ev.pointerType!=='mouse')return
 clearTimeout(flyTimer)
 if(hoveredFly)flyTimer=setTimeout(()=>{if(hoveredFly)closeMenus()},220)
}
function swapFly(i){flySlot===i&&!hoveredFly?closeMenus():showFly(i)}
function toggleMobile(){
 if(mobileOpen){closeMenus(true);return}
 closeMenus();mobileOpen=true;$('mobileNav').hidden=false;$('mobileNav').scrollTop=0;$('menuKey').setAttribute('aria-expanded','true')
}
function startAsk(){closeMenus();ask()}
function storyTitle(){return T('Make Every Woman Count · Africa in Session','Chaque femme compte · L’Afrique en séance · MEWC')}
function siteLang(lang){
 closeMenus()
 if(fr===lang)return
 let stash={}
 for(let k of ['directoryQ','directoryR','odYear','odDRegion','odDCountry','odHas','odArea'])if($(k))stash[k]=$(k).type==='checkbox'?$(k).checked:$(k).value
 fr=lang;content()
 if(routeNow){renderDesk();syncRoute()}
 else document.title=storyTitle()
 for(let [k,x] of Object.entries(stash)){let el=$(k);if(!el)continue;if(el.type==='checkbox')el.checked=x;else el.value=x;el.dispatchEvent(new Event(el.tagName==='SELECT'||el.type==='checkbox'?'change':'input'))}
}
function goScene(n,k){
 closeMenus()
 if(inPage())hideDesk(false)
 if(k&&ids.includes(k)){choose(k);return}
 jump(n)
}
function hideDesk(focus=true,save=true){
 closeMenus()
 routeNow=argNow=''
 $('desk').hidden=true;document.body.classList.remove('reading')
 $('stage').classList.remove('reading')
 for(let i of ['intro','art','text'])$(i).removeAttribute('inert')
 $('pageContent').replaceChildren()
 if(save&&location.hash){try{history.replaceState(null,'',location.href.split('#')[0])}catch{location.hash=''}}
 document.title=storyTitle()
 scrollTo(0,Math.round(storyPosition*limit()))
 buildSeats();paint();syncMast();resetEyes()
 if(focus)(lastFocus?.isConnected&&!lastFocus.closest('[hidden]')?lastFocus:document.querySelector('.chapter[aria-current=true]'))?.focus({preventScroll:true})
}
function openPage(r,arg='',push=true){
 if(pageGroup(r)<0)return
 if(!routeNow){
   lastFocus=document.activeElement
   storyPosition=anim?(active+1)/5:clamp(scrollY/limit())
 }
 closeMenus()
 if($('modal').open)$('modal').close()
 cancelAnimationFrame(anim);anim=0
 resetEyes()
 if(['compare','parity'].includes(r)&&push)obs.prepare(arg)
 if(r==='archive'&&push)archiveDefaults(arg)
 if(r==='brief'&&push)MEBrief.prepare(arg)
 routeNow=r;argNow=r==='report'?(/^[A-Z]{2}(?:-\d{4}(?:-\d{2,})?)?$/.test(arg)&&Object.hasOwn(migratedReports,arg)?arg:'GH'):ids.includes(arg)||/^(201[1-9]|202[0-6])$/.test(arg)?arg:''
 let hash=pageHash()
 if(push&&location.hash!==hash){try{history.pushState(null,'',hash)}catch{location.hash=hash}}
 document.body.classList.add('reading');$('stage').classList.add('reading');$('desk').hidden=false
 renderDesk()
}
function renderDesk(){
 let group=pageGroup(routeNow),tabs=deskGroups()[group],idx=tabs.findIndex(t=>t[0]===(routeNow==='report'?'archive':routeNow))
 let top=sectionName(group),title=T(tabs[idx][1],tabs[idx][2])
 document.title=title+' · MEWC'
 $('deskTabs').innerHTML=`<div class=tabWrap><button class=exitPage aria-label="${T('Back to story','Retour au récit')}" onclick="hideDesk()">← <span>${T('Back to story','Retour au récit')}</span></button><div class=deskLinks>${tabs.map(([r,en,fn])=>`<button aria-current="${r===routeNow}" onclick="openPage('${r}','${ids.includes(argNow)?argNow:''}')">${T(en,fn)}</button>`).join('')}</div></div>`
 $('pageContent').innerHTML=group===3?dataView(routeNow,argNow||undefined):group===1?profileView(routeNow,argNow):group===2?libraryView(routeNow,argNow):mediaView(routeNow,argNow)
 $('deskEnd').innerHTML=`<div><span>MEWC &nbsp; / &nbsp; ${top}</span> <span>© 2026 Reuben Seyram Komla Agbozo</span> ${settingsAccess()} <button onclick="policyNotes()">${T('Privacy & accessibility','Confidentialité et accessibilité')}</button> <button onclick="info()">${T('Data notes','Notes sur les données')} ↗︎</button></div><button onclick="$('deskScroll').scrollTop=0">↑ ${T('Back to top','Haut de page')}</button>`
 if(routeNow==='archive')restoreFilters()
 if(routeNow==='profiles')updateDirectory()
 if(routeNow==='observatory'&&$('odArea').value)obs.setRegion($('odArea').value)
 $('deskScroll').scrollTop=0
 revealDeskTab()
 $('pageContent').focus({preventScroll:true})
 syncMast()
}
function revealDeskTab(){
 const tab=document.querySelector('#deskTabs [aria-current=true]')
 if(!tab)return
 const rail=tab.parentElement
 // offsetLeft is relative to the scrollable rail. Keep the active tab
 // fully readable after a tablet rotates or its split view changes size.
 if(tab.offsetLeft<rail.scrollLeft)rail.scrollLeft=tab.offsetLeft
 else if(tab.offsetLeft+tab.offsetWidth>rail.scrollLeft+rail.clientWidth)
   rail.scrollLeft=tab.offsetLeft+tab.offsetWidth-rail.clientWidth
}
function bootDesk(){
 const readHash=()=>{
   let [path,query]=location.hash.slice(1).split('?'),[r,k]=path.split('/')
   if(pageGroup(r)>=0){
     const params=new URLSearchParams(query)
     let year=params.get('year')||latestYear
     if(snapshotKeys.includes(year)&&year!==activeYear){activeYear=year;buildSeats();content()}
     if(params.has('lang')&&fr!==(params.get('lang')==='fr')){fr=params.get('lang')==='fr';content()}
     if(['compare','parity'].includes(r))obs.restore(k,params)
     if(r==='observatory')obs.restoreDashboard?.(params)
     if(r==='archive')archiveDefaults(k,params)
     if(r==='brief')MEBrief.restore(k,params)
     openPage(r,k,false)
   }else if(routeNow)hideDesk(false,false)
 }
 addEventListener('hashchange',readHash)
 addEventListener('pointerdown',e=>{
   if(flySlot>=0){if(e.target.closest('.splitTab')!==$('fly'+flySlot).parentElement)closeMenus()}
   else if(!e.target.closest('#mast'))closeMenus()
 })
 addEventListener('focusin',e=>{if(!e.target.closest('#mast'))closeMenus();else if(flySlot>=0&&!$('fly'+flySlot).parentElement.contains(e.target))closeMenus()})
 addEventListener('keydown',e=>{
   if(document.querySelector('dialog[open]'))return
   if(e.key==='Escape'){if(flyOpen())closeMenus(true);else if(routeNow)hideDesk()}
   if(e.key==='ArrowDown'&&e.target.closest('.splitTab')){e.preventDefault();let i=Number(e.target.closest('.splitTab').dataset.pos);if(!$('chev'+i).offsetWidth)return;showFly(i);$('fly'+i).querySelector('button').focus()}
   if(e.key==='Tab')clearTimeout(flyTimer)
 })
 readHash()
}
function countryOptions(k=''){return ids.slice().sort((a,b)=>nameOf(a).localeCompare(nameOf(b),fr?'fr':'en')).map(j=>`<option value="${j}" ${k===j?'selected':''}>${nameOf(j)}</option>`).join('')}
function regionOptions(){return Object.keys(geoSets).map(k=>`<option value="${k}">${regionName(k)}</option>`).join('')}
function pageTitle(a,b){return `<h1 class=pageTitle>${a} <em>${b}</em></h1>`}
function pageJump(r,label,k=''){return `<button class=moreLink onclick="openPage('${r}','${k}')">${label} <span>↗︎</span></button>`}
function dated(iso){return iso?new Date(iso+'T12:00:00Z').toLocaleDateString(fr?'fr-FR':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):''}
function sourceList(url,label){return `<a class=moreLink href="${siteEsc(url)}" target=_blank rel=noopener>${siteEsc(label)} ↗︎</a>`}

