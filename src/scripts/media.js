function softList(items,nested=false){
 const tag=nested?'h3':'h2'
 return '<div class=softList>'+items.map(([title,body,link,txt],i)=>`<div class=softRow><${tag}><em>0${i+1}</em>　${title}</${tag}><div><p>${body}</p>${!link?'':link.startsWith('https:')?sourceList(link,txt||T('Read more','Lire la suite')):link}</div></div>`).join('')+'</div>'
}
function mediaView(r){
 const d=mewcWeb,partner=d+'community/mewc-partners',org=d+'about-us/what-is-mewc',join=d+'about-us/get-involved',contact=d+'about-us/contact-us'
 const photoAlt=[
   T('A woman in a purple shirt uses a laptop with a blue keyboard.','Une femme en chemise violette utilise un ordinateur portable au clavier bleu.'),
   T('Three people laugh together at a table with two laptops and notebooks.','Trois personnes rient autour d’une table avec deux ordinateurs portables et des carnets.'),
   T('A group works around a wooden table with laptops, one displaying a chart.','Un groupe travaille autour d’une table en bois avec des ordinateurs portables. Un écran affiche un graphique.')
 ]
 const to=(slug,label)=>pageJump(slug,label),pict=i=>typeof savingData!=='undefined'&&savingData?illustration:`<img class=featurePhoto src="${deskPhotos[i]}" alt="${siteEsc(photoAlt[i])}">`
 const intro=(a,b,c)=>`<div class=deskIntro>${pageTitle(a,b)}<p>${c}</p></div>`
 const lead=(a,b,c,actions,visual)=>`<div class=spread><div class=mediaTitle>${pageTitle(a,b)}<p>${c}</p><div class=deskActions>${actions}</div></div>${visual}</div>`
 const watch=`<button class="pill primary" onclick="film()">▷ ${T('Our story','Notre histoire')} · 0:20</button>`
 const illustration=`<div class=illustrate aria-hidden=true><div class=brandArt>${logo}</div></div>`
 const listenArt=`<div class=illustrate aria-hidden=true><svg viewBox="0 0 400 250">${Array.from({length:55},(_,i)=>{let h=12+Math.abs(Math.cos(i*.24)*Math.sin(i*13.5)*173);return `<rect x="${10+7*i}" y="${125-h/2}" width="3.6" height="${h}" fill="${i%3?'#fcc487':'#c87965'}" rx="2"/>`}).join('')}</svg></div>`
 const partnerLink=sourceList(partner,T('MEWC partner directory','Annuaire des partenaires'))
 const programme=T('Programme ideas for discussion. These are examples of possible activities.','Pistes de programmes à discuter. Voici des exemples d’activités possibles.')
 switch(r){
 case 'news':case 'audio':return newsroomView(r,{lead,pict,watch,listenArt})
 case 'features':return lead(T('Her first','Sa première'),T('line of code','ligne de code'),stories[0][3],sourceList(stories[0][4],stories[0][5]),pict(0))+
 `<div class=bookHead><h2>${T('A workshop for a school club','Un atelier pour un club scolaire')}</h2><span class=eyebrow>${T('Activity idea','Idée d’activité')}</span></div>`+softList([
 [T('Listen first','Commencer par écouter'),T('Ask girls to identify a problem they see on the way to school or in their classroom. Pick one the group can explore safely.','Invitez les filles à décrire une difficulté rencontrée en classe ou sur le chemin de l’école. Choisissez un sujet que le groupe peut explorer en sécurité.')],
 [T('Sketch the first screen','Dessiner le premier écran'),T('Give each team paper and pencils. A classmate should be able to try out the idea by pointing to the next step on the page.','Distribuez du papier et des crayons. Une camarade doit pouvoir tester le projet en montrant du doigt la prochaine étape sur la feuille.')],
 [T('Find a mentor','Trouver une mentor'),T('Invite a local engineer to help the group turn the paper design into a working demo. Keep sessions supervised by the school.','Invitez une ingénieure à transformer la maquette en démonstration avec le groupe, sous la supervision de l’école.'),to('mentor',T('Explore career circles','Découvrir le mentorat'))]],true)
 case 'projects':return lead(T('Local','Projets'),T('projects','locaux'),programme,to('network',T('Build a partnership','Créer un partenariat')),pict(2))+softList(projects.map((p,i)=>[p[0],p[1],i===1?to('mentor',T('Choose a field','Choisir un domaine')):i===3?to('network',T('Explore collaboration','Collaborer')):'']))
 case 'mentor':return lead(T('Career','Cercles'),T('circles','professionnels'),T('A proposed mentoring format. Choose a field, bring a question and leave the first meeting with one thing to try.','Une proposition de mentorat. Choisissez un domaine et préparez une question pour repartir de la première rencontre avec une piste concrète.'),sourceList(stories[1][4],T('Explore existing mentoring','Découvrir un programme existant')),pict(1))+
 softList(T([['Technology','Bring a first portfolio. Choose one project to explain to a technical interviewer.'],['Health research','Prepare a one-paragraph pitch for a research placement.'],['Law and advocacy','Plan an accessible workshop where a community group can discuss rights.'],['Arts and media','Pitch a short audio documentary to an editor. Discuss how to obtain consent from participants.'],['Entrepreneurship','Estimate time, materials and overheads before pricing a service.']], [['Technologie','Présentez votre portfolio. Choisissez un projet à expliquer lors d’un entretien technique.'],['Recherche en santé','Préparez une courte présentation pour demander un stage de recherche.'],['Droit et plaidoyer','Concevez un atelier accessible sur les droits avec une association.'],['Arts et médias','Présentez un projet de documentaire audio et discutez du consentement des personnes interrogées.'],['Entrepreneuriat','Calculez le temps, les matériaux et les frais généraux avant de fixer un tarif.']]))
 case 'opportunities':return intro(T('Find an','Saisir une'),T('opportunity','opportunité'),T('Explore funding, training and calls for participation. Check each provider for deadlines and availability.','Financement, formation et appels à participation. Consultez chaque organisme pour les dates limites et les places disponibles.'))+softList([
 [T('Fellowships & scholarships','Bourses et formations'),T('Explore MEWC’s collection of opportunities for study and training.','Consultez les possibilités d’études et de formation recensées par le MEWC.'),d+'tools/fellowship-a-scholarship','MEWC'],
 [T('Funding for women-led organisations','Financer les organisations de femmes'),stories[2][3],stories[2][4],stories[2][5]],
 [T('Get involved with MEWC','Participer avec le MEWC'),T('See the status of research and communications opportunities on the official page.','Vérifiez les offres de recherche et de communication sur la page officielle.'),join,'MEWC']])
 case 'network':return intro(T('Work','Agir'),T('together','ensemble'),projects[3][1])+softList([
 [T('School or charity','École ou association'),projects[0][1],to('features',T('Workshop idea','Idée d’atelier'))],
 [T('University or research team','Université ou équipe de recherche'),T('Compare data definitions across two election reports. Document the source and date of every figure before sharing it.','Comparez les définitions de deux rapports électoraux. Documentez la date et la source de chaque chiffre avant de le diffuser.'),to('archive',T('Open the archive','Ouvrir les archives'))],
 [T('Women’s network','Réseau de femmes'),T('Invite advocates in two countries to discuss a shared concern and choose one action they could take together.','Invitez des militantes de deux pays à parler d’un enjeu commun et à choisir une action conjointe.'),to('partners',T('Partner directory','Annuaire'))]])+outreachView(true)
 case 'about':return lead(T('Make every','Chaque femme'),T('woman count','compte'),T('Since 2010, Make Every Woman Count has documented women’s rights across Africa. Its research helps communities ask what their governments have promised and what has changed.','Depuis 2010, Make Every Woman Count documente les droits des femmes en Afrique. Ses recherches aident les communautés à examiner les engagements publics et les progrès accomplis.'),watch+sourceList(org,T('About MEWC','À propos du MEWC')),illustration)+softList([[T('Follow the evidence','Suivre les données'),T('Start with one election, compare countries, then trace changes over time.','Commencez par une élection, comparez les pays et suivez leur évolution.'),to('work',T('Explore the work','Voir les travaux'))]])
 case 'work':return intro(T('Our','Notre'),T('work','travail'),T('MEWC follows political participation and the rights of women across 55 African countries.','Le MEWC suit la participation politique et les droits des femmes dans 55 pays africains.'))+softList([
 [T('Monitor elections','Suivi électoral'),T('Track candidates, parliamentary representation and electoral changes through the original reports.','Consultez les rapports sur les candidatures, la représentation parlementaire et les réformes électorales.'),to('archive',T('Find a report','Trouver un rapport'))],
 [T('Make comparisons','Comparaisons'),T('See how women’s representation varies across countries on the same date.','Comparez la représentation des femmes dans différents pays à la même date.'),to('observatory',T('Data Observatory','Observatoire'))],
 [T('Support advocacy','Appui au plaidoyer'),T('Take a country brief, a source and a chart into the next conversation.','Apportez à votre prochaine réunion une fiche, une source et un graphique.'),to('resources',T('Open the toolkit','Ouvrir les outils'))]])
 case 'partners':return intro(T('Working','Nos'),T('partners','partenaires'),T('Organisations featured in MEWC’s published directory and coalition network.','Organisations citées dans l’annuaire du MEWC et dans son réseau de coalitions.'))+softList([
 ['NUWA · '+nameOf('TZ'),T('Njombe Usawa Women Association works with rural communities on health and women’s rights to property and inheritance.','Njombe Usawa Women Association travaille avec les communautés rurales sur la santé et les droits de propriété et de succession des femmes.'),partnerLink],
 ['AFPDE · '+nameOf('CD'),T('The Association des femmes pour la Promotion et le Développement Endogène supports women and girls in South Kivu.','L’Association des femmes pour la Promotion et le Développement Endogène soutient les femmes et les filles au Sud-Kivu.'),partnerLink],
 ['SOAWR',T('Explore the coalition working on the rights of women in Africa.','Découvrez la coalition pour les droits des femmes en Afrique.'),'https://soawr.org/soawr-members/make-every-woman-count-mewc/',T('MEWC member profile','Fiche du MEWC')]])
 case 'contact':return lead(T('Get in','Nous'),T('touch','contacter'),T('Use MEWC’s official contact page for organisational enquiries. For a question about a figure, include its country, date and source.','Utilisez la page de contact officielle pour toute demande. Si votre question porte sur un chiffre, précisez le pays, la date et la source.'),sourceList(contact,T('Contact MEWC','Contacter le MEWC'))+to('network',T('Partnership ideas','Idées de partenariat')),illustration)+outreachView(false)
 }
}

