 // Seat shares always use the same survey date. Election shares have separate source dates.
 let showParity=false,transfer=null,kind='countries',zone='',picks=['GH','RW','DZ','ZA','CM']
 const available=()=>editionKeys.filter(k=>{const m=migratedReports[k];return Number.isInteger(m.total)&&m.total>0&&Number.isInteger(m.women)&&m.women>=0&&m.women<=m.total})
 const pool=()=>kind==='elections'?available():kind==='regions'?reg:kind==='mixed'?[...ids,...reg]:group(zone)
 const defaults=()=>kind==='elections'?available():kind==='regions'?['W','E','N','S','C']:kind==='mixed'?[selected,...reg.filter(r=>r!==regionOf(selected))]:zone?group(zone).sort(ranked):['GH','RW','DZ','ZA','CM']
 function fillPicks(items,max=5){
   const allowed=pool()
   picks=[...new Set([...items,...defaults(),...allowed])].filter(v=>allowed.includes(v)).slice(0,max)
 }
 function prepare(k){
   if(transfer){({kind,zone,picks}=transfer);transfer=null;return}
   kind='countries';zone=''
   const key=ids.includes(k)?k:selected
   fillPicks([key,...defaults().filter(x=>regionOf(x)!==regionOf(key))])
 }
 function fromStory(){openPage('compare',selected);fillPicks([selected,other,...defaults().filter(k=>![regionOf(selected),regionOf(other)].includes(regionOf(k)))]);redraw()}
 function fromArea(route='compare'){
   const list=matches()
   if(!list.length)return
   if(story||area)transfer={kind:'countries',zone:area,picks:list.slice(0,5)}
   openPage(route)
 }
 function switchBoard(){
   transfer={kind,zone,picks:picks.slice()}
   openPage(showParity?'compare':'parity')
 }
 function serial(){return '&mode='+kind+'&places='+picks.join(',')+(zone?'&area='+zone:'')}
 function restore(k,params){
   prepare(k)
   const mode=params.get('mode'),area=params.get('area')
   if(!['countries','regions','mixed','elections'].includes(mode))return
   kind=mode
   zone=kind==='countries'&&reg.includes(area)?area:''
   const list=[...new Set((params.get('places')||'').split(','))].filter(v=>pool().includes(v))
   fillPicks(list,list.length?Math.min(5,list.length):5)
 }
 function item(k,profile=false){
   const regional=reg.includes(k),election=kind==='elections'&&profile!==true,d=election?migratedReports[k]:null
   const country=election?reportCountry(k):k
   const data=election?{n:d.total,w:d.women,p:100*d.women/d.total}:total(regional?group(k):[k])
   const name=regional?regionName(k):nameOf(country)
   const sub=election?dated(d.date):regional?T(`${data.seen} of ${data.size} countries`,`${data.seen} pays sur ${data.size}`):regionName(regionOf(k))
   return {...data,regional,name,sub,country}
 }
 function options(key){
   const groupList=(list,a,b)=>list.length?`<optgroup label="${T(a,b)}">${list.map(x=>{
     const text=kind==='elections'?nameOf(reportCountry(x))+' · '+migratedReports[x].date.slice(0,4):reg.includes(x)?regionName(x):nameOf(x)
     return `<option value="${x}" ${x===key?'selected':''}>${text}</option>`
   }).join('')}</optgroup>`:''
   const places=pool()
   return groupList(places.filter(k=>reg.includes(k)),'Regions','Régions')+groupList(places.filter(k=>!reg.includes(k)).sort((a,b)=>item(a).name.localeCompare(item(b).name,fr?'fr':'en')),'Countries','Pays')
 }
 function iconPath(candidates){
   // A uniform denominator and a filled / outlined shape remain legible without colour.
   const chair='M2 1.5Q2 0 4 0H8Q10 0 10 1.5V6H2ZM1 7H11V10H9V12H8V10H4V12H3V10H1Z'
   const person='M3.5 3a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M1 12V9Q1 6 5 6H7Q11 6 11 9V12Z'
   return candidates?person:chair
 }
 function pictogram(count,candidates){
   return `<svg class="bench" viewBox="0 0 396 76" aria-hidden="true">${Array.from({length:100},(_,i)=>`<path class="${i<count?'held':'empty'}" transform="translate(${Math.floor(i/5)*20+1} ${i%5*16+1})" d="${iconPath(candidates)}"/>`).join('')}</svg>`
 }
 // The two thresholds are scenarios at a fixed number of filled seats.
 // Integer arithmetic avoids classifying a rounded display value as parity.
 function thresholds({n,w}){
   return n?[3,5].map(t=>{
     const target=Math.ceil(n*t/10)
     return {target,extra:Math.max(0,target-w)}
   }):[]
 }
 function candidateKeys(k){
   return available().filter(id=>reportCountry(id)===k).sort((a,b)=>migratedReports[b].date.localeCompare(migratedReports[a].date))
 }
 function candidateLine(key){
   const d=migratedReports[key]
   return `${nameOf(reportCountry(key))} · ${dated(d.date)} · ${num(d.women)} / ${num(d.total)} · ${fmt(100*d.women/d.total)}`
 }
 function candidateDetail(key){
   const d=migratedReports[key],language=fr?'fr':'en'
   return `<details class="parEvidence"><summary>${siteEsc(candidateLine(key))}</summary>
   ${[d.note?.[language],d.caveat?.[language]].filter(Boolean).map(s=>`<p class="caption">${siteEsc(s)}</p>`).join('')}
   ${reportAnchor(key,T('Read brief','Lire la fiche'),'moreLink')}
   ${textLink(siteEsc(d.url),'MEWC · '+T('Source','Source'))}</details>`
 }
 function pickControl(k,i){
   const m=item(k),e=kind==='elections'
   const context=m.regional?m.sub:`<button aria-label="${e?T('Election brief','Fiche électorale'):T('Country profile','Fiche pays')} · ${m.name} · ${m.sub}" onclick="openPage('${e?'report':'profile'}','${k}')">${m.sub} ↗︎</button>`
   return `<div class="spotName"><div class="pickName"><select id="place${i}" aria-label="${T('Place','Lieu')} ${i+1}" onchange="obs.change(${i},this.value)">${options(k)}</select><strong aria-hidden="true">${m.name}</strong></div><small>${context}</small></div>`
 }
 function removeControl(m,i){
   return picks.length>1?`<button class="dropPlace" aria-label="${T('Remove','Retirer')} ${m.name}" onclick="obs.drop(${i})">×</button>`:''
 }
 function measures(m){
   if(!m.n)return ''
   return thresholds(m).map(({target,extra},i)=>{
     const mark=i?T('50% parity','50 % de parité'):T('30% milestone','Seuil de 30 %')
     const targetLabel=T(`Target of ${num(target)} seats`,`Objectif de ${num(target)} sièges`)
     return `<div class="parGoal ${extra?'':'met'}"><small>${mark}</small>
       <b>${extra?num(extra):'✓'} <span>${extra?T(extra===1?'more seat':'more seats',extra===1?'siège de plus':'sièges de plus'):T('Reached','Atteint')}</span></b>
       <small>${targetLabel}</small></div>`
   }).join('')
 }
 function changeLabel(k){
   const delta=changeSince(k)
   if(!delta)return `<div class="parChange"><small>${T('Change','Évolution')}</small><span>${T('No matching observation','Sans relevé comparable')}</span></div>`
   const direction=changeDigits(delta.delta)===3?'':delta.delta>0?'↑':delta.delta<0?'↓':'→'
   const size=reg.includes(k)?T(' · '+delta.seen+' countries',' · '+delta.seen+' pays'):''
   return `<div class="parChange"><small>${T('Since ','Depuis le ')}${dated(surveyYears[previousYear()].date)}</small><b>${siteEsc(points(delta.delta))} <span aria-hidden="true">${direction}</span></b>
   <small><span>${changeShare(delta.previous,delta.delta)}</span> → <span>${changeShare(delta.current,delta.delta)}</span>${size}</small></div>`
 }
 function parityRow(k,i){
   const m=item(k)
   const candidateKeysForPlace=candidateKeys(k)
   const note=m.regional?T('No regional candidate total','Pas de total régional'):T('No verified candidate count here','Aucun décompte vérifié ici')
   const current=!m.n?`<p class="parMissing">${failure(k)}</p>`:`<div class="parCurrent"><b>${m.label}</b><small>${T(`${num(m.w)} of ${num(m.n)} seats`,`${num(m.w)} sièges sur ${num(m.n)}`)}</small>
   <div class="parTrack" aria-hidden="true"><i style="width:${m.p}%"></i></div></div>
   ${measures(m)}${changeLabel(k)}`
   return `<article class="parRow" aria-label="${m.name}">
     <div class="parMetrics">${pickControl(k,i)}${current}${removeControl(m,i)}</div>
     <div class="parElection"><span>${T('Women candidates','Femmes candidates')}</span>
       <div>${candidateKeysForPlace.length?candidateKeysForPlace.map(candidateDetail).join(''):`<small>${note}</small>`}</div></div>
   </article>`
 }
 function parityGuide(){
   const prev=previousYear()
   return `<div class="parGuide">
   <h2>${T('How to read this scorecard','Lire ce tableau')}</h2>
   <div><p><b>${T('Seats','Sièges')}</b> · ${T('At a fixed number of filled seats, each target rounds up to a whole seat. Subtract the seats women hold, with a minimum gap of zero. The benchmarks are illustrative and do not imply a legal quota.','À nombre de sièges pourvus constant, chaque objectif est arrondi à l’entier supérieur. On soustrait les sièges détenus par des femmes, avec un écart minimal de zéro. Ces seuils sont indicatifs et ne constituent pas des quotas légaux.')}</p>
   <p><b>${T('Change','Évolution')}</b> · ${!prev?T('This is the earliest observation.','Il s’agit du premier relevé.'):T('Percentage points (pp) based on unrounded shares. Regional changes include only countries counted on both dates.','Les écarts en points de pourcentage (pts) utilisent les parts non arrondies. Les évolutions régionales ne retiennent que les pays présents aux deux dates.')+' '+textLink(surveyYears[prev].source,snapshotLabel(prev))+' → '+textLink(snapshot().source,date())}</p>
   <p><b>${T('Candidates','Candidatures')}</b> · ${T('MEWC election reports have their own dates and coverage. Open a candidate line to check its scope. These figures describe who stood for election. They do not measure seats won.','Les rapports du MEWC ont leurs propres dates et périmètres. Dépliez une ligne pour en savoir plus. Ces chiffres indiquent les candidatures aux élections, sans renseigner sur les sièges remportés.')}</p></div>
   </div>`
 }
 function parityHeadline(){
   return `<div class="cmpHeading"><div>${title(T('Gender','Suivi de la'),T('parity tracker','parité'))}
    <p>${T('How many more seats would women need to hold to reach 30% and 50%?','Combien de sièges supplémentaires les femmes devraient-elles occuper pour atteindre 30 % et 50 % ?')}</p></div>${datePicker()}</div>`
 }
 function parityInsight(){
   const rows=picks.map(k=>item(k)).filter(m=>m.n)
   if(!rows.length)return T('No seat counts for this selection on this date.','Aucun effectif pour cette sélection à cette date.')
   const count=i=>rows.filter(m=>thresholds(m)[i].extra===0).length
   return T(`Of ${rows.length} selections with data, <b>${count(0)}</b> reached 30% and <b>${count(1)}</b> reached at least 50%.`,`Sur ${rows.length} sélections avec données, <b>${count(0)}</b> atteignent 30 % et <b>${count(1)}</b> atteignent au moins 50 %.`)
 }
 function ipuReference(y){
   const month=new Date(surveyYears[y].date+'T12:00:00Z').toLocaleDateString(fr?'fr-FR':'en-GB',{month:'long',year:'numeric',timeZone:'UTC'})
   return 'IPU Parline · '+T('Monthly ranking of women in national parliaments','Classement mensuel des femmes dans les parlements nationaux')+' · '+month+' ('+surveyYears[y].date+') · '+surveyYears[y].source
 }
 function citation(){
   const dashboard=routeNow==='observatory',tracker=routeNow==='parity'
   const candRef=k=>candidateLine(k)+' · MEWC · '+migratedReports[k].url
   if(!dashboard&&kind==='elections')return [T('Women among parliamentary candidates','Part des femmes parmi les candidatures législatives'),...picks.map(candRef)].join('\n')
   const lines=[indicator()+' · '+type()+' · '+date()]
   const raw=m=>m.n?num(m.w)+' / '+num(m.n)+' ('+m.label+')':T('Unavailable','Indisponible')
   if(dashboard){
     const keys=matches(),m=total(keys)
     lines.push([area?regionName(area):T('Africa','Afrique'),filters().find(f=>f[0]===story)[1],raw(m),m.seen+' / '+m.size+' '+T('countries with counts','pays avec données')].join(' · '))
     if(story)lines.push(keys.map(k=>nameOf(k)+' '+pct(k)).join(', '))
   }else for(const k of picks){
     const m=item(k)
     const line=[m.name,raw(m)]
     if(m.regional)line.push(m.sub)
     if(tracker&&m.n){
       line.push(...thresholds(m).map((t,i)=>T(`${t.extra} more seats for ${i?50:30}%`,`${t.extra} sièges de plus pour ${i?50:30} %`)))
       const diff=changeSince(k)
       if(diff)line.push(points(diff.delta)+(m.regional?' · '+diff.seen+' '+T('matched countries','pays communs'):''))
     }
     lines.push(line.join(' · '))
   }
   lines.push(ipuReference(activeYear))
   if(previousYear()&&(tracker||dashboard&&trendFilter()))lines.push(ipuReference(previousYear()))
   lines.push('IPU · https://www.ipu.org/terms-use')
   if(tracker){
     const reports=picks.flatMap(candidateKeys)
     if(reports.length)lines.push(T('Women candidates by election date','Part des femmes candidates par date du scrutin'),...reports.map(candRef))
   }
   return lines.join('\n')
 }
 function row(k,i){
   const m=item(k),e=kind==='elections',count=Math.round(m.p)
   const raw=m.n?T(`${num(m.w)} of ${num(m.n)} · ${fmt(m.p)}`,`${num(m.w)} sur ${num(m.n)} · ${fmt(m.p)}`):T('No verified count','Aucun chiffre vérifié')
   return `<div class="spot">
    ${pickControl(k,i)}
    <div class="spotArt">${m.n?pictogram(count,e):`<p>${failure(k)}</p>`}</div>
    <div class="spotNumber">${m.n?`<span>${count}</span> <em>${T('in 100','sur 100')}</em>`:'—'}<small>${raw}</small></div>
    ${removeControl(m,i)}
   </div>`
 }
 function insight(){
   const stats=picks.map(item).filter(m=>m.n).sort((a,b)=>b.p-a.p)
   if(stats.length<2)return T('Add a second place with data to make a comparison.','Ajoutez un deuxième lieu avec des données pour comparer.')
   const hi=stats[0],lo=stats.at(-1)
   if(kind==='elections')return T('Each row covers one election. Select a date to check the original figures and any limitations.','Chaque ligne correspond à un scrutin. Sélectionnez la date pour consulter les chiffres et leurs limites.')
   const gap=Math.round(hi.p)-Math.round(lo.p)
   if(!gap)return T('The rounded illustrations show the same share. Check the exact counts below each figure.','Les parts arrondies sont identiques. Consultez les effectifs sous chaque chiffre.')
   return T(`Women held about <b>${gap} more ${gap===1?'seat':'seats'} per 100</b> in ${hi.name} than in ${lo.name}.`,`${hi.name} et ${lo.name} affichent un écart d’environ <b>${gap} ${gap===1?'siège':'sièges'} sur 100</b> en faveur de la première sélection.`)
 }
 function score(){
   const el=kind==='elections',mixed=kind==='mixed'
   const tabs=[['countries','Countries','Pays'],['regions','Regions','Régions'],['mixed','Mix both','Combiner'],['elections','Candidates','Candidatures']]
   if(showParity)tabs.pop()
   const heading=showParity?parityHeadline():`<div class="cmpHeading"><div>${title(T('Compare','Comparer'),el?T('candidates','les candidatures'):T('seats','les sièges'))}
    <p>${el?T('Out of every 100 parliamentary candidates, how many were women?','Sur 100 candidats aux législatives, combien étaient des femmes ?'):T('If every parliament had 100 seats, how many would women hold?','Si chaque parlement avait 100 sièges, combien reviendraient aux femmes ?')}</p></div>
    ${el?'':datePicker()}</div>`
   const alt=showParity?T('Compare seat charts','Graphiques des sièges'):T('Track gender parity','Suivre la parité')
   return heading+`<div class="cmpTools"><div class="od-mode">${tabs.map(([v,en,f])=>`<button id="kind-${v}" aria-pressed="${v===kind}" onclick="obs.mode('${v}')">${T(en,f)}</button>`).join('')}</div>
    ${kind==='countries'?`<select id="compareArea" aria-label="${T('Countries within a region','Pays d’une région')}" onchange="obs.filter(this.value)">${filterRegions(zone)}</select>`:''}
    ${el?'':`<button class="parSwitch" onclick="obs.switchBoard()">${alt} ↗︎</button>`}</div>
    <div class="cmpHint">${zone?T(`Showing ${picks.length} of ${group(zone).length} countries in ${regionName(zone)}. `,`${picks.length} pays sur ${group(zone).length} en ${regionName(zone)}. `):''}${T('Select a name to change it or swap rows.','Sélectionnez un nom pour le remplacer ou permuter deux lignes.')}</div>
    ${showParity?`<div class="parIntro"><span>${type()} · ${date()}</span><span>${T('Filled seats held constant · Targets rounded up','Nombre de sièges constant · Objectifs arrondis au supérieur')}</span></div>`:`<div class="cmpKey"><span>${el?T('Women candidates','Femmes candidates'):T('Seats held by women','Sièges occupés par des femmes')}</span><span>${T('Icons rounded from exact counts','Pictogrammes arrondis à partir des effectifs')}</span></div>`}
    <div id="places">${picks.map(showParity?parityRow:row).join('')}</div>
    <div class="cmpSummary"><p role="status">${showParity?parityInsight():insight()}</p>${picks.length<5&&picks.length<pool().length?`<button class="od-action" id="addPlace" onclick="obs.add()">＋ ${T('Add a place','Ajouter un lieu')}</button>`:''}</div>
    ${mixed||kind==='regions'?`<p class="caption">${T('A region combines the filled seats of all countries with data. Each country you choose is still included in its region.','Une région regroupe les sièges pourvus de tous les pays disposant de données. Chaque pays sélectionné reste inclus dans sa région.')}</p>`:''}
    <div class="od-buttons"><button class="od-action od-fill" onclick="obs.exportChart()">${downloadIcon} ${T('Save image','Enregistrer')} · PNG</button>${el?'':`<button class="od-action" onclick="MEBrief.from(obs.serial())">${T('Build a brief','Créer une fiche')} ↗︎</button>`}${shareActions()}${print()}${more()}${!el&&picks.length===2&&picks.every(k=>ids.includes(k))?`<button class="od-action" onclick="obs.question()">${T('Ask MEWC','Interroger MEWC')} ↗︎</button>`:''}</div>
    ${showParity?parityGuide():''}
    ${el?`<div class="od-source">MEWC · ${T('Parliamentary candidates, not election results. Dates vary by country.','Candidatures aux législatives. Les dates varient selon les pays. Ces chiffres ne représentent pas les résultats.')}<p>${picks.map(k=>textLink(migratedReports[k].url,item(k).name)).join(' · ')}</p></div>`:notes()}`
 }
 function compare(route){
   showParity=route==='parity'
   if(showParity&&kind==='elections')prepare()
   return `<div class="od-wrap"><div id="odScore">${score()}</div></div>`}
 function redraw(focus){
   $('odScore').innerHTML=score()
   syncRoute()
   if(focus){const target=$(focus);target?.focus();target?.scrollIntoView({block:'nearest'})}
 }
 function question(){ask(T('Compare ','Comparer ')+nameOf(picks[0])+T(' and ',' et ')+nameOf(picks[1])+T(' for women in parliament in ',' pour les femmes au parlement en ')+activeYear+'?')}
 function change(i,v){
   if(!pool().includes(v))return
   const pos=picks.indexOf(v)
   if(pos!==-1)picks[pos]=picks[i]
   picks[i]=v
   redraw('place'+i)
 }
 function drop(i){if(picks.length<=1)return;picks.splice(i,1);redraw('place'+Math.min(i,picks.length-1))}
 function add(){if(picks.length>=5)return;fillPicks(picks,picks.length+1);redraw('place'+(picks.length-1))}
 function filter(areaCode){zone=areaCode;fillPicks([]);redraw('compareArea')}
 function mode(next){if(kind===next||showParity&&next==='elections')return;kind=next;zone='';fillPicks([]);redraw('kind-'+next)}
 function exportParity(places,c,g,label,gold){
   g.fillStyle='#161011';g.fillRect(0,0,800,c.height/2)
   label('MEWC      /      '+date()+'   ·   '+type(),38,38,16,gold)
   label(T('Seats needed at fixed chamber size','Sièges nécessaires à effectif constant'),38,83,37)
   const prev=previousYear()
   ;[T('Place','Lieu'),T('Women','Femmes'),T('To 30%','Seuil 30 %'),T('To 50%','Seuil 50 %'),T('Change','Variation')].forEach((s,i)=>label(s,[38,250,392,505,620][i],116,15,gold))
   places.forEach((k,i)=>{
     const m=item(k),y=i*110+133
     g.fillStyle='#594844';g.fillRect(38,y,724,1)
     label(m.name,38,y+45,27,'#fff3dd',195);label(m.sub,38,y+72,14,'#eadac9',193)
     if(!m.n){label(T('No verified count','Aucun chiffre vérifié'),250,y+45,16);return}
     label(m.label,250,y+45,28,gold)
     label(num(m.w)+' / '+num(m.n),250,y+72,14,'#eadac9',129)
     thresholds(m).forEach((t,j)=>{
       label(t.extra?'+'+num(t.extra):T('Reached','Atteint'),392+j*113,y+45,22,gold,100)
       label(T('Target ','Objectif ')+num(t.target),392+j*113,y+72,14,'#eadac9',105)
     })
     const diff=changeSince(k)
     label(diff?points(diff.delta):'—',620,y+45,22,'#fff3dd',135)
     if(diff&&m.regional)label(diff.seen+T(' countries',' pays'),620,y+72,14)
   })
   const footerY=c.height/2
   label(prev?T('Percentage points since ','Points de pourcentage depuis le ')+snapshotLabel(prev)+T(' · Only countries observed on both dates.',' · Pays présents aux deux dates.'):T('No prior observation.','Aucun relevé antérieur.'),38,footerY-48,14)
   label('IPU Parline   ·   '+snapshot().source,38,footerY-20,14,'#dfd6cc')
   c.toBlob(b=>{if(b)download(b,'MEWC-parity-'+places.join('-')+'-'+snapshot().date+'.png')},'image/png')
 }
 function exportChart(country){
   const places=country?[country]:picks.slice()
   const c=document.createElement('canvas'),g=c.getContext('2d'),el=!country&&kind==='elections'
   c.width=1600;c.height=2*(225+places.length*110);g.scale(2,2)
   g.fillStyle='#161011';g.fillRect(0,0,800,c.height/2)
   function label(s,x,y,size,fill='#fff3dd',width=720){g.font=size+'px '+(size>20?'IS,Georgia,serif':'Arial');g.fillStyle=fill;g.fillText(s,x,y,width)}
   const gold='#ffc272'
   label('MEWC      /      '+(el?T('Election monitoring','Suivi électoral'):date()+'   ·   '+type()),38,42,16,gold)
   label(el?T('Women in every 100 candidates','Femmes sur 100 candidatures'):T('Seats held by women per 100 seats','Sièges occupés par des femmes sur 100'),38,95,43)
   const stamp=new Path2D(iconPath(el))
   if(showParity&&!country)return exportParity(places,c,g,label,gold)
   places.map(k=>item(k,!!country)).forEach((m,i)=>{
     const y=i*110+121
     g.fillStyle='#594844';g.fillRect(38,y,724,1)
     label(m.name,38,y+49,30,'#fff3dd',206)
     label(m.sub,38,y+73,15,'#e9d5c4',210)
     if(!m.n){label(T('No data','Données indisponibles'),275,y+58,17);return}
     for(let j=0;j<100;j++){
       const x=270+Math.floor(j/5)*16,v=y+22+j%5*14
       g.save()
       g.translate(x,v);g.scale(.90,.90)
       if(j<Math.round(m.p)){g.fillStyle=gold;g.fill(stamp);g.strokeStyle=gold}
       else g.strokeStyle='#a58d86'
       g.stroke(stamp)
       g.restore()
     }
     g.textAlign='right'
     label(Math.round(m.p)+T(' in 100',' sur 100'),763,y+49,30,gold,169)
     label(num(m.w)+' / '+num(m.n)+' · '+fmt(m.p),763,y+73,15,'#fff3dd',170)
     g.textAlign='left'
   })
   const base=c.height/2
   label(el?T('Source · MEWC election reports. Elections held on different dates.','Source · Rapports électoraux du MEWC. Dates de scrutin distinctes.'):'IPU Parline   ·   '+snapshot().source,38,base-62,15)
   label(T('Gold marks the approximate share of women. Exact counts appear on the right.','En or, la part approximative des femmes. Les chiffres exacts figurent à droite.'),38,base-32,14,'#dfd6cc')
   c.toBlob(b=>{if(b)download(b,'MEWC-'+places.join('-')+'-'+(el?'candidates':snapshot().date)+'.png')},'image/png')
 }
