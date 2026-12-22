// The advocacy brief uses the same dated observations as the comparison view.
// Documents, charts and copyable messages are generated entirely on this device.
const MEBrief=(()=>{
 const regions=['W','E','N','S','C']
 const valid=k=>ids.includes(k)||regions.includes(k)
 const label=k=>ids.includes(k)?nameOf(k):regionName(k)
 const options=(values,current)=>values.map(([v,t])=>`<option value="${siteEsc(v)}" ${current===v?'selected':''}>${siteEsc(t)}</option>`).join('')
 const audiences=()=>({
   advocates:T(['Advocates','Campaign question','What would help more women stand for office? Ask parties to publish their nomination rules and the support offered to candidates.'],['Plaidoyer','Question de campagne','Comment faciliter les candidatures féminines ? Demandez aux partis de publier les règles de désignation et les aides offertes aux candidates.']),
   journalists:T(['Journalists','Reporting angle','Who gets nominated, and who takes office? Check candidate lists and certified results separately before reporting how women fared at the polls.'],['Journalistes','Angle de reportage','Qui se présente et qui obtient un siège ? Vérifiez séparément les listes de candidatures et les résultats officiels avant de décrire le parcours des candidates.']),
   policy:T(['Policymakers','Policy question','Which nomination or seat allocation rules apply here? Request a public review of their implementation before the next electoral cycle.'],['Décideurs publics','Piste de réforme','Quelles règles encadrent les candidatures et la répartition des sièges ? Demandez un bilan public de leur application avant le prochain cycle électoral.']),
   community:T(['Community educators','Group activity','Imagine 100 chairs in a meeting. Use the highlighted chairs to count how many seats women hold. Whose voices would you like to hear in the next debate?'],['Éducation citoyenne','Activité de groupe','Imaginez une salle de 100 chaises. Comptez les chaises en couleur pour estimer le nombre de sièges occupés par des femmes. Qui aimeriez-vous entendre au prochain débat ?']),
   researchers:T(['Researchers','Research question','Does the share change at the next observation? Check vacancies, chamber size and election dates before attributing a change to an election or reform.'],['Recherche','Question de recherche','La proportion évolue-t-elle au relevé suivant ? Vérifiez les vacances de sièges, la taille de la chambre et les dates de scrutin avant de lier une évolution à une élection ou à une réforme.'])
 })
 let places=[],audience='advocates',seed=null
 function prepare(arg){
   places=seed||[ids.includes(arg)?arg:selected]
   seed=null
 }
 function from(input){
   const keys=Array.isArray(input)?input:(new URLSearchParams(input).get('places')||'').split(',')
   seed=[...new Set(keys.filter(valid))].slice(0,5)
   if(!seed.length)seed=null
   openPage('brief')
 }
 function serial(){return '&audience='+audience+'&places='+places.join(',')}
 function restore(k,params){
   const a=params.get('audience')
   audience=Object.hasOwn(audiences(),a)?a:'advocates'
   const list=(params.get('places')||'').split(',')
   places=[...new Set(list.filter(valid))].slice(0,5)
   if(!places.length)prepare(k)
 }
 function stats(k,survey){
   const members=ids.includes(k)?[k]:ids.filter(v=>regionOf(v)===k)
   const missing=[]
   let n=0,w=0
   for(const code of members){
     const row=survey.counts[code]
     if(!row||!Number.isInteger(row[0])||row[0]<=0||!Number.isInteger(row[1])||row[1]<0||row[1]>row[0]){missing.push(nameOf(code));continue}
     n+=row[0];w+=row[1]
   }
   const number=x=>x.toLocaleString(fr?'fr-FR':'en-GB')
   const count=n?Math.round(100*w/n):null
   const result=n?number(w)+T(' of ',' sur ')+number(n)+' · '+fmt(100*w/n):T('No verified count','Aucun chiffre vérifié')
   const scope=ids.includes(k)?'':T(`${members.length-missing.length} of ${members.length} countries`,`${members.length-missing.length} pays sur ${members.length}`)
   return {name:label(k),w,n,members,scope,count,result,missing}
 }
 function build(){
   const survey=surveyYears[snapshotYear()]
   const rows=places.map(k=>stats(k,survey))
   const present=rows.filter(r=>r.n)
   const ranges=present.map(r=>r.count)
   const low=Math.min(...ranges),high=Math.max(...ranges)
   const [who,heading,prompt]=audiences()[audience]
   const topic=T('Women in parliament','Femmes au parlement')
   const stamp=snapshotLabel(snapshotYear())+' · '+type()
   const unit=T('Seats held by women out of every 100 filled seats, rounded from the counts.','Sièges occupés par des femmes sur 100 sièges pourvus, après arrondi des effectifs.')
   const lead=!present.length?T('No count is available for this selection. A missing value does not mean zero.','Aucun chiffre disponible pour cette sélection. Une donnée manquante ne signifie pas zéro.'):
    low===high?(present.length===1?present[0].name+' · ':'')+T(`Women held about ${low} of every 100 filled seats.`,`Les femmes occupaient environ ${low} sièges sur 100.`):
    T(`Women’s share ranged from about ${low} to ${high} seats per 100.`,`Selon le lieu, les femmes occupaient environ ${low} à ${high} sièges sur 100.`)
   const notes=[],members=rows.flatMap(r=>r.members)
   if(rows.some(r=>r.scope))notes.push(T('Regional shares use all reported seats, excluding missing countries.','Les parts régionales regroupent les sièges déclarés et excluent les pays sans données.'))
   if(new Set(members).size!==members.length)notes.push(T('Individual countries remain in their regional totals.','Chaque pays reste compris dans le total de sa région.'))
   const missing=[...new Set(rows.flatMap(r=>r.missing))]
   if(missing.length)notes.push(T('No count for ','Données manquantes pour ')+missing.join(', ')+'.')
   if(survey.date==='2024-12-01'){
     if(members.includes('GH'))notes.push(T('Ghana’s count predates the 7 December election.','Le décompte du Ghana précède le scrutin du 7 décembre.'))
     if(members.includes('NA'))notes.push(T('Namibia’s count is provisional.','Le décompte de la Namibie est provisoire.'))
   }
   const source=T('IPU Parline','UIP Parline')+' · '+survey.source
   const credit=T('MEWC · Independent design preview','MEWC · Maquette indépendante')
   const summary=[topic,stamp,...rows.map(r=>r.name+' — '+r.result+(r.scope?' ('+r.scope+')':'')),...notes,source].join('\n')
   return {rows,who,heading,prompt:present.length?prompt:T('Check another date or ask for a published seat count before drawing a conclusion.','Consultez une autre date ou demandez un relevé publié avant de conclure.'),topic,stamp,unit,lead,notes,source,url:survey.source,credit,summary}
 }
 const chair='M2 1.5Q2 0 4 0H8Q10 0 10 1.5V6H2ZM1 7H11V10H9V12H8V10H4V12H3V10H1Z'
 function chairs(r){
   if(!r.n)return ''
   return `<svg aria-hidden=true viewBox="0 0 396 76">${Array.from({length:100},(_,i)=>`<path transform="translate(${1+20*Math.floor(i/5)} ${1+i%5*16})" class="${i<r.count?'abHeld':'abOther'}" d="${chair}"/>`).join('')}</svg>`
 }
 function preview(d){
   return `<article id="abSheet" aria-labelledby="abTopic">
    <div class="abKicker"><span>${logo} MEWC</span>${d.who}</div>
    <h2 id="abTopic">${d.topic}</h2><div class="abStamp">${d.stamp}</div>
    <p class="abLead" role="status">${siteEsc(d.lead)}</p>
    ${d.rows.some(r=>r.n)?`<div class="abUnit">${d.unit}</div>`:''}
    ${d.rows.map(r=>`<div class="abLine">
      <div><strong>${siteEsc(r.name)}</strong>${r.scope?`<small>${r.scope}</small>`:''}</div>
      <div>${chairs(r)}</div>
      <div>${r.n?`<b>${r.count}</b> ${T('in 100','sur 100')}`:''}<small>${r.result}</small></div></div>`).join('')}
    <div class="abQuestion"><strong>${d.heading}</strong><p>${d.prompt}</p></div>
    ${d.notes.length?`<p class="abNotes">${siteEsc(d.notes.join(' '))}</p>`:''}
    <div class="abByline"><a href="${siteEsc(d.url)}" target="_blank" rel="noopener noreferrer">${siteEsc(d.source)}</a><span>${d.credit}</span></div>
   </article>`
 }
 function selectors(){
   const mode=places.length>1?'compare':ids.includes(places[0])?'country':'region'
   const countries=ids.slice().sort((a,b)=>label(a).localeCompare(label(b),fr?'fr':'en'))
   const group=(list,name,k)=>`<optgroup label="${name}">${options(list.map(v=>[v,label(v)]),k)}</optgroup>`
   const current=places.map((k,i)=>{
     const id='abPlace'+i
     const choices=(mode==='country'?'':group(regions,T('Regions','Régions'),k))+(mode==='region'?'':group(countries,T('Countries','Pays'),k))
     return `<div class=abChoice><div class=pickName><select aria-label="${T('Place','Lieu')} ${i+1}" id="${id}" onchange="MEBrief.change(${i},this.value)">${choices}</select><strong aria-hidden=true>${siteEsc(label(k))}</strong></div>${places.length>2?`<button aria-label="${T('Remove','Retirer')} ${siteEsc(label(k))}" onclick="MEBrief.remove(${i})">×</button>`:''}</div>`
   }).join('')
   return `<div id=abControls>
    <label class="selectText">${T('Audience','Public')}<select id=abWho onchange="MEBrief.change('audience',this.value)">${options(Object.entries(audiences()).map(([v,s])=>[v,s[0]]),audience)}</select></label>
    <label class="selectText">${T('Language','Langue')}<select id=abLang onchange="MEBrief.change('lang',this.value)">${options([['en','English'],['fr','Français']],fr?'fr':'en')}</select></label>
    <label class="selectText whenME">${T('Observation date','Date du relevé')}<select id=abDate onchange="MEBrief.change('date',this.value)">${options(snapshotKeys.map(y=>[y,snapshotLabel(y)]),snapshotYear())}</select></label>
    <label class="selectText">${T('Scope','Périmètre')}<select id=abScope onchange="MEBrief.change('scope',this.value)">${options([['country',T('One country','Un pays')],['region',T('One region','Une région')],['compare',T('Compare 2–5 places','Comparer 2 à 5 lieux')]],mode)}</select></label>
    <div class=abPlaces>${current}</div>
    ${mode==='compare'&&places.length<5?`<button id=abAdd class=moreLink onclick="MEBrief.change('add')">＋ ${T('Add a place','Ajouter un lieu')}</button>`:''}
    <div class=abFiles><button class="pill primary" onclick="window.print()">${T('Print or save PDF','Imprimer ou enregistrer en PDF')}</button>
      <button class=pill onclick="MEBrief.png()">${T('Chart','Visuel')} · PNG ↓</button>
      <button class=pill onclick="MEBrief.text()">${T('Text','Texte')} · TXT ↓</button></div>
   </div>`
 }
 function view(arg){
   if(!places.length)prepare(arg)
   const d=build()
   return `<section id=abBuilder>
    <div class=abTitle>${pageTitle(T('Advocacy','Fiche de'),T('brief','plaidoyer'))}
     <p>${T('Choose your audience and places to prepare a one-page brief.','Choisissez votre public et les lieux à étudier pour créer une fiche d’une page.')}</p></div>
    ${selectors()}<div id=abOutputs>${preview(d)}
    <div class=abCopy>
     <label for=abMessage>${T('Short summary for WhatsApp','Résumé pour WhatsApp')}</label>
     <textarea id=abMessage rows=5 readonly>${siteEsc(d.summary)}</textarea>
     <button class=pill onclick="MEBrief.copy()">${T('Copy summary','Copier le résumé')}</button>
     <span id=abStatus role=status>${T('Nothing is sent automatically.','Aucun envoi automatique.')}</span>
    </div></div>
   </section>`
 }
 function refresh(id){
   $('abBuilder').outerHTML=view()
   syncRoute()
   $(id)?.focus({preventScroll:true})
   $(id)?.scrollIntoView({block:'nearest'})
 }
 function remove(i){
   if(places.length<=2)return
   places.splice(i,1)
   refresh('abPlace'+Math.min(i,places.length-1))
 }
 function change(field,v){
   if(field==='date'){switchDate(v);$('abDate')?.focus();return}
   if(field==='lang'){siteLang(v==='fr');$('abLang')?.focus();return}
   if(field==='audience'){
     if(Object.hasOwn(audiences(),v))audience=v
     refresh('abWho');return
   }
   const extra=()=>{
     const seen=places.map(k=>ids.includes(k)?regionOf(k):k)
     return ['GH','RW','DZ','ZA','CM'].find(k=>!seen.includes(regionOf(k)))||ids.find(k=>!places.includes(k))
   }
   if(field==='scope'){
     if(v==='compare'&&places.length===1)places.push(extra())
     if(v==='country')places=[places.find(k=>ids.includes(k))||ids.find(k=>regionOf(k)===places[0])||selected]
     if(v==='region')places=[places.find(k=>regions.includes(k))||regionOf(places[0])]
     refresh('abScope');return
   }
   if(field==='add'&&places.length<5){
     places.push(extra());refresh('abPlace'+(places.length-1));return
   }
   if(Number.isInteger(field)&&valid(v)){
     const j=places.indexOf(v)
     if(j>=0)places[j]=places[field]
     places[field]=v
     refresh('abPlace'+field)
   }
 }
 async function copy(){
   const field=$('abMessage'),status=$('abStatus')
   try{
     await navigator.clipboard.writeText(field.value)
     status.textContent=T('Summary copied.','Résumé copié.')
   }catch{
     field.focus();field.select()
     status.textContent=T('Text selected. Choose Copy on your device.','Texte sélectionné. Choisissez Copier sur votre appareil.')
   }
 }
 function save(blob,ext){
   if(!blob){$('abStatus').textContent=T('Export unavailable. Try printing the brief.','Export impossible. Essayez d’imprimer la fiche.');return}
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob)
   a.download=['MEWC',...places,surveyYears[snapshotYear()].date,audience,fr?'fr':'en'].join('-')+'.'+ext
   document.body.appendChild(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 function text(){
   const d=build()
   const plain=[d.credit,d.who,d.lead,d.summary,d.heading,d.prompt].join('\n\n')
   save(new Blob(['\uFEFF'+plain+'\n'],{type:'text/plain;charset=utf-8'}),'txt')
 }
 function png(){
   const d=build(),canvas=document.createElement('canvas'),g=canvas.getContext('2d')
   const dark='#26191a',wine='#7f332d',paper='#fff5e6'
   canvas.width=1600;canvas.height=2400
   g.scale(2,2);g.fillStyle=paper;g.fillRect(0,0,800,1200)
   const line=(s,x,y,font,max=710,color=dark)=>{
     g.fillStyle=color;g.font=font;g.fillText(s,x,y,max)
   }
   function wrap(t,y,size){
     g.font=size+'px Arial'
     let s=''
     for(const word of t.split(' ')){
       if(s&&g.measureText(s+' '+word).width>708){line(s,44,y,g.font);y+=size+7;s=''}
       s+=(s?' ':'')+word
     }
     line(s,44,y,g.font)
     return y+size+7
   }
   line(d.credit+'   /   '+d.who,44,49,'bold 16px Arial',710,wine)
   line(d.topic,44,116,'54px IS, Georgia, serif')
   line(d.stamp,44,151,'19px Arial')
   let y=wrap(d.unit,192,17)
   const shape=new Path2D(chair)
   for(const r of d.rows){
     g.fillStyle='#c6b5a6';g.fillRect(44,y,712,1)
     line(r.name,44,y+48,'29px IS, Georgia, serif',221)
     if(r.scope)line(r.scope,44,y+72,'16px Arial',220)
     if(r.n){
       for(let i=0;i<100;i++){
         g.save();g.translate(280+Math.floor(i/5)*15,y+20+i%5*13);g.scale(.8,.8)
         g.lineWidth=1.2;g.strokeStyle=i<r.count?wine:'#918077';g.stroke(shape)
         if(i<r.count){g.fillStyle=wine;g.fill(shape)}
         g.restore()
       }
       g.textAlign='right'
       line(r.count+T(' in 100',' sur 100'),756,y+45,'bold 23px Arial',161,wine)
       line(r.result,756,y+73,'16px Arial',165)
       g.textAlign='left'
     }else line(r.result,284,y+50,'18px Arial')
     y+=101
   }
   g.fillStyle=wine;g.fillRect(44,y,712,2)
   line(d.heading,44,y+37,'bold 18px Arial',710,wine)
   y=wrap(d.prompt,y+67,18)
   if(d.notes.length)y=wrap(d.notes.join(' '),y+11,15)
   line(d.source,44,y+22,'15px Arial',712,wine)
   const result=document.createElement('canvas')
   result.width=canvas.width;result.height=2*(y+61)
   result.getContext('2d').drawImage(canvas,0,0)
   result.toBlob(blob=>save(blob,'png'),'image/png')
 }
 return {view,prepare,from,serial,restore,change,remove,copy,png,text}
})()
function briefView(arg){return MEBrief.view(arg)}
