<script>
// Cell edits are saved on their own and laid over the imported sheets, so the original stays intact.
const cells=window.PB?PB.start('cell'):[];
const cellAt=new Map(),original=new Map(); // "sheet|row|column" -> cell, and its imported text
for(const s of SHEETDATA){const covered=new Set();
 for(const[r,line]of s.rows){let col=0;
  for(const cell of line){while(covered.has(r+':'+col))col++;const[,,,cs,rs]=cell,key=`${s.name}|${r}|${col}`;
   cellAt.set(key,cell);original.set(key,cell[0]);
   for(let i=1;i<rs;i++)for(let k=0;k<cs;k++)covered.add((r+i)+':'+(col+k));col+=cs}}}
let applied='[]';
const keyOf=new Map([...cellAt].map(([k,c])=>[c,k]));
// let a sheet cell be typed into: saves on leaving it, Enter finishes, Escape cancels
function editable(td,cell){const key=keyOf.get(cell);if(!key)return;let before;
 td.setAttribute('contenteditable','plaintext-only');td.spellcheck=false;
 td.onfocus=()=>before=td.textContent;
 td.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();td.blur()}if(e.key==='Escape'){td.textContent=before;td.blur()}};
 td.onblur=()=>{const text=td.textContent.replace(/\n/g,' ').trim();if(text===before.trim())return;saveCell(key,text)}}
function saveCell(key,text){const c=cells.find(x=>x.key===key);if(c)c.v=text;else cells.push({key,v:text});
 if(window.PB)PB.changed();refreshCells()}
function refreshCells(){const now=JSON.stringify(cells);if(now===applied)return;applied=now;
 for(const[key,cell]of cellAt)cell[0]=original.get(key);
 for(const{key,v}of cells){const cell=cellAt.get(key);if(cell)cell[0]=v}
 const fresh=derive(SHEETDATA);D.entries=fresh.entries;D.waves=fresh.waves;Object.assign(L,fresh.labels);regroup()}
// column counts from 0 (A = 0); row is the spreadsheet row number
function cellEdit(sheet,row,column,text){const key=`${sheet}|${row}|${column}`;if(window.PB?.viewOnly||!cellAt.has(key))return false;
 saveCell(key,text);render();return true}
</script>
