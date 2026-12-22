"use strict"
const $ = id => document.getElementById(id)
const form = $("entry")
let lang="en", state, kind="seats", country="GH", pick="GH", draft=null, dirty=false, busy=false
const t = (en,fr) => lang==="fr" ? fr : en
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const values = () => Object.fromEntries(new FormData(form))
const dateName = iso => new Date(iso+"T12:00:00Z").toLocaleDateString(t("en-GB","fr-FR"),{dateStyle:"long",timeZone:"UTC"})
const countryName = k => state.countries[k][lang]
const option = (key,name,cur)=>`<option value="${esc(key)}" ${key===cur?"selected":""}>${esc(name)}</option>`
const input=(name,text,value,attrs="")=>`<label>${text}<input name="${name}" value="${esc(value)}" ${attrs}></label>`
const number=(name,text,value,attrs="")=>input(name,text,value,'type="number" step="1" inputmode="numeric" min="'+(name==="total"?1:0)+'" '+attrs)
const note = (message="",bad=false) => {
  $("notice").classList.toggle("bad",bad)
  $("notice").textContent=message
}
const messages={
  counts:["Enter whole numbers. Women cannot exceed the total. For reports, fill both numbers or leave both empty.","Saisissez des nombres entiers. Le nombre de femmes ne peut dépasser le total. Pour les rapports, indiquez les deux chiffres ou aucun."],
  missing:["Check the required fields and their length.","Vérifiez les champs obligatoires et leur longueur."],
  plain:["Use plain text without markup or formulas.","Utilisez du texte simple sans balises ni formules."],
  translation:["Complete the same optional fields in both languages.","Remplissez les mêmes champs facultatifs dans les deux langues."],
  source:["Use the original HTTPS link on mewc.org for this country.","Utilisez le lien HTTPS original sur mewc.org pour ce pays."],
  duplicate:["This source already has a report. Select it to make changes.","Cette source a déjà un rapport. Sélectionnez-le pour le modifier."],
  date:["Check both dates. Use an election year in the archive, with publication on or after polling day.","Vérifiez les deux dates. Choisissez une année archivée et une date de publication au plus tôt le jour du scrutin."],
  stale:["The version changed. Reload the editor to continue.","La version a changé. Rechargez le bureau pour continuer."],
  build:["The site could not be built. Check the terminal. The last release is unchanged.","La création du site a échoué. Consultez le terminal. La dernière version reste inchangée."],
  invalid:["Could not complete this step. Check your entries and the local server.","Impossible de terminer cette étape. Vérifiez les données et le serveur local."]
}

