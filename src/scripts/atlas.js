let fr=false,timer,idx=0;
const T=(a,b)=>fr?b:a, $=id=>document.getElementById(id), gh='https://www.mewc.org/index.php/tools/political-participation-a-election-monitroing/2024-elections-monitoring/12396-ghana-presidential-and-parliamentary-elections',source=()=>'<a target="_blank" rel="noopener" href="'+gh+'">'+T('Read MEWC’s Ghana report','Lire le rapport du MEWC sur le Ghana')+' ↗︎</a>';
function storyEntries(language=fr?'fr':'en'){
const T=(a,b)=>language==='fr'?b:a
return [
['TECHIMG',T('Girls & technology','Filles et technologie'),T('Who helps girls turn a first line of code into a community project ?','Qui aide les filles à passer du code à un projet local ?').replace('project ?','project?'),T('A teacher can offer a room. A mentor can help test an idea. In western Kenya, Technovation highlights mentors working alongside girls. What would your school need to start a team?','Une salle, une idée et une équipe. Dans l’ouest du Kenya, Technovation présente des mentors qui accompagnent des filles. De quoi votre école aurait-elle besoin pour créer une équipe ?'),'https://www.technovation.org/blogs/this-is-technovation','Technovation'],
['TEAMIMG',T('Inspiration','Inspiration'),T('A mentor across borders, a business closer to home','Une mentor à distance pour une entreprise locale'),T('What would you ask a mentor in your first hour together? Try bringing one decision, such as how to price a new service. The Cherie Blair Foundation for Women connects women entrepreneurs with mentors online across borders.','Que demander à une mentor lors du premier échange ? Apportez une question concrète, comme le prix d’un nouveau service. La Fondation Cherie Blair met en relation des entrepreneures et des mentors en ligne à travers le monde.'),'https://cherieblairfoundation.org/what-we-do/programmes/mentoring/','Cherie Blair Foundation for Women'],
['WORKIMG',T('Funding','Financement'),T('Where African women’s organisations can look for funding','Où trouver des financements pour les organisations de femmes en Afrique ?'),T('Before writing a grant application, check the fund’s geographic reach, eligibility rules and current deadlines. Start with the African Women’s Development Fund and review its funding approach.','Avant de rédiger une demande, vérifiez les pays concernés, les critères et les échéances. Découvrez la stratégie du Fonds africain pour le développement de la femme.'),'https://awdf.org/what-we-do/resourcing/','African Women’s Development Fund']];
}
function draw(){
document.documentElement.lang=fr?'fr':'en';
window.stories=storyEntries()
window.projects=[
T(['Girls’ leadership clubs','With schools and women-led charities, run supervised workshops where girls interview a local leader and make a short audio story. Require consent and safeguarding procedures before sharing any work.'],['Clubs de jeunes dirigeantes','Avec les écoles et associations, organiser des ateliers encadrés où les filles interviewent une dirigeante locale. Obtenir le consentement et prévoir des mesures de protection avant toute diffusion.']),
T(['Career circles & mentoring','Choose a field to see a suggested session.'],['Cercles professionnels et mentorat','Choisissez un domaine pour découvrir un atelier.']),
T(['Women-led solutions lab','A local association brings a problem. Women researchers, designers and residents test a response together. For example, map the barriers to getting girls online, then test a shared computer club for six weeks.'],['Laboratoire de solutions porté par des femmes','Une association propose un défi. Des chercheuses, créatrices et habitantes recensent les obstacles à la connexion des filles puis testent un club informatique pendant six semaines.']),
T(['Partner with MEWC','Proposed partner exchange for women’s organisations, charities and universities. A partner could host a bilingual discussion, contribute verified local data or offer supervised placements. Explore MEWC’s existing coalition connections below.'],['Partenariats avec MEWC','Des associations de femmes, œuvres caritatives et universités pourraient accueillir un débat bilingue, fournir des données locales vérifiées ou proposer des stages encadrés. Découvrez le réseau actuel du MEWC.'])];
}
$('modal').onclose=()=>{clearInterval(timer);window.speechSynthesis?.cancel()}
function article(i){let s=stories[i];pop(s[2],'<p>'+s[3]+'</p><a target="_blank" rel="noopener" href="'+s[4]+'">'+s[5]+' ↗︎</a>')}
function project(i){let p=projects[i];pop(p[0],'<p>'+p[1]+'</p>'+(i==3?'<a href="https://soawr.org/soawr-members/make-every-woman-count-mewc/" target="_blank">SOAWR ↗︎</a>':i==1?T(['Technology|Build a first portfolio','Health|Find a research placement','Law|Prepare a community rights workshop','Arts & media|Pitch an audio documentary','Business|Price a service'],['Technologie|Créer un portfolio','Santé|Trouver un stage de recherche','Droit|Préparer un atelier sur les droits','Arts et médias|Proposer un documentaire sonore','Entrepreneuriat|Fixer un tarif']).map(a=>'<details><summary>'+a.split('|')[0]+'</summary>'+a.split('|')[1]+'</details>').join(''):''))}
function speak(id){if(!window.speechSynthesis){$('voice').textContent=T('Audio unavailable','Audio indisponible');return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance($(id).innerText);u.lang=fr?'fr-FR':'en-GB';u.onerror=()=>{$('voice').textContent=T('Audio unavailable','Audio indisponible')};speechSynthesis.speak(u)}
function film(){let lines=T(['Who speaks for women and girls when decisions are made?','Make Every Woman Count tracks women’s rights across Africa.','A single figure can open a debate. In Ghana, women held 14.5% of seats before the 2024 election.','Follow the source. Share the evidence. Start a conversation.'],['Qui porte la voix des femmes et des filles lors des décisions ?','Make Every Woman Count suit les droits des femmes en Afrique.','Au Ghana, les femmes occupaient 14,5 % des sièges avant les élections de 2024.','Vérifiez la source. Partagez les données. Ouvrez le débat.']);pop(T('Our story','Notre histoire'),'<div id=frame></div><button id=pause class=pill></button><button class=pill id=next>'+T('Next','Suite')+' →</button><details><summary>'+T('Transcript','Transcription')+'</summary>'+lines.join(' ')+'</details>');let i=0,running=false;function show(){let art=['<path d="M70 20H230V95H150L108 126V95H70Z"/><circle cx="112" cy="57" r="7"/><circle cx="150" cy="57" r="7"/><circle cx="188" cy="57" r="7"/>',Array.from({length:55},(_,k)=>'<circle cx="'+(40+22*(k%11))+'" cy="'+(25+22*Math.floor(k/11))+'" r="7"/>').join(''),'<circle cx="150" cy="70" r="60"/><text x="150" y="80" text-anchor="middle" fill="white" stroke="none" font-size="32">'+(fr?'14,5 %':'14.5%')+'</text>','<path d="M60 70L214 24M60 70L214 116"/>'+[60,214,214].map((x,k)=>'<circle fill="#46102c" cx="'+x+'" cy="'+[70,24,116][k]+'" r="21"/>').join('')];$('frame').innerHTML='<svg viewBox="0 0 300 140" stroke="#ffcf62" stroke-width="4" fill="none"><g>'+art[i]+'</g></svg><p>'+lines[i]+'</p>'+(i+1)+' / 4';if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('frame').querySelector('svg').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],700)}
function toggle(){clearInterval(timer);running=!running;if(running)timer=setInterval(()=>{if(i===3){toggle();return}i++;show()},5000);$('pause').textContent=running?'Pause':T('Play','Lecture')}
$('pause').onclick=()=>{if(!running&&i===3){i=0;show()}toggle()};$('next').onclick=()=>{if(running)toggle();i=(i+1)%4;show()};show();toggle()}