function newsroomView(section,tools={}){
 const items=newsIndex().filter(item=>item.section===section)
 const {lead,pict,watch,listenArt}=tools
 const site=mewcWeb, audio=section==='audio', news=section==='news'
 let hero,title,more
 if(news){
   hero=lead(T('Beyond','Au-delà'),T('the ballot','du vote'),
     T('From weekend coding classes in Ghana to a seat in Benin’s National Assembly, where do women and girls get to make decisions?','Des cours de code du week-end au Ghana aux sièges de l’Assemblée nationale du Bénin, où les femmes et les filles peuvent-elles prendre des décisions ?'),
     pageJump('features',T('School workshop idea','Idée d’atelier scolaire'))+pageJump('audio',T('Podcasts & film','Podcasts et film')),pict(0))
   title=T('News & blog','Actualités et blog')
   more=sourceList(site+'news-1',T('MEWC news','Actualités du MEWC'))+sourceList(site+'blog-main',T('MEWC blog','Blog du MEWC'))
 }else if(audio){
   hero=lead(T('Voices','Des voix'),T('of change','pour agir'),
     T('Watch a 20-second introduction to MEWC. Then listen to SOAWR’s All Things Maputo Protocol in English, or read the summaries below. Audio opens on Spotify.','Découvrez le MEWC en 20 secondes. Écoutez ensuite le podcast All Things Maputo Protocol de SOAWR en anglais sur Spotify ou lisez les résumés en français.'),
     watch,listenArt)
   title=T('Selected episodes','Épisodes choisis')
   more=sourceList('https://soawr.org/news-updates/podcast/',T('All episodes at SOAWR','Tous les épisodes sur SOAWR'))+
     sourceList('https://www.youtube.com/watch?v=C_rn1E4lc4c',T('Equality Now street interview · Kenya','Micro-trottoir d’Equality Now · Kenya'))
 }else{
   hero=`<div class=deskIntro>${pageTitle(T('Selected','Choix de'),T('publications','publications'))}<p>${T('Explore MEWC research and joint publications on elections, public policy and women’s rights. Each summary links to the original publication.','Découvrez les travaux du MEWC et de ses partenaires sur les élections, les politiques publiques et les droits des femmes. Chaque résumé renvoie à la publication originale.')}</p></div>`
   title=T('Reading list','À lire')
   more=sourceList(site+'community/mewc-publication',T('All MEWC publications','Toutes les publications du MEWC'))+sourceList('https://issuu.com/mewc',T('Digital bookshelf','Bibliothèque numérique'))+pageJump('archive',T('Election reports','Rapports électoraux'))
 }
 const filters=new Map([['',T('All','Tout')],...items.map(item=>[item.topic,item.kind])])
 const controls=audio?'':`<div class=storyFilters role=group aria-label="${T('Filter by topic','Filtrer par thème')}">${[...filters].map(([key,label])=>`<button type=button aria-pressed="${!key}" data-topic="${key}" onclick="filterNews(this)">${siteEsc(label)}</button>`).join('')}</div>`
 const entries=items.map(item=>{
   const {title,topic,kind,publisher,summary,date,url,lang,minutes,reading}=item
   const label=audio?T('Play on Spotify','Écouter sur Spotify'):news?T('Read on MEWC','Lire sur le site du MEWC'):T('Read original','Lire l’original')
   const link=(href,name)=>`<a class=moreLink href="${siteEsc(href)}" rel="noopener" target="_blank" aria-label="${siteEsc(name+' · '+title)}">${siteEsc(name)} ↗︎</a>`
   return `<article class="softRow storyItem" data-topic="${topic}">
   <div><div class=eyebrow>${siteEsc(kind)} · <time datetime="${date}">${dated(date)}</time>${minutes?' · '+minutes+' min':''}</div>
   <h3>${siteEsc(title)}</h3></div>
   <div><p>${siteEsc(summary)}</p>
   <p class=caption>${siteEsc(publisher)} · Source ${lang}</p>
   <div class=storyLinks>${link(url,label)}${reading?link(reading,T('Related reading','À lire aussi')):''}</div></div></article>`
 }).join('')
 const credits=news?`<p class=caption>${T('Dates show when MEWC posted each piece. The credit names the original publisher.','Chaque date indique la mise en ligne par le MEWC. La mention sous le résumé indique la source d’origine.')}</p>`:''
 return hero+`<div class=bookHead><h2>${title}</h2><span class=caption role=status id=newsCount>${newsTotal(items.length)}</span></div>${credits}${controls}<div id=storyFeed>${entries}</div><div class=deskActions>${more}</div>`
}
function newsTotal(n){
 return n+' '+(n===1?T('result','résultat'):T('results','résultats'))
}
function filterNews(trigger){
 const key=trigger.dataset.topic
 let n=0
 for(const button of trigger.parentElement.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button===trigger))
 for(const entry of $('storyFeed').children){
   entry.hidden=!!key&&entry.dataset.topic!==key
   if(!entry.hidden)n++
 }
 $('newsCount').textContent=newsTotal(n)
}

