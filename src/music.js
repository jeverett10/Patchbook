<style>
.acts{max-width:980px}.acts details.card{margin-bottom:8px}.acts summary b{font-size:16px;margin:0 10px 0 4px}.acts .done{text-decoration:line-through;color:var(--mut)}
.acts .meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:10px 0}.acts input{width:100%;font-size:13px;padding:4px 6px}
.acts table{table-layout:fixed;min-width:560px}.acts td,.acts th{padding:2px 4px;border:1px solid var(--line)}.acts td input{border-color:transparent;background:none}.acts td input:hover,.acts td input:focus{border-color:var(--line)}
</style>
<script>
const MKEY='special-music:wdm-wc-christmas-2026:2',SHEETS=JSON.parse(document.getElementById('music').textContent);
let acts,day='';const opened=new Set();try{acts=window.PB?PB.start('act'):JSON.parse(localStorage.getItem(MKEY))}catch{}
if(!Array.isArray(acts)){acts=structuredClone(SHEETS);
 try{(JSON.parse(localStorage.getItem('special-music:wdm-wc-christmas-2026'))||[]).filter(a=>a.name).forEach(a=>acts.push({name:a.name,when:'',note:'',rows:Array.from({length:12},(_,i)=>{const r=a.rows?.[i+1]||{};return{name:[r.who,r.note].filter(Boolean).join(', '),snake:String(i+1),patch:String(i+1),mic:r.mic||''}})}))}catch{}}
// rehearsal times added later also reach a copy this browser already saved
// a saved copy may hold an earlier a.m./p.m. marking
acts.forEach(x=>{const y=SHEETS.find(s=>s.name===x.name);if(y&&[x.rehearsal+'a',x.rehearsal+'p',x.rehearsal?.replace(/a$/,'p')].includes(y.rehearsal))x.rehearsal=y.rehearsal});
acts.forEach(x=>x.rehearsal||=SHEETS.find(y=>y.name===x.name)?.rehearsal||'');
function musicView(v){const keep=()=>{if(window.PB)return PB.changed();try{localStorage.setItem(MKEY,JSON.stringify(acts))}catch{}};
 const field=(o,k,label,cls)=>el('input',{value:o[k]||'',readOnly:!!window.PB?.viewOnly,ariaLabel:label,className:cls||'',placeholder:cls?label:'',oninput:e=>{o[k]=e.target.value;keep()}});
 const dayOf=a=>(a.when||'').split(',').slice(0,2).join(',').trim(),days=[...new Set(acts.map(dayOf).filter(Boolean))];
 if(!days.includes(day))day='';
 const shown=()=>acts.filter(a=>!day||dayOf(a)===day);
 const blank=i=>({name:i===7?'Piano Top':i===8?'Piano Bottom':'',snake:String(i+1),patch:String(i+1),mic:i===7||i===8?'DPA 4099':''});
 const all=on=>{acts.forEach(a=>on?opened.add(a):opened.delete(a));render()};
 v.append(el('div',{className:'row'},el('select',{ariaLabel:'Day',onchange:e=>{day=e.target.value;render()}},...['',...days].map(d=>el('option',{value:d,textContent:d||'All days',selected:d===day}))),
   !window.PB?.viewOnly&&el('button',{textContent:'+ Add act',onclick:()=>{const a={name:'',when:day,rehearsal:'',note:'',rows:Array.from({length:12},(_,i)=>blank(i))};acts.push(a);opened.add(a);keep();render()}}),
   !window.PB?.viewOnly&&shown().length>0&&el('button',{textContent:day?'Remove all on this day':'Remove all',onclick:e=>{const gone=shown();
     if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent=`Click again to remove ${gone.length} act${gone.length===1?'':'s'}`;return}
     for(const a of gone){acts.splice(acts.indexOf(a),1);opened.delete(a)}day='';keep();render()}}),
   el('button',{textContent:'Expand all',onclick:()=>all(true)}),el('button',{textContent:'Collapse all',onclick:()=>all(false)}),
   el('span',{className:'note'},window.PB?(PB.viewOnly?'View only.':'Edits are shared with everyone.'):'Edits are saved in this browser only.')),
  el('div',{className:'acts'},...shown().map(a=>{
   const title=el('b',{}),times=el('span',{className:'note'});
   const head=()=>{title.textContent=a.name||'New act';title.className=a.done?'done':'';times.textContent=`Service: ${a.when||'not set'} · Rehearsal: ${a.rehearsal||'not set'}`};head();
   const labelled=(k,label,cls)=>{const f=field(a,k,label,cls);f.addEventListener('input',head);return el('label',{},label,f)};
   const d=el('details',{className:'card',open:opened.has(a),ontoggle:()=>{d.open?opened.add(a):opened.delete(a)}},el('summary',{},title,times),
    el('div',{className:'meta'},labelled('name','Act name','an'),labelled('when','Service day and time','w'),labelled('rehearsal','Rehearsal day and time','r'),labelled('note','Notes','x')),
    !window.PB?.viewOnly&&el('div',{className:'row'},el('button',{textContent:a.done?'✓ Done':'Mark done',ariaPressed:String(!!a.done),onclick:()=>{a.done=!a.done;keep();render()}}),
     el('button',{textContent:'Remove',onclick:e=>{if(e.target.dataset.sure){acts.splice(acts.indexOf(a),1);keep();render()}else{e.target.dataset.sure=1;e.target.textContent='Click again to remove'}}})),
    el('div',{className:'scroll'},el('table',{},el('tr',{},...[['Name','28%'],['SubSnake Input','18%'],['Console Patch','18%'],['Mic','36%']].map(([t,w])=>el('th',{style:'width:'+w},t))),
     ...a.rows.map((r,i)=>el('tr',{},...[['name','Name'],['snake','SubSnake input'],['patch','Console patch'],['mic','Mic']].map(([k,l])=>el('td',{},field(r,k,`${a.name} ${l} row ${i+1}`))))))));
   return d}))) }
</script>