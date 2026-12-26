// Reads a patch spreadsheet into the sheet layout the app uses, and writes it back out. Needs ExcelJS.
(root=>{
const SPLIT='SSL Input Patch',BC='SSL Broadcast Input Patch';
// the header row of each tab; rows above it become the tab's notes
const HEAD={'SSL Input Patch':4,'FOH SSL Output Patch':4,'Master Control SSL Output Patch':4,'Special Event Mon Inputs':2,'Special Event Mon Output Patch':2,'NetIO Dante Input Patch':2,'StageBox Labels':2};
function text(v){if(v==null)return'';
 if(v instanceof Date)return v.toISOString().slice(0,10);
 if(typeof v==='object'){if(v.richText)return v.richText.map(t=>t.text).join('');if('result' in v)return text(v.result);if('text' in v)return text(v.text);return''}
 return String(v)}
function readSheet(ws){const cells=new Map(),at=(r,c)=>cells.get(r+':'+c),span=new Map(),skip=new Set();
 ws.eachRow({includeEmpty:false},(row,r)=>row.eachCell({includeEmpty:true},(cell,c)=>{
  const t=cell.isMerged&&cell.master.address!==cell.address?'':text(cell.value),f=cell.fill;
  const argb=f&&f.type==='pattern'&&f.pattern==='solid'&&f.fgColor?.argb,rgb=argb?argb.slice(-6):'';
  const bg=rgb&&!['FFFFFF','000000'].includes(rgb)?rgb:'';
  if(t||bg)cells.set(r+':'+c,{r,c,t,bg,b:cell.font?.bold?1:0})}));
 const used=[...cells.values()].filter(x=>x.t);if(!used.length)return null;
 const R=Math.max(...used.map(x=>x.r)),C=Math.max(...used.map(x=>x.c));
 for(const range of ws.model.merges||[]){const[a,b]=range.split(':').map(x=>ws.getCell(x)),r1=+a.row,c1=+a.col,r2=+b.row,c2=+b.col;
  span.set(r1+':'+c1,[Math.min(c2,C)-c1+1,r2-r1+1]);
  for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++)if(r!==r1||c!==c1)skip.add(r+':'+c)}
 const part=(name,head,last,isNote)=>{
  const notes=[...cells.values()].filter(x=>isNote(x.r)).sort((x,y)=>x.r-y.r||x.c-y.c).map(x=>x.t.trim()).filter(t=>t&&t!=='Port');
  const cols=[];for(let c=1;c<=C;c++)for(let r=head;r<=last;r++)if(at(r,c)?.t.trim()){cols.push(c);break}
  const rows=[];for(let r=head;r<=last;r++){const line=[];
   for(const c of cols){if(skip.has(r+':'+c))continue;const x=at(r,c),[cs,rs]=span.get(r+':'+c)||[1,1];
    line.push([x?.t||'',x?.bg||'',x?.b||0,Math.max(1,cols.filter(k=>k>=c&&k<c+cs).length),rs])}
   rows.push([r,line])}
  return{name,notes,rows}};
 const head=HEAD[ws.name]||1;
 // the input tab holds front of house on top and broadcast below it
 if(ws.name===SPLIT&&R>=178)return[part(SPLIT,4,174,r=>r<4),part(BC,177,R,r=>r===176)];
 return[part(ws.name,head,R,r=>r<head)]}
async function read(ExcelJS,data){const book=new ExcelJS.Workbook();await book.xlsx.load(data);
 // engineers' Waves tabs are added by export and are not part of the patch layout
 const sheets=book.worksheets.filter(ws=>!ws.name.startsWith('Waves - ')).flatMap(ws=>readSheet(ws)||[]);
 if(!sheets.length)throw new Error('That spreadsheet has nothing in it.');return sheets}
// extra: [{name, rows:[[text,...],...]}] plain tabs added at the end
async function write(ExcelJS,sheets,extra=[]){const book=new ExcelJS.Workbook(),made=new Map();
 const tab=name=>{const clean=name.replace(/[*?:\\/\[\]]/g,' ').slice(0,31);if(!made.has(clean)){const ws=book.addWorksheet(clean);made.set(clean,ws)}return made.get(clean)};
 for(const s of sheets){const bc=s.name===BC,ws=tab(bc?SPLIT:s.name),first=s.rows[0]?.[0]||1,covered=new Set();
  s.notes.forEach((t,i)=>{const r=bc?176:Math.max(1,Math.min(i+1,first-1));if(first>1){const cell=ws.getCell(r,bc?i+1:(i<first-1?1:i-first+3));cell.value=t}});
  for(const[r,line]of s.rows){let c=1;
   for(const[t,bg,b,cs,rs]of line){while(covered.has(r+':'+c))c++;const cell=ws.getCell(r,c);
    if(t)cell.value=t;if(bg)cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+bg}};if(b)cell.font={bold:true};
    if(cs>1||rs>1){ws.mergeCells(r,c,r+rs-1,c+cs-1);for(let i=0;i<rs;i++)for(let k=0;k<cs;k++)covered.add((r+i)+':'+(c+k))}
    c+=cs}}}
 for(const x of extra){const ws=tab(x.name);x.rows.forEach(r=>ws.addRow(r));ws.getRow(1).font={bold:true}}
 for(const ws of made.values())for(let c=1;c<=ws.columnCount;c++)ws.getColumn(c).width=18;
 return book.xlsx.writeBuffer()}
root.PBWorkbook={read,write};
})(typeof window==='undefined'?globalThis:window);