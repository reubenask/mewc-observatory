// No browser or network needed. Exercise the real sources and all dated records.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const path = require('node:path')
const read = n => fs.readFileSync(path.join(__dirname,'../src',n),'utf8')
const scripts = ['countries','atlas','collections','desk','profile','brief'].map(n=>read('scripts/'+n+'.js')).join('\n')
  .replace(/@@json:src\/([^@]+)@@/g,(_,n)=>read(n))
const stub={style:{},addEventListener(){},getContext(){return {}}}
const ctx = {
  console, assert, URLSearchParams, Intl, URL,
  document:{getElementById:()=>stub,documentElement:{},addEventListener(){}},
  addEventListener(){},matchMedia(){return {matches:true,addEventListener(){}}}
}
ctx.window=ctx
const test = () => {
  let n=0
  for (fr of [false,true]) {
    const preview = (keys,who='advocates') => {
      const query=new URLSearchParams({places:keys,audience:who})
      MEBrief.restore('',query)
      const html=briefView('')
      assert(!/undefined|NaN|Infinity/.test(html))
      assert(html.includes(siteEsc(surveyYears[activeYear].source)))
      assert(html.includes(snapshotLabel(activeYear)))
      return html
    }
    for(activeYear of snapshotKeys) {
      const survey=surveyYears[activeYear]
      for(const k of ids){
        const html=preview(k)
        const seats=survey.counts[k]
        const paths=(html.match(/class="abHeld"/g)||[]).length
        assert.equal(paths,seats?Math.round(100*seats[1]/seats[0]):0)
        if(seats)assert(html.includes(fmt(100*seats[1]/seats[0])))
        else assert(html.includes(T('No verified count','Aucun chiffre vérifié')))
        n++
      }
    }
    activeYear='2026'
    const west=preview('W')
    assert(west.includes(T('15 of 16 countries','15 pays sur 16')))
    assert(west.includes(T('492 of 2,332','492 sur 2\u202f332')))
    const mix=preview('KE,W,C,DZ,ZA')
    assert.equal((mix.match(/class="abLine"/g)||[]).length,5)
    assert.equal(MEBrief.serial(),'&audience=advocates&places=KE,W,C,DZ,ZA')
    assert(preview('GH,W').includes(T('remain in their regional totals','reste compris')))
    assert.equal(new Set(['advocates','policy','journalists','community','researchers'].map(a=>preview('GH',a).match(/class="abQuestion">(.+?)<\/div>/)[1])).size,5)
    preview('GH,W,W,KE,CD,FR,<bad>,E,S','<bad>')
    assert.equal(MEBrief.serial(),'&audience=advocates&places=GH,W,KE,CD,E')
    activeYear='2024'
    assert(preview('GH').includes(T('40 of 275','40 sur 275')))
    assert(preview('GH').includes(T('7 December','7 décembre')))
    assert(preview('NA').includes(T('provisional','provisoire')))
  }
  console.log(n,'dated country briefs plus geography, sources, audience prompts, input validation and caveats passed.')
}
vm.runInNewContext(scripts+'\n;('+test.toString()+')()',ctx)
