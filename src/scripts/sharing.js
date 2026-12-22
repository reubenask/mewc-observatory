function pageHash(){
 const hash='#'+routeNow+(argNow&&routeNow!=='brief'?'/'+argNow:'')
 return hash+'?lang='+(fr?'fr':'en')+'&year='+activeYear+(['compare','parity'].includes(routeNow)?obs.serial():routeNow==='brief'?MEBrief.serial():routeNow==='archive'?archiveParams():routeNow==='observatory'?(obs.dashboardParams?.()||''):'')
}
function syncRoute(){
 if(!routeNow)return
 const hash=pageHash()
 if(location.hash!==hash)try{history.replaceState(null,'',hash)}catch{}
}
function privateCopy(){
 return typeof location==='undefined'||location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname)||document.documentElement.hasAttribute('data-standalone')
}
function citationButton(k='',key=''){
 return `<button type="button" class="moreLink citeThis" onclick="copyEvidence(this,'${k}','${key}')">${T('Copy citation','Copier la référence')}</button><span class="citeStatus" role="status"></span>`
}
async function copyEvidence(btn,k,key){
 let text
 if(key){
  const r=migratedReports[key]
  text=`Make Every Woman Count. ${r.title.en}. ${dated(r.published)}. ${r.url}`
 }else if(k){
  const v=value(k)
  const fig=v?`${v[1]}/${v[0]} (${pct(k)})`:T('No count reported','Données indisponibles')
  const month=new Date(snapshot().date+'T12:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})
  text=`${nameOf(k)} · ${type()} · ${date()} · ${fig}\nInter-Parliamentary Union: Monthly ranking of women in national parliaments, ${month}. ${snapshot().source}\nhttps://www.ipu.org/terms-use`
 }else text=obs.citation()
 const note=btn.nextElementSibling
 try{
  await navigator.clipboard.writeText(text)
  note.textContent=T('Copied','Référence copiée')
 }catch{
  const box=document.createElement('textarea')
  box.readOnly=true;box.value=text;box.rows=5
  box.setAttribute('aria-label',T('Select and copy the citation','Sélectionnez et copiez la référence'))
  note.replaceChildren(box);box.focus();box.select()
 }
}

function shareActions(k=''){
 const save=k?`<button type="button" class="moreLink" onclick="obs.exportChart('${k}')">${T('Save image','Enregistrer l’image')} · PNG ↓</button>`:''
 const evidence=routeNow==='archive'?'':citationButton(k)
 if(privateCopy())return save+evidence
 return `<span class="shareTools">${save}<button type="button" class="moreLink" onclick="shareME(this,'${k}',true)">${T('Copy link','Copier le lien')}</button><button type="button" class="moreLink" onclick="shareME(this,'${k}',false)">${T('Share','Partager')} ↗︎</button><span role="status"></span>${evidence}</span>`
}
async function shareME(btn,k,copy){
 const output=btn.parentNode.querySelector('[role=status]')
 if(privateCopy()){
   output.textContent=T('Offline copy. Use Save image or Print to share.','Copie hors ligne. Enregistrez l’image ou imprimez la fiche.')
   return
 }
 const url=new URL(k&&activeYear===latestYear?'share/'+(fr?'fr':'en')+'/'+k+'/':pageHash(),location.href.split('#')[0]).href
 const title=(k?nameOf(k)+' · '+date()+' · '+pct(k):document.title.replace(/ · MEWC$/,''))+' · MEWC'
 output.textContent=''
 if(!copy&&navigator.share){
   try{await navigator.share({title,url});return}catch(e){if(e.name==='AbortError')return}
 }
 if(!copy){
   output.innerHTML=`<a class="moreLink" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(title+' '+url)}">WhatsApp ↗︎</a> · <a class="moreLink" href="mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}">${T('Email','Courriel')}</a>`
   return
 }
 try{await navigator.clipboard.writeText(url);output.textContent=T('Copied','Lien copié')}
 catch{
   let input=document.createElement('input')
   input.value=url;input.readOnly=true;input.setAttribute('aria-label',T('Copy this link','Copier ce lien'))
   output.replaceChildren(input);input.select()
 }
}
