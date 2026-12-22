"use strict"
// The browser never supplies the quotation or page at approval time. The server
// keeps an immutable batch and pairs each human decision with its original row.
const researchDesk=(()=>{
  const errors={
    upload:["Use a UTF-8 text file or a PDF containing selectable text.","Utilisez un fichier texte UTF-8 ou un PDF contenant du texte sélectionnable."],
    empty:["No text was readable. Paste a passage or supply a searchable PDF.","Aucun texte lisible. Collez un extrait ou utilisez un PDF avec du texte sélectionnable."],
    pdfTool:["PDF reading is unavailable here. Copy a passage into the text box instead.","La lecture des PDF est indisponible. Copiez un extrait dans la zone de texte."],
    pdf:["Could not read this PDF. Paste the relevant passage as text.","Impossible de lire ce PDF. Collez le passage utile au format texte."],
    tooLarge:["Use up to 6 MB, 80 PDF pages and 120,000 characters per extraction.","Limitez chaque analyse à 6 Mo, 80 pages PDF et 120 000 caractères."],
    tooMany:["Too many suggestions for one review. Extract a shorter section.","Trop de propositions pour une vérification. Analysez un extrait plus court."],
    disabled:["The assistant is paused. Manual editing is still available.","L’assistant est en pause. La saisie manuelle reste disponible."],
    limit:["The local extraction limit has been reached. Review Quality & controls or edit manually.","Limite locale atteinte. Consultez Qualité et contrôles ou effectuez la saisie manuellement."],
    pending:["Review every suggestion before creating a preview.","Vérifiez chaque proposition avant de créer un aperçu."],
    observationDate:["Check the date against the source before approving.","Vérifiez la date dans la source avant de valider."],
    correction:["Review the changed fields and choose Correct & approve.","Vérifiez les champs modifiés et choisissez Corriger et valider."],
    repeated:["Keep just one record per indicator from this source. Reject the duplicate before continuing.","Gardez une seule donnée par indicateur pour cette source. Écartez le doublon avant de continuer."],
    noApproval:["Nothing was approved. No publication is needed.","Aucune validation. Aucune publication nécessaire."],
    conflict:["This entry conflicts with the dated report. Check the election date and counts, or reject the entry.","Cette donnée contredit le rapport daté. Vérifiez la date du scrutin et les chiffres ou écartez la donnée."],
    ghCutoff:["Ghana’s report has no final tally of women elected at its 23 December cutoff. Reject this result.","Au 23 décembre, le rapport du Ghana ne donnait pas le nombre final de femmes élues. Écartez ce résultat."],
    metric:["Choose an indicator for this record.","Choisissez un indicateur pour cette donnée."]
  }
  const metrics={
    candidates:["Parliamentary candidates","Candidatures législatives"],seats:["Parliamentary seats","Sièges parlementaires"],
    voters:["Registered voters","Électorat inscrit"],elected:["Elected members","Parlementaires élus"],
    quota:["Quota rule","Règle de quota"],election_date:["Election date","Date du scrutin"]
  }
  const actions={
    approve:["Approve","Valider"],correct:["Correct & approve","Corriger et valider"],reject:["Reject","Écarter"]
  }
  const status={
    approve:["Approved","Validé"],correct:["Corrected","Corrigé"],reject:["Rejected","Écarté"],pending:["To review","À vérifier"]
  }
  const numeric=m=>["candidates","seats","voters","elected"].includes(m)
  let source,batch,rows
  function clear(){
    source={mode:"example",country:"GH",sample:"GH",text:"",file:null,url:""}
    batch=null
    rows=[]
  }
  clear()
  const root=()=>$("research")
  function sourceView(){
    const {mode,country,sample,url,file,text}=source
    const modes={example:["Sample report","Exemple de rapport"],text:["Paste text","Coller du texte"],file:["Open file","Ouvrir un fichier"]}
    const local=state.reports[sample]
    const choose=mode==="example"?`<label>${t("Choose an example","Choisir un exemple")}<select id="resExample">
      ${Object.keys(state.examples).map(k=>option(k,state.reports[k].title[lang],sample)).join("")}</select></label>
      <div class="rsSample"><div><a href="${esc(local.url)}" target="_blank" rel="noreferrer">${t("Original report","Rapport original")} ↗</a> · ${t("Election","Scrutin")} · ${dateName(local.date)}</div>
        <blockquote>${esc(state.examples[sample])}</blockquote></div>`:
      `<div class="pair"><label>${t("Country","Pays")}<select id="resCountry">${Object.keys(state.countries).sort((a,b)=>countryName(a).localeCompare(countryName(b),lang)).map(k=>option(k,countryName(k),country)).join("")}</select></label>
        <label>${t("Source in archive","Source dans les archives")}<select id="resArchive">
        ${option("",t("Enter a source link","Saisir un lien"),url)}${state.archive.filter(e=>e.k===country).map(e=>option(e.url,e.title,url)).join("")}
        </select></label></div>
        <label>${t("Original MEWC report link","Lien du rapport original du MEWC")}<input type="url" id="resUrl" required maxlength="1000" value="${esc(url)}" placeholder="https://www.mewc.org/…"></label>
        ${mode==="text"?`<label>${t("Report text","Texte du rapport")}<textarea id="resText" required maxlength="120000" spellcheck="false" placeholder="${t("Paste the source text, including the date and counts.","Collez le texte source avec la date et les chiffres.")}">${esc(text)}</textarea></label>`:
        `<label>${t("Select a local document","Choisir un document local")}<input type="file" id="resFile" accept="${state.pdf?".txt,.pdf":".txt"}"></label>
        <p class="mini" id="resFilename">${file?esc(file.name):""}</p>
        <p class="mini">${state.pdf?t("UTF-8 text or a searchable PDF. Scanned images need text recognition first.","Texte UTF-8 ou PDF avec texte sélectionnable. Les images numérisées nécessitent une reconnaissance de texte."):t("UTF-8 text only. To use PDF content here, copy the passage into Paste text.","Texte UTF-8 uniquement. Pour un PDF, copiez l’extrait dans Coller du texte.")} ${t(...errors.tooLarge)}</p>`}`
    return `<div class="rsLayout">
      <form id="extractForm"><div class="buttons">${Object.entries(modes).map(([k,label])=>`<button type="button" data-mode="${k}" aria-pressed="${k===mode}">${t(...label)}</button>`).join("")}</div>
        ${choose}
        <div><button class="primary" type="submit">${t("Extract for review","Extraire les données")} →</button></div>
      </form>
      <aside class="rsPanel"><span class="tag">${t("Local analysis","Analyse locale")}</span>
        <h2>${t("What to check","Points à vérifier")}</h2>
        <p>${t("Check the exact sentence, the group being counted and its date. Women who stood for election and women who won seats are different measures.","Vérifiez la phrase exacte, le groupe compté et sa date. Distinguez les candidates des femmes qui ont remporté un siège.")}</p>
        <p class="mini">${t("A local sentence classifier and numeric rules suggest figures from English or French reports. They can miss context. Only evidence you approve goes into the private preview.","Un classificateur de phrases et des règles numériques repèrent localement des chiffres en français et en anglais. Vérifiez le contexte. Seules les données validées peuvent figurer dans l’aperçu privé.")}</p>
      </aside></div>`
  }
  function rowFrom(r){
    return {metric:r.metric,women:String(r.women??""),total:String(r.total??""),date:r.date||"",note:"",decision:"pending"}
  }
  function changed(i){
    const r=rows[i],a=rowFrom(batch.rows[i])
    return a.metric!==r.metric||a.date!==r.date||numeric(r.metric)&&(a.women!==r.women||a.total!==r.total)
  }
  function rowView(r,i){
    const origin=batch.rows[i]
    const match=Object.values(state.reports).find(item=>item.url===batch.url)
    const text=t("Source passage","Extrait original")
    return `<article class="rsCard" id="row${i}" data-index="${i}">
      <div class="rsHead"><span class="tag">${i+1} · ${text}${source.mode==="file"&&source.file?.name.toLowerCase().endsWith(".pdf")?" · p. "+esc(origin.page):""}</span><strong data-status></strong></div>
      <blockquote>${esc(origin.passage)}</blockquote>
      ${match&&!origin.date?`<div class="rsDate"><p class="mini">${t("This sentence has no date. Use the election date only if the figure refers to this poll.","Cette phrase ne donne pas de date. Utilisez la date du scrutin uniquement si ce chiffre s’y rapporte.")}</p><button data-date="${esc(match.date)}">${t("Use election date","Utiliser la date du scrutin")} · ${dateName(match.date)}</button></div>`:""}
      <div class="pair">
        <label>${t("Indicator","Indicateur")}<select data-field="metric">${Object.entries(metrics).map(([k,label])=>option(k,t(...label),r.metric)).join("")}</select></label>
        <label>${t("Reference date","Date de référence")}<input type="date" data-field="date" value="${esc(r.date)}"></label>
      </div>
      <div class="pair" data-counts>
        <label>${t("Women","Femmes")}<input type="number" inputmode="numeric" min="0" step="1" max="999999999" data-field="women" value="${esc(r.women)}"></label>
        <label>${t("Total in this group","Effectif total du groupe")}<input type="number" inputmode="numeric" min="1" step="1" max="999999999" data-field="total" value="${esc(r.total)}"></label>
      </div>
      <div class="mini" data-share></div>
      <label>${t("Published note (optional)","Note à publier (facultatif)")}<input data-field="note" maxlength="600" value="${esc(r.note)}"></label>
      <div class="buttons">${Object.entries(actions).map(([k,label])=>`<button data-decision="${k}">${t(...label)}</button>`).join("")}
        <button data-original>${t("Reset","Rétablir")}</button></div></article>`
  }
  function updateRow(i){
    const el=$("row"+i),r=rows[i]
    const counts=numeric(r.metric),isChanged=changed(i)
    el.dataset.state=r.decision
    el.querySelector("[data-status]").textContent=t(...status[r.decision])
    el.querySelector("[data-counts]").hidden=!counts
    const error=problem(r)
    el.querySelector("[data-share]").textContent=error?t(...errors[error]):counts?
      t("Share of women","Part des femmes")+" · "+(Number(r.women)/Number(r.total)).toLocaleString(lang,{style:"percent",minimumFractionDigits:1,maximumFractionDigits:1}):
      t("The source sentence provides the evidence for this indicator.","La phrase d’origine documente cet indicateur.")
    for(const btn of el.querySelectorAll("[data-decision]")){
      const op=btn.dataset.decision
      btn.disabled=op!=="reject"&&(!!error||(op==="approve"?isChanged:!isChanged))
      btn.setAttribute("aria-pressed",op===r.decision)
    }
  }
  function problem(r){
    if(!r.date)return "observationDate"
    if(numeric(r.metric)&&(!/^\d{1,9}$/.test(r.women)||!/^\d{1,9}$/.test(r.total)||Number(r.total)<1||Number(r.women)>Number(r.total)))return "counts"
    if(/[<>]|@@/.test(r.note))return "plain"
    return ""
  }
  function review(){
    const pending=rows.filter(r=>r.decision==="pending").length
    const keep=rows.filter(r=>["approve","correct"].includes(r.decision))
    const repeated=new Set(keep.map(r=>r.metric)).size!==keep.length
    const error=repeated?"repeated":!pending&&!keep.length?"noApproval":""
    const count=rows.length-pending
    $("resProgress").innerHTML=`<span class="tag">${t("Review","Vérification")}</span>
      <h2 aria-live="polite">${count} / ${rows.length} ${t("reviewed","vérifiés")}</h2>
      <progress value="${count}" max="${rows.length}" aria-label="${t("Reviewed","Vérifiés")}"></progress>
      <div class="rsNumbers">${["approve","correct","reject"].map(k=>`<div>${t(...status[k])}<b>${rows.filter(r=>r.decision===k).length}</b></div>`).join("")}</div>
      ${draft?`<div class="buttons"><button data-preview="en" lang="en">English ↗</button><button data-preview="fr" lang="fr">Français ↗</button></div>
        <label class="check"><input id="checked" type="checkbox">${t("I checked the source and dates. Publish only the approved records to the private copy.","J’ai vérifié la source et les dates. Publier uniquement les données validées dans la copie privée.")}</label>
        <button id="publish" class="primary" disabled>${t("Publish locally","Publier en local")}</button>`:
        `<p class="mini">${error?t(...errors[error]):t("Review every row. Edit any incorrect value before selecting Correct & approve. Only one value per indicator and source can be kept.","Vérifiez chaque ligne. Modifiez une valeur erronée avant de choisir Corriger et valider. Une seule valeur par indicateur et par source peut être conservée.")}</p>
        <button type="button" class="primary" id="reviewBuild" ${pending||error?"disabled":""}>${t("Build preview","Créer l’aperçu")} →</button>`}
      <p class="mini">${t("New evidence appears on the country profile. IPU seat counts are kept separate.","Les nouvelles données apparaissent sur la fiche pays. Les chiffres de l’UIP restent distincts.")}</p>`
  }
  function render(){
    if(!batch){
      root().innerHTML=sourceView()
      $("extractForm").onsubmit=extract
      return
    }
    root().innerHTML=`<div class="rsHead rsSource"><h2>${esc(countryName(batch.country))}</h2>
      <a href="${esc(batch.url)}" target="_blank" rel="noreferrer">${t("Check original","Vérifier la source")} ↗</a>
      <button id="another">${t("Change source","Changer de source")}</button></div>
      ${rows.length?`<div class="rsLayout"><div>${rows.map(rowView).join("")}</div><aside class="rsPanel" id="resProgress"></aside></div>`:
      `<p class="rsEmpty">${t("No matching evidence was found. Try a shorter passage with an election date and explicit counts, or enter the report manually.","Aucune donnée reconnue. Essayez un extrait plus court avec la date du scrutin et les chiffres explicites ou saisissez le rapport manuellement.")}</p>`}`
    rows.forEach((_,i)=>updateRow(i))
    if(rows.length)review()
  }
  async function extract(e){
    e.preventDefault()
    if(busy)return
    busy=true
    document.querySelector("main").inert=true
    $("lang").disabled=true
    note(t("Reading the report locally…","Lecture locale du rapport…"))
    try{
      const {mode,country,sample,text,file,url}=source
      const body={mode,country:mode==="example"?sample:country,url:url.trim()}
      if(mode==="text")body.text=text
      if(mode==="file"){
        if(!file||!/\.(txt|pdf)$/i.test(file.name))throw Error("upload")
        if(file.size>6*1024**2)throw Error("tooLarge")
        body.format=file.name.toLowerCase().endsWith(".pdf")?"pdf":"txt"
        body.bytes=await new Promise((resolve,reject)=>{
          const reader=new FileReader()
          reader.onload=()=>resolve(reader.result.split(",")[1])
          reader.onerror=()=>reject(Error("upload"))
          reader.readAsDataURL(file)
        })
      }
      batch=await api("extract",body)
      state.dashboard=batch.dashboard
      rows=batch.rows.map(rowFrom)
      dirty=rows.length>0
      draft=null
      render()
      note()
    }catch(err){describeError(err)}
    finally{
      busy=false
      $("lang").disabled=false
      document.querySelector("main").inert=false
      const focus=batch?root():$("notice")
      focus.tabIndex=-1
      focus.focus({preventScroll:true})
      focus.scrollIntoView({block:"start"})
    }
  }
  function init(){
    root().addEventListener("change",e=>{
      const el=e.target
      if(el.id==="resExample"){source.sample=el.value;render()}
      if(el.id==="resCountry"){source.country=el.value;source.url="";render()}
      if(el.id==="resArchive"){source.url=el.value;$("resUrl").value=el.value}
      if(el.id==="resFile"){source.file=el.files[0];$("resFilename").textContent=source.file?.name||""}
    })
    root().addEventListener("input",e=>{
      const el=e.target
      if(el.id==="resText"){source.text=el.value;dirty=true}
      if(el.id==="resUrl"){source.url=el.value;$("resArchive").value="";dirty=true}
      if(!el.dataset.field)return
      const i=Number(el.closest("[data-index]").dataset.index)
      rows[i][el.dataset.field]=el.value
      rows[i].decision="pending"
      draft=null
      updateRow(i);review();note()
    })
    root().addEventListener("click",e=>{
      const el=e.target
      if(el.dataset.mode){
        source.mode=el.dataset.mode
        render();note()
      }
      if(el.id==="another"&&confirmLoss()){
        batch=null;draft=null;rows=[];dirty=!!source.text;render();note()
      }
      if(el.id==="reviewBuild"){
        const decisions=rows.map((r,i)=>({i,...r}))
        act("preview",{kind:"research",token:batch.token,decisions})
      }
      const card=el.closest("[data-index]")
      if(card&&el.dataset.date){
        const field=card.querySelector("[data-field=date]")
        field.value=el.dataset.date
        field.dispatchEvent(new Event("input",{bubbles:true}))
        return
      }
      if(!card||!(el.dataset.decision||el.hasAttribute("data-original")))return
      const i=Number(card.dataset.index)
      if(el.hasAttribute("data-original")){
        rows[i]=rowFrom(batch.rows[i])
        card.outerHTML=rowView(rows[i],i)
      }else rows[i].decision=el.dataset.decision
      draft=null
      updateRow(i);review();note()
      if(rows.every(r=>r.decision!=="pending")&&matchMedia("(max-width:780px)").matches)$("resProgress").scrollIntoView({block:"center"})
    })
  }
  document.addEventListener("DOMContentLoaded",init)
  return {render,clear,review,errors}
})()
