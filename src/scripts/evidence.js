// These are independently dated indicators from MEWC's Ghana monitoring report.
// Their denominators differ. The rows are not a progression through a funnel.
function electionFacts(){
 const ghBefore=surveyYears['2024'].counts.GH
 return [
 [T('Registered voters','Électorat inscrit'),9689980,18774159,'2024-12-07'],
 [T('Parliamentary candidates','Candidatures législatives'),119,801,'2024-12-07'],
 [T('Outgoing parliament','Parlement sortant'),ghBefore[1],ghBefore[0],'2024-12-01']
 ]
}
const electionNum=x=>x.toLocaleString(fr?'fr-FR':'en-GB')
function electionFocus(){
 return `<div class=bookHead><h2>${T('Women in Ghana’s election','Les femmes et le scrutin ghanéen')}</h2><button class=moreLink onclick="saveFacts()">Excel ↓</button></div>
 <div class=electionGrid>${electionFacts().map(([t,w,n,stamp])=>`<div><span class=eyebrow>${t}</span><strong>${fmt(100*w/n)}</strong><div class=factLine><span style="width:${100*w/n}%"></span></div><p>${electionNum(w)} / ${electionNum(n)}</p><small>${dated(stamp)}</small></div>`).join('')}</div>
 <p class=caption>${T('Each group has a different denominator. Registered voters include everyone on the roll, regardless of turnout.','Chaque groupe a son propre dénominateur. L’électorat inscrit comprend toutes les personnes inscrites, quelle que soit la participation.')}</p>
 <div class=deskActions>${sourceList(gh,T('MEWC · Original report','MEWC · Rapport original'))}<button class=moreLink onclick="ask(fr?'Combien de femmes candidates aux législatives au Ghana en 2024 ?':'How many women were parliamentary candidates in Ghana in 2024?')">${T('Ask about candidates','Question sur les candidatures')} ↗</button></div>`
}
function saveFacts(){excelFile([['country','date','group','women','total','women_share_percent','source'],...electionFacts().map(([t,w,n,stamp])=>['GH',stamp,t,w,n,+(100*w/n).toFixed(1),gh])],'Ghana-2024-indicators.xlsx')}
function localNotes(q,keys,year,k){
 const note=(message,links,route='',label='')=>({message,links,route,label})
 if(k==='GH'&&year==='2024'&&keys.length<2){
   let i=/\b(registered voters|registered to vote|registre electoral|listes electorales|electrices inscrites|inscrites|electorat inscrit)\b/.test(q)?0:/\b(candidates?|candidats?|candidatures?)\b/.test(q)&&/\b(parliament\w*|parlement\w*|legislat\w*)\b/.test(q)?1:-1
   if(i>=0&&!/\b(compare|vs|after|who|why|pourquoi|nom|names|won|parties|quelle coalition|elected|elues|party)\b/.test(q)){
     const [t,w,n]=electionFacts()[i]
     return {...note(T('Ghana, 7 December 2024. Women made up '+fmt(100*w/n)+' of '+t.toLowerCase()+' ('+electionNum(w)+' of '+electionNum(n)+').','Ghana, 7 décembre 2024. '+t+' · '+electionNum(w)+' femmes sur '+electionNum(n)+' ('+fmt(100*w/n)+').'),[['MEWC · Ghana',gh]]),profile:'GH'}
   }
 }
 if(keys.length||/\b(parliament\w*|parlement\w*|how many|combien|stat\w*|percentage|president\w*|candidate\w*|rate|highest|lowest|rank\w*|share|seat\w*|siege\w*|pourcentage|20\d\d|today|current\w*)\b/.test(q))return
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
