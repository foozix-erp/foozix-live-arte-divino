export const dashboardCardsSupported=true;
// Direct text/table PDF; artwork alone is embedded as an image.
let libraries;
function script(name){return new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=new URL('./vendor/'+name,import.meta.url).href;el.onload=resolve;el.onerror=()=>{el.remove();reject(Error('PDF_LIBRARY_LOAD_FAILED'));};document.head.append(el);});}
async function loadLibraries(){if(!libraries)libraries=(async()=>{await script('jspdf-4.2.1.umd.min.js');await script('jspdf-autotable-5.0.2.min.js');const r=await fetch(new URL('./vendor/FoozixReport-Regular.ttf',import.meta.url));if(!r.ok)throw Error('PDF_FONT_LOAD_FAILED');const bytes=new Uint8Array(await r.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));if(window.jspdf?.jsPDF?.version!=='4.2.1')throw Error('PDF_LIBRARY_VERSION_CONFLICT');return {PDF:window.jspdf.jsPDF,font:btoa(binary)};})().catch(e=>{libraries=null;throw e;});return libraries;}
const textOf=node=>node.innerText?.trim()||node.textContent?.trim()||'';
export async function downloadReportPdf({reportHtml,cssText,filename,lang='ar',internalCopy=false,signal}={}){
 if(typeof reportHtml!=='string'||!reportHtml.trim()||typeof filename!=='string'||!filename.trim()||/[\\/:*?"<>|]/.test(filename))throw Error('PDF_EXPORT_INPUT_REQUIRED');
 const {PDF,font}=await loadLibraries(),frame=document.createElement('iframe');frame.setAttribute('aria-hidden','true');frame.style.cssText='position:fixed;left:-100000px;top:0;width:718px;height:1046px;pointer-events:none;border:0;';document.body.append(frame);
 const cancelled=()=>{if(signal?.aborted)throw Error('PDF_EXPORT_CANCELLED');};
 try{
  const doc=frame.contentDocument;doc.open();doc.write('<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>');doc.close();doc.documentElement.lang=lang;doc.documentElement.dir=lang==='ar'?'rtl':'ltr';doc.body.className='v5-shell single-report-print foozix-printing'+(internalCopy?' internal-report-copy':'');const style=doc.createElement('style');style.textContent=cssText||'';doc.head.append(style);const host=doc.createElement('div');host.id='foozixPrintRoot';host.innerHTML=reportHtml;doc.body.append(host);
  host.querySelectorAll('.no-print,.report-footer,script,button,input,select').forEach(n=>n.remove());for(const note of host.querySelectorAll('.report-note')){if(note.closest('.owner-monthly-performance'))continue;const tables=[...host.querySelectorAll('table')],last=tables[tables.length-1];if(last)(last.closest('.report-table')||last).before(note);}await doc.fonts.ready;cancelled();
  const pdf=new PDF({orientation:'portrait',unit:'mm',format:'a4',compress:true,putOnlyUsedFonts:true});pdf.addFileToVFS('FoozixReport.ttf',font);pdf.addFont('FoozixReport.ttf','Report','normal');pdf.addFont('FoozixReport.ttf','Report','bold');pdf.setFont('Report');pdf.setProperties({title:filename,author:'Arte Divino',creator:'FOOZIX Live'});
  const rtl=lang==='ar',left=10,right=200,bottom=282;let y=14,rows=0,renderedText=0;const expectedRows=host.querySelectorAll('table tbody>tr,table tfoot>tr').length;
  function page(){pdf.addPage();y=15;pdf.setFontSize(7);pdf.setTextColor(85,110,104);pdf.text(filename,right,10,{align:'right'});}
  function ensure(height){if(y+height>bottom)page();}
  function block(text,{size=10,color=[28,55,53],fill=null,gap=3}={}){if(!text)return;pdf.setFont('Report');pdf.setFontSize(size);const lines=pdf.splitTextToSize(text,184),lineHeight=size*.3528*1.65;for(const line of lines){ensure(lineHeight+3);if(fill){pdf.setFillColor(...fill);pdf.roundedRect(left,y-.4,190,lineHeight+.8,1,1,'F');}pdf.setTextColor(...color);pdf.text(line,rtl?right-3:left+3,y+lineHeight*.68,{align:rtl?'right':'left'});y+=lineHeight;}y+=gap;renderedText++;}
  function table(node){cancelled();ensure(18);const cell=n=>({content:n.tagName==='TH'&&textOf(n)==='النسبة المطبّقة على البند'?'نسبة':textOf(n),colSpan:Number(n.colSpan)||1,rowSpan:Number(n.rowSpan)||1});const parse=selector=>[...node.querySelectorAll(selector)].map(r=>{const cells=[...r.children].map(cell);return rtl?cells.reverse():cells;});const head=parse('thead>tr'),body=parse('tbody>tr'),foot=parse('tfoot>tr');if(!head.length&&!body.length&&!foot.length){[...node.rows].forEach(r=>body.push((rtl?[...r.cells].reverse():[...r.cells]).map(cell)));}
   pdf.autoTable({startY:y,head,body,foot,columnStyles:rtl&&head[0]?.length===8&&head[0].some(c=>c.content==='نسبة')?{0:{cellWidth:24},1:{cellWidth:21},2:{cellWidth:16},3:{cellWidth:24},4:{cellWidth:13},5:{cellWidth:41},6:{cellWidth:29},7:{cellWidth:22}}:{},showFoot:'lastPage',theme:'grid',margin:{top:17,left:10,right:10,bottom:15},tableWidth:190,rowPageBreak:'avoid',styles:{font:'Report',fontStyle:'normal',fontSize:9.5,halign:rtl?'right':'left',valign:'middle',cellPadding:2.3,lineColor:[204,224,220],lineWidth:.15,textColor:[28,55,53],overflow:'linebreak'},headStyles:{fillColor:[231,244,240],textColor:[15,82,71],fontStyle:'normal',fontSize:8.5},alternateRowStyles:{fillColor:[247,251,250]},footStyles:{fillColor:[231,244,240],textColor:[15,82,71],fontStyle:'normal'},didDrawPage:()=>{if(pdf.internal.getCurrentPageInfo().pageNumber>1){pdf.setFont('Report');pdf.setFontSize(7);pdf.setTextColor(85,110,104);pdf.text(filename,right,10,{align:'right'});}}});y=pdf.lastAutoTable.finalY+5;rows+=body.length+foot.length;renderedText+=body.length;}
  function panel(body,{columns=2,keep=false}={}){if(!body.length)return;ensure(keep?Math.min(255,body.length*10+5):15);pdf.autoTable({startY:y,body,theme:'plain',margin:{top:17,left:10,right:10,bottom:15},tableWidth:190,pageBreak:keep?'avoid':'auto',styles:{font:'Report',fontStyle:'normal',fontSize:9.5,halign:rtl?'right':'left',cellPadding:2.2,textColor:[28,55,53],fillColor:[242,249,247],overflow:'linebreak',valign:'middle'},columnStyles:columns===0?{0:{cellWidth:95},1:{cellWidth:95}}:columns===2?{0:{cellWidth:62},1:{cellWidth:128}}:{0:{cellWidth:47.5},1:{cellWidth:47.5},2:{cellWidth:47.5},3:{cellWidth:47.5}}});y=pdf.lastAutoTable.finalY+4;renderedText+=body.length;}

  const cardPalette={funding:[240,248,247],execution:[240,246,252],expense:[252,246,233],warning:[252,246,233],danger:[252,238,240],design:[246,241,250]};
  function dashboardCard(node){
   const width=right-left,padding=2,gap=1.8;
   const bands=[...node.children].map(row=>{
    const children=[...row.children],weights=children.map(cell=>Number(cell.dataset.weight)||1),total=weights.reduce((sum,w)=>sum+w,0);
    const cells=children.map((cell,i)=>{
     const w=width*weights[i]/total;
     pdf.setFontSize(7);const labels=pdf.splitTextToSize(textOf(cell.querySelector('small')),w-padding*2);
     pdf.setFontSize(8.5);const values=pdf.splitTextToSize(textOf(cell.querySelector('strong')),w-padding*2);
     const bar=cell.querySelector('progress');
     return {w,labels,values,progress:bar?bar.value:null,tone:cell.dataset.tone};
    });
    return {cells,h:Math.max(...cells.map(c=>3.4+c.labels.length*3+c.values.length*3.6+(c.progress===null?0:2.1)))};
   });
   const height=bands.reduce((sum,band)=>sum+band.h,0);
   if(height>bottom-15)throw Error('PDF_DASHBOARD_CARD_EXCEEDS_PAGE');
   ensure(height);
   for(const {cells,h} of bands){
    let edge=rtl?right:left;
    for(const {w,labels,values,progress,tone} of cells){
     const x=rtl?edge-w:edge,tx=rtl?edge-padding:x+padding,align=rtl?'right':'left';
     pdf.setFillColor(...(cardPalette[tone]||[246,249,251]));
     pdf.setDrawColor(213,227,233);pdf.setLineWidth(.15);pdf.rect(x,y,w,h,'FD');
     let baseline=y+3.3;
     pdf.setFontSize(7);pdf.setTextColor(75,95,113);
     for(const line of labels){pdf.text(line,tx,baseline,{align});baseline+=3;}
     pdf.setFontSize(8.5);pdf.setTextColor(23,44,70);
     for(const line of values){pdf.text(line,tx,baseline,{align});baseline+=3.6;}
     if(progress!==null){
      const barWidth=w-padding*2,barY=baseline-2;
      pdf.setFillColor(221,231,235);pdf.rect(x+padding,barY,barWidth,1,'F');
      pdf.setFillColor(...(tone==='danger'?[201,62,84]:tone==='warning'?[180,110,11]:[33,140,128]));
      const used=barWidth*progress/100;if(used>0)pdf.rect(rtl?x+padding+barWidth-used:x+padding,barY,used,1,'F');
     }
     edge+=rtl?-w:w;
    }
    y+=h;
   }
   y+=gap;renderedText++;
  }
  async function visit(node){cancelled();if(node.nodeType!==1)return;if(node.matches('[data-dashboard-card]')){dashboardCard(node);return;}if(node.matches('table')){table(node);return;}if(node.matches('img')){if(!node.closest('.report-logo,.report-head,header'))return;await node.decode().catch(()=>{throw Error('PDF_REPORT_IMAGE_LOAD_FAILED');});ensure(17);const h=14,w=Math.min(45,h*node.naturalWidth/node.naturalHeight);pdf.addImage(node,'PNG',rtl?right-w:left,y,w,h);y+=18;return;}
   if(node.matches('.report-party')){const cards=[...node.querySelectorAll('.report-identity-card')].map(c=>[...c.children].map(n=>textOf(n)).join('\n'));if(cards.length){panel([rtl?cards.reverse():cards],{columns:0,keep:true});for(const n of node.children)if(!n.matches('.report-identity-card'))await visit(n);return;}}
   if(node.matches('.report-summary')){for(const n of node.children)if(n.matches('h1,h2,h3,h4'))await visit(n);const pairs=[...node.children].filter(n=>n.matches('div')).map(n=>{const v=n.querySelector('strong,b'),copy=n.cloneNode(true);copy.querySelectorAll('strong,b').forEach(x=>x.remove());return rtl?[v?textOf(v):'',textOf(copy)]:[textOf(copy),v?textOf(v):''];});panel(pairs);return;}
   if(node.matches('.report-totals')){const cards=[...node.children],body=[];for(let i=0;i<cards.length;i+=2){const pair=[textOf(cards[i]),cards[i+1]?textOf(cards[i+1]):''];body.push(rtl?pair.reverse():pair);}panel(body,{columns:0,keep:true});return;}
   if(node.matches('.print-record-card')){const fields=[...node.querySelectorAll('.print-record-field')],body=[];for(let i=0;i<fields.length;i+=2){const a=fields[i],b=fields[i+1],pair=n=>n?[textOf(n.querySelector('dd')),textOf(n.querySelector('dt'))]:['',''];const row=[...pair(b),...pair(a)];body.push(rtl?row:row.reverse());}panel(body,{columns:4,keep:true});return;}
   if(node.matches('.card,.report-summary>div,.report-rate,.report-party>div')){block(textOf(node),{size:10,fill:[243,249,247],gap:3});return;}
   if(!node.children.length){block(textOf(node),{size:node.matches('h1')?17:node.matches('h2,h3')?12:10});return;}
   if(node.matches('h1,h2,h3,h4,p,li,dt,dd')&&!node.querySelector('table,img')){block(textOf(node),{size:node.matches('h1')?17:node.matches('h2,h3,h4')?12:10,color:node.matches('h1,h2,h3,h4')?[0,103,85]:[28,55,53]});return;}
   for(const child of node.childNodes){if(child.nodeType===3&&child.textContent.trim())block(child.textContent.trim());else await visit(child);}
  }
  for(const child of host.children)await visit(child);if(rows!==expectedRows)throw Error('PDF_SOURCE_ROW_PRESERVATION_FAILED');if(!renderedText)throw Error('PDF_REPORT_EMPTY');
  const pages=pdf.getNumberOfPages();for(let i=1;i<=pages;i++){pdf.setPage(i);pdf.setFont('Report');pdf.setFontSize(8);pdf.setTextColor(85,110,104);pdf.text(i+' / '+pages,105,291,{align:'center'});}
  cancelled();const blob=pdf.output('blob');if(blob.size<1000)throw Error('PDF_EXPORT_EMPTY');const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename+'.pdf';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return {filename:filename+'.pdf',pages,rows,bytes:blob.size,orientation:'portrait',format:'A4',textPdf:true};
 }finally{frame.remove();}
}