async function api(path,body){
  const r=await fetch(path,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({rev:state.rev,...body})}:{})
  const data=await r.json()
  if(!r.ok) throw new Error(data.error)
  return data
}
function describeError(e){
  const errors={...messages,...researchDesk.errors,...sheetDesk.errors}
  note(t(...(Object.hasOwn(errors,e.message)?errors[e.message]:messages.invalid)),true)
}
function openUrl(v,language=lang){return v.id+"/?lang="+language+"#"+v.route}
function confirmLoss(){return !dirty||confirm(t("Discard the unsaved changes?","Abandonner les modifications non publiées ?"))}
function countryOptions(){
  return Object.keys(state.countries).sort((a,b)=>countryName(a).localeCompare(countryName(b),lang)).map(k=>option(k,countryName(k),country)).join("")
}
function seatForm(){
  const snapshot=state.latest, [n,w]=snapshot.counts[country]||[]
  return `<label>${t("Country","Pays")}<select id="seatCountry">${countryOptions()}</select></label>
    <div class="mini"><a href="${esc(snapshot.source)}" target="_blank" rel="noreferrer">IPU Parline · ${dateName(snapshot.date)} ↗</a>
    <br>${t("Correct one record for this date. The source date stays fixed for all countries.","Corrigez une fiche pour cette date. La date de référence reste commune à tous les pays.")}</div>
    <div class="pair">${number("women",t("Seats held by women","Sièges occupés par des femmes"),w,"required max=2000")}
    ${number("total",t("Total filled seats","Total des sièges pourvus"),n,"required max=2000")}</div>
    <p class="mini">${t("Lower or only chamber. Use zero only when the source confirms there are no women.","Chambre basse ou unique. Saisissez zéro uniquement si la source confirme l’absence de femmes.")}</p>`
}
function reportForm(){
  const isNew=pick==="new", index=pick.startsWith("archive:")?Number(pick.slice(8)):null
  const entry=index===null?null:state.archive[index]
  const row=state.reports[pick]||{}
  const code=isNew?country:entry?.k||pick.slice(0,2)
  const reportList=Object.entries(state.reports).map(([id,r])=>option(id,r.title[lang],pick)).join("")
  const used=new Set(Object.values(state.reports).map(x=>x.url))
  const sourceList=state.archive.map((r,i)=>r.k&&!used.has(r.url)?option("archive:"+i,r.title,pick):"").join("")
  const fixed=pick==="GH"?"readonly":""
  const fields = ["en","fr"].map(l=>`<fieldset><legend>${l==="en"?"English":"Français"}</legend>
    ${input("title_"+l,t("Headline","Titre"),row.title?.[l]||(l==="en"&&entry?entry.title:""),"required maxlength=240 lang="+l)}
    ${[["summary",t("Summary","Résumé")],["note",t("Context (optional)","Contexte (facultatif)")],["caveat",t("Limitations (optional)","Limites (facultatives)")]].map(([key,label])=>
      `<label>${label}<textarea name="${key}_${l}" lang="${l}" ${key==="summary"?"required maxlength=3000":"maxlength=1200"}>${esc(row[key]?.[l])}</textarea></label>`).join("")}
  </fieldset>`).join("")
  return `<label>${t("Choose a report or add one","Choisir ou ajouter un rapport")}<select id="reportPick">
    ${option("new",t("+ Add a new source","+ Ajouter une source"),pick)}
    <optgroup label="${t("On this site","Sur le site")}">${reportList}</optgroup>
    <optgroup label="${t("Bring in from archive","Importer des archives")}">${sourceList}</optgroup></select></label>
    ${isNew?`<label>${t("Country","Pays")}<select id="newCountry">${countryOptions()}</select></label>`:`<div class="mini">${esc(countryName(code))} · <a href="${esc(row.url||entry?.url)}" target="_blank" rel="noreferrer">${t("Read source","Lire la source")} ↗</a></div>`}
    ${input("url",t("MEWC report link","Lien vers le rapport de MEWC"),row.url||entry?.url,'type="url" required maxlength=1000 '+(isNew?"":"readonly"))}
    <div class="pair">${input("date",t("Election date","Date du scrutin"),row.date,"type=date required "+fixed)}
    ${input("published",t("Published on","Date de publication"),row.published||entry?.date,"type=date required")}</div>
    <div class="pair">${number("women",t("Women candidates","Femmes candidates"),row.women,fixed)}
    ${number("total",t("All parliamentary candidates","Total des candidatures législatives"),row.total,fixed)}</div>
    <p class="mini">${fixed?t("The Ghana figures and election date are locked because they also appear in the historical story.","Les chiffres et la date au Ghana sont verrouillés car ils figurent aussi dans le récit historique."):t("Leave both counts empty if unreported. Add context and limitations in both languages when applicable.","Laissez les deux nombres vides si les données manquent. Ajoutez le contexte et les limites dans les deux langues si nécessaire.")}</p>
    ${fields}`
}
function render(saved={}){
  document.documentElement.lang=lang
  document.title=t("Editorial desk","Bureau de rédaction")+" · MEWC"
  $("lang").textContent=t("Français","English")
  $("lang").lang=t("fr","en")
  $("privacy").textContent=t("Local preview","Aperçu local")
  $("intro").innerHTML=`<h1>${t("Editorial <em>desk</em>","Bureau de <em>rédaction</em>")}</h1>
    <p>${t("Review a figure or prepare a report in two languages. Changes stay on this computer. Download your records before stopping the session.","Vérifiez un chiffre ou préparez un rapport bilingue. Les modifications restent sur cet ordinateur. Téléchargez vos données avant d’arrêter la session.")}</p>`
  $("mode").setAttribute("aria-label",t("Edit","Modifier"))
  $("mode").innerHTML=`<button aria-pressed="${kind==="seats"}" data-kind="seats">${t("Parliamentary seats","Sièges parlementaires")}</button>
    <button aria-pressed="${kind==="sheet"}" data-kind="sheet">${t("Spreadsheet import","Importer un tableau")}</button>
    <button aria-pressed="${kind==="report"}" data-kind="report">${t("Election reports","Rapports électoraux")}</button>
    <button aria-pressed="${kind==="research"}" data-kind="research">${t("Research Assistant","Assistant de recherche")}</button>
    <button aria-pressed="${kind==="quality"}" data-kind="quality">${t("Quality & controls","Qualité et contrôles")}</button>`
  $("session").innerHTML=state.current?`<div class="bar"><strong>${t("Local edition","Édition locale")}</strong>
    <a href="${openUrl(state.current)}" target="_blank" rel="noopener">${t("Open site","Ouvrir le site")} ↗</a>
    <a download="MEWC-records.zip" href="records.zip">${t("Download records","Télécharger les données")} ↓</a>
    ${state.undo?`<button id="undo">${t("Undo last release","Annuler la dernière publication")}</button>`:""}</div>`:""
  $("workspace").hidden=["sheet","research","quality"].includes(kind)
  $("sheets").hidden=kind!=="sheet"
  $("qualityPanel").hidden=kind!=="quality"
  $("research").hidden=kind!=="research"
  $("workspace").querySelector("aside").append($("notice"))
  $("research").replaceChildren()
  $("sheets").replaceChildren()
  $("qualityPanel").replaceChildren()
  $("review").replaceChildren()
  form.replaceChildren()
  if(kind==="sheet"){
    $("sheets").before($("notice"))
    sheetDesk.render()
    return
  }
  if(kind==="quality"){
    $("qualityPanel").before($("notice"))
    showQuality()
    return
  }
  if(kind==="research"){
    $("research").before($("notice"))
    researchDesk.render()
    return
  }
  form.innerHTML=(kind==="seats"?seatForm():reportForm())+`<div class="buttons"><button class="primary" type="submit">${t("Build preview","Créer l’aperçu")} →</button>
    <button type="button" id="reset">${t("Revert edits","Rétablir")}</button></div>`
  for(const [k,v] of Object.entries(saved)) if(form.elements[k])form.elements[k].value=v
  review()
}
function review(){
  $("review").innerHTML=`<span class="tag">${draft?t("Ready for review","À vérifier"):t("Working copy","Brouillon")}</span><div id="meter"></div>
    ${draft?`<div class="buttons"><button data-preview="en" lang="en">English ↗</button><button data-preview="fr" lang="fr">Français ↗</button></div>
    <label class="check"><input id="checked" type="checkbox">${t("I checked the source, date and both language versions.","J’ai vérifié la source, la date et les deux versions linguistiques.")}</label>
    <button class="primary" id="publish" disabled>${t("Publish locally","Publier en local")}</button>`:
    `<p class="mini">${t("Build a preview to see the page in English and French before publishing locally.","Créez un aperçu pour consulter la page en français et en anglais avant la publication locale.")}</p>`}`
  meter()
}
function meter(){
  const data=values(), n=Number(data.total), w=Number(data.women)
  let label=kind==="seats"?countryName(country):data["title_"+lang]||t("Election report","Rapport électoral")
  const valid=data.women!==""&&Number.isInteger(n)&&n>0&&Number.isInteger(w)&&w>=0&&w<=n
  const pct=(w/n).toLocaleString(t("en-GB","fr-FR"),{style:"percent",minimumFractionDigits:1,maximumFractionDigits:1})
  const phrase=kind==="seats"?t("seats held by women","sièges occupés par des femmes"):t("women among candidates","femmes parmi les candidatures")
  $("meter").innerHTML=`<h2>${esc(label)}</h2>${valid?`<strong>${pct}</strong><p>${w} / ${n} · ${phrase}</p>`:`<p>${t("No verified percentage","Pourcentage non vérifié")}</p>`}
    <hr><p class="mini">${kind==="seats"?dateName(state.latest.date):esc(data["summary_"+lang])}</p>`
}
function reset(){
  dirty=false
  draft=null
  researchDesk.clear()
  sheetDesk.clear()
  render()
  note()
}
form.oninput=e=>{
  if(e.target.tagName==="SELECT")return
  dirty=true
  if(draft){ draft=null; review() }
  else meter()
  note()
}
form.onchange=e=>{
  const el=e.target
  if(el.id==="newCountry"){country=el.value;dirty=true;draft=null;review();note();return}
  if(!["seatCountry","reportPick"].includes(el.id))return
  if(!confirmLoss()){el.value=el.id==="seatCountry"?country:pick;return}
  if(el.id==="seatCountry")country=el.value
  else pick=el.value
  reset()
}
async function act(action,body){
  if(busy)return
  let failed=false
  busy=true
  document.querySelector("main").inert=true
  $("lang").disabled=true
  note(t("Preparing your local copy…","Préparation de la copie locale…"))
  try{
    const result=await api(action,body)
    if(action==="preview"){
      draft=result
      if(kind==="sheet")sheetDesk.review()
      else if(kind==="research")researchDesk.review()
      else review()
      note()
    }else{
      if(action==="publish"&&kind==="report")pick=draft.route.split("/")[1]
      state=result
      if(action==="undo")pick="GH"
      reset()
      note(action==="undo"?t("Last release undone.","Dernière publication annulée."):t("Published on this computer only.","Publication sur cet ordinateur uniquement."))
    }
  }catch(e){failed=true;describeError(e)}
  finally{
    document.querySelector("main").inert=false
    $("lang").disabled=false
    busy=false
    const el=failed||action==="undo"?$("notice"):document.querySelector(action==="preview"&&draft?"[data-preview]":".bar a")||$("notice")
    el.tabIndex=el.tagName==="DIV"?-1:0
    el.focus({preventScroll:true})
    el.scrollIntoView({block:"center"})
  }
}
form.onsubmit=e=>{
  e.preventDefault()
  const id=kind==="report"&&state.reports[pick]?pick:""
  const k=kind==="seats"||pick==="new"?country:id?id.slice(0,2):state.archive[Number(pick.slice(8))].k
  act("preview",{kind,id,country:k,date:state.latest.date,...values()})
}
$("lang").onclick=()=>{lang=t("fr","en");render(values());note()}
$("mode").onclick=e=>{
  const next=e.target.dataset.kind
  if(next&&next!==kind&&confirmLoss()){kind=next;reset()}
}
$("close").onclick=()=>$("preview").close()
$("preview").onclose=()=>$("preview").querySelector("iframe").removeAttribute("src")
document.onchange=e=>{if(e.target.id==="checked")$("publish").disabled=!e.target.checked}
document.onclick=e=>{
  const el=e.target
  if(el.id==="undo"&&confirm(t("Restore the previous local version? Unsaved edits will be lost.","Rétablir la version locale précédente et abandonner les modifications ?")))act("undo",{})
  if(el.id==="publish")act("publish",{id:draft.id,checked:$("checked").checked})
  if(el.id==="reset"&&confirmLoss())reset()
  if(el.dataset.preview){
    const l=el.dataset.preview
    $("heading").textContent=t("Local preview","Aperçu local")+" · "+l.toUpperCase()
    $("close").setAttribute("aria-label",t("Close","Fermer"))
    const frame=$("preview").querySelector("iframe")
    frame.src=openUrl(kind==="sheet"?{...draft,route:sheetDesk.route()}:draft,l)
    frame.title=$("heading").textContent
    $("preview").showModal()
  }
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}
api("state").then(result=>{state=result;render()}).catch(describeError)
