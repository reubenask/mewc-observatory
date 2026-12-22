// These are independently dated indicators from MEWC's Ghana monitoring report.
// Their denominators differ. The rows are not a progression through a funnel.
function electionFacts(language=fr?'fr':'en'){
 const T=(en,fr)=>language==='fr'?fr:en
 const ghBefore=surveyYears['2024'].counts.GH
 return [
 [T('Registered voters','Électorat inscrit'),9689980,18774159,'2024-12-07'],
 [T('Parliamentary candidates','Candidatures législatives'),119,801,'2024-12-07'],
 [T('Outgoing parliament','Parlement sortant'),ghBefore[1],ghBefore[0],'2024-12-01']
 ]
}
const electionNum=(x,language=fr?'fr':'en')=>x.toLocaleString(language==='fr'?'fr-FR':'en-GB')
function electionFocus(){
 return `<div class=bookHead><h2>${T('Women in Ghana’s election','Les femmes et le scrutin ghanéen')}</h2><button class=moreLink onclick="saveFacts()">Excel ↓</button></div>
 <div class=electionGrid>${electionFacts().map(([t,w,n,stamp])=>`<div><span class=eyebrow>${t}</span><strong>${fmt(100*w/n)}</strong><div class=factLine><span style="width:${100*w/n}%"></span></div><p>${electionNum(w)} / ${electionNum(n)}</p><small>${dated(stamp)}</small></div>`).join('')}</div>
 <p class=caption>${T('Each group has a different denominator. Registered voters include everyone on the roll, regardless of turnout.','Chaque groupe a son propre dénominateur. L’électorat inscrit comprend toutes les personnes inscrites, quelle que soit la participation.')}</p>
 <div class=deskActions>${sourceList(gh,T('MEWC · Original report','MEWC · Rapport original'))}<button class=moreLink onclick="ask(fr?'Combien de femmes candidates aux législatives au Ghana en 2024 ?':'How many women were parliamentary candidates in Ghana in 2024?')">${T('Ask about candidates','Question sur les candidatures')} ↗︎</button></div>`
}
function saveFacts(){excelFile([['country','date','group','women','total','women_share_percent','source'],...electionFacts().map(([t,w,n,stamp])=>['GH',stamp,t,w,n,+(100*w/n).toFixed(1),gh])],'Ghana-2024-indicators.xlsx')}
// Only published briefs and reviewed extracts can supply election figures.
// An archive entry alone provides a link, never an inferred count.
function electionRecords(k,metric,language){
 const records=[]
 if(metric==='candidates'||metric==='election_date'){
   for(const [key,r] of Object.entries(migratedReports)){
     if(reportCountry(key)!==k||!/^[A-Z]{2}(?:-\d{4}(?:-\d{2,})?)?$/.test(key))continue
     records.push({key,date:r.date,women:r.women,total:r.total,url:r.url,
       title:r.title?.[language],published:r.published,
       caveat:metric==='candidates'?r.caveat?.[language]:'',
       passage:metric==='candidates'?r.passage:''})
   }
 }
 if(k==='GH'&&metric==='voters'){
   const [,women,total,date]=electionFacts(language)[0]
   records.push({women,total,date,url:gh,title:migratedReports.GH?.title?.[language],published:migratedReports.GH?.published})
 }
 if(typeof reviewedEvidence!=='undefined'){
   for(const r of reviewedEvidence){
     if(r.country===k&&r.metric===metric&&typeof r.passage==='string'&&r.passage.trim())records.push(r)
   }
 }
 return records.filter(r=>typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&
   Number.isFinite(Date.parse(r.date))&&new Date(r.date).toISOString().slice(0,10)===r.date&&
   typeof r.url==='string'&&/^https:\/\/[^\s]+$/i.test(r.url))
}
function localNotes(q,keys,year,k,language=fr?'fr':'en'){
 const T=(en,fr)=>language==='fr'?fr:en
 const note=(message,links,route='',label='')=>({message,links,route,label})
 if(keys.length||/\b(parliament\w*|parlement\w*|how many|combien|stat\w*|percentage|president\w*|candidate\w*|rate|highest|lowest|rank\w*|share|seat\w*|siege\w*|pourcentage|20\d\d|today|current\w*)\b/.test(q))return
 const stories=storyEntries(language)
 const pages=[
 [/\b(what is mewc|who is mewc|what does mewc (do|mean|stand for)|what is make every woman count|what do you do|mission|que fait (le )?mewc|qui (est|sommes nous) (le )?mewc|what is your work|about mewc)\b/,'work',T('MEWC documents women’s rights and political participation across Africa. Since 2010 it has gathered evidence that communities can use to question decision-makers.','Depuis 2010, le MEWC documente les droits des femmes et leur participation politique en Afrique pour aider les communautés à demander des comptes aux responsables.'),'MEWC',mewcWeb+'about-us/what-is-mewc'],
 [/\b(mentor\w*|career circles|mentorat)\b/,'mentor',stories[1][3],stories[1][5],stories[1][4]],
 [/\b(funding|funders|grants|financement\w*|subventions?)\b/,'opportunities',stories[2][3],stories[2][5],stories[2][4]],
 [/\b(coding|girls in tech\w*|girls and tech\w*|technovation|filles et technologie)\b/,'features',stories[0][3],stories[0][5],stories[0][4]],
 [/\b(podcast\w*|maputo protocol|protocole de maputo)\b/,'audio',T('SOAWR’s podcast explores how advocates put the Maputo Protocol on women’s rights into practice.','Le podcast de SOAWR explore la mise en œuvre du Protocole de Maputo sur les droits des femmes.'),'SOAWR','https://soawr.org/news-updates/podcast/'],
 [/\b(partners|partners of mewc|partenaires)\b/,'partners',T('MEWC’s published directory includes NUWA in Tanzania and AFPDE in DR Congo.','Le répertoire du MEWC cite notamment NUWA en Tanzanie et AFPDE en RD Congo.'),'MEWC',mewcWeb+'community/mewc-partners'],
 [/\b(contact mewc|contact you|contacter (le )?mewc)\b/,'contact',T('MEWC lists its contact details on its official website.','Le MEWC publie ses coordonnées sur son site officiel.'),'MEWC',mewcWeb+'about-us/contact-us']
 ]
 for(const [pattern,route,info,name,url] of pages)if(pattern.test(q))return note(info,[[name,url]],route,T('Explore this topic','En savoir plus'))
}
