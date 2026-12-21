// Create an offline, macro-free XLSX workbook. All user text is literal.
function excelFile(rows, filename) {
  if (!Array.isArray(rows) || !rows.length || !rows[0].length) throw Error('No data to export');
  const spreadsheet='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const office='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const rels='http://schemas.openxmlformats.org/package/2006/relationships';
  const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const text=v=>String(v??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'')
    .replace(/_x([a-f0-9]{4})_/gi,'_x005F_x$1_').replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/\r/g,'&#13;');
  const column=i=>{
    let code='';
    for(i++;i>0;i=Math.floor((i-1)/26))code=String.fromCharCode(65+(i-1)%26)+code;
    return code;
  };
  const cols=rows.reduce((n,r)=>Math.max(n,r.length),0);
  const extent='A1:'+column(cols-1)+rows.length;
  const widths=Array.from({length:cols},(_,j)=>{
    let width=rows.reduce((n,r,i)=>Math.max(n,String(r[j]??'').length+(i?3:6)),13);
    return '<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+Math.min(width,72)+'" customWidth="1"/>';
  }).join('');
  const cells=rows.map((row,i)=>{
    const cell=row.map((v,j)=>{
      const attrs=' r="'+column(j)+(i+1)+'" s="'+(i?0:1)+'"';
      if(Number.isFinite(v))return '<c'+attrs+'><v>'+v+'</v></c>';
      return '<c'+attrs+' t="inlineStr"><is><t xml:space="preserve">'+text(v)+'</t></is></c>';
    }).join('');
    return '<row r="'+(i+1)+'"'+(i?'':' ht="24" customHeight="1"')+'>'+cell+'</row>';
  }).join('');
  const files={
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
      '<Default Extension="xml" ContentType="application/xml"/>'+
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+
      '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'+
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    '_rels/.rels':'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+office+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':'<workbook xmlns="'+spreadsheet+'" xmlns:r="'+office+'"><sheets><sheet name="MEWC" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+office+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+office+'/styles" Target="styles.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+spreadsheet+'"><dimension ref="'+extent+'"/>'+
      '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+
      '<cols>'+widths+'</cols><sheetData>'+cells+'</sheetData><autoFilter ref="'+extent+'"/></worksheet>',
    'xl/styles.xml':'<styleSheet xmlns="'+spreadsheet+'">'+
      '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFCD88"/><name val="Calibri"/></font></fonts>'+
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF271D22"/><bgColor indexed="64"/></patternFill></fill></fills>'+
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'+
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
      '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf></cellXfs>'+
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
  };
  // Standard ZIP local headers, uncompressed data and central directory.
  const utf8=new TextEncoder(),parts=[],directory=[];
  const short=n=>[n&255,(n>>>8)&255],long=n=>[...short(n),...short(n>>>16)];
  let offset=0;
  for(const [name,body] of Object.entries(files)){
    const path=utf8.encode(name), bytes=utf8.encode(xml+body);
    let c=0xffffffff;
    for(const b of bytes){
      c^=b;
      for(let bit=0;bit<8;bit++)c=(c>>>1)^((c&1)?0xedb88320:0);
    }
    const common=[...short(20),...short(0x800),...short(0),...short(0),...short(33),
      ...long(~c),...long(bytes.length),...long(bytes.length),...short(path.length),...short(0)];
    const head=new Uint8Array([80,75,3,4,...common,...path]);
    parts.push(head,bytes);
    directory.push(80,75,1,2,...short(20),...common,...short(0),...short(0),...short(0),...long(0),...long(offset),...path);
    offset+=head.length+bytes.length;
  }
  const count=Object.keys(files).length;
  parts.push(new Uint8Array(directory),new Uint8Array([80,75,5,6,0,0,0,0,...short(count),...short(count),...long(directory.length),...long(offset),0,0]));
  const blob=new Blob(parts,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=String(filename||'MEWC').replace(/\.xlsx$/i,'')+'.xlsx';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  return blob;
}

