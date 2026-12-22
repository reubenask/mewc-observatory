for(fr of [false,true]){
 draw()
 let s=initChat()
 for(let [q,x] of [[T('What percentage of parliamentarians in Ghana were women before the 2024 elections?','Quel pourcentage de femmes au parlement du Ghana avant les élections de 2024 ?'),'275'],[T('How does that compare with Rwanda?','Et par rapport au Rwanda ?'),'RW'],['2026','2026'],['What does MEWC do?','2010'],['Ghana 2024 registered voters','51'],['Which candidates were elected?',fr?'hors ligne':'offline'],['Girls and technology','Technovation'],['Podcasts','SOAWR'],['Find election reports for Ghana','2016']]){let a=runChat(q,s);assert(JSON.stringify(a).includes(x),q+' -> '+JSON.stringify(a).slice(0,180))}
 for(let k of ids){let a=runChat(nameOf(k)+' 2024',initChat());if(value(k))assert(a.message.includes(pct(k)),nameOf(k))}
}
console.log('Bilingual chat and country responses passed.')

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
