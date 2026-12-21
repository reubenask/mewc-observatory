// Both eye textures are native detail from matched exposures. Only a small
// window around each eye is composited. The head stays anchored to the page.
const eyes=[
 {cx:476.5,cy:507.5,r:21.8, lid:[[431,515,516,530],[439,511,522,534],[446,508,524,535],[454,506,527,537],[466,504,529,538],[476,504,529,538],[486,504,528,537],[496,506.8,526,536],[505,511,525,534],[514,517,524,531],[524,523,524,529]]},
 {cx:704,cy:491.1,r:20.9,lid:[[654,513,514,524],[661,508,512,525],[670,502,512,527],[678,496.5,512,529],[688,491,511,530],[699,488,511,530],[710,487,510,529],[720,487,508,528],[728,488,505,526],[738,491,501,522],[748,493,494,518]]}
]
const crop={x:372,y:435,w:432,h:144}
const gc=$('glance').getContext('2d',{willReadFrequently:true})
let openPixels,closedPixels,output,eyeReady=false,aimX=0,aimY=0,gx=0,gy=0,blinkAt=Infinity,glanceAt=Infinity,lookFrame,prevTime=0,watching=false,lookTimer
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
 output.data.set(openPixels)
 for(let e of eyes){
  if(Math.abs(x)+Math.abs(y)>.003)gaze(e,x,y)
  if(blink>.001){
   for(let {o,weight,top,bottom,y} of e.blink){
     let threshold=mix(top-2,bottom+6,blink)
     let cover=weight*Math.max(smooth((blink-.61)/.34),smooth(blink*2.8)*(1-smooth((y-threshold+7)/15)))
     for(let i=0;i<3;i++)output.data[o+i]=mix(output.data[o+i],closedPixels[o+i],cover)
   }
  }
 }
 gc.putImageData(output,0,0)
}
function resetEyes(){
 cancelAnimationFrame(lookFrame);clearTimeout(lookTimer)
 gx=gy=aimX=aimY=0;prevTime=0
 renderEyes(0,0,0)
 $('glance').style.opacity=quiet?'0':'1'
 blinkAt=performance.now()+1900+Math.random()*1900;glanceAt=Infinity
 if(eyeReady&&watching&&!quiet&&!document.hidden)lookFrame=requestAnimationFrame(updateLook)
}
function updateLook(now){
 if(quiet||!watching||document.hidden||inPage())return
 const dt=prevTime?Math.min(50,now-prevTime):16;prevTime=now
 let t=now-blinkAt,blink=t<0?0:t<99?smooth(t/99):t<132?1:t<291?1-smooth((t-132)/159):0
 if(t>291)blinkAt=now+3050+Math.random()*3300
 if(now>glanceAt){aimX=aimY=0;glanceAt=Infinity}
 let ease=1-Math.exp(-dt/59)
 gx=mix(gx,aimX,ease);gy=mix(gy,aimY,ease)
 renderEyes(gx,gy,blink)
 if(Math.abs(gx-aimX)+Math.abs(gy-aimY)>.003||t>=0)lookFrame=requestAnimationFrame(updateLook)
 else lookTimer=setTimeout(()=>{lookFrame=requestAnimationFrame(updateLook)},Math.max(8,Math.min(blinkAt,glanceAt)-now))
}
function followPointer(ev){
 if(!eyeReady||quiet||!watching||document.querySelector('dialog[open]')||inPage())return
 aimX=Math.max(-1,Math.min(1,2*ev.clientX/innerWidth-1));aimY=Math.max(-1,Math.min(1,2*ev.clientY/innerHeight-.85))
 glanceAt=performance.now()+(ev.pointerType==='touch'?1300:4200)
 clearTimeout(lookTimer);cancelAnimationFrame(lookFrame);lookFrame=requestAnimationFrame(updateLook)
}
async function setupEyes(){
 const node=$('glance')
 node.width=crop.w;node.height=crop.h
 Object.assign(node.style,{left:crop.x/12.54+'%',top:crop.y/12.54+'%',width:crop.w/12.54+'%',height:crop.h/12.54+'%'})
 await Promise.all([$('face').decode(),$('shut').decode()])
 function pixels(img){
   gc.drawImage(img,crop.x,crop.y,crop.w,crop.h,0,0,crop.w,crop.h)
   return gc.getImageData(0,0,crop.w,crop.h).data
 }
 closedPixels=pixels($('shut'));openPixels=pixels($('face'));output=gc.createImageData(crop.w,crop.h)
 eyes.forEach(prepareEye);eyeReady=true
 addEventListener('pointermove',followPointer,{passive:true})
 addEventListener('pointerdown',followPointer,{passive:true})
 document.addEventListener('visibilitychange',resetEyes)
 document.documentElement.addEventListener('pointerleave',()=>{aimX=aimY=0;clearTimeout(lookTimer);cancelAnimationFrame(lookFrame);lookFrame=requestAnimationFrame(updateLook)})
 new IntersectionObserver(e=>{watching=e[0].isIntersecting;resetEyes()},{threshold:0}).observe($('intro'))
 resetEyes()
}

