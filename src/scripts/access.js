let savingData=false,ivory=false,portraitLoaded=false
function readPreferences(){
 try{
   const choice=localStorage.getItem('mewc-light-data')
   savingData=choice===null?!!navigator.connection?.saveData:choice==='yes'
   ivory=localStorage.getItem('mewc-read')==='yes'
 }catch{savingData=!!navigator.connection?.saveData}
 const preset=new URLSearchParams(location.search).get('lite')
 if(preset==='1'||preset==='0')savingData=preset==='1'
 applyPreferences()
}
function applyPreferences(){
 document.body.classList.toggle('lite',savingData)
 document.body.classList.toggle('ivory',ivory)
 if(!savingData&&!portraitLoaded){
   for(const id of ['face','shut'])$(id).src=$(id).dataset.src
   portraitLoaded=true
   setupEyes()
 }
 if(savingData){
   const image=$('fabric')
   if(!image.dataset.full)image.dataset.full=image.dataset.high
   if(image.src!==image.dataset.low)image.src=image.dataset.low
 }
 if($('still')){
   $('still').hidden=active!==-1||savingData
   $('about').hidden=active===-1&&!savingData
   if(active===-1){$('about').textContent=T('Low data · Settings','Éco · Réglages');$('about').onclick=preferences}
 }
 resetEyes()
}
function preferences(){
 closeMenus()
 pop(T('Display & data','Affichage et données'),`<div class="preferenceForm">
 <label><input id="dataChoice" type="checkbox" ${savingData?'checked':''}><span>${T('Low data mode','Mode faible débit')}<small>${T('Use the small map in place of the portrait, skip large photos and reduce motion. The hosted site also loads less on your next visit.','Remplace le portrait par une carte légère, évite les grandes photos et réduit les animations. Le site en ligne charge aussi moins de données à votre prochaine visite.')}</small></span></label>
 <label><input id="readChoice" type="checkbox" ${ivory?'checked':''}><span>${T('Ivory reading mode','Lecture sur fond ivoire')}<small>${T('Read profiles, reports and data pages on a light background. The opening story stays dark.','Lisez les fiches, les rapports et les données sur fond clair. Le récit d’ouverture conserve son fond sombre.')}</small></span></label>
 <button class="pill primary" id="applyChoices">${T('Apply','Appliquer')}</button></div>`)
 $('applyChoices').onclick=()=>{
  savingData=$('dataChoice').checked
  ivory=$('readChoice').checked
  try{
    localStorage.setItem('mewc-light-data',savingData?'yes':'no')
    localStorage.setItem('mewc-read',ivory?'yes':'no')
  }catch{}
  if(new URLSearchParams(location.search).has('lite')){
   try{const u=new URL(location.href);u.searchParams.set('lite',savingData?'1':'0');history.replaceState(null,'',u.href)}catch{}
  }
  $('modal').close()
  applyPreferences()
  if(inPage()){
   const pos=$('deskScroll').scrollTop
   if(['news','features','projects','mentor'].includes(routeNow))renderDesk()
   $('deskScroll').scrollTop=pos
  }
  paint()
 }
}
function skipToContent(){
 closeMenus()
 const target=inPage()?'pageContent':active===-1?'lead':'p'+active
 $(target).setAttribute('tabindex','-1')
 $(target).focus({preventScroll:true})
}
function policyNotes(){
 pop(T('Privacy & accessibility','Confidentialité et accessibilité'),`<p>${T('This independent preview stores your display settings in this browser. Search and chat use local records. The preview does not send your questions to an AI service. Voice features depend on your browser and may use an external speech service.','Cette maquette indépendante conserve vos préférences dans ce navigateur. La recherche et le dialogue utilisent les données locales. Aucune question n’est envoyée à un service d’IA. Les fonctions vocales peuvent utiliser un service externe selon votre navigateur.')}</p>
 <p>${T('External links, sharing apps and the hosting provider have their own privacy practices. Avoid entering sensitive information.','Les sites externes, les applications de partage et l’hébergeur appliquent leurs propres règles de confidentialité. Évitez toute donnée sensible.')}</p>
 <p>${T('Use Tab to reach the map, the arrow keys to move between countries and Enter to choose. A searchable country list is also available. Accessibility testing is ongoing.','Utilisez Tab pour atteindre la carte, les flèches pour parcourir les pays et Entrée pour choisir. Une liste de pays avec recherche est aussi disponible. Les tests d’accessibilité se poursuivent.')}</p>
 <button class="moreLink" onclick="preferences()">${T('Display & data','Affichage et données')} ↗︎</button>
 <p>${T('Cite the Inter-Parliamentary Union, dataset and month for Parline data. Keep the source and terms with shared data. MEWC publications have their own rights.','Citez l’Union interparlementaire, le jeu de données et le mois pour les données Parline. Conservez la source et les conditions de réutilisation. Les publications du MEWC ont leurs propres droits.')}</p>${sourceList('https://www.ipu.org/terms-use',T('IPU terms of use','Conditions de l’UIP'))}${designCredit()}`)
}
function mapNames(){
 const svg=$('hits')
 svg.setAttribute('aria-label',T('Africa. Arrow keys to browse, Enter to select.','Afrique. Flèches pour parcourir, Entrée pour choisir.'))
 for(const k of ids){
  const path=$('c'+k)
  path.setAttribute('aria-label',`${nameOf(k)} · ${value(k)?pct(k):T('No observation','Pas de relevé')} · ${date()}`)
  path.setAttribute('tabindex',k===selected?'0':'-1')
 }
}
function mapKeys(){
 const svg=$('hits')
 svg.addEventListener('focusin',e=>{if(e.target.dataset.code)showPin(e.target.dataset.code)})
 svg.addEventListener('focusout',()=>showPin(selected))
 svg.addEventListener('keydown',e=>{
  let k=e.target.dataset.code
  if(!k)return
  if(['Enter',' '].includes(e.key)){
    e.preventDefault();e.stopPropagation()
    choose(k)
    const focusPanel=()=>{if(anim)requestAnimationFrame(focusPanel);else if(active===1)skipToContent()}
    requestAnimationFrame(focusPanel);return
  }
  const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1,Home:0,End:0}
  if(!Object.hasOwn(step,e.key))return
  e.preventDefault();e.stopPropagation()
  const keys=ids.slice().sort((a,b)=>nameOf(a).localeCompare(nameOf(b),fr?'fr':'en'))
  const to=e.key==='Home'?0:e.key==='End'?keys.length-1:(keys.indexOf(k)+step[e.key]+keys.length)%keys.length
  e.target.setAttribute('tabindex','-1')
  let next=$('c'+keys[to])
  next.setAttribute('tabindex','0')
  next.focus({preventScroll:true})
 })
}
