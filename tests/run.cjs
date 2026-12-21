// Load the exact script bundled into the offline page. Skip browser startup.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const read = file => fs.readFileSync(file, 'utf8')
const src = read('index.html').split('<script>')[1].split('</script>')[0]
new vm.Script(src, {filename:'index.html'})
const bootstrap = read('src/scripts/start.js')
assert(src.endsWith(bootstrap))
const modules = src.slice(0, -bootstrap.length)

function run(name, code) {
  const elem = {getContext(){return {}}, addEventListener(){}, style:{}}
  const ctx = {
    document:{getElementById:()=>elem, documentElement:{}, addEventListener(){}},
    addEventListener(){}, matchMedia(){return {matches:true, addEventListener(){}}},
    console, assert, URL, Intl
  }
  ctx.window = ctx
  vm.runInNewContext(code + '\n' + read('tests/'+name+'.js'), ctx, {filename:name+'.js'})
}
run('views', modules)
// Expose two closure-local functions only in the isolated chat test.
const hook = 'return function(seed='
assert(modules.includes(hook))
run('chat', modules.replace(hook, 'globalThis.runChat=query;globalThis.initChat=initial;'+hook))