const logo='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.3"><path d="M2 7L21 27L10 39L2 31L21 11L14 4L2 16L24 41L46 16L34 4L27 11L46 31L38 39L27 27L46 7"/><path d="M24 16L29 22L24 28L19 22Z" fill="currentColor" stroke="none"/></svg>'
const loop='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg>'
const voice='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 10v4M7 5v14M12 2v20M17 7v10M22 10v4"/></svg>'
let selected='GH',other='RW',active=-1,progress=0,compareMode=false,focusId='GH',frozen=false
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const ids=Object.keys(countries),nameOf=k=>countries[k][fr?'fr':'en'],value=k=>snapshot().counts[k]||null,percentage=k=>value(k)?100*value(k)[1]/value(k)[0]:null,fmt=x=>x.toFixed(1).replace('.',fr?',':'.')+(fr?' %':'%')
const pct=k=>value(k)?fmt(percentage(k)):'—',date=()=>snapshotLabel(activeYear),type=()=>T('Lower or single chamber','Chambre basse ou unique')
function failure(k,year=snapshotYear(),language=fr?'fr':'en'){
 const T=(a,b)=>language==='fr'?b:a
 return k==='SD'&&+year>=2024?T('The IPU lists this parliament as suspended on this date.','L’UIP indique un parlement suspendu à cette date.'):k==='EH'?T('Western Sahara has no entry in this IPU ranking.','Le Sahara occidental ne figure pas dans ce classement de l’UIP.'):T('The IPU ranking has no confirmed seat counts for this date.','Le classement de l’UIP ne fournit pas de chiffres vérifiés pour cette date.')
}
const titleButtons=()=>T(['Atlas','Parliament','Compare','Stories','Get involved'],['Atlas','Parlement','Comparer','Récits','Participer'])
const options=(a,b)=>T(a,b)
const podium=(title,info,links)=>datePicker()+'<h2 class="'+(nameOf(selected).length>13?'long':'')+'">'+title+'</h2><p>'+info+'</p>'+links
const openLink=(url,label)=>'<a target="_blank" rel="noopener" href="'+url+'">'+label+' ↗︎</a>'
function pop(title,body){
 $('modal').innerHTML=`<button class=close aria-label="${T('Close','Fermer')}" onclick="$('modal').close()">×</button><div class=badge>MEWC · ${T('Design preview','Maquette')}</div><h2 id=heading>${title}</h2>${body}`
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
}
function designCredit(){
 return `<p><small>© 2026 Reuben Seyram Komla Agbozo<br>${T('Independent design concept prepared exclusively for MEWC’s evaluation. Reproduction, redistribution or implementation of the original design and software requires written permission. MEWC publications, data and third-party assets remain subject to their own terms.','Maquette indépendante réservée à l’évaluation du MEWC. Toute reproduction, redistribution ou mise en œuvre du design et du logiciel d’origine nécessite une autorisation écrite. Les publications du MEWC, les données et les éléments de tiers restent soumis à leurs conditions respectives.')}</small></p>`
}
function info(){
 pop(T('Reading the atlas','Lire l’atlas'),`<p>${T('The portrait is AI-generated. Choose a date to change the parliament, country profiles and comparisons together. Election reports keep their own dates. Regional groups follow MEWC’s country menu with Comoros in East Africa. The archive links to public reports. Ask MEWC looks up records locally. Each chair represents a filled seat in the lower or only chamber. Positions are illustrative. Gold highlights seats held by women.','Le portrait a été généré par IA. La date choisie s’applique au parlement, aux fiches pays et aux comparaisons. Les rapports électoraux gardent leurs dates. Les régions suivent le menu du MEWC avec les Comores en Afrique de l’Est. Les archives renvoient aux textes originaux. Les réponses utilisent des données locales. Chaque fauteuil représente un siège occupé à la chambre basse ou unique. Les positions sont schématiques. Les sièges occupés par des femmes figurent en or.')}</p><p>${date()} · ${openLink(snapshot().source,'IPU Parline')}</p><p>${T('Percentages are calculated from the counts and rounded once. For Ghana, 40 / 275 gives 14.5% before the election. IPU displays 14.6%. The incoming chamber had 276 seats.','Les pourcentages sont calculés à partir des effectifs et arrondis une fois. Au Ghana, 40 / 275 donne 14,5 % avant le scrutin. L’UIP affiche 14,6 %. Le nouveau Parlement comptait 276 sièges.')}</p>${source()}<p>${T('Missing counts are excluded from totals. Namibia’s December 2024 figure excludes non-voting presidential appointees.','Les totaux excluent les données manquantes. En décembre 2024, le décompte namibien exclut les membres nommés sans voix délibérative.')}</p><p>${T('The original textile designs are decorative. Map boundaries are illustrative and do not express a view on legal status.','Les motifs textiles originaux sont décoratifs. Le tracé des frontières ne prend aucune position sur le statut juridique des territoires.')}</p>${openLink('https://www.naturalearthdata.com/','Natural Earth 1:50m')}<details><summary>Instrument Serif · SIL Open Font License</summary><small style="white-space:pre-wrap">@@escape:assets/fonts/OFL.txt@@</small></details>${designCredit()}`)
}
function list(mode=0){
 compareMode=mode
 pop(mode===1?T('Compare with','Comparer avec'):T('Choose a country','Choisir un pays'),`<input id=find type=search aria-label="${T('Country name','Nom du pays')}" placeholder="${T('Type a country name','Saisir le nom d’un pays')}" oninput="matchesList()"><div id=matches></div>`)
 matchesList();$('find').focus()
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]/g,'')
function matchesList(){
 let key=norm($('find').value)
 $('matches').innerHTML=ids.filter(k=>(compareMode!==1||k!==selected&&value(k))&&(compareMode!==2||value(k))&&[countries[k].en,countries[k].fr,k].some(n=>norm(n).includes(key))).sort((a,b)=>nameOf(a).localeCompare(nameOf(b),fr?'fr':'en')).map(k=>`<button onclick="picked('${k}')">${nameOf(k)}</button>`).join('')||'<p>'+T('No matching country.','Aucun pays trouvé.')+'</p>'
}
function picked(k){
 $('modal').close()
 if(compareMode===1){other=k;content();return}
 if(compareMode===2){choose(k,true);return}
 choose(k)
}
function showPin(k){
 focusId=k
 let [x,y]=countries[k].xy
 $('label').textContent=nameOf(k)
 let pin=$('pin')
 pin.style.left=x/8.7+'%';pin.style.top=y/8.3+'%'
 pin.classList.toggle('below',y<110)
 $('label').style.transform='translateX('+(x<120?'35%':x>750?'-35%':'0')+')'
 document.querySelectorAll('#hits .active').forEach(n=>n.classList.remove('active'))
 $('c'+k).classList.add('active')
}
function mapSetup(){
 let islands=['CV','ST','KM','SC','MU']
 $('hits').innerHTML=ids.map(k=>`<path role="button" id="c${k}" data-code="${k}" d="${countries[k].d}"/>`).join('')+islands.map(k=>`<g aria-hidden="true" data-code="${k}" transform="translate(${countries[k].xy.join(' ')})"><circle r="21" fill="transparent"/><circle r="8" stroke="#ffcc83" fill="#20151190"/><circle r="3.4" fill="#ffca79"/></g>`).join('')
 $('hits').onpointerover=e=>{let k=e.target.closest('[data-code]')?.dataset.code;if(k&&progress<.02)showPin(k)}
 $('hits').onpointerleave=()=>showPin(selected)
 $('hits').onclick=e=>{let k=e.target.closest('[data-code]')?.dataset.code;if(k)choose(k)}
}
function choose(k,stay=false){
 selected=k;if(k===other)other=k==='GH'?'RW':'GH'
 showPin(k);buildSeats();content()
 if(!stay){if(progress>.04){jump(0,true);requestAnimationFrame(()=>jump(1))}else jump(1)}
}
function csv(){
 let v=value(selected),stamp=snapshot().date,rows=['country,iso2,date,chamber,filled_seats,women,percentage,source','"'+nameOf(selected).replaceAll('"','""')+'",'+selected+','+stamp+',lower_or_single,'+v[0]+','+v[1]+','+percentage(selected).toFixed(1)+','+snapshot().source]
 return '<a class=link download="MEWC-'+selected+'-'+stamp+'.csv" href="data:text/csv;charset=utf-8,'+encodeURIComponent(rows.join('\r\n'))+'">CSV ↓</a>'
}
function comparison(k){
 if(!value(k))return '<div class=compareRow>'+nameOf(k)+' · '+T('No data','Données indisponibles')+'</div>'
 let [n,w]=value(k)
 return `<div class=compareRow><div class=pair><b>${nameOf(k)}</b><strong>${pct(k)}</strong></div><div class=meter><span style="width:${percentage(k)}%"></span></div><div class=detail>${T(w+' women among '+n+' members',w+' femmes sur '+n+' parlementaires')}</div></div>`
}
