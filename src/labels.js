<style>
.boxes{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}.boxes .card{margin:0}
.boxes select,.boxes .nm{font-size:13px;padding:4px 6px}.boxes .nm{width:110px;font-weight:700}
.lb td{padding:0;border:1px solid var(--line);height:28px}.lb td:first-child{width:56px;text-align:right;padding-right:6px;color:var(--mut)}
.lb input{width:100%;border:0;border-radius:0;background:none;text-align:center;padding:3px}.lb input.ed{background:var(--wbg);color:var(--warn)}
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script>
const L=D.labels,LKEY='stageboxes:wdm-wc-christmas-2026';
const DEF=()=>[{name:'SB-1',src:'jacks',start:1,size:32,osrc:'mon',ostart:1,osize:8,edit:{},oedit:{}},{name:'SB-2',src:'jacks',start:33,size:32,osrc:'mon',ostart:9,osize:8,edit:{},oedit:{}}];
let boxes;try{boxes=window.PB?PB.start('box'):JSON.parse(localStorage.getItem(LKEY))}catch{}
if(!Array.isArray(boxes))boxes=DEF();
const keep=()=>{if(window.PB)return PB.changed();try{localStorage.setItem(LKEY,JSON.stringify(boxes))}catch{}};
// one box half (inputs or outputs) as [number, patch name, name to print]
function half(b,out){const size=out?b.osize:b.size,src=out?b.osrc:b.src,start=out?b.ostart:b.start,edit=out?b.oedit:b.edit;
 return Array.from({length:size},(_,i)=>{const n=(src==='jacks'||src==='mon'?start:1)+i;
  const auto=src==='jacks'?L.jacks[n]:src==='mon'?L.outs[n]:src.startsWith('cage')?L.cages[src.slice(4)]?.[n]:'';
  return[n,auto||'',edit[n]??auto??'']})}
function labelsView(v){
 const sel=(label,value,opts,on)=>el('select',{ariaLabel:label,disabled:!!window.PB?.viewOnly,onchange:e=>{on(e.target.value);keep();render()}},...opts.map(([val,t])=>el('option',{value:val,textContent:t,selected:String(val)===String(value)})));
 const sizes=(n,zero)=>[...new Set([...(zero?[0]:[]),4,8,12,16,24,32,n])].sort((a,b)=>a-b);
 const status=el('span',{className:'note'});
 v.append(el('div',{className:'row'},
  el('button',{textContent:'Export PDF',onclick:()=>exportPdf(status)}),
  !window.PB?.viewOnly&&el('button',{textContent:'+ Add stage box',onclick:()=>{boxes.push({name:'SB-'+(boxes.length+1),src:'manual',start:1,size:16,osrc:'manual',ostart:1,osize:0,edit:{},oedit:{}});keep();render()}}),
  !window.PB?.viewOnly&&el('button',{textContent:'Reset to SB-1 and SB-2',onclick:e=>{if(e.target.dataset.sure){boxes=DEF();keep();render()}else{e.target.dataset.sure=1;e.target.textContent='Click again to discard changes'}}}),status),
  el('p',{className:'note'},'Names fill in from the patch. Type over one to override it (highlighted); clear it to go back to the patch name. '+(window.PB?(PB.viewOnly?'View only.':'Changes are shared with everyone.'):'Changes are saved in this browser only.')));
 v.append(el('div',{className:'boxes'},...boxes.map((b,bi)=>{
  const table=out=>el('table',{className:'lb'},...half(b,out).map(([n,auto,name])=>{const edit=out?b.oedit:b.edit,src=out?b.osrc:b.src;
    const inp=el('input',{value:name,readOnly:!!window.PB?.viewOnly,ariaLabel:`${b.name} ${out?'output':'input'} ${n}`,className:n in edit&&src!=='manual'?'ed':'',oninput:e=>{const t=e.target.value;if(t)edit[n]=t;else delete edit[n];e.target.className=t&&src!=='manual'?'ed':'';keep()},onchange:e=>{if(!e.target.value)e.target.value=auto}});
    return el('tr',{},el('td',{},String(n)),el('td',{},inp))}));
  const cageOpts=Object.keys(L.cages).map(c=>['cage'+c,`Console cage ${c}`]);
  return el('div',{className:'card'},
   el('div',{className:'row'},el('input',{className:'nm',readOnly:!!window.PB?.viewOnly,value:b.name,ariaLabel:'Stage box name',onchange:e=>{b.name=e.target.value;keep()}}),
    bi>1&&!window.PB?.viewOnly&&el('button',{textContent:'Remove',onclick:()=>{boxes.splice(bi,1);keep();render()}})),
   el('div',{className:'row'},
    sel('Input source',b.src,[['jacks','From mic jacks'],...cageOpts,['manual','Manual']],x=>{b.src=x;b.edit={}}),
    b.src==='jacks'&&sel('First mic jack',b.start,[...new Set([1,9,17,25,33,41,49,57,65,b.start])].sort((a,c)=>a-c).map(x=>[x,'Starts at '+x]),x=>{b.start=+x;b.edit={}}),
    sel('Number of inputs',b.size,sizes(b.size).map(x=>[x,x+' inputs']),x=>b.size=+x)),
   table(false),
   el('div',{className:'row',style:'margin-top:10px'},
    sel('Number of outputs',b.osize,sizes(b.osize,true).map(x=>[x,x+' outputs']),x=>b.osize=+x),
    b.osize>0&&sel('Output source',b.osrc,[['mon','From monitor patch'],['manual','Manual']],x=>{b.osrc=x;b.oedit={}}),
    b.osize>0&&b.osrc==='mon'&&sel('First output',b.ostart,[1,9,17,25].map(x=>[x,'Starts at '+x]),x=>{b.ostart=+x;b.oedit={}})),
   b.osize>0&&table(true))})))}
