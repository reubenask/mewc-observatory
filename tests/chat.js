for(fr of [false,true]){
 draw()
 let s=initChat()
 for(let [q,x] of [[T('What percentage of parliamentarians in Ghana were women before the 2024 elections?','Quel pourcentage de femmes au parlement du Ghana avant les élections de 2024 ?'),'275'],[T('How does that compare with Rwanda?','Et par rapport au Rwanda ?'),'RW'],['2026','2026'],['What does MEWC do?','2010'],['Ghana 2024 registered voters','51'],['Which candidates were elected?','offline'],['Girls and technology','Technovation'],['Podcasts','SOAWR'],['Find election reports for Ghana','2016']]){let a=runChat(q,s);assert(JSON.stringify(a).includes(x),q+' -> '+JSON.stringify(a).slice(0,180))}
 for(const year of ['2024','2026'])for(const k of ids){
   const a=runChat(nameOf(k)+' '+year,initChat()),count=surveyYears[year].counts[k]
   if(count)assert(a.message.includes(fmt(100*count[1]/count[0])),nameOf(k)+' · '+year)
   assert.equal(a.links[0][1],surveyYears[year].source)
 }
}
console.log('Bilingual chat and country responses passed.')

// Exercise the published data, including future staff additions, without
// confusing an election date with the report's publication date.
{
 const session=initChat()
 for(const [key,r] of Object.entries(migratedReports)){
   const k=reportCountry(key)
   const q='How many women were parliamentary candidates in '+countries[k].en+' on '+r.date+'?'
   const a=runChat(q,session)
   if(r.total==null||r.women==null){
     assert.equal(a.links.length,0)
     continue
   }
   assert.equal(a.year,r.date.slice(0,4))
   assert(a.message.includes(electionNum(r.women,'en')+' of '+electionNum(r.total,'en')),q)
   if(r.caveat?.en)assert(a.message.includes(r.caveat.en))
   assert.equal(a.links[0][1],r.url)
   assert(a.links[0][0].includes('Published'))
   if(r.passage)assert.equal(a.passage,r.passage)
   const b=runChat('Quelles sont vos sources ?',session)
   assert(b.message.includes(electionNum(r.women,'fr')+' femmes sur '+electionNum(r.total,'fr')),q)
   if(r.caveat?.fr)assert(b.message.includes(r.caveat.fr))
   assert.equal(b.links[0][1],r.url)
   assert.deepEqual(runChat('What is the source?',session),a)
 }
 const cf=runChat('How many parliamentary candidates were women in the Central African Republic in 2025?',session)
 assert.match(cf.message,/28 December 2025.*86 of 687/)
 assert.match(cf.links[0][0],/24 June 2026/)
 assert.match(runChat('Et au Botswana ?',session).message,/28 femmes sur 264/)
 assert.deepEqual(runChat('How does that compare with Ghana?',session).links,[])
 assert.match(runChat('Date du scrutin en Éthiopie en 2026 ?',session).message,/1ᵉʳ juin 2026/)
 for(const q of ['Ethiopia presidential candidates 2026','How many candidates were under 30 in Ghana in 2024?',
                 'Combien de candidates aux élections régionales en RCA en 2025 ?','Latest candidates in Ethiopia today?',
                 'How many candidates were there in Ghana on 8 December 2024?']){
   assert.deepEqual(runChat(q,initChat()).links,[],q)
 }
}