function outreachView(network){
 const address='info@makeeverywomancount.org'
 const subject=network?T('Partnership idea','Idée de partenariat'):T('Research or accessibility enquiry','Données ou accessibilité')
 const body=network?
   T('Hello MEWC,\n\nOur organisation [name] works in [place]. We would like to explore [activity] with [community]. We can contribute [resources]. Who could we speak with about a first step?\n\nThank you,','Bonjour,\n\nNotre organisation [nom] agit à [lieu]. Nous souhaitons explorer [activité] avec [communauté]. Nous pouvons apporter [ressources]. À qui nous adresser pour une première discussion ?\n\nMerci,'):
   T('Hello MEWC,\n\nPage or publication [link]\nCountry and date [if relevant]\nQuestion, correction or access issue [details]\nSupporting source or preferred format [details]\n\nThank you,','Bonjour,\n\nPage ou publication [lien]\nPays et date [si nécessaire]\nQuestion, correction ou problème d’accès [détails]\nSource ou format souhaité [détails]\n\nMerci,')
 const mail='mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body.replaceAll('\n','\r\n'))
 return `<div class="focusNote outreachBox"><div><h2>${network?T('Propose a partnership','Proposer un partenariat'):T('Corrections & access','Corrections et accessibilité')}</h2>
 <p>${T('Open a draft in your email app and replace the brackets before sending. Omit private information about participants.','Ouvrez un brouillon dans votre messagerie et remplacez les éléments entre crochets avant l’envoi. Évitez les informations privées sur les participants.')}</p>
 <a class=moreLink href="${siteEsc(mail)}">${T('Prepare email','Préparer un courriel')} ↗︎</a></div>
 <div><p>${address}</p><details><summary>${T('Preview or copy the draft','Voir ou copier le brouillon')}</summary><p>${siteEsc(body)}</p></details></div></div>`+
 (network?'':softList([
 [T('Check a figure','Vérifier un chiffre'),T('Compare the date, chamber and seat count with the linked source. For a correction, include the original figure, proposed change and evidence. Only the publisher can confirm a revision.','Vérifiez la date, la chambre et le nombre de sièges dans la source. Pour une correction, joignez le chiffre publié, votre proposition et un justificatif. Seul l’éditeur peut confirmer une révision.'),pageJump('archive',T('Find an election report','Trouver un rapport électoral'))],
 [T('Reading options','Options de lecture'),T('Use the Tab key to move between controls. Select low data mode to skip large images, or ivory mode for a lighter page. If something is inaccessible, describe the page, the barrier and your preferred format.','La touche Tab permet de parcourir les commandes. Choisissez le mode faible débit pour éviter les grandes images ou le fond ivoire pour une page plus claire. Signalez la page concernée, l’obstacle et le format souhaité.'),`<button class=moreLink onclick="preferences()">${T('Display & data','Affichage et données')} ↗︎</button>`]
 ]))
}
