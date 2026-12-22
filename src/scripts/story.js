function content(){
 draw()
 let labels=titleButtons(),k=selected,v=value(k),label=nameOf(k),ln=T('Choose a country','Choisir un pays')
 renderMast()
 let change=`<button class=pill onclick="list()">${T('Change country','Changer de pays')} ⌄</button>`
 let start=`<div class=badge>${T('Women in parliament','Femmes au parlement')}</div><h2 class=atlasHeading>${T('Africa <em>in session.</em>','L’Afrique <em>en séance.</em>')}</h2><p>${T('Who holds a seat at the table? Explore women’s representation across 55 African countries.','Qui siège au Parlement ? Explorez la représentation des femmes dans 55 pays africains.')}</p><div class=actions><button class=search onclick="list()">${loop}${ln}</button><button class=link onclick="choose('GH')">${T('Start with Ghana','Voir le Ghana')} ↗︎</button></div>`
 let fig=v?T(`Women held <b>${v[1]} of ${v[0]}</b> filled seats in the lower or single chamber.`,`Les femmes occupaient <b>${v[1]} des ${v[0]}</b> sièges pourvus à la chambre basse ou unique.`):failure(k)
 if(activeYear==='2024'&&k==='GH')fig+=T(' Six days later, Ghana voted for a new parliament.',' Six jours plus tard, le Ghana élisait un nouveau Parlement.')
 if(activeYear==='2024'&&k==='NA')fig+=T(' Provisional count, excluding non-voting appointees.',' Décompte provisoire hors membres nommés sans voix délibérative.')
 let result=podium(label,fig,`<div class=actions><button class="pill primary" onclick="jump(0)">← ${T('Atlas','Atlas')}</button>${change}</div><div class=dataLinks><button class=link onclick="info()">${T('Sources','Sources')}</button><button class=link onclick="openPage('profile',selected)">${T('Profile','Profil')} ↗︎</button>${v?csv():''}${k==='GH'?'<a class=link target="_blank" rel="noopener" href="'+gh+'">MEWC ↗︎</a>':''}</div>`)
 let comp=`${datePicker()}<h2>${T('Side by <em>side.</em>','Côte à <em>côte.</em>')}</h2><p>${v?T('Share of filled seats held by women in the lower or single chamber, measured on the same day.','Part des sièges pourvus occupés par des femmes à la chambre basse ou unique, à la même date.'):failure(k)}</p><div class=actions><button class="pill primary" onclick="list(2)">${v?label:ln} ⌄</button>${v?'<button class=pill onclick="list(1)">'+nameOf(other)+' ⌄</button>':''}</div><button class="link openCompare" onclick="obs.fromStory()">${T('Compare up to five places','Comparer jusqu’à cinq zones')} ↗︎</button>`
 let news=`<div class=badge>${T('The newsroom','Actualités')}</div><h2>${T('Before the <em>ballot.</em>','Avant le <em>vote.</em>')}</h2><p>${T('Where does a girl first get to lead? In western Kenya, one answer begins with a team, a mentor and a technology project.','Où une fille peut-elle diriger un groupe pour la première fois ? Dans l’ouest du Kenya, une réponse commence par une équipe, un mentor et un projet technologique.')}</p><div class=actions><button class=pill onclick="film()">▷ ${T('Our story','Notre histoire')} · 0:20</button></div>`
 let join=`<div class=badge>${T('Proposed programmes','Projets proposés')}</div><h2>${T('Make room <em>for her.</em>','Faites-lui <em>une place.</em>')}</h2><p>${T('A school can host a club. A journalist can share her first assignment. What could you bring to a girl’s first project?','Une école peut accueillir un club. Une journaliste peut raconter son premier reportage. Que pourriez-vous apporter au premier projet d’une jeune fille ?')}</p><div class=actions><button class=pill onclick="jump(0)">↑ ${T('Return to the map','Retour à la carte')}</button></div>`
 $('text').innerHTML=[start,result,comp,news,join].map((s,i)=>`<section hidden class=panel id=p${i} tabindex="-1">${s}</section>`).join('')
 $('stat').innerHTML=v?`<strong>${pct(k)}</strong><small>${T('Women','Femmes')}</small>`:''
 $('legend').innerHTML=v?`<div class=key><span><i></i>${v[1]} ${T('women','femmes')}</span><span><i class=dim></i>${v[0]-v[1]} ${T('other seats','autres sièges')}</span></div><small>${T('One chair per filled seat · Illustrative layout','Un fauteuil par siège pourvu · Schéma indicatif')}</small>`:''
 document.querySelector('footer').innerHTML=`<div class=pager><span id=current>01</span><div class=progress><i id=track></i></div><span>06</span></div><button class=line id=advance onclick="jump(active===4?-1:active+1)"></button><button id=still onclick="toggleGaze()"></button><button id=about onclick="info()">${T('Data notes','Sources')} ↗︎</button>`
 showPin(k)
 mapNames()
 welcomeCopy();active=-2;paint()
}
function views(i){
 let rows=''
 if(i===2)rows=value(selected)?comparison(selected)+comparison(other):'<p>'+T('Choose a country with available counts to begin.','Choisissez un pays disposant de données.')+'</p>'
 if(i===3)rows=stories.map((s,j)=>`<button class=row onclick="article(${j})"><span><small>${s[1]}</small>${s[2]}</span><b>↗︎</b></button>`).join('')
 if(i===4)rows=projects.map((p,j)=>`<button class=row onclick="project(${j})"><span>${p[0]}</span><b>↗︎</b></button>`).join('')
 $('views').innerHTML='<div>'+rows+'</div>'
 $('views').hidden=i<2
}
const canvas=$('chamber'),ctx=canvas.getContext('2d')
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t
let focusBox=null,seats=[],lastDraw='',size=0
const rand=j=>{let s=Math.sin(j*0.83+3.91)*1345.87;return s-Math.floor(s)}
function buildSeats(){
 lastDraw='';seats=[]
 let k=selected,v=value(k)
 if(!v)return
 let [n,w]=v,rows=Math.max(3,Math.round(Math.sqrt(n/3.15))),count=0
 const mid=435,ox=546,r0=156,r1=426
 size=Math.min(66,270/(rows-.08))
 let weights=Array.from({length:rows},(_,i)=>r0+(r1-r0)*(i+.5)/rows),sum=weights.reduce((a,b)=>a+b,0),c=0
 let shape=$('c'+k),box=shape.getBBox(),path=new Path2D(countries[k].d)
 focusBox={x:box.x+box.width/2,y:box.y+box.height/2,z:Math.min(10,308/Math.max(1,box.width,box.height))}
 ctx.resetTransform()
 for(let i=0;i<rows;i++){
   let R=weights[i];c+=R
   let m=Math.round(n*c/sum)-count;count+=m
   let aisles=n>75?5:3,gap=n>75?.036:.06,arc=(Math.PI-(aisles-1)*gap)/m
   size=Math.min(size,R*arc*.98)
   for(let j=0;j<m;j++){
    let u=(j+.5)/m,a=(j+.5)*arc+Math.floor(u*aisles)*gap
    let x=mid-R*Math.cos(a),y=ox-.845*R*Math.sin(a),sx,sy
    for(let z=0;z<55;z++){
     let seed=(seats.length+1)*109+z*2
     sx=box.x+rand(seed)*box.width;sy=box.y+rand(seed+1)*box.height
     if(ctx.isPointInPath(path,sx,sy,'evenodd'))break
     if(z===54)[sx,sy]=countries[k].xy
    }
    seats.push({x,y,a,u,sx,sy,ring:i,delay:.24*u+.085*rand(seats.length+93)})
   }
 }
 seats.sort((a,b)=>a.u-b.u||a.ring-b.ring)
 seats.forEach((p,i)=>p.gold=i<w)
}
function chair(p,t){
 let w=p.gold,twist=Math.sin(Math.PI*t),amount=1-t
 let b=focusBox,x=mix(435+(p.sx-b.x)*b.z,p.x,t)+twist*(p.u-.5)*140,y=mix(415+(p.sy-b.y)*b.z,p.y,t)-twist*(42+12*p.ring)
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate((p.a-Math.PI/2)*t+.85*twist)
 let scale=size*(.27+.73*t)
 ctx.scale(scale,scale*.89)
 if(t<.35){
  ctx.fillStyle=w?'#ffd486':'#e1b59b';ctx.beginPath();ctx.arc(0,0,.34,0,7);ctx.fill()
 }else{
  function rect(x,y,wd,h,r,color){
   ctx.fillStyle=color;ctx.beginPath()
   if(ctx.roundRect)ctx.roundRect(x,y,wd,h,r)
   else ctx.rect(x,y,wd,h)
   ctx.fill()
  }
  rect(-.435,-.42,.87,.87,.16,w?'#82471c':'#272b37')
  rect(-.425,-.46,.85,.75,.16,w?'#ffdc8f':'#919aab')
  rect(-.36,-.375,.72,.651,.11,w?'#c7782c':'#424a5a')
  rect(-.31,-.28,.62,.59,.08,w?'#ffb552':'#626e83')
  rect(-.31,-.025,.62,.34,.07,w?'#ffce76':'#717f95')
  rect(-.42,-.21,.095,.49,.046,w?'#ffecb6':'#a3aec1')
  rect(.325,-.21,.095,.49,.046,w?'#ffecb6':'#a3aec1')
 }
 ctx.restore()
}
function chamber(t,zoom){
 const hash=selected+':'+t.toFixed(4)+':'+zoom.toFixed(4)
 if(lastDraw===hash)return
 lastDraw=hash
 ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
 if(!seats.length || (zoom<=0 && t<=0))return
 let s=canvas.clientWidth/$('art').clientWidth||1.24
 ctx.translate(800,763);ctx.scale(1600/(870*s),1600/(870*s));ctx.translate(-435,-415)
 if(t<.38 && $('fabric').complete && $('fabric').naturalWidth){
   let b=focusBox,r=mix(1,b.z,zoom)
   ctx.save()
   ctx.translate(mix(b.x,435,zoom),mix(b.y,415,zoom));ctx.scale(r,r);ctx.translate(-b.x,-b.y)
   let outline=new Path2D(countries[selected].d)
   ctx.globalAlpha=1-smooth(t/.38)
   ctx.lineWidth=1.7/r;ctx.strokeStyle='#ffda85';ctx.stroke(outline)
   ctx.clip(outline,'evenodd');ctx.drawImage($('fabric'),0,0,870,830)
   ctx.restore()
 }
 if(!t)return
 ctx.translate(435,470);ctx.scale(1-.06*t,1-.06*t);ctx.translate(-435,-470);ctx.globalAlpha=smooth((t-.48)*2.6)
 for(let i of [140,437,450]){
  ctx.beginPath();ctx.ellipse(435,546,i,i*.845,0,Math.PI,Math.PI*2)
  ctx.lineWidth=i===437?2:1;ctx.strokeStyle='#ffc77f70';ctx.stroke()
 }
 ctx.globalAlpha=smooth(t*6)
 for(let p of seats){
  let f=smooth((t-p.delay*.64)/.79)
  chair(p,f)
 }
}
let anim=0,queued=false,storyWidth=0,storyHeight=0,storyFraction=0,jumpTarget=0
function limit(){return Math.max(1,$('road').offsetHeight-innerHeight)}
function jump(i,instant=false){
 cancelAnimationFrame(anim);anim=0
 storyWidth=innerWidth;storyHeight=$('road').offsetHeight
 jumpTarget=(i+1)/5
 let a=scrollY,b=limit()*jumpTarget
 if(savingData||reduced.matches||instant||Math.abs(a-b)<5){scrollTo(0,b);paint();return}
 let start=performance.now(),duration=(i===1&&a<limit()*.31||i===0&&a<=limit()*.45)?1320:740
 function frame(now){
  let u=clamp((now-start)/duration)
  scrollTo(0,a+(b-a)*smooth(u))
  if(u<1)anim=requestAnimationFrame(frame)
  else{anim=0;paint()}
 }
 anim=requestAnimationFrame(frame)
}
function paint(){
 queued=false
 // On rotation WebKit can report the new width a frame before it resizes
 // the story. Track both, ignoring toolbar changes that leave 600svh intact.
 const height=$('road').offsetHeight,distance=Math.max(1,height-innerHeight)
 if(storyWidth&&(storyWidth!==innerWidth||storyHeight!==height)){
  if(flyOpen())closeMenus()
  if(inPage())revealDeskTab()
  else{
   if(anim){cancelAnimationFrame(anim);anim=0;storyFraction=jumpTarget}
   scrollTo(0,Math.round(storyFraction*distance))
  }
 }
 storyWidth=innerWidth;storyHeight=height
 storyFraction=clamp(scrollY/distance)
 progress=storyFraction*5-1
 let i=Math.round(progress),x=Math.max(0,reduced.matches||savingData?i:progress),d=x-Math.max(0,i)
 let introT=reduced.matches||savingData?(i===-1?0:1):smooth((1+progress-.06)/.88)
 let startHere=i===-1
 if(introT>0&&$('fabric').dataset.full&&!savingData&&!inPage()){
   const img=$('fabric'),full=new Image()
   full.onload=()=>{if(!savingData)img.src=full.src}
   full.src=img.dataset.full
   delete img.dataset.full
 }
 $('intro').style.visibility=introT<1?'visible':'hidden'
 $('intro').style.opacity=1-introT
 $('intro').style.transform='translateY('+(-introT*7)+'%)'
 $('lead').style.opacity=1-smooth((introT-.02)/.40)
 $('art').style.opacity=introT
 $('art').style.visibility=introT>0?'visible':'hidden'
 $('art').style.translate='0 '+((1-introT)*15)+'%'
 $('text').style.opacity=smooth((introT-.38)/.54)
 $('text').style.translate='0 '+((1-introT)*15)+'%'
 $('art').inert=startHere
 $('text').inert=startHere
 $('intro').inert=!startHere
 if(i!==active){
  active=i
  if(eyeReady)resetEyes()
  $('stage').classList.toggle('home',startHere)
  $('intro').setAttribute('aria-hidden',!startHere)

  $('still').hidden=!startHere||savingData;$('about').hidden=startHere&&!savingData
  $('about').textContent=startHere&&savingData?T('Low data · Settings','Éco · Réglages'):T('Data notes','Sources')+' ↗︎'
  $('about').onclick=startHere&&savingData?preferences:info
  $('map').inert=i!==0
  document.querySelectorAll('.panel').forEach((s,j)=>s.hidden=j!==Math.max(0,i))
  syncMast()
  $('current').textContent='0'+(i+2)
  $('advance').innerHTML='<span>'+(i===4?'↑':'↓')+'</span>'+(i===4?T('Back to home','Accueil'):T('Scroll to explore','Défiler'))
  views(i)
 }
 $('track').style.width=(100*(2+progress)/6)+'%'
 let text=$('p'+Math.max(0,i))
 text.style.opacity=1-.32*smooth((Math.abs(d)-.22)*3.6)
 text.style.transform='translateY('+(-d*29)+'px)'
 let m=smooth((x-.04)/.32),f=smooth((x-.33)/.62),a=1-smooth((x-1.18)/.34),gap=!value(selected)
 let [px,py]=countries[selected].xy
 if(x>.02&&focusId!==selected)showPin(selected)
 $('map').style.transformOrigin=px/8.7+'% '+py/8.3+'%'
 $('map').style.transform='scale('+(1+m*(gap?.04:0))+')'
 $('map').style.opacity=gap?(1-.42*m)*a:1-m
 $('map').style.pointerEvents=i===0?'auto':'none'
 $('pin').style.opacity=gap?1:1-smooth(x*4)
 $('chamber').style.opacity=a
 $('chamber').style.transform='translateY('+(-50*(1-a))+'px)'
 let opacity=smooth((x-.56)/.32)*a
 $('stat').style.opacity=opacity;$('legend').style.opacity=opacity
 if(x<=1.52)chamber(f,smooth((x-.02)/.32))
 $('stat').setAttribute('aria-hidden',i!==1)
 $('legend').setAttribute('aria-hidden',i!==1)
 $('map').setAttribute('aria-hidden',i!==0)
 $('views').style.opacity=1-.3*smooth((Math.abs(d)-.2)*3.33)
 $('views').style.transform='translateY('+(-d*45)+'px)'
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(paint)}},{passive:true})
addEventListener('resize',()=>{lastDraw='';paint()})
for(const key of ['wheel','touchstart','pointerdown'])addEventListener(key,()=>{cancelAnimationFrame(anim);anim=0},{passive:true})
addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||inPage()||flyOpen())return
 if(e.target.closest('select,textarea,input'))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(Math.min(4,Math.max(-1,active+(e.key==='ArrowRight'?1:-1))))}
 if(e.key==='Escape')jump(active===0?-1:0)
})
$('modal').addEventListener('click',e=>{let b=$('modal').getBoundingClientRect(); if(e.target===$('modal')&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))$('modal').close()})
