for(fr of [false,true]){
 draw()
 let s=initChat()
 for(let [q,x] of [[T('What percentage of parliamentarians in Ghana were women before the 2024 elections?','Quel pourcentage de femmes au parlement du Ghana avant les élections de 2024 ?'),'275'],[T('How does that compare with Rwanda?','Et par rapport au Rwanda ?'),'RW'],['2026','2026'],['What does MEWC do?','2010'],['Ghana 2024 registered voters','51'],['Which candidates were elected?',fr?'hors ligne':'offline'],['Girls and technology','Technovation'],['Podcasts','SOAWR'],['Find election reports for Ghana','2016']]){let a=runChat(q,s);assert(JSON.stringify(a).includes(x),q+' -> '+JSON.stringify(a).slice(0,180))}
 for(let k of ids){let a=runChat(nameOf(k)+' 2024',initChat());if(value(k))assert(a.message.includes(pct(k)),nameOf(k))}
}
console.log('Bilingual chat and country responses passed.')
