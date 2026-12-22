const obs = (()=>{
 const reg=['N','W','C','E','S']
 const alphabetical=(a,b)=>nameOf(a).localeCompare(nameOf(b),fr?'fr':'en')
 const ranked=(a,b)=>(percentage(b)??-1)-(percentage(a)??-1)||alphabetical(a,b)
 const group=r=>ids.filter(k=>!r||regionOf(k)===r)
 const total=keys=>{
   const present=keys.filter(value)
   const [n,w]=present.reduce(([a,b],k)=>[a+value(k)[0],b+value(k)[1]],[0,0])
   return {n,w,p:n?100*w/n:null,label:n?fmt(100*w/n):'—',seen:present.length,size:keys.length}
 }
 const num=x=>x.toLocaleString(fr?'fr-FR':'en-GB')
 const title=(first,last)=>`<h1 class="pageTitle">${first} <em>${last}</em></h1>`
 const indicator=()=>T('Women in parliament','Femmes au parlement')
 const textLink=(url,name)=>`<a href="${url}" target="_blank" rel="noopener">${name} ↗︎</a>`
 const notes=()=>`<div class="od-source">${textLink(snapshot().source,'IPU Parline')} &nbsp; · &nbsp; ${date()} &nbsp; · &nbsp; ${type()}<p>${T('Shares are calculated from filled seats and rounded to one decimal. Regional totals pool the available seats. Missing countries are excluded. Namibia’s December 2024 count is provisional.','Les parts sont arrondies à une décimale. Les résultats régionaux regroupent les sièges pourvus dans les pays disposant de données. Le décompte namibien de décembre 2024 est provisoire.')}</p></div>`
 const countryOpts=(ks,v,exclude='')=>ks.slice().sort(alphabetical).map(k=>`<option value="${k}" ${k===v?'selected':''} ${k===exclude?'disabled':''}>${nameOf(k)}</option>`).join('')
 const regs=(v,exclude='')=>reg.map(r=>`<option value="${r}" ${r===v?'selected':''} ${r===exclude?'disabled':''}>${regionName(r)}</option>`).join('')
 const filterRegions=v=>`<option value="">${T('All regions','Toutes les régions')}</option>${regs(v)}`
 const downloadIcon='<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="1.55"><path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4"/></svg>'
 const print=()=>`<button class="od-action" onclick="window.print()">${T('Print / PDF','Imprimer / PDF')}</button>`
 const more=()=>`<button class="od-action" onclick="openPage('downloads')">${downloadIcon} ${T('Open data','Données ouvertes')}</button>`
 const askRank=()=>`<button class="od-action od-chat" onclick="obs.askSheet()">${T('Ask MEWC','Interroger MEWC')} ↗︎</button>`
 const colors=['#733857','#a9444b','#d86749','#f39853','#ffcc78','#fff1b4']
 const tint=k=>!value(k)?'url(#od-missing)':colors[Math.min(5,Math.floor(percentage(k)/10))]
 let area='',pin='GH',all=false,story=''
 const previousYear=()=>snapshotKeys[snapshotKeys.indexOf(activeYear)+1]
 // Only compare countries observed on both dates. Region membership may vary
 // by observation, so the matched subset is explicit in every regional change.
 function changeSince(k){
   const y=previousYear()
   if(!y)return null
   const prior=surveyYears[y].counts
   const joint=(reg.includes(k)?group(k):[k]).filter(c=>value(c)&&prior[c])
   if(!joint.length)return null
   const now=total(joint)
   const [n,w]=joint.reduce(([a,b],c)=>[a+prior[c][0],b+prior[c][1]],[0,0])
   return {delta:100*(now.w*n-now.n*w)/(now.n*n),previous:100*w/n,current:now.p,seen:joint.length}
 }
 // Keep small movements visible even if both shares round to the same tenth.
 const changeDigits=d=>!d||Math.abs(d)>=.1?1:Math.abs(d)>=.01?2:3
 const changeShare=(p,d)=>p.toFixed(changeDigits(d)).replace('.',fr?',':'.')+(fr?' %':'%')
 function points(d){
   const digits=changeDigits(d)
   const sign=digits===3?(d>0?'↑ ':'↓ '):d>0?'+':d<0?'−':''
   return sign+(digits===3?'<0.01':Math.abs(d).toFixed(digits)).replace('.',fr?',':'.')+' '+T('pp','pts')
 }
 const filters=()=>[
   ['',T('All countries','Tous les pays')],
   ['rising',T('Rising share','Part en hausse')],
   ['falling',T('Falling share','Part en baisse')],
   ['steady',T('Unchanged','Part stable')],
   ['below30',T('Below 30%','Moins de 30 %')],
   ['30',T('At least 30%','Au moins 30 %')],
   ['40',T('At least 40%','Au moins 40 %')],
   ['parity',T('Parity or above · 50%+','Parité ou plus · 50 % et plus')],
   ['missing',T('Missing data','Données manquantes')]
 ]
 const trendFilter=()=>['rising','falling','steady'].includes(story)
 function includePlace(k){
   if(area&&regionOf(k)!==area)return false
   if(!story)return true
   if(story==='missing')return !value(k)
   if(!value(k))return false
   if(trendFilter()){
     const d=changeSince(k)
     return d!==null&&Math.sign(d.delta)===({rising:1,falling:-1,steady:0})[story]
   }
   const [n,w]=value(k)
   return story==='below30'?10*w<3*n:100*w>=(story==='parity'?50:Number(story))*n
 }
 const matches=()=>group(area).filter(includePlace).sort(ranked)
 function dashboardParams(){
   return (area?'&region='+area:'')+(story?'&filter='+story:'')+(all?'&expanded=1':'')
 }
 function restoreDashboard(q){
   area=reg.includes(q.get('region'))?q.get('region'):''
   story=filters().some(([s])=>s===q.get('filter'))?q.get('filter'):''
   all=q.get('expanded')==='1'
 }
 function anchorPin(k){
   pin=k&&ids.includes(k)&&includePlace(k)?k:matches()[0]
 }
 function filterBar(){
   return `<div class="od-filterbar">
    <label>${T('Region','Région')}<select id="odArea" onchange="obs.setRegion(this.value)">${filterRegions(area)}</select></label>
    <label>${T('Representation','Représentation')}<select id="odStory" onchange="obs.setStory(this.value)">${filters().map(([s,label])=>`<option value="${s}" ${s===story?'selected':''}>${label}</option>`).join('')}</select></label>
   </div>`
 }
 function mapChooser(){
   const list=matches()
   if(!list.length)return ''
   return `<div class="od-locate"><select id="odPlace" aria-label="${T('Locate a country on the map','Situer un pays sur la carte')}" onchange="obs.locate(this.value)">${list.sort(alphabetical).map(k=>`<option value="${k}" ${k===pin?'selected':''}>${nameOf(k)} · ${value(k)?pct(k):T('No data','Sans données')}</option>`).join('')}</select><button class="od-action" onclick="openPage('profile',$('odPlace').value)">${T('Profile','Profil')} ↗︎</button></div>`
 }
 function locate(k){
   anchorPin(k)
   hover()
 }
 function askSheet(){
   const c=$('odDCountry')?.value, r=$('odDRegion')?.value||$('odArea')?.value
   const yr=$('odYear')?$('odYear').value:activeYear
   if(!yr&&c){ask(T('Show trends for ','Tendances pour ')+nameOf(c));return}
   if(!yr){ask();return}
   if(c){ask(nameOf(c)+' · '+indicator()+' · '+yr+'?');return}
   ask(T('Which country has the highest share of women in parliament','Quel pays a la plus forte proportion de femmes au parlement')+(r?' · '+regionName(r):'')+' · '+yr+'?')
 }
 function mapPreview(k){
   if(!k)return ''
   let [x,y]=countries[k].xy
   let right=x<425
   const dx=right?76:-76,dy=y<280?90:-90
   const tx=Math.max(3,Math.min(545,x+dx+(right?0:-320)))
   let label=nameOf(k)+'  ·  '+pct(k)
   return `<g pointer-events="none"><path d="M${x},${y}l${dx},${dy}" stroke="#fff3dd" stroke-width="2.3"/><circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#211718" stroke-width="4"/><rect x="${tx}" y="${y+dy-28}" width="320" height="56" rx="7" fill="#1b1313" stroke="#ffeecc" stroke-opacity=".55"/><text x="${tx+160}" y="${y+dy+10}" text-anchor="middle" fill="#ffdfab" font-size="${Math.min(28,570/label.length)}" font-family="Arial">${label}</text></g>`
 }
 function map(){
   const islands=['CV','ST','KM','SC','MU']
   const shapes=ids.map(k=>`<path fill-rule="evenodd" d="${countries[k].d}" data-od="${k}" class="${includePlace(k)?'':'od-fade'}" fill="${tint(k)}"/>`).join('')+islands.map(k=>`<circle data-od="${k}" class="${includePlace(k)?'':'od-fade'}" cx="${countries[k].xy[0]}" cy="${countries[k].xy[1]}" r="10" fill="${tint(k)}" stroke="#ffe2ad"/>`).join('')
   return `<div class="od-map">
   <svg viewBox="-12 -7 894 844" id="odAtlas" aria-hidden="true" onpointerover="obs.hover(event)" onpointerleave="obs.hover()" onclick="obs.visit(event)">
    <defs>
      <pattern id="od-missing" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="12" height="12" fill="#403742"/><path d="M3 0V12" stroke="#9d8c90" stroke-width="3"/></pattern>
      <pattern id="od-graticule" width="102" height="102" patternUnits="userSpaceOnUse"><path d="M 0 102 V0 H102" fill="none" stroke="#f4bf8d" stroke-opacity=".14"/><path d="M95 0H109 M0 95V109" stroke="#ffdcbd" stroke-opacity=".35" stroke-width="2"/></pattern>
    </defs>
    <rect x="-8" width="886" height="830" fill="url(#od-graticule)"/>
    <path d="M0 422H870" stroke="#f3d39d" stroke-width="1.4" stroke-opacity=".4" stroke-dasharray="6 8"/>
    <text x="17" y="410" fill="#c6a995" font-size="19" letter-spacing="3">0°</text>
    <g stroke="#21151b" stroke-linejoin="round" stroke-width="2.5">${shapes}</g>
    <g id="odPin" pointer-events="none">${mapPreview(pin)}</g>
   </svg>
   <div class="od-key" aria-hidden="true">${colors.map((c,i)=>`<span style="--sw:${c}">${i===0?'&lt;10':i===5?'≥50':i*10+'–&lt;'+(i+1)*10}%</span>`).join('')}<span class="od-na">${T('No data','N/D')}</span></div>
   <div id="odLocate">${mapChooser()}</div></div>`
 }
 function visit(e){const k=e.target.dataset.od;if(k&&includePlace(k))openPage('profile',k)}
 function hover(e){
   const k=e?.target.dataset.od
   $('odPin').innerHTML=mapPreview(k&&includePlace(k)?k:pin)
 }
 function summary(){
   const m=total(matches())
   const prev=previousYear()
   const why=trendFilter()?`<span class="od-context">${prev?T('Share compared with ','Part comparée au ')+textLink(surveyYears[prev].source,snapshotLabel(prev))+T('. Only countries observed on both dates are included.','. Seuls les pays présents aux deux dates sont inclus.'):T('No earlier observation is available. Choose a later date.','Aucun relevé antérieur disponible. Choisissez une date plus récente.')}</span>`:''
   if(!m.size)return why+`<p class="od-nohits">${T('No countries match these filters.','Aucun pays ne correspond à ces critères.')}</p>`
   if(!m.n)return `<div class="od-number">${m.size}</div><p>${T('Countries without confirmed counts on this date. A missing value does not mean zero.','Pays sans effectifs confirmés à cette date. Une donnée manquante ne vaut pas zéro.')}</p>`
   return why+`<div class="od-number">${m.label}</div><p>${T(`Women held <b>${num(m.w)} of ${num(m.n)}</b> filled seats in lower or single chambers.`,`Les femmes occupaient <b>${num(m.w)} des ${num(m.n)}</b> sièges pourvus dans les chambres basses ou uniques.`)} <span class="od-coverage">${T('Countries covered','Pays couverts')} · ${m.seen} / ${m.size}</span></p>`
 }
 function ranks(){
   const ks=matches()
   if(!ks.length)return ''
   return `<div class="od-list">${ks.slice(0,all?ks.length:10).map((k,i)=>{
     const delta=trendFilter()?`<small>${siteEsc(points(changeSince(k).delta))}</small>`:''
     return `<button class="od-rank" onclick="openPage('profile','${k}')"><span>${value(k)?String(i+1).padStart(2,'0'):'—'}</span><strong>${nameOf(k)}${delta}</strong><span class="od-bar"><i style="width:${percentage(k)||0}%;background:${tint(k)}"></i></span><span class="od-num">${value(k)?value(k)[1]+' / '+value(k)[0]:'—'}</span><b>${pct(k)}</b><span>↗︎</span></button>`
   }).join('')}</div>${ks.length>10?`<button class="od-action" aria-expanded="${all}" onclick="obs.expand()">${all?T('Show fewer','Afficher moins'):T('Show all '+ks.length+' countries','Afficher les '+ks.length+' pays')}</button>`:''}`
 }
 function expand(){all=!all;$('odRanks').innerHTML=ranks();$('odRanks').querySelector('.od-action')?.focus({preventScroll:true});syncRoute()}
 function refreshDashboard(){
   anchorPin(pin)
   $('odSummary').innerHTML=summary()
   $('odRanks').innerHTML=ranks()
   $('odLocate').innerHTML=mapChooser()
   $('odAtlas').querySelectorAll('[data-od]').forEach(el=>el.classList.toggle('od-fade',!includePlace(el.dataset.od)))
   const empty=!pin
   $('odGoCompare').disabled=empty
   $('odGoParity').disabled=empty
   $('odByline').hidden=empty
   $('odAsk').hidden=!!story
   $('odContext').hidden=!trendFilter()
   hover()
   syncRoute()
 }
 function setStory(s){
   if(!filters().some(([v])=>v===s))return
   if(story!==s)all=false
   story=s
   refreshDashboard()
 }
 function setRegion(r){
   if(r&&!reg.includes(r))return
   if(area!==r)all=false
   area=r
   refreshDashboard()
 }
 function dashboard(k){
   anchorPin(ids.includes(k)?k:selected)
   return `<div class="od-wrap">
     <div class="od-hero">
      <div class="od-overview">${title(T('Data','Observatoire'),T('Observatory','des données'))}
      ${datePicker()}${filterBar()}
      <div id="odSummary" aria-live="polite">${summary()}</div>
      <div class="od-buttons"><button class="od-action od-fill" id="odGoCompare" ${pin?'':'disabled'} onclick="obs.fromArea()">${T('Compare','Comparer')} ↗︎</button><button class="od-action" id="odGoParity" ${pin?'':'disabled'} onclick="obs.fromArea('parity')">${T('Parity tracker','Suivi de la parité')} ↗︎</button>${more()}<span id="odAsk" ${story?'hidden':''}>${askRank()}</span></div>
      ${shareActions()}</div>${map()}
     </div>
     <div id="odByline" class="od-byline" ${pin?'':'hidden'}><h2>${T('Country rankings','Classement des pays')}</h2><p>${T('Choose a country on the map or in the list to open its profile.','Choisissez un pays sur la carte ou dans la liste pour ouvrir sa fiche.')} <span id="odContext" ${trendFilter()?'':'hidden'}>${T('Changes are in percentage points (pp).','Variations en points de pourcentage (pts).')}</span></p></div>
     <div id="odRanks">${ranks()}</div>${notes()}</div>`
 }
 function dots(m,color){
   if(!m.n)return ''
   const nr=Math.max(2,Math.round(Math.sqrt(m.n/3.45)))
   let taken=0
   const out=[]
   const rScale=121/nr
   const r0=57
   for(let i=0;i<nr;i++){
     const rad=r0+rScale*(i+.5)
     const count=Math.round(m.n*(i+1)*(r0+rScale*(i+1)/2)/(nr*(r0+rScale*nr/2)))-taken
     taken+=count
     for(let j=0;j<count;j++){
       let ang=Math.PI*((j+.5)/count)
       out.push([ang,(190-rad*Math.cos(ang)).toFixed(1),(184-rad*Math.sin(ang)).toFixed(1),Math.min(rScale*.39,rad*Math.PI/count*.39).toFixed(2)])
     }
   }
   return out.sort((a,b)=>a[0]-b[0]).map((d,j)=>`<circle cx="${d[1]}" cy="${d[2]}" r="${d[3]}" fill="${j<m.w?color:'#716468'}"/>`).join('')
 }
 function chart(k,color='#ffc272'){
   const m=total(reg.includes(k)?group(k):[k])
   if(!m.n)return ''
   const alt=T(`${m.w} women among ${m.n} members`,`${m.w} femmes sur ${m.n} parlementaires`)
   return `<svg role="img" aria-label="${alt}" style="width:100%;height:auto;display:block" viewBox="0 0 380 193" xmlns="http://www.w3.org/2000/svg">${dots(m,color)}</svg>`
 }
@@include:src/scripts/comparison.js@@
 function download(blob,file){
   const a=document.createElement('a')
   const url=URL.createObjectURL(blob)
   a.href=url;a.download=file
   document.body.appendChild(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 const yearly=surveyYears
 const allYears=Object.keys(yearly).sort().reverse()
 const labelDate=y=>new Date(yearly[y].date+'T00:00:00Z').toLocaleDateString(fr?'fr-FR':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
 const yearsFor=y=>y?[y]:allYears
 const fields=['iso2','country','region','date','chamber','women','filled_seats','share_pct','status','source']
 function records(y,r,k,only){
   const keys=group(r).filter(a=>!k||k===a).sort(alphabetical)
   return yearsFor(y).flatMap(t=>keys.map(a=>{
     const v=yearly[t].counts[a]
     if(only&&!v)return null
     const status=t==='2024'&&a==='NA'?'provisional':t==='2024'&&a==='SD'?'suspended':v?'reported':'unavailable'
     return [a,nameOf(a),regionName(regionOf(a)),yearly[t].date,'lower_or_single',v?.[1]??null,v?.[0]??null,v?+(100*v[1]/v[0]).toFixed(1):null,status,yearly[t].source]
   }).filter(Boolean))
 }
 function filtered(){return records($('odYear').value,$('odDRegion').value,$('odDCountry').value,$('odHas').checked)}
 function dataTable(data){
   const rows=data.map(row=>`<tr><td><button onclick="openPage('profile','${row[0]}')">${row[1]} ↗︎</button></td><td>${row[2]}</td><td>${row[3]}</td><td>${row[5]??'—'}</td><td>${row[6]??'—'}</td><td>${row[7]===null?'—':fmt(row[7])}</td></tr>`).join('')
   return `<table><thead><tr><th>${T('Country','Pays')}</th><th>${T('Region','Région')}</th><th>Date</th><th>${T('Women','Femmes')}</th><th>${T('Filled seats','Sièges pourvus')}</th><th>${T('Share','Part')}</th></tr></thead><tbody>${rows}</tbody></table>`
 }
 function openNotes(y){
   return `<div class="od-source">IPU Parline &nbsp; · &nbsp; ${yearsFor(y).map(t=>textLink(yearly[t].source,labelDate(t))).join(' / ')}<p>${T('The percentage uses filled seats as the denominator and is rounded to one decimal. Each file includes the date of observation and the source URL. Namibia’s December 2024 count is provisional.','La part est calculée sur les sièges pourvus et arrondie à une décimale. Chaque fichier inclut la date du relevé et le lien source. Le décompte namibien de décembre 2024 est provisoire.')}</p></div>`
 }
 function refresh(regionChanged=false){
   if(regionChanged)$('odDCountry').innerHTML=`<option value="">${T('All countries','Tous les pays')}</option>`+countryOpts(group($('odDRegion').value),'')
   const data=filtered()
   $('odCount').textContent=data.length+' '+T(data.length===1?'row':'rows',data.length===1?'ligne':'lignes')
   $('odPreview').innerHTML=data.length?dataTable(data):`<p>${T('No available count for this selection. Clear the filter to see missing records.','Aucun décompte disponible. Désactivez le filtre pour voir les données manquantes.')}</p>`
   $('odSources').innerHTML=openNotes($('odYear').value)
   document.querySelectorAll('#odFiles button:not(.od-chat)').forEach(e=>e.disabled=!data.length)
 }
 function save(format){
   const data=filtered()
   if(!data.length)return
   const file='MEWC-'+($('odDCountry').value||$('odDRegion').value||'Africa')+'-'+(yearly[$('odYear').value]?.date||allYears.at(-1)+'-'+allYears[0])+'.'+format
   if(format==='xlsx'){excelFile([fields,...data.map(a=>a.map(v=>v??''))],file);return}
   const csv=v=>typeof v==='string'?'"'+v.replaceAll('"','""')+'"':v??''
   const text=format==='json'?JSON.stringify(data.map(row=>Object.fromEntries(row.map((v,i)=>[fields[i],v]))),null,2):'\uFEFF'+[fields,...data].map(row=>row.map(csv).join(',')).join('\r\n')
   download(new Blob([text],{type:format==='json'?'application/json':'text/csv;charset=utf-8'}),file)
 }
 function downloads(k){
   const valid=ids.includes(k)
   const data=records(activeYear,'',valid?k:'',false)
   return `<div class="od-wrap">${title(T('Open data','Données'),T('library','ouvertes'))}<div class="od-date">${indicator()} &nbsp; · &nbsp; ${type()} &nbsp; · &nbsp; ${allYears.at(-1)}–${allYears[0]}</div>
   <p class="od-about">${T('Choose a date, a region or a country. Each row shows the number and share of seats held by women. A dash means the count is unavailable.','Choisissez une date, une région ou un pays. Chaque ligne indique le nombre et la part des sièges occupés par des femmes. Un tiret indique une valeur manquante.')}</p>
   <div class="od-controls"><select id="odYear" onchange="if(this.value)switchDate(this.value,this);obs.refresh()" aria-label="Date"><option value="">${T('All dates','Toutes les dates')}</option>${allYears.map(t=>`<option value="${t}" ${t===activeYear?'selected':''}>${labelDate(t)}</option>`).join('')}</select>
   <select id="odDRegion" onchange="obs.refresh(true)" aria-label="${T('Region','Région')}">${filterRegions('')}</select>
   <select id="odDCountry" onchange="obs.refresh()" aria-label="${T('Country','Pays')}"><option value="">${T('All countries','Tous les pays')}</option>${countryOpts(ids,valid?k:'')}</select>
   <label><input type="checkbox" id="odHas" onchange="obs.refresh()">${T('Available counts only','Données disponibles uniquement')}</label></div>
   <div class="od-buttons" id="odFiles"><strong id="odCount" aria-live="polite">${data.length} ${T(data.length===1?'row':'rows',data.length===1?'ligne':'lignes')}</strong>${['csv','xlsx','json'].map(f=>`<button class="od-action ${f==='csv'?'od-fill':''}" onclick="obs.save('${f}')">${downloadIcon} ${f==='xlsx'?'Excel':f.toUpperCase()}</button>`).join('')}${print()}${askRank()}</div>
   <div class="od-preview" id="odPreview" tabindex="0">${dataTable(data)}</div><div id="odSources">${openNotes(activeYear)}</div></div>`
 }
 return {serial,restore,prepare,dashboardParams,restoreDashboard,citation,setStory,locate,switchBoard,drop,add,filter,fromArea,fromStory,askSheet,chart,expand,hover,visit,setRegion,refresh,save,change,mode,question,exportChart,view:(route,k)=>route==='downloads'?downloads(k):route==='parity'||route==='compare'?compare(route):dashboard(k)}
})()
function dataView(route,arg){return obs.view(route,arg)}
function obsChart(k){return obs.chart(k)}
