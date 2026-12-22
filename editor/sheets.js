"use strict"
const sheetDesk=(()=>{
  const errors={
    sheetFormat:["Choose the original UTF-8 CSV or XLSX template with plain values.","Utilisez le modèle CSV UTF-8 ou XLSX d’origine avec des valeurs simples."],
    sheetLimit:["Use a non-empty file up to 256 KB, or 2 MB uncompressed.","Utilisez un fichier non vide de 256 Ko maximum et de 2 Mo maximum après décompression."],
    sheetTabs:["Keep a single visible worksheet.","Conservez une seule feuille visible."],
    sheetRows:["Keep one visible row per country, with no gaps or extra rows.","Gardez une ligne visible par pays, sans ligne vide ni ligne supplémentaire."],
    sheetColumns:["Keep the seven original columns and headings in order.","Gardez les sept colonnes et leurs en-têtes dans l’ordre d’origine."],
    sheetFormula:["Replace formulas with verified values.","Remplacez les formules par des valeurs vérifiées."],
    sheetVerify:["Check every proposed change first.","Vérifiez chaque modification proposée."],
    code:["Restore the original country code.","Rétablissez le code du pays."],
    repeat:["Remove the duplicate country.","Supprimez le doublon."],
    name:["Restore the country name for this code.","Rétablissez le nom du pays associé à ce code."],
    reference:["Restore the IPU source and date.","Rétablissez la source et la date de l’UIP."],
    old:["The previous count differs. Start from a fresh template.","Le relevé précédent diffère. Téléchargez un nouveau modèle."],
    empty:["Enter both counts. Existing records cannot be erased.","Indiquez les deux chiffres. Un relevé existant ne peut être effacé."],
    range:["Use whole numbers, 1–2,000 filled seats and no more women than seats.","Utilisez des entiers, de 1 à 2 000 sièges pourvus et au maximum autant de femmes que de sièges."],
    absent:["Restore this country’s row.","Rétablissez la ligne de ce pays."]
  }
  let result,filename,verified
  function clear(){result=null;filename="";verified=new Set()}
  clear()
  const source=()=>`<a target="_blank" rel="noreferrer" href="${esc(state.latest.source)}">IPU Parline · ${dateName(state.latest.date)} ↗</a>`
  function render(){
    const root=$("sheets"), n=Object.keys(state.countries).length, filled=Object.keys(state.latest.counts).length
    const link=ext=>`<a download="MEWC-${state.latest.date}-${lang}.${ext}" href="seats-${lang}.${ext}">${ext.toUpperCase()} ↓</a>`
    if(result?.token){
      root.innerHTML=`<div class="rsHead rsSource"><h2>${t("Check the changes","Vérifier les modifications")}</h2>
        <button id="replaceSheet">${t("Choose another file","Changer de fichier")}</button></div>
        <p class="mini">${esc(filename)} · ${t("Women / filled seats in the lower or only chamber","Femmes / sièges pourvus de la chambre basse ou unique")} · ${source()}</p>
        <div class="rsLayout"><section>${result.changes.map(change).join("")}</section><aside id="sheetReview" class="rsPanel"></aside></div>`
      review()
      return
    }
    root.innerHTML=`<div class="rsLayout">
      <section class="rsSample">
        <span class="tag">${t("01 · Parliamentary seats","01 · Sièges parlementaires")}</span>
        <h2>${t("Update several countries","Actualiser plusieurs pays")}</h2>
        <p class="mini">${source()}<br>${t("Lower or only chamber","Chambre basse ou unique")}</p>
        <div class="rsNumbers"><span><b>${n}</b>${t("Countries","Pays")}</span><span><b>${filled}</b>${t("With counts","Renseignés")}</span><span><b>${n-filled}</b>${t("Unreported","Sans données")}</span></div>
        <div class="buttons"><strong>${t("Download template","Télécharger le modèle")}</strong> ${link("xlsx")} ${link("csv")}</div>
        <p>${t("Change only columns D and E, women and total filled seats. Keep all rows, the date, previous counts and source.","Modifiez uniquement les colonnes D et E, femmes et total des sièges pourvus. Conservez toutes les lignes, la date, les relevés précédents et la source.")}</p>
        <p class="mini">${t("Leave unreported counts blank. Enter zero only if the source confirms it. Use values without formulas.","Laissez les données manquantes vides. Indiquez zéro uniquement si la source le confirme. Utilisez des valeurs sans formules.")}</p>
      </section>
      <form class="rsPanel" id="sheetForm">
        <span class="tag">${t("02 · Local file","02 · Fichier local")}</span>
        <h2>${t("Check your file","Vérifier le fichier")}</h2>
        <label>${t("Edited template","Modèle modifié")}<input required type="file" id="sheetFile" accept=".xlsx,.csv"></label>
        <p class="mini">${t("XLSX or UTF-8 CSV · Up to 256 KB. Your file stays on this computer. You’ll review differences before publishing.","XLSX ou CSV UTF-8 · 256 Ko maximum. Le fichier reste sur cet ordinateur. Vous vérifierez les écarts avant de publier.")}</p>
        <button class="primary">${t("Check for changes","Vérifier les modifications")} →</button>
        <div id="sheetResult" tabindex="-1" role="status">${warnings()}</div>
      </form></div>`
    $("sheetForm").onsubmit=inspect
  }
  function warnings(){
    if(!result)return ""
    if(!result.errors.length)return t("All rows match the current edition. Nothing to publish.","Toutes les lignes correspondent à l’édition actuelle. Rien à publier.")
    return `<strong>${t("Fix these issues and choose the corrected file. No rows imported.","Corrigez ces problèmes puis choisissez le fichier corrigé. Aucune ligne importée.")}</strong>
      <p class="mini">${esc(filename)}</p>`+result.errors.map(e=>`<p><b>${[e.row?t("Row ","Ligne ")+e.row:"",e.country?esc(countryName(e.country)):""].filter(Boolean).join(" · ")}</b><br>${t(...errors[e.reason])}</p>`).join("")
  }
  function pair(label,p){
    const ratio=p?(p[1]/p[0]).toLocaleString(lang,{style:"percent",minimumFractionDigits:1,maximumFractionDigits:1}):""
    return `<div><span class="mini">${label}</span><strong>${p?p[1]+" / "+p[0]:t("Missing","Absent")}</strong> ${ratio}</div>`
  }
  function change(c){
    return `<article class="seatDiff"><span class="tag">${t("Row","Ligne")} ${c.row} · ${c.country}</span><h3>${esc(countryName(c.country))}</h3>
      <div class="pair">${pair(t("Current","Actuel"),c.old)}${pair(t("Proposed","Proposé"),c.new)}</div>
      <label class="check"><input type="checkbox" data-verify="${c.country}" ${verified.has(c.country)?"checked":""}>${t("I verified these counts against the source.","J’ai vérifié ces chiffres dans la source.")}</label></article>`
  }
  function route(){return $("sheetRoute").value}
  function review(){
    const count=result.changes.length
    const profiles=result.changes.map(c=>option("profile/"+c.country, countryName(c.country),null)).join("")
    const codes=result.changes.map(c=>c.country).slice(0,5)
    const compare="compare/"+codes[0]+"?mode=countries&places="+codes.join(",")
    $("sheetReview").innerHTML=`<span class="tag">${t("Source checks","Vérification des sources")}</span><h2>${verified.size} / ${count} ${t("verified","vérifiés")}</h2>
      <progress value="${verified.size}" max="${count}" aria-label="${t("Verified changes","Modifications vérifiées")}"></progress>
      <p class="mini">${Object.keys(state.countries).length-count} ${t("countries unchanged. All changes will be applied together.","pays inchangés. Les modifications seront appliquées ensemble.")}</p>
      ${draft?`<label>${t("Preview page","Page à vérifier")}<select id="sheetRoute">${profiles}${option(compare,t("Compare countries","Comparer les pays"),null)}${option("downloads",t("Open data","Données ouvertes"),null)}</select></label>
        <div class="buttons"><button data-preview="en" lang="en">English ↗</button><button data-preview="fr" lang="fr">Français ↗</button></div>
        <label class="check"><input id="checked" type="checkbox">${t("I reviewed both language previews and approve all these changes.","J’ai vérifié les deux aperçus et j’approuve toutes ces modifications.")}</label>
        <button class="primary" id="publish" disabled>${t("Publish locally","Publier en local")}</button>`:
        `<button class="primary" id="sheetBuild" ${verified.size!==count?"disabled":""}>${t("Build preview","Créer l’aperçu")} →</button>`}`
  }
  async function inspect(e){
    e.preventDefault()
    if(busy)return
    busy=true
    document.querySelector("main").inert=true
    $("lang").disabled=true
    clear()
    draft=null
    dirty=false
    note(t("Checking the file…","Vérification du fichier…"))
    try{
      const file=$("sheetFile").files[0]
      if(!file||!/^.+\.(csv|xlsx)$/i.test(file.name))throw Error("sheetFormat")
      if(!file.size||file.size>256*1024)throw Error("sheetLimit")
      filename=file.name
      const bytes=await new Promise((resolve,reject)=>{
        const reader=new FileReader()
        reader.onload=()=>resolve(reader.result.split(",")[1])
        reader.onerror=()=>reject(Error("sheetFormat"))
        reader.readAsDataURL(file)
      })
      result=await api("inspect",{format:filename.split(".").pop().toLowerCase(),bytes})
      dirty=Boolean(result.token)
      render()
      note()
    }catch(error){render();describeError(error)}
    finally{
      busy=false
      $("lang").disabled=false
      document.querySelector("main").inert=false
      const el=!result?$("notice"):result.token?$("sheets"):$("sheetResult")
      el.tabIndex=-1
      el.focus({preventScroll:true})
      el.scrollIntoView({block:result?.token?"start":"center"})
    }
  }
  document.addEventListener("DOMContentLoaded",()=>{
    $("sheets").onchange=e=>{
      const code=e.target.dataset.verify
      if(!code)return
      if(e.target.checked)verified.add(code)
      else verified.delete(code)
      draft=null
      review()
      if(verified.size===result.changes.length&&matchMedia("(max-width:780px)").matches)$("sheetReview").scrollIntoView({block:"center"})
    }
    $("sheets").onclick=e=>{
      if(e.target.id==="replaceSheet"&&confirmLoss())reset()
      if(e.target.id==="sheetBuild"){
        const codes=result.changes.map(c=>c.country).filter(k=>verified.has(k))
        act("preview",{kind:"sheet",token:result.token,verified:codes})
      }
    }
  })
  return {render,clear,review,errors,route}
})()
