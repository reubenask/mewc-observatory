const motionPrefs=matchMedia('(prefers-reduced-motion:reduce)')
let quiet=motionPrefs.matches
function welcomeCopy(){
 $('lead').innerHTML=`<h1>Make every <em>woman count</em></h1><div class=actions><button class="pill primary" onclick="jump(0)">${T('Explore the atlas','Explorer l’atlas')}　↓</button><button class=watch onclick="film()"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" stroke-opacity=".72"/><path fill="currentColor" d="M13 10.7v10.6L21 16Z"/></svg>${T('Our story','Notre histoire')} · 0:20</button></div>`
 $('face').alt=T('A woman wearing an embroidered red headwrap and green beaded fan earrings','Une femme portant un foulard rouge brodé et des boucles d’oreilles en perles vertes')
 motionLabel()
}
function motionLabel(){
 $('still').innerHTML=quiet?'<span>▷</span> '+T('Play motion','Animer'):'<span>Ⅱ</span> '+T('Pause motion','Pause')
}
function toggleGaze(){
 quiet=!quiet;motionLabel();resetEyes()
}
motionPrefs.addEventListener('change',e=>{quiet=e.matches;motionLabel();resetEyes()})

