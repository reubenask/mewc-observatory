const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const menus=fs.readFileSync('src/scripts/desk.js','utf8')
const elements=new Map(),events={},timers=new Map()
let id=0,now=0,focus
function element(name){
  if(!elements.has(name))elements.set(name,{offsetWidth:22,hidden:true,attrs:{},setAttribute(k,v){this.attrs[k]=v},focus(){focus=name}})
  return elements.get(name)
}
const env={document:{querySelector:()=>null},$:element,location:{hash:''},addEventListener:(e,fn)=>events[e]=fn,
  setTimeout:(fn,ms)=>{timers.set(++id,{fn,at:now+ms});return id},clearTimeout:i=>timers.delete(i)}
vm.runInNewContext(menus+'\nbootDesk()',env)
function tick(ms){
  now+=ms
  for(const [k,t] of timers)if(t.at<=now){timers.delete(k);t.fn()}
}
function check(slot,msg){
  for(let i=0;i<7;i++){
    assert.equal(element('fly'+i).hidden,i!==slot,msg+' on tab '+i)
    assert.equal(element('chev'+i).attrs['aria-expanded']||'false',String(i===slot),msg)
  }
}
const mouse={pointerType:'mouse'}
for(let i=0;i<7;i++){
  env.hoverTab(mouse,i);tick(40);env.swapFly(i);check(i,'clicked')
  env.leaveTab(mouse);tick(1000);check(i,'paused on way to the menu')
  env.hoverTab(mouse,(i+1)%7);tick(900);check(i,'crossed a neighbouring trigger')
  env.leaveTab(mouse);env.hoverTab(mouse,i);tick(900);check(i,'re-entry')
  env.swapFly(i);check(-1,'second click')
  env.hoverTab(mouse,i);tick(450);check(i,'hover preview')
  env.leaveTab(mouse);tick(800);check(-1,'preview dismissal')
  env.hoverTab(mouse,i);tick(450);env.swapFly(i);env.leaveTab(mouse);tick(1500);check(i,'pinned preview')
  events.keydown({key:'Escape'});check(-1,'escape');assert.equal(focus,'chev'+i)
  env.swapFly(i);env.swapFly((i+1)%7);check((i+1)%7,'explicit switch')
  events.pointerdown({target:{closest:()=>null}});check(-1,'outside click')
}
console.log('All 7 menus passed checks for click, slow movement, adjacent tabs, hover, escape and outside clicks.')
