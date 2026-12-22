let hits=0
for(fr of [false,true]){
 draw()
 for(let [idx,g] of deskGroups().entries())for(let [r] of g)for(let k of (['profile','compare','timeline'].includes(r)?ids:['GH'])){
 let result=idx===3?dataView(r,k):idx===1?profileView(r,k):idx===2?libraryView(r,k):mediaView(r,k)
 assert(result?.includes('class=pageTitle')||result?.includes('class="pageTitle"'),r)
 result=result.replace(/data:image\/jpeg;base64,[a-z0-9+\/=]+/gi,"photo")
 assert(!result.includes('undefined')&&!result.includes('NaN'),r+' '+k)
 hits++
 }}
assert(ids.every(k=>regionOf(k))&&ids.length===55)
assert(archiveData.reports.every(o=>/^https:\/\/www\.mewc\.org\//.test(o.url)))
console.log(hits,'view renders, all regions and message links validated')

// Keep the portrait headline, About page and image descriptions in sync.
{
 const previousLookup=document.getElementById
 const nodes={lead:{},face:{},still:{}}
 document.getElementById=id=>nodes[id]||previousLookup(id)
 for(fr of [false,true,false]){
   draw()
   welcomeCopy()
   const expected=fr?'Chaque femme <em>compte</em>':'Make every <em>woman count</em>'
   assert(nodes.lead.innerHTML.includes(expected))
   assert(nodes.lead.innerHTML.includes(fr?'Explorer l’atlas':'Explore the atlas'))
   assert(nodes.face.alt.includes(fr?'foulard rouge':'red headwrap'))
   assert(mediaView('about').includes(expected))
   assert(storyTitle().includes(fr?'L’Afrique en séance':'Africa in Session'))
   assert(mediaView('partners').includes(fr?'NUWA · Tanzanie':'NUWA · Tanzania'))
   for(const [r,en,french] of [['news','blue keyboard','clavier bleu'],['features','blue keyboard','clavier bleu'],['mentor','Three people','Trois personnes'],['projects','wooden table','table en bois']]){
     const alt=mediaView(r).match(/<img class=featurePhoto [^>]*alt="([^"]+)"/)?.[1]
     assert(alt?.includes(fr?french:en),r+' photo description')
   }
 }
 document.getElementById=previousLookup
}
console.log('English and French headlines, browser titles and photo descriptions passed.')
