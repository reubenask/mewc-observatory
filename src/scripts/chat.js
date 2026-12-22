// Ask MEWC looks up the local atlas and report index. Messages stay in memory.
function ask(seed=''){mewcChat(seed)}
const mewcChat=(()=>{
 let box,log,input,send,session,voiceButton,focusBack,chatHistory=[],draft=''
 const L=(a,b)=>T(a,b)
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 const siteLanguage=()=>fr?'fr':'en'
 function words(language){
   const french=language==='fr'
   return {L:(en,fr)=>french?fr:en,nameOf:k=>countries[k][language],
     fmt:n=>n.toFixed(1).replace('.',french?',':'.')+(french?' %':'%')}
 }
 // The site and the conversation have independent languages. A country,
 // a year or "Source?" alone carries forward the previous turn's language.
 function questionLanguage(q,fallback){
   const {rest}=countrySearch(q)
   const french=rest.match(/\b(quels?|quelles?|qui|que|quoi|quand|comment|combien|pourquoi|ou|est|sont|ete|au|aux|dans|en|le|la|les|une?|du|des|pour|et|avec|avant|apres|bonjour|salut|merci|aide|svp|montrer|voir|chercher|trouver|donne\w*|afficher|citer|chiffres?|femmes?|filles?|parlement\w*|deputees?|sieges?|pourcentage|proportionnelle|candidatures?|candidats?|elue?s?|scrutin|legislatives|rapport\w*|comparer|ecart|classement|tendance\w*|partenaires|financement\w*|aujourd|maintenant|actuel\w*|dernier\w*|disponible\w*|novembre|decembre)\b/g)
   const english=rest.match(/\b(what|who|when|how|which|why|where|is|are|was|were|did|does|it|the|in|for|on|and|with|before|after|hi|hello|thanks|thank|help|please|show|find|give|tell|cite|figure\w*|numbers?|wom[ae]n|girls?|parliament\w*|mps?|seats?|percent\w*|share|candidates?|elected|won|reports?|compare|gap|rank\w*|trends?|highest|lowest|partners|funding|today|now|current\w*|latest|available|newest|november|december|polls?|polling|ballot)\b/g)
   const score=(french?.length||0)-(english?.length||0)
   return score>0?'fr':score<0?'en':fallback
 }
 const safe=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
 const icon=s=>'<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+s+'"/></svg>'
 const aliases={CF:['CAR','RCA','Centrafrique'],CV:['Cape Verde'],CD:['DRC','RDC','Democratic Republic of the Congo','Democratic Republic of Congo','République démocratique du Congo','Congo Kinshasa'],CG:['Congo Brazzaville','Republic of Congo'],CI:['Ivory Coast'],SZ:['Swaziland'],ST:['Sao Tome']}
 const countryWords=()=>ids.flatMap(k=>[countries[k].en,countries[k].fr,...(aliases[k]||[])].map(n=>[norm(n),k])).sort((a,b)=>b[0].length-a[0].length)
 function countrySearch(q){
   let text=' '+q+' ',matched=[]
   for(const [word,k] of countryWords()){
     const at=text.indexOf(' '+word+' ')
     if(at<0)continue
     matched.push([at,k])
     text=text.slice(0,at+1)+' '.repeat(word.length)+text.slice(at+word.length+1)
   }
   return {keys:[...new Set(matched.sort((a,b)=>a[0]-b[0]).map(a=>a[1]))],rest:norm(text)}
 }
 function initial(){
   const pageKey=typeof argNow!=='undefined'&&Object.hasOwn(migratedReports,argNow)?argNow:''
   const k=pageKey?reportCountry(pageKey):typeof argNow!=='undefined'&&ids.includes(argNow)?argNow:selected
   return {k,previous:null,lastKeys:[],year:snapshotYear(),language:siteLanguage(),evidence:null,
     report:pageKey&&typeof routeNow!=='undefined'&&routeNow==='report'?{year:migratedReports[pageKey].date.slice(0,4)}:null}
 }
 const calendarDate=(stamp,language)=>new Intl.DateTimeFormat(language==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(stamp+'T00:00:00Z')).replace(/^1 /,language==='fr'?'1ᵉʳ ':'1 ')
 function readAtlas(yr,language=siteLanguage()){
   const observation=surveyYears[yr||snapshotYear()]
   const {fmt}=words(language)
   const seats=k=>observation.counts[k]
   const share=k=>seats(k)?100*seats(k)[1]/seats(k)[0]:null
   const label=()=>calendarDate(observation.date,language)
   return {date:label,sourceURL:observation.source,stamp:observation.date,value:seats,percentage:share,pct:k=>seats(k)?fmt(share(k)):'—'}
 }
 function mismatchedDate(q,stamp){
   const months=['jan[a-z]*','feb[a-z]*|fev[a-z]*','mar|march|mars','apr|april|avr|avril','may|mai','jun[a-z]*|juin','jul[a-z]*|juillet','aug[a-z]*|aou[a-z]*','sep[a-z]*','oct[a-z]*','nov[a-z]*','dec[a-z]*']
   const iso=q.match(/\b((?:19|20)\d\d) (0?\d|1[012]) (\d{1,2})\b/)
   if(iso)return [iso[1],iso[2].padStart(2,'0'),iso[3].padStart(2,'0')].join('-')!==stamp
   const m=months.findIndex(pattern=>new RegExp('\\b(?:'+pattern+')\\b').test(q))
   if(m===-1)return false
   const day=q.match(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th|er)? (?:'+months[m]+')\\b'))||q.match(new RegExp('\\b(?:'+months[m]+') (\\d{1,2})(?:st|nd|rd|th|er)?\\b'))
   return m+1!==Number(stamp.slice(5,7))||!!(day&&Number(day[1])!==Number(stamp.slice(8)))
 }

 // Election dates do not follow the IPU survey calendar. Use each report's
 // event date even when publication was in a different year.
 function electionAnswer({k,metric,years,rest,latest,language,state,answer}){
   const {L,nameOf,fmt}=words(language)
   const name=nameOf(k),date=stamp=>calendarDate(stamp,language)
   const label={
     candidates:L('Parliamentary candidates','Candidatures législatives'),
     voters:L('Registered voters','Électorat inscrit'),
     elected:L('Women elected','Femmes élues'),
     quota:L('Quota','Quota'),
     seats:L('Seats in the report','Sièges selon le rapport'),
     election_date:L('Election date','Date du scrutin')
   }[metric]
   const records=electionRecords(k,metric,language).sort((a,b)=>b.date.localeCompare(a.date))
   const matches=records.filter(r=>(!years.length||years.includes(r.date.slice(0,4)))&&!mismatchedDate(rest,r.date))
   const dates=[...new Set(matches.map(r=>r.date))]
   const choices=dates.slice(0,6).map(day=>name+' · '+label+' · '+date(day))
   const scope=[name,label,...years].join(' · ')
   const unavailable=()=>answer(scope+'. '+L('I can’t verify this from a reviewed election record.','Je ne peux pas le vérifier à partir d’un relevé électoral validé.'),{archive:k})
   if(!matches.length)return unavailable()
   if(years.length>1||(!latest&&dates.length>1)){
     const missing=years.filter(y=>!dates.some(day=>day.startsWith(y)))
     const gap=missing.length?L(' No reviewed record for ',' Aucun relevé validé pour ')+missing.join(', ')+'.':''
     state.report={metric}
     return answer(name+' · '+label+'. '+L('Which election date should I use?','Quelle date de scrutin souhaitez-vous consulter ?')+gap,{next:choices,archive:k})
   }
   const sameDay=matches.filter(r=>r.date===dates[0]),r=sameDay[0]
   const numeric=metric!=='election_date'&&metric!=='quota'
   if(numeric&&sameDay.some(({women,total})=>!Number.isInteger(women)||!Number.isInteger(total)||total<=0||women<0||women>total))return unavailable()
   if(sameDay.some(other=>numeric?(other.women!==r.women||other.total!==r.total):metric==='quota'&&other.passage!==r.passage)){
     return answer(scope+'. '+L('The reviewed sources disagree. I can’t confirm one answer.','Les sources vérifiées divergent. Je ne peux pas confirmer une seule réponse.'),{archive:k})
   }
   const year=r.date.slice(0,4)
   state.report={metric,year}
   if(surveyYears[year])state.year=year
   state.lastKeys=[k]
   const day=date(r.date)
   let message=name+' · '+day+'. '
   if(numeric){
     const n=electionNum(r.total,language),w=electionNum(r.women,language)
     const group={
       candidates:L('parliamentary candidates','candidatures aux élections législatives'),
       voters:L('registered voters','personnes inscrites sur les listes électorales'),
       seats:L('parliamentary seats','sièges parlementaires'),
       elected:L('elected members','personnes élues')
     }[metric]
     message+=L((metric==='seats'?'Women held ':'Women accounted for ')+w+' of '+n+' '+group,
       metric==='seats'?'Les femmes occupaient '+w+' des '+n+' '+group:w+' femmes sur '+n+' '+group)
     message+=' ('+fmt(100*r.women/r.total)+').'
   }else if(metric==='quota')message+=L('The reviewed passage on quotas reads','Le passage vérifié sur les quotas indique')+' “'+r.passage+'”'
   else message=L('Election date','Date du scrutin')+' · '+name+' · '+day+'.'
   const caveat=r.caveat||(metric==='candidates'?L('This count covers candidacies only.','Ce chiffre porte uniquement sur les candidatures.'):'')
   if(caveat)message+=' '+caveat
   // The same URL can identify both a local brief and a staff-verified
   // excerpt. Attach page details only when they belong to that source.
   const proof=sameDay.find(other=>other.url===r.url&&!other.key&&other.passage)||r
   const title=r.title||name+' · '+label
   const published=r.published&&Number.isFinite(Date.parse(r.published))?L('Published ','Publié le ')+date(r.published):''
   const page=proof.page?'p. '+proof.page:''
   const link=[/^https:\/\/(?:www\.)?mewc\.org\//i.test(r.url)?'MEWC':'',title,published,page].filter(Boolean).join(' · ')
   const passage=metric!=='quota'&&typeof proof.passage==='string'?proof.passage:''
   return answer(message,{year,links:[[link,r.url]],passage,note:proof.note,reportKey:r.key,profile:k})
 }

 function suggestions(k,language=siteLanguage()){
   const {L,nameOf}=words(language)
   const c=nameOf(k),b=nameOf(k==='RW'?'GH':'RW')
   return [L('Women in parliament in '+c+'?',c+' · Quelle part de femmes au parlement ?'),L('Compare '+c+' and '+b,'Comparer '+c+' et '+b),L('Which countries had the highest representation?','Quels pays avaient la plus forte représentation ?'),L('Find election reports for '+c,'Rapports électoraux · '+c)]
 }
 const greeting=/^(hi|hello|bonjour|salut|hey|help|aide|what can you do|merci|thanks|thank you)( mewc)?$/
 // Only an unqualified citation request can reuse a previous answer. Keep
 // country names, dates and measures intact when someone asks for a new source.
 function sourceTopic(q){
   const cue=/\b(sources?|citations?|references?|evidence|cite|citer|where did you (?:get|find)|where (?:did|do|does)(?= .+ come from)|d ou (?:vient|viennent|provient|proviennent|tirez vous))\b/g
   const topic=norm(q.replace(cue,' ').replace(/ come from$/,''))
   if(topic===q)return q
   const filler=/\b(what|s|is|are|please|can|could|you|give|me|show|provide|tell|get|find|the|this|that|these|those|your|it|for|of|a|figures?|numbers?|data|answer|quelles?|est|sont|la|le|les|une?|de|du|des|ce|ces|cette|votre|vos|pour|chiffres?|reponse|donnees?|voir|afficher|merci|svp|s il vous plait)\b/g
   if(!norm(topic.replace(filler,' ')))return ''
   return topic.replace(/^(?:(?:what is|what s|what are|please|show|quelle est|quelles sont|voir|the|for|of|on|la|le|les|de|des|du|pour|sur) )+/,'')
 }
 function query(s,state){
   const q=norm(s)
   state.language=questionLanguage(q,state.language||siteLanguage())
   return {...respond(q,state),language:state.language}
 }
 function respond(q,state){
   const topic=sourceTopic(q),{language}=state,{L}=words(language)
   if(!topic&&q){
     const prior=state.evidence
     if(!prior)return {message:L('Which figure or report would you like a source for?','Pour quel chiffre ou rapport souhaitez-vous une source ?'),links:[],rows:[],next:suggestions(state.k,language).slice(0,2)}
     // Rebuild the same dated answer in the current language, without
     // changing the live conversation or chaining earlier citations.
     const cited=lookup(prior.topic,{...prior.context,language})
     return {...cited,next:[]}
   }
   const {evidence,...context}=state
   const result=lookup(topic,state)
   if(!greeting.test(q))state.evidence=result.links.length?{topic,context}:null
   return result
 }
 function lookup(q,state){
   const {language}=state,{L,nameOf}=words(language)
   const {keys,rest}=countrySearch(q),years=[...new Set(q.match(/\b(?:19|20)\d\d\b/g)||[])]
   const k=keys[0]||state.k
   const records=typeof archiveData!=='undefined'?archiveData.reports||[]:[]
   const obs=surveyYears,yearsAvailable=Object.keys(obs).sort(),newest=yearsAvailable.at(-1)
   const current=/\b(today|now|current\w*|present day|aujourd hui|actuel\w*|maintenant|en ce moment)\b/.test(rest)
   const latest=/\b(latest|newest|most recent|last available|dernier\w*|plus recent\w*)\b/.test(rest)
   // A reference to the Ghana election is a report lookup. The atlas may
   // be showing a later chamber, so never give its seats as the pre-poll count.
   const ballot=/\b(elections?|scrutin|polls?|polling|ballot|vote)\b/.test(rest)
   const pollingDay=/\b(0?7(?:th)? (?:december|decembre)|(?:december|decembre) 0?7(?:th)?|2024 12 0?7)\b/.test(rest)
   const asksDate=ballot&&/\b(when|date|quand|quel jour)\b/.test(rest)&&!/\b(how many|combien|wom[ae]n|femmes?|percent\w*|pourcentage|seats?|sieges?)\b/.test(rest)
   const beforeVote=/\b(outgoing parliament|parlement sortant)\b/.test(rest)||((ballot||pollingDay)&&/\b(pre|before|avant)\b/.test(rest))
   const winner=/\b(elected|won|winners?|elu\w*|remport\w*)\b/.test(rest)
   const priorReport=state.k===k?state.report:null
   const ghanaReport=k==='GH'&&keys.length<2&&(beforeVote||asksDate||ballot&&/\b(apres|after|post)\b/.test(rest)||winner&&(!priorReport?.year||priorReport.year==='2024'))
   const base=years[0]||(latest||current?newest:ghanaReport?'2024':state.year)
   const year=obs[base]?base:newest,is2024=year==='2024'
   const {date,value,pct,percentage,stamp}=readAtlas(year,language)
   const tableLink=yr=>[L('IPU','UIP')+' · '+yr,obs[yr].source,
     L('Women in parliament, lower or single chamber table','Tableau des femmes au parlement, chambre basse ou unique')+' · '+calendarDate(obs[yr].date,language)]
   const ipuSrc=tableLink(year),ghanaSrc=[L('MEWC · Ghana election report','MEWC · Rapport électoral du Ghana'),gh]
   const answer=(message,opts={})=>({message,links:[],rows:[],next:[],year,...opts})
   const archive=(k,year)=> {
     const hits=records.filter(r=>(!k||r.k===k)&&(!year||+r.year===+year)).sort((a,b)=>b.year-a.year)
     const scope=[k&&nameOf(k),year].filter(Boolean).join(' · ')
     const links=hits.slice(0,3).map(r=>[r.year+' · '+r.title,r.url])
     if(!links.length&&k==='GH'&&(!year||+year===2024))links.push(ghanaSrc)
     if(!links.length&&year&&typeof archiveData!=='undefined'&&archiveData.years?.[year])links.push([L('Browse MEWC’s ','Consulter les archives de ')+year+L(' archive',''),archiveData.years[year]])
     return answer((scope?scope+' — ':'')+(hits.length?L('I found '+hits.length+' '+(hits.length===1?'report':'reports')+' in the index.','J’ai trouvé '+hits.length+' rapport'+(hits.length===1?'':'s')+' dans l’index.'):L('I can’t confirm a match in this local index. You can also browse the archive.','Je ne peux pas confirmer de résultat dans cet index local. Consultez aussi les archives.')),{links,archive:k||year||'all'})
   }
   const post=/\b(after|post|new|incoming|apres|nouve\w*|issus? du|elu\w*|won|elected|results?|resultats?)\b/.test(q)
   const comparison=/\b(compar\w*|vs|versus|against|difference|gap|ecart|entre|par rapport)\b/.test(q)
   const rank=/\b(rank\w*|top|bottom|highest|lowest|largest|smallest|most|fewest|plus eleve\w*|plus grand\w*|plus forte\w*|plus faible\w*|le plus|le moins|classement|rang)\b/.test(q.replace(/\b(most recent|le plus recent\w*)\b/g,''))
   const seats=/\b(wom[ae]n|parliament\w*|parlement\w*|legislature|mp[s]?|seat[s]?|share|percent\w*|depute\w*|femmes?|sieges?|representation|proportion|pourcentage|chambre|chamber|seats?|how many|combien|figure[s]?|stat[s]?)\b/.test(q)
   const unknown=()=>answer(L('I couldn’t find a supported answer in this offline collection. I can look up a country’s parliamentary figures or find election reports by year.','Cette collection hors ligne ne permet pas de répondre. Je peux chercher la part des femmes au parlement ou des rapports électoraux par année.'),{next:suggestions(k,language).slice(0,2)})
   const dated=()=>answer(L('I can’t verify that date. This collection has '+yearsAvailable.length+' dated parliamentary snapshots. For '+year+', the available date is '+date()+'.','Je ne peux pas confirmer cette date. Je dispose de '+yearsAvailable.length+' relevés parlementaires datés. Pour '+year+', la date disponible est le '+date()+'.'),{links:[ipuSrc],timeline:k,next:[nameOf(k)+' · '+year]})
   if(greeting.test(q))return answer(L('I can compare countries, check parliamentary seats and help you find election reports. Which country interests you?','Je peux comparer les pays, vérifier les sièges parlementaires et trouver des rapports électoraux. Quel pays vous intéresse ?'),{next:suggestions(k,language).slice(0,2)})
   if(!keys.length&&/\bcongo\b/.test(q))return answer(L('Which Congo did you mean?','De quel Congo s’agit-il ?'),{next:[nameOf('CG'),nameOf('CD')]})
   if(keys.length&&k!==state.k){state.previous=state.k;state.k=k}
   // Only carry the previous measure across an ellipsis such as "Et au
   // Botswana ?". Naming an indicator explicitly always starts a new lookup.
   const lastMetric=state.report?.metric
   state.report=null
   const candidate=/\b(candidat\w*|candidacy|candidacies|stood for parliament|ran for parliament|se sont presentees)\b/.test(rest)
   const voters=/\b(registered voters|registered to vote|registre electoral|listes electorales|electrices inscrites|inscrites|electorat inscrit)\b/.test(rest)
   const quota=/\bquotas?\b/.test(rest)
   const reportSeats=/\b(report|rapport)\b/.test(rest)&&/\b(seats?|sieges?)\b/.test(rest)&&!beforeVote
   const followYear=years.length===1&&/^(and |et |en |what about |how about |in |pour |au |for |le )*(?:19|20)\d\d$/.test(q)
   const followCountry=keys.length===1&&/^(and|and in|what about|how about|et|et en|et au|et aux|et pour|et l|et en l)( (?:19|20)\d\d)?$/.test(rest)
   const continuation=followYear||followCountry||/^(and |et )?(what percentage|what percent|how many|quel pourcentage|combien|pourcentage)$/.test(q)
   const historicalResult=k==='GH'&&is2024&&winner
   const metric=historicalResult?null:quota?'quota':winner?'elected':candidate?'candidates':voters?'voters':
     asksDate?'election_date':reportSeats?'seats':continuation?lastMetric:null
   if(/\b(which candidates|who was elected|who won|names|noms|quels candidats|quelles candidates)\b/.test(q))return unknown()
   if(lastMetric&&comparison&&!metric&&!seats)return unknown()
   if(beforeVote&&!metric&&k!=='GH')return unknown()
   if(metric){
     if(candidate&&voters)return unknown()
     if((!keys.length&&!priorReport&&!state.lastKeys.length)||keys.length>1||rank||comparison&&years.length<2)return unknown()
     if(/\b(upper|senat\w*|presiden\w*|regional\w*|municipal\w*|local|independent\w*|independant\w*|party|parties|partis?|coalitions?|who|why|pourquoi|nom|ages?|aged|under|young|jeunes?|men|hommes?|turnout|published|publication|publie\w*)\b/.test(rest))return unknown()
     if(current||/\b(yesterday|hier|last year|this year|projection\w*|demain|tomorrow|cette annee|live)\b/.test(rest))return answer(L('I can’t verify a live figure. Ask about a dated election report.','Je ne peux pas vérifier les chiffres en temps réel. Précisez la date du scrutin.'))
     const period=years.length||latest||!priorReport?.year?years:[priorReport.year]
     return electionAnswer({k,metric,years:period,rest,latest,language,state,answer})
   }
   if(!comparison&&/\b(reports?|archives?|publications?|rapports?|documents?|articles?)\b/.test(q)&&(!seats||/^(find|show|browse|search|list|trouver|chercher|voir|consulter)\b/.test(q)))return archive(keys[0]||((!years.length||/\b(its|their|that country|ce pays|ses)\b/.test(q))?state.k:null),years[0])
   if(years.length>1||/\b(trend\w*|histoire|historique|evolution|tendance\w*|timeline|over time|au fil du temps|progression|progress)\b/.test(q)){
     return answer(L('The country timeline shows each dated count separately. Follow the dates and source links to compare years.','La chronologie du pays affiche chaque relevé séparément. Consultez les dates et les sources pour comparer les années.'),{timeline:k})
   }
   if(current){
     const latestDate=readAtlas(newest,language).date()
     return answer(L('I can’t verify a live figure. The latest parliamentary snapshot in this collection is dated '+latestDate+'.','Je ne peux pas vérifier les chiffres en temps réel. Le relevé parlementaire le plus récent de cette collection date du '+latestDate+'.'),{year:newest,links:[tableLink(newest)],timeline:k,next:[nameOf(k)+' · '+newest]})
   }
   if(!obs[base]||/\b(yesterday|hier|last year|this year|projection\w*|demain|tomorrow|cette annee)\b/.test(rest))return dated()
   if(mismatchedDate(rest,stamp)){
     const election=post||ghanaReport||/\b(elections?|scrutin|candidat\w*|registered voters|electrices inscrites)\b/.test(rest)
     const onPollingDay=election&&!mismatchedDate(rest,'2024-12-07')
     const atCutoff=post&&!mismatchedDate(rest,'2024-12-23')
     if(!is2024||k!=='GH'||keys.length>1||!(onPollingDay||atCutoff))return dated()
   }
   if(years[0]||latest||ghanaReport)state.year=year
   const evidence=localNotes(q,keys,year,k,language)
   if(evidence)return answer(evidence.message,evidence)
   if(/\b(upper|gender pay|girls|girl|filles?|weather|rain|meteo|grocery|sector|transport|hours?|prices?|barriers?|vaccin\w*|conflict\w*|senat\w*|presiden\w*|cabinet|minister\w*|ministre\w*|population|votes|voters?|votants?|fund\w*|finance\w*|sports?|why|pourquoi|education|technology|health|literacy|city|town|capital|flag|econom\w*|gdp|pib|population|income|salary|salaire|parties|political party|partis?)\b/.test(rest)||/\bvote\b/.test(rest.replace(/\b(?:before (?:the )?|avant (?:le )?)vote\b/g,'')))return unknown()
   if(is2024&&(post||winner)&&k==='GH'&&keys.length<2&&(seats||/\b(elections?|scrutin|results?|resultats?|after|apres|elected|elu\w*)\b/.test(q)))return answer(L('Ghana’s incoming parliament had 276 seats. As of 23 December 2024, MEWC was awaiting the official list of members. This report can’t confirm how many women won seats.','Le nouveau Parlement du Ghana comptait 276 sièges. Le 23 décembre 2024, MEWC attendait encore la liste officielle des membres. Le rapport ne confirme pas le nombre de femmes élues.'),{links:[ghanaSrc],next:[L('And before the election?','Et avant les élections ?')],profile:k})
   if(ghanaReport&&beforeVote&&!is2024)return dated()
   if(post||winner||/\b(candidat\w*|electors?|turnout)\b/.test(q))return dated()
   if(/\b(africa|afrique|world|monde|regional|region)\b/.test(rest)&&!rank&&!keys.length)return answer(L('On '+date()+', I have counts for '+ids.filter(value).length+' of the '+ids.length+' profiles. Missing counts limit continental comparisons.','Au '+date()+', je dispose de chiffres pour '+ids.filter(value).length+' des '+ids.length+' profils. Les données manquantes limitent les comparaisons continentales.'),{links:[ipuSrc],next:[suggestions(k,language)[2]]})
   const beforeSeats=beforeVote&&is2024&&k==='GH'&&keys.length<2
   // "Latest" without another topic asks for the newest dated observation.
   const latestSeats=latest&&!norm(rest.replace(/\b(what|s|is|give|show|me|please|the|for|on|and|in|about|of|how|many|most|recent|newest|latest|last|available|figures?|data|statistics?|numbers?|stats?|seats?|parliament\w*|women|share|percent\w*|representation|proportion|quel\w*|est|sont|et|en|au|aux|du|de|la|les|le|des|pour|sur|donne\w*|affiche\w*|moi|dernier\w*|plus|recent\w*|disponible\w*|chiffres?|femmes?|sieges?|parlement\w*|part|pourcentage|taux|statistiques?|(?:19|20)\d\d)\b/g,' '))
   if(!keys.length&&!comparison&&!rank&&!followYear&&!beforeSeats&&!latestSeats&&!/^(and |what about |how about |et |avant |before )?(the |les |la )?(elections?|scrutin|before( the elections?)?|avant( les elections?)?|how many|combien|its share|what percentage|percentage|share|what percent|pourcentage|proportion|what about it|what about them|what about that|women in parliament|femmes au parlement|parliament|parlement|how many seats|how many women|seats|sieges|1 december 2024|2024)$/.test(q))return unknown()
   if(keys.length===1&&!seats&&!comparison&&!rank&&!latestSeats&&!beforeSeats&&rest){
     const residual=rest.replace(/\b(the|what|how|is|that|this|about|et|and|of|tell|me|show|in|for|what|vs|do|dans|au|auquel|de|en|pour|du|nous|voir|parle|moi|la|des|le|l|les|before|avant|pre|elections?|scrutin|(?:19|20)\d\d|data|figures?|stats?|chiffres?|donnees|december|decembre|1|1er|did|it|fare|please|qu|est|il|qu'en|parliamentary)\b/g,'').trim()
     if(residual)return unknown()
   }
   const geos=[['W',/\b(west(?:ern)? africa|afrique de l ouest)\b/],['E',/\b(east(?:ern)? africa|afrique de l est)\b/],['S',/\b(southern africa|afrique australe)\b/],['C',/\b(central africa|afrique centrale)\b/],['N',/\b(north(?:ern)? africa|afrique du nord)\b/]]
   const area=typeof regionOf==='function'?geos.find(([,re])=>re.test(rest))?.[0]:null
   const data=ids.filter(c=>value(c)&&(!area||regionOf(c)===area)).sort((a,b)=>percentage(b)-percentage(a))
   const frame=L('Women’s share of filled seats in the lower or only chamber','Part des sièges pourvus occupés par des femmes à la chambre basse ou unique')
   const missing=arr=>arr.filter(x=>!value(x)).map(x=>nameOf(x)+' — '+failure(x,year,language)).join(' ')
   if(rank){
     if(/\b(world|global|globally|worldwide|monde|mondial\w*)\b/.test(rest)||area&&keys.some(c=>regionOf(c)!==area))return unknown()
     const low=/\b(lowest|fewest|smallest|bottom|moins|faible\w*)\b/.test(q)
     const byCount=/\b(most|fewest|le plus de|le moins de|highest number|lowest number)\b/.test(q)&&!/\b(share|percent\w*|proportion|part|taux|pourcentage)\b/.test(q)
     const ranked=byCount?[...data].sort((a,b)=>value(b)[1]-value(a)[1]):data
     if(low)ranked.reverse()
     const n=Math.max(1,Math.min(10,Number(q.match(/(?:top|bottom) (\d+)\b/)?.[1]||3)))
     const rows=keys.length?keys.filter(value):ranked.slice(0,n)
     const measure=byCount?L('Number of women','Nombre de femmes'):frame
     const extra=keys.length&&rows.length?' '+rows.map(c=>nameOf(c)+' · '+(ranked.findIndex(x=>(byCount?value(x)[1]===value(c)[1]:percentage(x)===percentage(c)))+1)+'/'+ranked.length).join(', ')+'.':''
     return answer((area?regionName(area,language)+' · ':'')+date()+' · '+measure+'. '+(low?L('Lowest first','Ordre croissant'):L('Highest first','Ordre décroissant'))+L(' among '+data.length+' available counts.',' sur '+data.length+' résultats disponibles.')+extra+' '+missing(keys),{links:[ipuSrc],rows,byCount})
   }
   let group=keys.length?keys:followYear&&state.lastKeys.length>1&&state.lastKeys.includes(k)?state.lastKeys:[k]
   if(comparison&&group.length===1){
     const prev=keys.length?state.previous:state.lastKeys.find(c=>c!==k)||state.previous
     if(prev&&prev!==k)group=[prev,k]
     else return answer(L('Which country should I compare with '+nameOf(k)+'?','Quel pays souhaitez-vous comparer avec '+nameOf(k)+' ?'),{next:[suggestions(k,language)[1]]})
   }
   state.lastKeys=group
   let valid=group.filter(value),links=[ipuSrc]
   if(is2024&&group.includes('GH'))links.push(ghanaSrc)
   const inProfile=year===snapshotYear()
   if(!valid.length)return answer(date()+' · '+missing(group),{links,...(inProfile?{profile:k}:{timeline:k})})
   let extra=''
   if(valid.length===2){
     const [high,low]=valid.slice().sort((a,b)=>percentage(b)-percentage(a)),d=(percentage(high)-percentage(low)).toFixed(1).replace('.',language==='fr'?',':'.')
     extra=L('The gap was '+d+' percentage points, calculated before rounding.','L’écart était de '+d+' points de pourcentage, calculé avant arrondi.')
   }
   if(valid.length===1){
     const x=valid[0],[total,women]=value(x)
     extra=nameOf(x)+(is2024&&x==='GH'?L(' before the election',' avant le scrutin'):'')+L(' — women held '+women+' of '+total+' seats ('+pct(x)+').',' — les femmes occupaient '+women+' des '+total+' sièges ('+pct(x)+').')
   }
   if(is2024&&valid.includes('NA'))extra+=L(' Namibia’s count was provisional.',' Le chiffre de la Namibie était provisoire.')
   return answer((valid.length===1?extra+' ':'')+date()+' · '+frame+'. '+(valid.length===1?'':extra+' ')+missing(group),{rows:valid.length>1?valid:[],links,profile:inProfile&&valid.length===1?valid[0]:null,timeline:!inProfile&&valid.length===1?valid[0]:null,next:valid.length===1?[...(is2024&&valid[0]==='GH'?[L('How does that compare with Rwanda?','Et par rapport au Rwanda ?'),L('And after the election?','Et après le scrutin ?')]:[suggestions(valid[0],language)[1]]),L('What about today?','Et aujourd’hui ?')]:[L('Show sources','Voir les sources')]})
 }
 let recognition
 function stopSpeech(){
   if(voiceButton){voiceButton.textContent=words(voiceButton.lang).L('Listen','Écouter');voiceButton=null;window.speechSynthesis?.cancel()}
 }
 function stopMic(){
   if(recognition){const rec=recognition;recognition=null;try{rec.abort()}catch(e){}}
   $('chatMic')?.setAttribute('aria-pressed','false')
   if($('chatMicInfo'))$('chatMicInfo').hidden=true
 }
 function say(button,text){
   const {L}=words(button.lang)
   const same=button===voiceButton
   stopSpeech()
   if(same)return
   stopMic()
   const synth=window.speechSynthesis
   const local=synth?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(button.lang))
   if(!local){status(L('No compatible offline voice is installed.','Aucune voix hors ligne compatible n’est installée.'));return}
   status('')
   const u=new SpeechSynthesisUtterance(text)
   u.lang=local.lang;u.voice=local
   const reset=()=>{if(voiceButton===button){button.textContent=L('Listen','Écouter');voiceButton=null}}
   u.onend=reset
   u.onerror=()=>{if(voiceButton===button)status(L('Playback unavailable on this device.','Lecture indisponible sur cet appareil.'));reset()}
   button.textContent=L('Stop','Arrêter');voiceButton=button;synth.speak(u)
 }
 const status=s=>{$('chatStatus').textContent=s;$('chatStatus').hidden=!s}
 function dictate(){
   stopSpeech()
   const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
   const notice=$('chatMicInfo')
   if(recognition||!notice.hidden){stopMic();status('');return}
   if(!Speech){status(L('Voice input isn’t supported here. You can use keyboard dictation.','La saisie vocale est indisponible. Utilisez la dictée du clavier.'));return}
   status('');notice.hidden=false
   $('chatDecline').onclick=()=>{stopMic();input.focus()}
   $('chatAllow').onclick=()=>{
     notice.hidden=true
     try{
       const rec=new Speech()
       recognition=rec
       rec.lang=session.language==='fr'?'fr-FR':'en-GB'
       rec.interimResults=false;rec.continuous=false
       rec.onstart=()=>{if(recognition===rec){status(L('Listening… Tap the mic to stop.','Écoute… Touchez le micro pour arrêter.'));$('chatMic').setAttribute('aria-pressed','true')}}
       rec.onresult=e=>{
         if(recognition!==rec)return
         input.value=(input.value+' '+e.results[0][0].transcript).trim().slice(0,input.maxLength)
         update();input.focus()
       }
       rec.onend=()=>{if(recognition===rec){recognition=null;$('chatMic').setAttribute('aria-pressed','false');status('')}}
       rec.onerror=()=>{if(recognition===rec){stopMic();status(L('No speech captured. Check microphone permissions or type your question.','Aucune voix détectée. Vérifiez votre micro ou écrivez votre question.'))}}
       rec.start()
     }catch(e){stopMic();status(L('Microphone unavailable.','Microphone indisponible.'))}
   }
   $('chatAllow').focus()
 }
 function download(rows,year,language){
   const {nameOf}=words(language)
   const {stamp,value,percentage,sourceURL}=readAtlas(year,language)
   const csvCell=x=>'"'+String(x).replace(/"/g,'""')+'"'
   const content=[['iso2','country','as_of','chamber','women','filled_seats','share_percent','source','report','note'],...rows.map(k=>[k,nameOf(k),stamp,'Lower or single',value(k)[1],value(k)[0],percentage(k).toFixed(1),sourceURL,year==='2024'&&k==='GH'?gh:'',year==='2024'&&k==='NA'?'Provisional':year==='2024'&&k==='GH'?'Before the 7 December election':''])].map(r=>r.map(csvCell).join(',')).join('\r\n')
   const url=URL.createObjectURL(new Blob(['\uFEFF',content],{type:'text/csv;charset=utf-8;'}))
   const el=document.createElement('a')
   el.href=url;el.download='MEWC-'+rows.join('-')+'-'+stamp+'.csv'
   box.append(el);el.click();el.remove()
   setTimeout(()=>URL.revokeObjectURL(url),1500)
 }
 function chips(list){
   return '<div class="mc-options">'+list.map(s=>'<button type="button" data-q="'+safe(s)+'"><span>'+safe(s)+'</span><span aria-hidden="true">↗︎</span></button>').join('')+'</div>'
 }
 function drawAnswer(q,resp){
   const {message,links,rows,profile,archive,next,byCount,year,timeline,language}=resp
   const {L,nameOf}=words(language)
   const {value,pct,percentage}=rows.length?readAtlas(year,language):{}
   const high=rows.length&&Math.max(...rows.map(k=>value(k)[1]))
   const chart=rows.length?'<div class="mc-chart">'+rows.map(k=>{
     const w=byCount?value(k)[1]*100/high:percentage(k)
     return '<div class="mc-line"><span>'+safe(nameOf(k))+'</span><span>'+value(k)[1]+' / '+value(k)[0]+'</span><b>'+pct(k)+'</b></div><div class="mc-track" aria-hidden="true"><div style="width:'+w+'%"></div></div>'
   }).join('')+'<div class="mc-scale"><span>'+L('Women / filled seats','Femmes / sièges pourvus')+'</span><span>'+(byCount?'0 – '+high:'0 – 100%')+'</span></div></div>':''
   const refs=links.length?'<div class="mc-links">'+links.filter(([t,url])=>/^https:\/\//i.test(url)).map(([title,url,detail])=>'<a href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">'+safe([title,detail].filter(Boolean).join(' · '))+' ↗︎</a>').join('')+'</div>':''
   const proof=resp.passage||resp.note?'<details class="mc-evidence"><summary>'+L('Source details','Détails de la source')+'</summary>'+
     (resp.passage?'<small>'+L('Original quotation','Extrait dans la langue d’origine')+'</small><blockquote dir="auto">'+safe(resp.passage)+'</blockquote>':'')+
     (resp.note?'<div dir="auto">'+safe(resp.note)+'</div>':'')+'</details>':''
   const turn=document.createElement('div')
   turn.className='mc-turn';turn.lang=language
   turn.innerHTML='<div class="mc-question" dir="auto">'+safe(q)+'</div><div class="mc-author">'+dotMark()+' MEWC</div><p>'+safe(message)+'</p>'+chart+proof+refs+'<div class="mc-controls">'+
     (resp.reportKey?'<button data-page="report" data-k="'+safe(resp.reportKey)+'">'+L('Election brief','Fiche électorale')+' →</button>':'')+
     (resp.route?'<button data-page="'+resp.route+'" data-k="all">'+safe(resp.label)+' →</button>':'')+
     (rows.length?'<button data-download>'+L('Download CSV','Télécharger CSV')+' ↓</button>':'')+
     (profile?'<button data-page="profile" data-k="'+profile+'">'+safe(nameOf(profile))+' →</button>':'')+
     (timeline?'<button data-page="timeline" data-k="'+timeline+'">'+safe(nameOf(timeline))+' · '+L('Timeline','Chronologie')+' →</button>':'')+
     (archive?'<button data-page="archive" data-k="'+archive+'">'+L('View archive','Voir les archives')+' →</button>':'')+
     (window.speechSynthesis?'<button data-voice>'+L('Listen','Écouter')+'</button>':'')+
     '</div>'+(next.length?chips(next):'')
   if(rows.length)turn.querySelector('[data-download]').onclick=()=>download(rows,year,language)
   const talk=turn.querySelector('[data-voice]')
   if(talk){
     talk.lang=language
     talk.onclick=()=>say(talk,message+' '+rows.map(k=>nameOf(k)+', '+pct(k)).join('. '))
   }
   log.querySelector('.mc-options')?.remove()
   log.append(turn)
   return turn
 }
 function update(){
   send.disabled=!input.value.trim()
   input.style.height='auto'
   input.style.height=Math.min(100,input.scrollHeight)+'px'
 }
 function fitViewport(){
   if(!box.open)return
   const v=window.visualViewport
   // Keep pinch zoom native. A keyboard can pan Safari as well as shrink its view.
   const keyboard=!!v&&Math.abs(v.scale-1)<.01&&innerHeight-v.height>80
   box.toggleAttribute('data-keyboard',keyboard)
   box.toggleAttribute('data-tight',(keyboard?v.height:innerHeight)<250)
   if(keyboard){
     box.style.setProperty('--mc-top',Math.max(0,v.offsetTop)+'px')
     box.style.setProperty('--mc-height',Math.floor(v.height)+'px')
   }
 }
 function resumeChat(){
   // Selecting a suggestion or sending a question should leave the answer visible.
   const target=matchMedia('(pointer:fine) and (min-width:961px)').matches?input:log
   target.focus({preventScroll:true})
 }
 function reply(q){
   q=q.trim().slice(0,500)
   if(!q)return
   stopSpeech();stopMic();status('')
   if(!chatHistory.length)log.replaceChildren()
   const prev={...session}
   const turn=drawAnswer(q,query(q,session))
   chatHistory.push({q,prev})
   if(chatHistory.length>60){chatHistory.shift();log.firstElementChild.remove()}
   input.value='';draft='';update();resumeChat()
   log.scrollTop+=Math.min(turn.getBoundingClientRect().top-log.getBoundingClientRect().top-14,log.scrollHeight-log.clientHeight-log.scrollTop)
   $('chatClear').hidden=false
 }
 function reset(){
   stopSpeech();stopMic();status('')
   chatHistory=[];draft='';session=initial();input.value='';update()
   $('chatClear').hidden=true
   const startDate=readAtlas(session.year,session.language).date()
   log.innerHTML='<div class="mc-intro"><div class="mc-symbol">'+dotMark()+'</div><h2>'+L('What would you <em>like to know?</em>','Que voulez-vous <em>savoir ?</em>')+'</h2><p>'+L('Compare women’s representation in parliament or find election reports. Ask for a year or start with '+startDate+'.','Comparez la représentation des femmes au parlement ou cherchez un rapport électoral. Indiquez une année ou partez du '+startDate+'.')+'</p>'+chips(suggestions(session.k))+'</div>'
   log.scrollTop=0
 }
 function build(){
   box=document.createElement('dialog')
   box.id='chatBox';box.setAttribute('aria-labelledby','chatName')
   document.body.append(box)
   box.addEventListener('keydown',e=>e.stopPropagation())
   box.addEventListener('click',e=>{
     const b=e.target.closest('button')
     if(!b){
       if(e.target===box){
         const r=box.getBoundingClientRect()
         if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()
       }
       return
     }
     if(b.dataset.q)reply(b.dataset.q)
     if(b.dataset.page){
       const {page,k}=b.dataset
       focusBack=null;box.close()
       if(k==='all')openPage(page);else openPage(page,k)
     }
   })
   box.onclose=()=>{
     if(box.open)return
     window.visualViewport?.removeEventListener('resize',fitViewport)
     window.visualViewport?.removeEventListener('scroll',fitViewport)
     window.removeEventListener('resize',fitViewport)
     stopSpeech();stopMic();draft=input.value
     if(focusBack?.isConnected)focusBack.focus({preventScroll:true})
     focusBack=null
   }
 }
 return function(seed=''){
   if(!box)build()
   if(box.open){if(typeof seed==='string'&&seed.trim()){session=initial();reply(seed)};return}
   focusBack=document.activeElement
   const label=L('Ask MEWC','Question à MEWC')
   const close=L('Close chat','Fermer la discussion'),mic=L('Voice input','Saisie vocale'),submit=L('Send','Envoyer'),clear=L('Clear chat','Effacer la discussion')
   box.innerHTML=`
     <div class="mc-head">
       <div class="mc-name"><strong id="chatName">${label}</strong><span>${L('Offline demo · Historical data','Démo hors ligne · Données historiques')}</span></div>
       <button id="chatClear" aria-label="${clear}" title="${clear}">${icon('M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7')}</button>
       <button id="chatClose" aria-label="${close}" title="${close}">${icon('M5 5l14 14M19 5L5 19')}</button>
     </div>
     <div class="mc-body" role="log" aria-label="${L('Chat history','Historique')}" tabindex="0"></div>
     <div class="mc-bottom">
       <div id="chatMicInfo" hidden>
         ${L('Your browser may send audio to its speech provider for transcription. Allow one dictation? Review the text before sending.','Votre navigateur peut transmettre le son à son service de transcription. Autoriser une dictée ? Vérifiez le texte avant l’envoi.')}
         <div class="mc-controls"><button id="chatAllow">${L('Allow once','Autoriser une fois')}</button><button id="chatDecline">${L('Cancel','Annuler')}</button></div>
       </div>
       <div id="chatStatus" role="status" hidden></div>
       <form class="mc-input">
         <button id="chatMic" type="button" title="${mic}" aria-label="${mic}" aria-pressed="false">${icon('M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-4 0h8')}</button>
         <textarea rows="1" enterkeyhint="send" autocapitalize="sentences" maxlength="500" aria-label="${L('Your question','Votre question')}" placeholder="${L('Ask about the data…','Votre question…')}"></textarea>
         <button id="chatSend" type="submit" aria-label="${submit}" title="${submit}" disabled>${icon('M12 20V4M5 11l7-7 7 7')}</button>
       </form>
       <div class="mc-note">${L('Local lookup · Check linked sources','Recherche locale · Vérifiez les sources')}</div>
     </div>`
   log=box.querySelector('.mc-body');input=box.querySelector('textarea');send=$('chatSend')
   $('chatClear').onclick=()=>{reset();resumeChat()}
   $('chatClose').onclick=()=>box.close()
   $('chatMic').onclick=dictate
   box.querySelector('form').onsubmit=e=>{e.preventDefault();reply(input.value)}
   input.oninput=update
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();reply(input.value)}}
   box.showModal()
   fitViewport()
   window.visualViewport?.addEventListener('resize',fitViewport)
   window.visualViewport?.addEventListener('scroll',fitViewport)
   window.addEventListener('resize',fitViewport)
   const oldDraft=draft
   if(chatHistory.length){
     for(const {q,prev} of chatHistory)drawAnswer(q,query(q,{...prev}))
     log.scrollTop=log.scrollHeight
   }else reset()
   input.value=oldDraft;update()
   if(typeof seed==='string'&&seed.trim()){session=initial();reply(seed)}
   else if(matchMedia('(pointer:fine) and (min-width:961px)').matches)input.focus({preventScroll:true})
   else $('chatClose').focus({preventScroll:true})
   window.speechSynthesis?.getVoices()
 }
})()

