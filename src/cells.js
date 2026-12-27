<script>
// Cell edits are saved on their own and laid over the imported sheets, so the original stays intact.
const cells=window.PB?PB.start('cell'):[];
const cellAt=new Map(),original=new Map(); // "sheet|row|column" -> cell, and its imported text
const keyOf=new Map();
function indexSheet(s){const covered=new Set();
 for(const[r,line]of s.rows){let col=0;
  for(const cell of line){while(covered.has(r+':'+col))col++;const[,,,cs,rs]=cell,key=`${s.name}|${r}|${col}`;
   cellAt.set(key,cell);original.set(key,cell[0]);keyOf.set(cell,key);
   for(let i=1;i<rs;i++)for(let k=0;k<cs;k++)covered.add((r+i)+':'+(col+k));col+=cs}}}
SHEETDATA.forEach(indexSheet);
let applied='';
// ---- sheets and devices people have renamed, removed or added ------------
// saved alongside the Waves entries, under "meta|sheet|name" and "meta|dev|name"
const metaOf=(type,id)=>waveItems.find(x=>x.key===`meta|${type}|${id}`);
const sheetTitle=name=>metaOf('sheet',name)?.name||SHORT[name]||name;
// one page of numbered inputs and outputs
function ioSheet(name,ins,outs){const heads=['In','Name','Mic','Notes','Out','Name','Destination','Notes'],cell=(v,b)=>[String(v),'',b,1,1];
 return{name,notes:[],rows:[[1,heads.map(t=>cell(t,1))],...Array.from({length:Math.max(ins,outs)},(_,i)=>[i+2,heads.map((t,c)=>cell(c===0&&i<ins||c===4&&i<outs?i+1:'',0))])]}}
function arrange(){
 for(const m of waveItems){const id=m.key.startsWith('meta|sheet|')&&m.custom&&m.key.slice(11);
  if(id&&!SHEETDATA.some(s=>s.name===id)){const s=ioSheet(id,m.ins,m.outs);SHEETDATA.push(s);indexSheet(s)}}
 S.splice(0,S.length,...SHEETDATA.filter(s=>s.name!=='StageBox Labels'&&s.rows.length&&!metaOf('sheet',s.name)?.removed));
 if(si>=S.length)si=0}
function addPage(name,ins,outs){const id='io-'+Math.random().toString(36).slice(2,8);
 wput(`meta|sheet|${id}`,{name,custom:true,ins,outs,removed:false});refreshCells();return id}
function setMeta(type,id,data){wput(`meta|${type}|${id}`,data);refreshCells()}
// let a sheet cell be typed into: saves on leaving it, Enter finishes, Escape cancels
function editable(td,cell){const key=keyOf.get(cell);if(!key)return;let before;
 td.setAttribute('contenteditable','plaintext-only');td.spellcheck=false;
 td.onfocus=()=>before=td.textContent;
 td.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();td.blur()}if(e.key==='Escape'){td.textContent=before;td.blur()}};
 td.onblur=()=>{const text=td.textContent.replace(/\n/g,' ').trim();if(text===before.trim())return;saveCell(key,text)}}
function saveCell(key,text){const c=cells.find(x=>x.key===key);if(c)c.v=text;else cells.push({key,v:text});
 if(window.PB)PB.changed();refreshCells()}
function refreshCells(){const now=JSON.stringify([cells,waveItems.filter(x=>x.key.startsWith('meta|'))]);if(now===applied)return;applied=now;arrange();
 for(const[key,cell]of cellAt)cell[0]=original.get(key);
 for(const{key,v}of cells){const cell=cellAt.get(key);if(cell)cell[0]=v}
 const fresh=derive(SHEETDATA.filter(s=>!metaOf('sheet',s.name)?.removed));
 D.entries=fresh.entries.filter(e=>!metaOf('dev',e.con)?.removed);D.waves=fresh.waves;Object.assign(L,fresh.labels);regroup()}
// column counts from 0 (A = 0); row is the spreadsheet row number
function cellEdit(sheet,row,column,text){const key=`${sheet}|${row}|${column}`;if(window.PB?.viewOnly||!cellAt.has(key))return false;
 saveCell(key,text);render();return true}
</script>