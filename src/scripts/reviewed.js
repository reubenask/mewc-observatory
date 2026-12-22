const reviewedEvidence=@@json:src/data/evidence.json@@
function reviewRows(k){
 const items=reviewedEvidence.filter(o=>o.country===k)
 if(!items.length)return ''
 const names={voters:T('Registered voters','Électorat inscrit'),candidates:T('Parliamentary candidates','Candidatures aux législatives'),quota:T('Quota provisions','Dispositions sur les quotas'),seats:T('Seats in the report','Sièges selon le rapport'),election_date:T('Election date','Date du scrutin'),elected:T('Elected members','Membres élus')}
 return `<section class="verifiedME"><div class="bookHead"><h2>${T('Reviewed election evidence','Données électorales vérifiées')}</h2></div>
 <p class="caption">${T('These figures come from election reports. Parliamentary snapshots above use the IPU count of filled seats.','Ces chiffres proviennent des rapports électoraux. Le relevé parlementaire ci-dessus utilise le nombre de sièges pourvus selon l’UIP.')}</p>
 ${items.map(o=>{
  const amount=Number.isInteger(o.women)&&Number.isInteger(o.total)&&o.total>0
  return `<article><div><span class="eyebrow">${siteEsc(names[o.metric]||o.metric)}${o.date?' · '+siteEsc(dated(o.date)):''}</span>
  ${amount?`<h3>${siteEsc(o.women)} / ${siteEsc(o.total)} · ${fmt(100*o.women/o.total)}</h3>`:''}</div>
  <div><blockquote dir="auto">${siteEsc(o.passage)}</blockquote>
  ${o.note?`<p class="caption">${siteEsc(o.note)}</p>`:''}
  <a class="moreLink" rel="noopener noreferrer" target="_blank" href="${siteEsc(o.url)}">MEWC · ${T('Source','Source')} ↗︎</a></div></article>`
 }).join('')}</section>`
}
