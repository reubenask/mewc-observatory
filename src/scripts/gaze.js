// Both eye textures are native detail from matched exposures. Only a small
// window around each eye is composited. The head stays anchored to the page.
const eyes=[
 {cx:476.5,cy:507.5,r:21.8, lid:[[431,515,516,530],[439,511,522,534],[446,508,524,535],[454,506,527,537],[466,504,529,538],[476,504,529,538],[486,504,528,537],[496,506.8,526,536],[505,511,525,534],[514,517,524,531],[524,523,524,529]]},
 {cx:704,cy:491.1,r:20.9,lid:[[654,513,514,524],[661,508,512,525],[670,502,512,527],[678,496.5,512,529],[688,491,511,530],[699,488,511,530],[710,487,510,529],[720,487,508,528],[728,488,505,526],[738,491,501,522],[748,493,494,518]]}
]
const crop={x:372,y:435,w:432,h:144}
let gc,openPixels,closedPixels,output,eyeReady=false
let gx=0,gy=0,aimX=0,aimY=0,prevTime=0,lookTimer,lookFrame=null
let blinkAt=Infinity,glanceAt=Infinity,idleAt=Infinity,idleSide=-1
let blinkLayer,irisLayers
const idxAt=(x,y)=>4*((y-crop.y)*crop.w+x-crop.x)
function prepareEye(e){
 const row=e.lid
 e.pixels=[]
 for(let x=row[0][0];x<row[row.length-1][0];x++){
   const j=row.findIndex(q=>q[0]>x),a=row[j-1],b=row[j],u=(x-a[0])/(b[0]-a[0])
   let top=mix(a[1],b[1],u),bottom=mix(a[2],b[2],u)
   for(let y=Math.ceil(top);y<=bottom;y++){
    let l=(x-e.cx)/e.r,m=(y-e.cy)/e.r,edge=smooth((y-top)/2)*smooth((bottom-y)/2)
    const sheen=smooth((y-top)/15),corner=1-.43*clamp((Math.abs(l)-.76)/1.13)
    e.pixels.push({x,y,edge,l,m,old:smooth((1.14-Math.hypot(l,m))/.19),o:idxAt(x,y),shade:(.25+.75*sheen)*corner})
   }
 }
 e.blink=[]
 for(let y=Math.floor(e.cy-52);y<=e.cy+52;y++){
  for(let x=Math.floor(e.cx-91);x<=e.cx+91;x++){
   const dx=(x-e.cx)/90,dy=(y-e.cy-2)/54,weight=1-smooth((Math.hypot(dx,dy)-.57)/.40)
   if(weight<.001)continue
   const n=Math.min(row.length-1,Math.max(1,row.findIndex(q=>q[0]>=x))),a=row[n-1],b=row[n],u=clamp((x-a[0])/(b[0]-a[0]))
   const top=mix(a[1],b[1],u)-6,bottom=mix(a[3],b[3],u)+5
   e.blink.push({o:idxAt(x,y),weight,top,bottom,y})
  }
 }
}
// Rotate the iris with a spherical line of sight. Foreshortening and the
// palpebral aperture limit the visible area at each pointer position.
function gaze(e,tx,ty){
 const angle=tx*.33,dx=Math.sin(angle)*43,dy=ty*3.35,cos=Math.cos(angle)
 const dst=output.data
 for(const pt of e.pixels){
   const {o,x,y,edge,old,shade}=pt,rx=(x-e.cx-dx)/cos,ry=y-e.cy-dy
   const r=Math.hypot(rx,ry)/e.r,coverage=smooth((1.04-r)/.118)
   if(!old&&!coverage)continue
   let sx=e.cx+rx,sy=e.cy+ry
   let xx=Math.floor(sx),yy=Math.floor(sy),u=sx-xx,v=sy-yy,src=idxAt(xx,yy)
   let dark=clamp(.54+(y-e.cy)*.023)
   let mask=edge*smooth((Math.abs(dx)+Math.abs(dy))*.75)
   for(let i=0;i<3;i++){
    const a=src+i,b=a+crop.w*4
    let sample=mix(mix(openPixels[a],openPixels[a+4],u),mix(openPixels[b],openPixels[b+4],u),v)
    if(r>.64 && sample>88)sample=Math.min(sample,[88,62,48][i]*dark)
    let iris=sample
    let white=mix(openPixels[o+i],[158,146,137][i]*shade,old)
    dst[o+i]=mix(openPixels[o+i],mix(white,iris,coverage),mask)
   }
 }
}
function renderEyes(x,y,blink){
 if(!eyeReady)return
 if(blinkLayer)blinkLayer.style.opacity=blink
 if(irisLayers){
  // Native image layers also work when pixel readback is unavailable.
  for(let iris of irisLayers)iris.style.transform='translate('+percent(Math.sin(x*.33)*43)+','+percent(y*3.35)+')'
  return
 }
 output.data.set(openPixels)
 for(let e of eyes){
  if(Math.abs(x)+Math.abs(y)>.003)gaze(e,x,y)
  if(closedPixels&&blink>.001){
   for(let {o,weight,top,bottom,y} of e.blink){
     let threshold=mix(top-2,bottom+6,blink)
     let cover=weight*Math.max(smooth((blink-.61)/.34),smooth(blink*2.8)*(1-smooth((y-threshold+7)/15)))
     for(let i=0;i<3;i++)output.data[o+i]=mix(output.data[o+i],closedPixels[o+i],cover)
   }
  }
 }
 gc.putImageData(output,0,0)
}