// Add temporary staff records only in this VM. The historical atlas and
// Ghana's pending result at the report cutoff retain their own sources.
{
 const reviewed=reviewedEvidence
 const size=reviewed.length
 const test={country:'BW',metric:'candidates',date:'2018-01-12',women:13,total:220,
   passage:'Example quotation.',url:'https://example.org/test',page:3}
 const session=initChat()
 const askQuestion=q=>runChat(q,session)
 try{
   reviewed.push(test)
   const choose=askQuestion('Botswana parliamentary candidates?')
   assert.deepEqual(choose.links,[])
   assert(choose.next.some(x=>x.includes('2018'))&&choose.next.some(x=>x.includes('2024')))
   const one=askQuestion('Et en 2018 ?')
   assert.match(one.message,/12 janvier 2018.*13 femmes sur 220/)
   assert.equal(one.passage,test.passage)
   assert.match(one.links[0][0],/p\. 3/)
   assert.equal(askQuestion('What is the source?').links[0][1],test.url)
   assert.match(askQuestion('Latest parliamentary candidates in Botswana?').message,/28 of 264/)
   const both=askQuestion('Compare Botswana candidates in 2018 and 2024')
   assert.equal(both.next.length,2)
   assert.match(askQuestion(both.next[0]).message,/28 of 264/)
   assert.match(askQuestion(both.next[1]).message,/13 of 220/)
   reviewed.push({...test,women:12})
   assert.match(askQuestion('Candidates in Botswana 2018').message,/disagree/)
   reviewed.push({...test,date:'2017-02-31'},{...test,date:'2016-03-21',total:null})
   for(const year of ['2016','2017'])assert.deepEqual(askQuestion('Candidates in Botswana '+year).links,[])
   reviewed.push({...test,metric:'quota',date:'',women:null,total:null})
   assert.deepEqual(askQuestion('Quota in Botswana 2018').links,[])
   for(const [metric,q] of [['voters','Registered voters'],['elected','Women elected'],['seats','Seats in the report'],
                           ['quota','Quota'],['election_date','Election date']]){
     reviewed.push({...test,metric,...(['quota','election_date'].includes(metric)?{women:null,total:null}:{})})
     const a=askQuestion(q+' Botswana 2018')
     assert.equal(a.links[0][1],test.url,q)
     if(metric==='quota')assert(a.message.includes(test.passage))
     else if(metric==='election_date')assert.match(a.message,/12 January 2018/)
     else assert.match(a.message,/13 of 220/)
   }
   assert.equal(askQuestion('Women in parliament in Botswana 2024').links[0][1],surveyYears['2024'].source)
   reviewed.push({...test,country:'GH',metric:'elected',date:'2024-12-07'})
   assert.match(askQuestion('How many women were elected to seats in the Ghana report in 2024?').message,/23 December 2024.*can’t confirm/)
 }finally{reviewed.length=size}
 console.log('Dated election briefs, staff evidence, conflicting counts and provenance passed.')
}

// A dated record and a live figure are different requests. Changing the
// conversation's language, country or date must not change the atlas.
{
 const originalYear=activeYear
 for(const siteFrench of [false,true]){
   fr=siteFrench;draw()
   activeYear='2026'
   const session=initChat()
   const askQuestion=q=>runChat(q,session)
   assert.equal(session.year,'2026')
   const poll=initChat()
   assert.match(runChat('Ghana pre-election seats?',poll).message,/40 of 275.*1 December 2024/)
   assert.match(runChat('Combien de femmes ont été élues ?',poll).message,/23 décembre 2024.*ne confirme pas/)
   assert.match(runChat('How many women held seats in Ghana before 7 December 2024?',initChat()).message,/40 of 275/)
   assert.match(runChat('Ghana polling date 2024',initChat()).message,/7 December 2024/)
   assert.match(runChat('How many women were in parliament in Ghana on 7 December 2024?',initChat()).message,/can’t verify/)
   const sn=askQuestion("What is Senegal's latest 2026 figure?")
   assert.match(sn.message,/Senegal.*68 of 165 seats \(41\.2%\).*1 November 2026/)
   assert.equal(sn.links[0][1],surveyYears['2026'].source)
   for(const q of ['Senegal latest available','What was the most recent figure for Senegal?','What is the latest available figure?']){
     assert.equal(askQuestion(q).message,sn.message,q)
   }
   const senegal=askQuestion('Quel pourcentage de femmes au parlement du Sénégal en 2026 ?')
   assert.match(senegal.message,/Sénégal.*68 des 165 sièges \(41,2 %\).*1ᵉʳ novembre 2026/)
   assert.equal(senegal.links[0][0],'UIP · 2026')
   for(const q of ['Quelle est la source ?', 'Source ?', 'Quel est le dernier chiffre du Sénégal en 2026 ?', 'Le chiffre le plus récent pour le Sénégal ?']){
     assert.equal(askQuestion(q).message,senegal.message,q)
   }
   assert.equal(askQuestion('What is the source?').message,sn.message)
   assert.equal(askQuestion('Source?').message,sn.message)
   assert.match(askQuestion('Et en 2024 ?').message,/Sénégal.*1ᵉʳ décembre 2024/)
   assert.match(askQuestion('2026').message,/Sénégal.*1ᵉʳ novembre 2026/)
   const live=askQuestion('Et aujourd’hui ?')
   assert.match(live.message,/temps réel.*1ᵉʳ novembre 2026/)
   assert.doesNotMatch(live.message,/41,2|68 des 165/)
   assert.equal(askQuestion(live.next[0]).message,senegal.message)
   assert.match(askQuestion('What about now?').message,/live figure.*1 November 2026/)
   for(const q of ['Senegal, 2 November 2026','Latest figure for Senegal in 2027']){
     const no=askQuestion(q)
     assert.doesNotMatch(no.message,/68 of 165/)
     assert.match(no.message,/verify that date/)
   }
   assert.match(askQuestion('Combien de femmes candidates aux législatives au Ghana en 2024 ?').message,/7 décembre 2024.*119.*801/)
   assert.match(askQuestion('What is the source?').message,/7 December 2024.*119.*801/)
   assert.match(askQuestion('Combien de femmes ont été élues ?').message,/23 décembre 2024.*ne confirme pas/)
   assert.match(askQuestion('Source for pre-election seats?').message,/40 of 275.*1 December 2024/)
   assert.match(askQuestion('Quelle est la source ?').message,/40 des 275.*1ᵉʳ décembre 2024/)
   assert.equal(activeYear,'2026')
   assert.equal(fr,siteFrench)
   assert.equal(document.documentElement.lang,siteFrench?'fr':'en')
   activeYear='2024'
   const old=initChat()
   assert.match(runChat('Women in parliament in Ghana?',old).message,/40 of 275.*1 December 2024/)
   assert.equal(runChat('Latest figure for Senegal',old).message,sn.message)
   assert.equal(activeYear,'2024')
 }
 activeYear=originalYear
 console.log('Dated and live requests, language changes, and snapshot isolation passed.')
}

