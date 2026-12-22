// Run with node tests/reports.cjs. No browser, network or built page required.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const read = name => fs.readFileSync(path.resolve(__dirname, '..', 'src', name),'utf8')
const json = name => JSON.parse(read('data/'+name+'.json'))
const archiveData = json('archive'), countries = json('countries'), reports = json('reports')
const nodes = {}
const ctx = {
  archiveData, countries, ids:Object.keys(countries), fr:false,
  T:(a,b)=>ctx.fr?b:a, nameOf:k=>countries[k][ctx.fr?'fr':'en'],
  $:id=>nodes[id]??={value:''},
  fmt:n=>n.toFixed(1).replace('.',ctx.fr?',':'.')+'%', snapshotYear:()=> '2026'
}
const source = read('scripts/desk.js')+'\n'+read('scripts/library.js')
const install=()=>vm.runInNewContext(source.replace('@@json:src/data/reports.json@@',()=>JSON.stringify(reports))+
  '\nthis.matches=()=>filteredBooks; this.siteEsc=siteEsc; this', {...ctx})
const app=install()
const expected={GH:[119,801,'2024-12-07'],ET:[481,2080,'2026-06-01'],CF:[86,687,'2025-12-28'],DZ:[2032,9854,'2026-07-02'],BW:[28,264,'2024-10-30']}
assert.equal(new Set(Object.keys(expected).map(app.regionOf)).size,5)
assert(archiveData.reports.length>=207)
for(const [key,row] of Object.entries(expected)){
  const r=reports[key]
  assert.deepEqual([r.women,r.total,r.date],row)
  const entry=archiveData.reports.find(d=>app.reportKeyFor(d)===key)
  assert(entry&&entry.date===r.published&&entry.url===r.url)
  assert.equal(app.reportKeyFor({...entry,k:'ZZ'}),'')
  for(const lang of ['en','fr']){
    app.fr=ctx.fr=lang==='fr'
    const html=app.libraryView('report',key)
    assert(html.includes('href="'+r.url+'"'))
    assert(html.includes('datetime="'+r.date+'"'))
    assert(html.includes('datetime="'+r.published+'"'))
    assert(html.includes('window.print()'))
    assert(html.includes(ctx.fmt(100*r.women/r.total)))
    assert.equal((html.match(/<b><\/b>/g)||[]).length,Math.round(100*r.women/r.total))
    for(const field of ['title','summary','note','caveat'])assert(html.includes(app.siteEsc(r[field][lang])))
    assert(app.reportLink(entry).includes('#report/'+key+'?lang='+lang))
    assert(!/undefined|NaN/.test(html))
  }
}
const covered=new Set()
for(let i=0;i<7;i++){
  ctx.$('bookT').value=String(i)
  app.updateArchive()
  for(const d of app.matches())covered.add(d.url)
}
assert.equal(covered.size,archiveData.reports.length,'Each report should match at least one theme')
ctx.$('bookT').value='7'
app.updateArchive()
assert.equal(app.matches().length,Object.keys(reports).length)
ctx.$('bookQ').value='ethiopie'
app.updateArchive()
assert(app.matches().some(r=>r.k==='ET'))
const key='GH-2024-02'
reports[key]={...reports.GH,url:reports.GH.url+'-test',women:null,total:null,
  summary:{en:'<Test>',fr:'<Test>'},note:undefined,caveat:undefined}
const withExtra=install()
assert.equal(withExtra.reportKeyFor({url:reports[key].url,k:'GH'}),key)
const extra=withExtra.libraryView('report',key)
assert(!extra.includes('briefStatistic')&&!extra.includes('NaN')&&extra.includes('&lt;Test&gt;'))
console.log('Five bilingual briefs, dates, candidate counts, citations, 207 archive entries, all themes and extra edition passed.')

