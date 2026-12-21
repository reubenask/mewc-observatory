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
