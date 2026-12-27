<script>
// Builds what Search, Consoles, Waves and Stage Box Labels use, straight from the sheets.
// Columns are counted from 0 (A = 0) as they appear in each sheet.
function derive(sheets){
 // each sheet row as {r: row number, c: column -> text}, allowing for merged cells
 const read=name=>{const s=sheets.find(x=>x.name===name),covered=new Set();if(!s)return[];
  return s.rows.map(([r,line])=>{let col=0;const t=[];
   for(const[text,,,cs,rs]of line){while(covered.has(r+':'+col))col++;t[col]=String(text).trim();
    for(let i=1;i<rs;i++)for(let k=0;k<cs;k++)covered.add((r+i)+':'+(col+k));col+=cs}
   return{r,c:i=>t[i]||''}})};
 const entries=[],waves=[];
 const add=(con,dir,tab,row,name,fields,note='')=>{const f=fields.filter(x=>x[1]);if(name||f.length)entries.push({con,dir,tab,row,name,f,note})};

 for(const[con,sheet,first]of[['FOH','SSL Input Patch',5],['Broadcast','SSL Broadcast Input Patch',178]])
  for(const{r,c}of read(sheet).filter(x=>x.r>=first)){
   const fields=con==='FOH'
    ?[['FOH ch',c(7)],['Cage-socket',c(5)],['SSL input #',c(6)],['To console',c(4)],['Stage box',c(0)],['Mic jack',c(1)],['Dante Rx',c(2)],['Dry ch',c(8)],['Patch #',c(10)]]
    :[['BC ch',c(7)],['Cage-socket',c(5)],['Socket #',c(6)],['To console',c(4)],['Stage box',c(0)],['Mic jack',c(1)]];
   if(c(3)||c(5))add(con,'in','SSL Input Patch',r,c(3),fields,c(9))}

 for(const{r,c}of read('FOH SSL Output Patch').filter(x=>x.r>=5)){
  const direct=c(8).match(/Direct Out\s*-\s*(.+)$/);
  add('FOH','out','FOH SSL Output Patch',r,direct?direct[1].trim():c(5),[['Cage-port',c(7)],['Console output',c(6)],['Aux',c(4)],['Matrix',c(2)],['Stem',c(3)],['Dir out ch',c(0)],['Dry ch',c(1)],['Goes to',c(8)],['Other patch points',c(9)]],c(10))}
 for(const{r,c}of read('Master Control SSL Output Patch').filter(x=>x.r>=5))
  add('Broadcast','out','Master Control SSL Output Patch',r,c(5),[['Cage-port',c(7)],['Output type',c(6)],['Matrix',c(2)],['Aux',c(4)],['Other patch points',c(8)]],c(9));
 // one-page patches: inputs on the left, outputs on the right. Known by their headings, whatever they are called
 for(const s of sheets){if(!s.rows.length||s.rows[0][1].map(x=>String(x[0]).trim()).join('|')!=='In|Name|Mic|Notes|Out|Name|Destination|Notes')continue;
  const con=s.name==='IO Patch'?'I/O':s.name;
  for(const{r,c}of read(s.name).filter(x=>x.r>=2)){
   add(con,'in',s.name,r,c(1),[['Input',c(0)],['Mic',c(2)]],c(3));
   add(con,'out',s.name,r,c(5),[['Output',c(4)],['Goes to',c(6)]],c(7))}}
 for(const{r,c}of read('NetIO Dante Input Patch').filter(x=>x.r>=3))
  if(c(3))add('NetIO Dante','in','NetIO Dante Input Patch',r,c(3),[['NetIO input',c(0)],['From',c(1)],['Their output',c(2)]]);
 for(const{r,c}of read('Special Event Mon Inputs').filter(x=>x.r>=3))
  if(c(0))add('Special event monitors','in','Special Event Mon Inputs',r,c(0),[['Input',c(1)]]);
 const monOut=read('Special Event Mon Output Patch');
 for(const{r,c}of monOut.filter(x=>x.r>=3))
  if(c(3))add('Special event monitors','out','Special Event Mon Output Patch',r,c(3),[['Stage box',c(4)],['Aux',c(5)],['FOH input',c(6)]],c(8));
 for(const{r,c}of read('Amp Room AES3 Patch').filter(x=>x.r>=2)){
  if(c(3))add('Amp room AES3','out','Amp Room AES3 Patch',r,c(3),[['Source',c(0)],['Destination',c(1)],['Destination 2',c(2)]]);
  if(c(7))add('Amp room AES3','in','Amp Room AES3 Patch',r,c(7),[['Destination input',c(4)],['Source',c(5)],['Source 2',c(6)]])}
 for(const{r,c}of read('Waves Routing').filter(x=>x.r>=2)){
  if([0,1,5,6,7,8,9].every(i=>['','--'].includes(c(i))))continue;
  waves.push({row:r,name:c(0),bc:[['Channel',c(1)],['Insert send',c(2)],['Insert return',c(3)],['Direct out',c(4)]],
   foh:[['Channel',c(5)],['Input',c(6)],['Insert send',c(7)],['Insert return',c(8)],['Direct out',c(9)]]})}

 // stage box labels: mic jack -> name, console cage -> socket -> name, monitor stage box output -> name
 const jacks={},cages={},outs={};
 for(const{r,c}of read('SSL Input Patch').filter(x=>x.r>=5)){
  const name=c(3),jack=c(1),m=c(5).match(/^(\d+)-(\d+)$/);
  if(name&&/^\d+$/.test(jack))jacks[+jack]=name;
  if(name&&m)(cages[+m[1]]||={})[+m[2]]=name}
 for(const{r,c}of read('IO Patch').filter(x=>x.r>=2))if(c(1)&&/^\d+$/.test(c(0)))jacks[+c(0)]=c(1);
 for(const{r,c}of monOut.filter(x=>x.r<=26))if(c(4).startsWith('Stage Box'))outs[+c(4).split(' ').pop()]=c(3);
 return{entries,waves,labels:{jacks,cages,outs}}}
</script>