// Exercise the public dialog in the isolated chat VM, without a browser or microphone.
{
 function events(){
   const listeners=new Map()
   return {
     addEventListener(name,fn){
       if(!listeners.has(name))listeners.set(name,new Set())
       listeners.get(name).add(fn)
     },
     removeEventListener(name,fn){listeners.get(name)?.delete(fn)},
     emit(name,event){for(const fn of listeners.get(name)||[])fn(event)},
     count(name){return listeners.get(name)?.size||0}
   }
 }
 const nodes=new Map()
 function node(key){
   if(!nodes.has(key))nodes.set(key,{
     ...events(), attrs:{},style:{setProperty(name,value){this[name]=value}},
     setAttribute(name,value){this.attrs[name]=value},
     toggleAttribute(name,on){this.attrs[name]=on},
     querySelector(selector){return selector==='[data-voice]'||selector==='.mc-options'?null:node(selector)},
     focus(options){assert.equal(options?.preventScroll,true);document.activeElement=this},
     showModal(){this.open=true},close(){this.open=false;this.onclose()},
     turns:[],append(turn){this.turns.push(turn)},replaceChildren(){this.turns=[]},
     scrollTop:0,scrollHeight:64,clientHeight:300,getBoundingClientRect:()=>({top:20})
   })
   return nodes.get(key)
 }
 const viewport=Object.assign(events(),{scale:1,height:844,offsetTop:0})
 let desktop=false
 Object.assign(window,events(),{innerHeight:844,visualViewport:viewport,matchMedia:()=>({matches:desktop})})
 Object.assign(document,{body:node('body'),activeElement:node('trigger'),getElementById:node,
   createElement:tag=>node(tag==='dialog'?'chatBox':Symbol(tag))})
 node('trigger').isConnected=true
 const box=node('chatBox'),log=node('.mc-body'),input=node('textarea')
 function mode(keyboard,tight,context){
   assert.equal(box.attrs['data-keyboard'],keyboard,context+' · keyboard')
   assert.equal(box.attrs['data-tight'],tight,context+' · compact mode')
 }
 function subscriptions(n){
   assert.equal(window.count('resize'),n)
   assert.equal(viewport.count('resize'),n)
   assert.equal(viewport.count('scroll'),n)
 }
 fr=false
 ask()
 mode(false,false,'portrait')
 subscriptions(1)
 assert.equal(document.activeElement,node('chatClose'),'mobile opening avoids keyboard')
 assert.match(box.innerHTML,/<textarea[^>]+enterkeyhint="send"/)
 viewport.height=402.9
 viewport.emit('resize')
 mode(true,false,'software keyboard')
 assert.equal(box.style['--mc-height'],'402px')
 viewport.offsetTop=38
 viewport.emit('scroll')
 assert.equal(box.style['--mc-top'],'38px','panned visual viewport')
 viewport.offsetTop=-4
 viewport.height=165
 window.innerHeight=375
 window.emit('resize')
 mode(true,true,'landscape keyboard')
 assert.equal(box.style['--mc-top'],'0px','ignore elastic overscroll')
 viewport.scale=2
 viewport.emit('resize')
 mode(false,false,'pinch zoom')
 Object.assign(viewport,{scale:1,height:375,offsetTop:0})
 viewport.emit('resize')
 mode(false,false,'dismiss keyboard')
 window.innerHeight=1024
 viewport.height=958
 viewport.emit('resize')
 mode(false,false,'tablet browser toolbar')
 viewport.height=636
 viewport.emit('resize')
 mode(true,false,'tablet keyboard')
 assert.equal(box.style['--mc-height'],'636px')

 input.value='Ghana 2024'
 input.oninput()
 assert.equal(node('chatSend').disabled,false)
 for(const modifier of [{shiftKey:true},{isComposing:true}])
   input.onkeydown({key:'Enter',...modifier,preventDefault(){assert.fail('interrupted editing')}})
 assert.equal(log.turns.length,0)
 let prevented=false
 input.onkeydown({key:'Enter',preventDefault(){prevented=true}})
 assert(prevented)
 assert.equal(log.turns.length,1)
 assert.match(log.turns[0].innerHTML,/14\.5%/)
 assert.equal(document.activeElement,log,'touch send leaves the response visible')
 assert.equal(node('chatSend').disabled,true)
 box.emit('click',{target:{closest:()=>({dataset:{q:'How does that compare with Rwanda?'}})}})
 assert.equal(log.turns.length,2)
 assert.match(log.turns[1].innerHTML,/Rwanda/)
 assert.equal(document.activeElement,log,'touch suggestions avoid the keyboard')
 node('chatClear').onclick()
 input.value='Unsent draft'
 box.close()
 subscriptions(0)
 assert.equal(document.activeElement,node('trigger'))

 // Older devices may resize the entire window without a VisualViewport API.
 window.visualViewport=undefined
 window.innerHeight=212
 ask()
 mode(false,true,'short layout viewport')
 assert.equal(input.value,'Unsent draft')
 window.innerHeight=768
 window.emit('resize')
 mode(false,false,'rotation')
 box.close()
 subscriptions(0)
 desktop=true
 window.visualViewport=Object.assign(viewport,{height:768})
 ask('Ghana 2024')
 subscriptions(1)
 assert.equal(document.activeElement,input,'desktop follow-ups retain typing focus')
 box.close()
 subscriptions(0)
 console.log('Chat keyboard, compact layout, viewport changes, send and focus checks passed.')
 // Check the rendered answer on the current turn, including its actual links.
 function submit(question){
   input.value=question;input.oninput()
   assert.equal(node('chatSend').disabled,false)
   node('form').onsubmit({preventDefault(){}})
   const html=log.turns.at(-1).innerHTML
   return {message:html.match(/<p>(.*?)<\/p>/)[1],links:Array.from(html.matchAll(/<a href="([^"]+)"/g),m=>m[1].replace(/&amp;/g,'&'))}
 }
 for(fr of [false,true]){
   draw();ask()
   const source=T('What is the source?','Quelle est la source ?')
   const candidates=T('How many women were parliamentary candidates in Ghana in 2024?','Combien de femmes candidates aux législatives au Ghana en 2024 ?')
   const fresh=()=>{
     node('chatClear').onclick()
     const empty=submit(source)
     assert.deepEqual(empty.links,[])
     assert.match(empty.message,/Which figure|Pour quel chiffre/)
   }
   fresh()
   const cross=submit(T('Quel est le dernier chiffre du Sénégal en 2026 ?','What is Senegal’s latest 2026 figure?'))
   assert.equal(log.turns.at(-1).lang,fr?'en':'fr')
   assert.match(cross.message,fr?/68 of 165.*41\.2%/:/68 des 165.*41,2 %/)
   assert.deepEqual(submit('Source?'),cross)
   assert.match(log.turns.at(-1).innerHTML,/lower or single chamber table|Tableau des femmes au parlement/)
   assert.equal(document.documentElement.lang,fr?'fr':'en')
   fresh()
   const et=submit('How many women were parliamentary candidates in Ethiopia in 2026?')
   assert.match(et.message,/1 June 2026.*481 of 2,080/)
   assert.deepEqual(et.links,[migratedReports.ET.url])
   assert.match(log.turns.at(-1).innerHTML,/data-page="report" data-k="ET"/)
   assert.match(submit('Quelle est la source ?').message,/1ᵉʳ juin 2026.*481 femmes sur 2 080/)
   if(migratedReports.ET.passage){
     assert.match(log.turns.at(-1).innerHTML,/Extrait dans la langue d’origine/)
     assert(log.turns.at(-1).innerHTML.includes(migratedReports.ET.passage.replace(/&/g,'&amp;').replace(/'/g,'&#39;')))
   }
   fresh()
   const reviewed=reviewedEvidence
   reviewed.push({country:'TZ',date:'2013-02-08',metric:'candidates',women:2,total:3,
     url:'https://example.org/test?a=1&b=2',page:5,passage:'<span>test</span>',note:'<img src=x>'})
   try{
     submit('Tanzania candidates 2013')
     const html=log.turns.at(-1).innerHTML
     assert.match(html,/&lt;span&gt;test&lt;\/span&gt;/)
     assert.match(html,/&lt;img src=x&gt;/)
     assert.match(html,/p\. 5/)
     assert.match(html,/a=1&amp;b=2/)
   }finally{reviewed.pop()}
   fresh()
   const first=submit(candidates)
   assert.deepEqual(first.links,[gh])
   assert.match(first.message,/7 d[eé]c(?:ember|embre) 2024.*119.*801/i)
   assert.deepEqual(submit(source),first)
   submit(T('Thanks','Merci'))
   assert.deepEqual(submit(T('Show sources','Voir les sources')),first)
   const elected=submit(T('How many women were elected?','Combien de femmes ont été élues ?'))
   assert.match(elected.message,/23 d[eé]c(?:ember|embre) 2024/i)
   assert.match(elected.message,/can’t confirm how many women won seats|ne confirme pas le nombre de femmes élues/)
   assert.deepEqual(elected.links,[gh])
   assert.deepEqual(submit(source),elected)
   const seats=submit(T('Source for pre-election seats?','Source pour les sièges avant le scrutin ?'))
   assert.match(seats.message,/40.*275.*1(?:ᵉʳ)? d[eé]c(?:ember|embre) 2024/i)
   assert(seats.links.includes(ipu))
   assert.deepEqual(submit(source),seats)
   const changed=submit(T('Source for Rwanda?','Source pour le Rwanda ?'))
   assert.match(changed.message,/Rwanda/)
   assert(!changed.links.includes(gh))
   assert.deepEqual(submit(source),changed)
   const year=submit(T('Source for 2022?','Source pour 2022 ?'))
   assert.match(year.message,/Rwanda.*2022/)
   assert.deepEqual(year.links,[surveyYears['2022'].source])
   assert.deepEqual(submit(source),year)
   submit(candidates)
   const report=submit(T('How many women were elected in Ghana in 2024?','Combien de femmes ont été élues au Ghana en 2024 ?'))
   assert.deepEqual(submit(source),report)
   assert.deepEqual(submit(T('And before the election?','Et avant les élections ?')),seats)
   assert.deepEqual(submit(T('How many women were elected in Ghana on 7 December 2024?','Combien de femmes ont été élues au Ghana le 7 décembre 2024 ?')),elected)
   assert.deepEqual(submit(source),elected)
   assert.deepEqual(submit(T('Source for Ghana’s candidates in the 2024 parliamentary election?','Source pour les candidatures législatives au Ghana en 2024 ?')),first)
   assert.deepEqual(submit(T('Where did those figures come from?','D’où viennent ces chiffres ?')),first)
   submit(T('What is the weather in Rwanda?','Quelle est la météo au Rwanda ?'))
   assert.deepEqual(submit(source).links,[])
   fresh()
   box.close()
 }
 console.log('Ask MEWC English and French form submissions, citations, subject changes and resets passed.')
}
