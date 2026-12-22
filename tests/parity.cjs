// No browser, network or generated HTML required. Test the edited sources.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm')
const assert=require('node:assert/strict')
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
const code=['countries','atlas','collections','desk','sharing','reviewed','profile','library','data']
  .map(n=>read('src/scripts/'+n+'.js')).join('\n')
  .replace('@@include:src/scripts/comparison.js@@',()=>read('src/scripts/comparison.js'))
  .replace(/@@json:([^@]+)@@/g,(_,f)=>read(f))
const nodes=new Map()
const node=id=>{
  if(!nodes.has(id))nodes.set(id,{focus(){},scrollIntoView(){},querySelectorAll(){return []}})
  return nodes.get(id)
}
const ctx={console,assert,Intl,URL,URLSearchParams,location:{hash:'',protocol:'file:'},
  document:{getElementById:node,documentElement:{},addEventListener(){}},
  matchMedia(){return {matches:true,addEventListener(){}}},addEventListener(){}}
ctx.window=ctx
function test(){
 let checks=0, dashboards=0
 const places=(list,mode='countries')=>{
   routeNow='parity'
   obs.restore('',new URLSearchParams({mode,places:list}))
   const html=dataView('parity')
   assert(!/undefined|Infinity|NaN/.test(html))
   return html
 }
 const dash=params=>{
   routeNow='observatory'
   obs.restoreDashboard(new URLSearchParams(params))
   const html=dataView('observatory')
   assert(!/undefined|Infinity|NaN/.test(html))
   return html
 }
 for(fr of [false,true]){
   for(activeYear of snapshotKeys){
     const records=surveyYears[activeYear].counts
     for(const k of [...ids,...Object.keys(geoSets)]){
       const regional=k.length===1
       const html=places(k,regional?'regions':'countries')
       const keys=regional?ids.filter(c=>regionOf(c)===k):[k]
       let n=0,w=0
       for(const c of keys)if(records[c]){n+=records[c][0];w+=records[c][1]}
       assert.equal((html.match(/class="parRow"/g)||[]).length,1)
       if(!n){assert(html.includes('parMissing'));assert(!html.includes('class="parGoal '))}
       else{
         assert(html.includes(fmt(100*w/n)))
         const gaps=[...html.matchAll(/class="parGoal [^"]*"><small>[^<]+<\/small>\s*<b>([^<]+) <span>/g)].map(m=>+(m[1].replace(/\D/g,'')))
         assert.deepEqual(gaps,[Math.max(0,Math.ceil(.3*n)-w),Math.max(0,Math.ceil(n/2)-w)])
       }
       checks++
     }
     const prev=surveyYears[snapshotKeys[snapshotKeys.indexOf(activeYear)+1]]
     for(const filter of ['','missing','parity','40','30','below30','rising','falling','steady']){
       const html=dash({filter,expanded:'1'})
       const found=[...html.matchAll(/class="od-rank" onclick="openPage\('profile','(\w+)'\)"/g)].map(m=>m[1]).sort()
       const expected=ids.filter(k=>{
         if(!filter)return true
         const v=records[k]
         if(filter==='missing')return !v
         if(!v)return false
         const ratio=v[1]/v[0]
         if(filter==='parity')return ratio>=.5
         if(filter==='40')return ratio>=.4
         if(filter==='30')return ratio>=.3
         if(filter==='below30')return ratio<.3
         const old=prev?.counts[k]
         return old&&Math.sign(ratio-old[1]/old[0])===({rising:1,falling:-1,steady:0})[filter]
       }).sort()
       assert.deepEqual(found,expected)
       assert.equal((html.match(/class="od-fade"/g)||[]).length>=55-found.length,true)
       dashboards++
     }
   }
   activeYear='2026'
   const ghana=places('GH')
   for(const number of (fr?['14,55 %','14,49 %','−0,05 pts']:['14.55%','14.49%','−0.05 pp'])){
     assert(ghana.includes(number),number)
   }
   assert(obs.citation().includes(fr?'−0,05 pts':'−0.05 pp'))
   activeYear='2025'
   const west=places('W','regions')
   for(const number of (fr?['19,656 %','19,664 %','↑ &lt;0,01 pts']:['19.656%','19.664%','↑ &lt;0.01 pp'])){
     assert(west.includes(number),number)
   }
   activeYear='2024'
   let html=places('GH')
   assert(html.includes('43 <span>')&&html.includes('98 <span>'))
   assert(html.includes('119 / 801')&&html.includes(dated('2024-12-07')))
   assert(html.includes(siteEsc(migratedReports.GH.caveat[fr?'fr':'en'])))
   let text=obs.citation()
   for(const item of ['40 / 275','2024-12-01','43','98','119 / 801',migratedReports.GH.url,surveyYears['2023'].source,snapshot().source,'https://www.ipu.org/terms-use'])assert(text.includes(item),item)
   assert(!places('EH').includes('class="parEvidence"'))
   places('GH,W,RW,EH,CF,ET,GH,?','mixed')
   assert.equal(obs.serial(),'&mode=mixed&places=GH,W,RW,EH,CF')
   for(let i=4;i>=0;i--)obs.drop(i)
   assert.equal(obs.serial(),'&mode=mixed&places=GH')
   obs.add()
   assert.equal(obs.serial().split(',').length,2)
   html=dash({region:'W',filter:'30',expanded:'1'})
   assert.equal(obs.dashboardParams(),'&region=W&filter=30&expanded=1')
   assert(html.includes("openPage('profile','SN')"))
   assert(!html.includes("openPage('profile','RW')"))
   assert(obs.citation().includes(regionName('W')))
   dash({region:'ZZ',filter:'bad',expanded:'no'})
   assert.equal(obs.dashboardParams(),'')
 }
 console.log(checks,'country and regional scorecards,',dashboards,'filter views, citations, mixed selections and election caveats passed.')
}
vm.runInNewContext(code+'\n;('+test.toString()+')()',ctx)