// Match the source portrait's 1254 x 1254 coordinate system at any screen size.
const percent=n=>100*n/1254+'%'
function portraitLayer(img){
 const layer=img?img.cloneNode(false):document.createElement('div')
 layer.removeAttribute('id');layer.hidden=false;layer.setAttribute('aria-hidden','true')
 if(img)layer.alt=''
 Object.assign(layer.style,{position:'absolute',inset:'0',pointerEvents:'none'})
 $('portraitVisual').appendChild(layer)
 return layer
}
function useNativeIrises(){
 $('glance').hidden=true
 irisLayers=eyes.map(e=>{
  const point=(x,y)=>percent(x)+' '+percent(y)
  const rim=[...e.lid.map(v=>point(v[0],v[1])),...e.lid.slice().reverse().map(v=>point(v[0],v[2]))]
  const aperture=portraitLayer()
  aperture.style.clipPath='polygon('+rim.join(',')+')'
  aperture.style.background='radial-gradient(ellipse 4% 2.2% at '+point(e.cx,e.cy+14)+',#b0a096,#554036)'
  const iris=portraitLayer($('face'))
  aperture.appendChild(iris)
  iris.style.clipPath='circle('+percent(e.r)+' at '+point(e.cx,e.cy)+')'
  return iris
 })
}
function useNativeBlink(){
 blinkLayer=portraitLayer()
 const patch=$('shut').cloneNode(false)
 patch.removeAttribute('id');patch.hidden=false
 Object.assign(patch.style,{position:'absolute',left:percent(crop.x),top:percent(crop.y),width:percent(crop.w),height:percent(crop.h)})
 blinkLayer.appendChild(patch)
 const mask=eyes.map(e=>'radial-gradient(ellipse 7% 4.3% at '+percent(e.cx)+' '+percent(e.cy)+', #000 57%, transparent 99%)').join(',')
 Object.assign(blinkLayer.style,{opacity:0,webkitMaskImage:mask,maskImage:mask})
}
function eyesActive(){
 return eyeReady&&(typeof savingData==='undefined'||!savingData)&&!quiet&&!document.hidden&&active===-1&&!inPage()
}
function queueLook(){
 clearTimeout(lookTimer)
 if(lookFrame===null&&eyesActive())lookFrame=requestAnimationFrame(updateLook)
}
function resetEyes(){
 if(!eyeReady)return
 cancelAnimationFrame(lookFrame);lookFrame=null;clearTimeout(lookTimer)
 gx=gy=aimX=aimY=0;prevTime=0
 const awake=eyesActive()
 $('glance').style.opacity=awake?'1':'0'
 if(irisLayers)for(const iris of irisLayers)iris.parentNode.hidden=!awake
 renderEyes(0,0,0)
 const now=performance.now()
 blinkAt=now+1200+Math.random()*300
 idleAt=now+440;idleSide=-1;glanceAt=Infinity
 queueLook()
}
function updateLook(now){
 lookFrame=null
 if(!eyesActive())return
 const dt=prevTime?Math.max(1,Math.min(50,now-prevTime)):16;prevTime=now
 const t=now-blinkAt
 if(t>291)blinkAt=now+3000+Math.random()*2400
 const blink=t<0?0:t<99?smooth(t/99):t<140?1:1-smooth((t-140)/151)
 if(now>=idleAt){
  aimX=idleSide*.72;aimY=.09;idleSide*=-1
  glanceAt=now+680;idleAt=now+5100+Math.random()*3300
 }
 if(now>=glanceAt){aimX=aimY=0;glanceAt=Infinity}
 const ease=1-Math.exp(-dt/59)
 gx=mix(gx,aimX,ease);gy=mix(gy,aimY,ease)
 renderEyes(gx,gy,blink)
 if(Math.abs(gx-aimX)+Math.abs(gy-aimY)>.003||t>=0)queueLook()
 else lookTimer=setTimeout(queueLook,Math.max(8,Math.min(blinkAt,glanceAt,idleAt)-now))
}
function followPointer(ev){
 if(!eyesActive()||document.querySelector('dialog[open]'))return
 const p=ev.touches?ev.touches[0]:ev
 if(!p||ev.isPrimary===false)return
 const rect=$('face').getBoundingClientRect()
 if(!rect.width||!rect.height)return
 const bound=x=>Math.max(-1,Math.min(1,x))
 aimX=bound(((p.clientX-rect.left)/rect.width-.471)/.29)
 aimY=bound(((p.clientY-rect.top)/rect.height-.398)/.4)
 const now=performance.now(),touch=ev.pointerType==='touch'||!!ev.touches
 glanceAt=now+(touch?1450:4400)
 idleAt=touch?now+6350:Infinity
 queueLook()
}
function leavePortrait(ev){
 // Touch screens fire pointerleave immediately after a tap. Hold that glance.
 if(ev.pointerType&&ev.pointerType!=='mouse')return
 aimX=aimY=0;glanceAt=Infinity;queueLook()
}
function whenLoaded(img,ready){
 // On slow downloads naturalWidth is known before pixels can be read.
 if(img.complete && img.naturalWidth)ready()
 else img.addEventListener('load',ready,{once:true})
}
function setupEyes(){
 const node=$('glance'),face=$('face'),shut=$('shut')
 node.width=crop.w;node.height=crop.h
 Object.assign(node.style,{left:percent(crop.x),top:percent(crop.y),width:percent(crop.w),height:percent(crop.h)})
 function pixels(img){
  // Never draw a closed eye to the visible canvas while it is loading.
  const buffer=document.createElement('canvas')
  buffer.width=crop.w;buffer.height=crop.h
  const context=buffer.getContext('2d',{willReadFrequently:true})
  if(img===shut)context.drawImage(img,0,0)
  else context.drawImage(img,crop.x,crop.y,crop.w,crop.h,0,0,crop.w,crop.h)
  const bytes=context.getImageData(0,0,crop.w,crop.h).data
  if(bytes[3]!==255||bytes[bytes.length-1]!==255)throw new Error('Unreadable portrait')
  return bytes
 }
 whenLoaded(face,()=>{
  try{
   gc=node.getContext('2d')
   openPixels=pixels(face);output=gc.createImageData(crop.w,crop.h)
   eyes.forEach(prepareEye)
  }catch{useNativeIrises()}
  eyeReady=true
  if('PointerEvent' in window){
   for(const event of ['pointermove','pointerdown'])addEventListener(event,followPointer,{passive:true})
   document.documentElement.addEventListener('pointerleave',leavePortrait)
  }else{
   for(const event of ['mousemove','touchstart','touchmove'])addEventListener(event,followPointer,{passive:true})
   document.documentElement.addEventListener('mouseleave',leavePortrait)
  }
  document.addEventListener('visibilitychange',resetEyes)
  addEventListener('pageshow',e=>{if(e.persisted)resetEyes()})
  resetEyes()
  whenLoaded(shut,()=>{
   if(irisLayers){useNativeBlink();return}
   try{closedPixels=pixels(shut)}catch{useNativeBlink()}
  })
 })
}

