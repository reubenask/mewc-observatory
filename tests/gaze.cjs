// Exercise the bundled portrait controller against a controlled animation clock.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const app=code.slice(0,-fs.readFileSync('src/scripts/start.js','utf8').length)
function fixture({privacy=false,legacy=false,reduced=false,late=false}={}){
 const queue=new Map(),nodes=new Map()
 let now=0,id=0,frame,drawn
 function later(f,ms){queue.set(++id,{f,when:now+ms});return id}
 function tick(ms){
  const end=now+ms
  for(;;){
   const pair=[...queue].sort((a,b)=>a[1].when-b[1].when)[0]
   if(!pair||pair[1].when>end)break
   queue.delete(pair[0]);now=pair[1].when;pair[1].f(now)
  }
  now=end
 }
 const pixels=value=>({data:new Uint8ClampedArray(432*144*4).fill(value)})
 const gc={
  drawImage(img){drawn=img},
  getImageData(){
   if(privacy)throw Error('Image readback unavailable')
   const pix=pixels(drawn===get('face')?33:188)
   for(let i=3;i<pix.data.length;i+=4)pix.data[i]=255
   return pix
  },
  createImageData:()=>pixels(0),putImageData(out){frame=out.data}
 }
 function target(){
  const handlers={}
  return {style:{},hidden:false,complete:!late,naturalWidth:1254,
   getContext:()=>gc,cloneNode:target,removeAttribute(){},setAttribute(){},
   appendChild(node){node.parentNode=this},
   getBoundingClientRect:()=>({left:0,top:0,width:800,height:800}),
   addEventListener(key,f){(handlers[key]??=[]).push(f)},
   fire(key,ev={}){for(let f of handlers[key]||[])f(ev)}}
 }
 function get(k){if(!nodes.has(k))nodes.set(k,target());return nodes.get(k)}
 const ctx=Object.assign(target(),{
  document:Object.assign(target(),{getElementById:get,documentElement:target(),createElement:target,querySelector:()=>null}),
  matchMedia:()=>({matches:reduced,addListener(){}}),
  performance:{now:()=>now},setTimeout:later,clearTimeout:key=>queue.delete(key),
  requestAnimationFrame:f=>later(f,16),cancelAnimationFrame:key=>queue.delete(key),
  console,URL,Intl
 })
 if(!legacy)ctx.PointerEvent=function(){}
 ctx.window=ctx
 vm.createContext(ctx)
 const run=s=>vm.runInContext(s,ctx)
 run(app+'\nsetupEyes()')
 const aim=x=>ctx.fire('pointermove',{clientX:x,clientY:320,pointerType:'mouse'})
 const blink=()=>privacy?Number(run('blinkLayer.style.opacity')):frame[4*((505-435)*432+476-372)]
 return {get,run,ctx,tick,aim,blink,frame:()=>frame?.slice(),queue}
}
for(const privacy of [false,true]){
 const {ctx,run,tick,aim,blink,frame,queue}=fixture({privacy})
 tick(800)
 assert(run('gx')<-.6,'initial glance without a pointer')
 let peak=0
 for(let i=0;i<60;i++){tick(16);peak=Math.max(peak,blink())}
 assert(peak>(privacy?.95:175),'idle blink closes')
 aim(44);tick(390)
 const left=privacy?run('irisLayers[0].style.transform'):frame()
 for(let i=0;i<240;i++){aim(738);tick(1)}
 assert(run('gx')>.8,'continuous mouse movement')
 const right=privacy?run('irisLayers[0].style.transform'):frame()
 assert(privacy?left!==right:left.some((v,i)=>v!==right[i]),'iris image changed')
 const tap={clientX:64,clientY:308,pointerType:'touch'}
 ctx.fire('pointerdown',tap);ctx.document.documentElement.fire('pointerleave',tap)
 tick(400);assert(run('gx')<-.95,'tap held after touch release')
 tick(1500);assert(Math.abs(run('gx'))<.02,'tap returns to centre')
 ctx.document.hidden=true;ctx.document.fire('visibilitychange')
 assert.equal(queue.size,0)
 ctx.document.hidden=false;ctx.document.fire('visibilitychange')
 tick(900);assert(run('gx')<-.5,'visible again')
 run('active=0;resetEyes()');assert.equal(queue.size,0)
 run('active=-1;resetEyes()');aim(739);tick(300);assert(run('gx')>.85)
}
{
 const {ctx,run,tick,get,queue}=fixture({legacy:true,reduced:true,late:true})
 assert(!run('eyeReady'),'dimensions alone do not mean the image has decoded')
 get('face').fire('load');tick(1000);assert.equal(queue.size,0)
 run('toggleGaze()')
 ctx.fire('touchstart',{touches:[{clientX:710,clientY:320}]})
 tick(300);assert(run('gx')>.8,'tracks before blink image loads')
 get('shut').fire('load')
 ctx.fire('mousemove',{clientX:40,clientY:300});tick(250)
 assert(run('gx')<-.8,'mouse fallback')
 run('toggleGaze()');assert.equal(queue.size,0)
 assert.equal(get('glance').style.opacity,'0')
}
console.log('Portrait passed blink, idle, mouse, touch, late load, visibility, reduced motion and restricted canvas tests.')