function buildPdf(){
 const doc=new jspdf.jsPDF({unit:'pt',format:'letter'}),NW=55,MW=94,RH=22,GAP=50,x0=(612-2*(NW+MW)-GAP)/2;let first=true;
 for(const out of[false,true]){const list=boxes.filter(b=>(out?b.osize:b.size)>0);
  for(let p=0;p<list.length;p+=2){if(!first)doc.addPage();first=false;
   list.slice(p,p+2).forEach((b,k)=>{const x=x0+k*(NW+MW+GAP);let y=36;
    doc.setFont('helvetica','normal').setFontSize(13).setTextColor(0).text(b.name+(out?' Outputs':''),x+(NW+MW)/2,28,{align:'center'});
    [[out?'Output #':'Snake #','','Name'],...half(b,out)].forEach(([n,,name],i)=>{
     doc.setDrawColor(150).setLineWidth(.5).setFillColor(i?219:189).rect(x,y,NW,RH,'FD');
     const g=i?(i%2?255:245):189;doc.setFillColor(g).rect(x+NW,y,MW,RH,'FD');
     doc.setTextColor(0).setFont('helvetica',i?'normal':'bold');let s=12;doc.setFontSize(s);
     while(s>5&&doc.getTextWidth(String(name))>MW-6)doc.setFontSize(s-=.25);
     doc.text(String(name),x+NW+MW/2,y+15,{align:'center'});doc.setFontSize(12);
     doc.text(String(n),i?x+NW-6:x+NW/2,y+15,{align:i?'right':'center'});y+=RH})})}}
 return doc}
async function exportPdf(status){
 try{status.textContent='Building PDF…';await saveFile('Stage Box Labels.pdf',buildPdf().output('blob'));status.textContent='Saved. Print at 100% / actual size.'}
 catch(e){status.textContent='PDF not saved ('+(e?.code||e?.message||'declined')+').'}}
</script>
