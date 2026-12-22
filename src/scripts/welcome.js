const motionPrefs=matchMedia('(prefers-reduced-motion:reduce)')
let quiet=motionPrefs.matches
function welcomeCopy(){
 $('lead').innerHTML=`<h1>${T('Make every <em>woman count</em>','Chaque femme <em>compte</em>')}</h1><div class=actions><button class="pill primary" onclick="jump(0)">${T('Explore the atlas','Explorer l’atlas')}　↓</button><button class=watch aria-label="${T('Play our story, 20 seconds','Voir notre histoire, 20 secondes')}" onclick="film()"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" stroke-opacity=".72"/><path fill="currentColor" d="M13 10.7v10.6L21 16Z"/></svg>${T('Our story','Notre histoire')} · 0:20</button></div>`
 $('face').alt=T('A woman wearing an embroidered red headwrap and green beaded fan earrings','Une femme portant un foulard rouge brodé et des boucles d’oreilles en perles vertes')
 motionLabel()
}
function motionLabel(){
 $('still').innerHTML=quiet?'<span aria-hidden="true">▷</span> '+T('Play motion','Animer'):'<span aria-hidden="true">Ⅱ</span> '+T('Pause motion','Pause')
}
function toggleGaze(){
 quiet=!quiet;motionLabel();resetEyes()
}
function onMotionPreference(e){quiet=e.matches;motionLabel();resetEyes()}
if(motionPrefs.addEventListener)motionPrefs.addEventListener('change',onMotionPreference)
else motionPrefs.addListener?.(onMotionPreference)

