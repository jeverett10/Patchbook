<style>
.home{max-width:980px;margin:0 auto}.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:18px}
.tiles button{text-align:left;padding:14px;border-radius:10px}.tiles b{display:block;font-size:16px}.tiles span{color:var(--mut);font-size:13px}
.pick{max-width:980px;margin:24px auto}.pick h3{font-size:13px;color:var(--mut);margin:0 0 6px}.campuses{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.campuses section{margin:0}.pick button.campus{background:none;border:0;padding:0;margin-right:6px;font:inherit;color:var(--ink);text-align:left}.campuses h3{margin-top:12px}.events{display:flex;flex-direction:column;gap:6px}.events button{text-align:left;font-weight:600}.ev{display:flex;gap:6px}.ev button:first-child{flex:1}.newpatch label{display:block;margin-bottom:10px}.pick button.star{background:none;border:0;padding:0 6px;font-size:12px;font-weight:400;color:var(--mut)}.pick button.star[aria-pressed=true]{background:none;color:var(--acc)}
</style>
<script>
const go=n=>{tab=n;render()};
// add campuses, venues and events here as their patch is loaded
const TREE={'West Des Moines':{'Worship Center':['Christmas 2026'],Chapel:[],Bridge:[],'The Well':[]},Ankeny:{},Waukee:{},'Hope+Elim':{},Grimes:{},'Iowa City':{},Ames:{}};
// the default campus or venue is remembered on this device
const HOMEKEY='patchbook:default';let usual={};try{usual=JSON.parse(localStorage.getItem(HOMEKEY))||{}}catch{}
function setUsual(campus,venue){const same=usual.campus===campus&&usual.venue===venue;usual=same?{}:{campus,venue};window.PB?PB.account.saveDefault(usual).catch(e=>console.warn(e)):null;render()}
function star(campus,venue){const on=usual.campus===campus&&usual.venue===venue;
 return el('button',{className:'star',textContent:on?'★ Default':'☆',title:on?'Stop using as default':'Make default',ariaLabel:`${on?'Default':'Make default'}: ${venue||campus}`,ariaPressed:String(on),onclick:()=>setUsual(campus,venue)})}
const first=(list,name)=>list.sort((a,b)=>(b[0]===name)-(a[0]===name));
// campuses and venues are fixed above; the patches in them come from the database
const EVENTS=window.PB?.events||[],NOW=window.PB?.event;
if(EVENTS.length){for(const venues of Object.values(TREE))for(const k in venues)venues[k]=[];
 for(const e of EVENTS)((TREE[e.campus]||={})[e.venue]||=[]).push(e)}
if(NOW){$('event').querySelector('b').textContent=NOW.name+' ▾';$('event').querySelector('span').textContent=`${NOW.campus==='West Des Moines'?'WDM':NOW.campus} · ${NOW.venue}`}
// straight to the patch after switching to it, or when it is in your default venue
let justOpened=false;try{justOpened=!!sessionStorage.getItem('patchbook:go');sessionStorage.removeItem('patchbook:go')}catch{}
if(justOpened||NOW&&(usual.event===NOW.id||usual.campus===NOW.campus&&usual.venue===NOW.venue))tab='Home';
let adding=null; // the venue typed into the new patch form, or null when it is closed
const openPatch=e=>e.id===NOW?.id?go('Home'):PB.open(e.id).catch(x=>alert(x.message));
let excel;const loadExcel=()=>excel||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/exceljs.min.js';s.onload=()=>ok(window.ExcelJS);s.onerror=()=>{excel=null;no(new Error('Could not load the spreadsheet reader.'))};document.head.append(s)});
const newBoxes=()=>[[1,1],[33,9]].map(([start,ostart],i)=>({name:'SB-'+(i+1),src:'jacks',start,size:32,osrc:'mon',ostart,osize:8,edit:{},oedit:{}}));
// an empty patch: one page with 32 inputs and 32 outputs
function blankSheets(){const heads=['In','Name','Mic','Notes','Out','Name','Destination','Notes'],cell=(v,b)=>[String(v),'',b,1,1];
 return[{name:'IO Patch',notes:[],rows:[[1,heads.map(t=>cell(t,1))],...Array.from({length:32},(_,i)=>[i+2,heads.map((t,c)=>cell(c===0||c===4?i+1:'',0))])]}]}
function newPatchForm(campus){const status=el('p',{className:'note',role:'status'});
 const venue=el('input',{id:'npvenue',placeholder:'Venue',ariaLabel:'Venue',value:adding});venue.setAttribute('list','npvenues');
 const list=el('datalist',{id:'npvenues'},...Object.keys(TREE[campus]||{}).map(v=>el('option',{value:v})));
 const name=el('input',{id:'npname',placeholder:'Name, e.g. Christmas 2027',ariaLabel:'Patch name'});
 const from=el('select',{id:'npfrom',ariaLabel:'Start from',onchange:()=>swap()},el('option',{value:'blank',textContent:'Blank 32x32 I/O page'}),el('option',{value:'import',textContent:'Import a spreadsheet (.xlsx)'}),
  ...EVENTS.map(e=>el('option',{value:'copy:'+e.id,textContent:`Copy ${e.name} (${e.venue}, ${e.campus})`})));
 const file=el('input',{type:'file',id:'npfile',accept:'.xlsx',ariaLabel:'Spreadsheet'}),acts=el('input',{type:'checkbox',id:'npacts'}),actsRow=el('label',{},acts,' Bring over special event acts (dates cleared)');
 const copying=()=>from.value.startsWith('copy:')?from.value.slice(5):null;
 const swap=()=>{file.hidden=from.value!=='import';actsRow.hidden=!copying()};swap();
 const make=el('button',{id:'npmake',textContent:'Create patch',onclick:async()=>{
  if(!venue.value.trim()||!name.value.trim()){status.textContent='Give it a venue and a name.';return}
  if(from.value==='import'&&!file.files[0]){status.textContent='Choose a spreadsheet to import.';return}
  make.disabled=true;status.textContent='Creating…';
  try{const source=copying(),sheets=source?null:from.value==='blank'?blankSheets():await PBWorkbook.read(await loadExcel(),await file.files[0].arrayBuffer());
   const id=`${campus} ${venue.value} ${name.value}`.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,60)+'-'+crypto.randomUUID().slice(0,4);
   await PB.create({p_id:id,p_campus:campus,p_venue:venue.value.trim(),p_name:name.value.trim(),p_from:source,p_sheets:sheets,p_boxes:source?null:from.value==='blank'?newBoxes().slice(0,1):newBoxes(),p_acts:!!source&&acts.checked})}
  catch(e){status.textContent='Could not create it: '+e.message;make.disabled=false}}});
 return el('div',{className:'card newpatch'},el('h2',{},'New patch at '+campus),el('div',{className:'row'},venue,list,name),el('div',{className:'row'},from,file),actsRow,el('div',{className:'row'},make),status)}
// the open patch as a spreadsheet, with each engineer's Waves patch on its own tab
async function exportBook(button){const label=button.textContent;button.disabled=true;button.textContent='Exporting…';
 try{refreshCells();const waves=patchIds().map(p=>({name:'Waves - '+patchName(p).replace(/ Patch$/,''),rows:[['Source','Console','Send','Return','Plugins','Notes'],
   ...rowsFor(p).map(r=>{const way=route(p,r);return[value(p,r,'name'),value(p,r,'console'),way.send.map(slotName).join(' + '),way.ret.map(slotName).join(' + '),value(p,r,'plugins'),value(p,r,'notes')]}).filter(x=>x.some(Boolean))]})).filter(x=>x.rows.length>1);
  const data=await PBWorkbook.write(await loadExcel(),SHEETDATA.filter(s=>s.rows.length),waves);
  const a=el('a',{href:URL.createObjectURL(new Blob([data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),download:`${NOW?.name||'Patch'} ${NOW?.venue||''}`.trim().replace(/[^A-Za-z0-9 ._-]+/g,' ')+'.xlsx'});
  document.body.append(a);a.click();a.remove();button.textContent=label}
 catch(e){button.textContent='Export failed: '+e.message}button.disabled=false}
// the campus you are sitting in; '' means looking at all of them
const CAMPUSKEY='patchbook:campus';
let sitting=null;try{sitting=localStorage.getItem(CAMPUSKEY)}catch{}
sitting??=usual.campus||NOW?.campus||'';
function sit(campus){sitting=campus;adding=null;try{localStorage.setItem(CAMPUSKEY,campus)}catch{}render();scrollTo(0,0)}
function startView(v){const campus=TREE[sitting]?sitting:'';$('title').textContent=campus||'All campuses';
 if(!campus){v.append(el('div',{className:'pick'},el('p',{className:'note'},'Choose your campus. ☆ makes it your default.'),
  el('div',{className:'campuses'},...first(Object.entries(TREE),usual.campus).map(([name,venues])=>{const n=Object.values(venues).reduce((t,e)=>t+e.length,0);
   return el('section',{className:'card'},el('h2',{},el('button',{className:'campus',textContent:name,onclick:()=>sit(name)}),star(name)),
    el('div',{className:'note'},n?`${n} patch${n===1?'':'es'}`:'No patch added yet'))}))));return}
 const canMake=!!(window.PB&&PB.canAdd&&PB.canMake&&PB.canEditCampus(campus)),venues=Object.entries(TREE[campus]);
 const add=venue=>{adding=venue;render();$('npname')?.focus()};
 v.append(el('div',{className:'pick'},el('div',{className:'row'},el('button',{textContent:'← All campuses',onclick:()=>sit('')}),
   canMake&&el('button',{textContent:adding===null?'+ New patch':'Cancel',onclick:()=>add(adding===null?'':null)}),star(campus)),
  canMake&&adding!==null&&newPatchForm(campus),
  el('div',{className:'campuses'},...first(venues,usual.campus===campus?usual.venue:null).map(([venue,events])=>el('section',{className:'card'},el('h2',{},venue,star(campus,venue)),
   el('div',{className:'events'},...events.map(e=>typeof e==='string'?el('button',{onclick:()=>go('Home')},e):el('div',{className:'ev'},el('button',{textContent:e.name,onclick:()=>openPatch(e)}),
     window.PB?.isAdmin&&PB.canAdd&&e.id!==NOW.id&&el('button',{className:'star',textContent:'Remove',ariaLabel:'Remove '+e.name,onclick:x=>{if(!x.target.dataset.sure){x.target.dataset.sure=1;x.target.textContent='Sure?';return}
      PB.hide(e.id).then(()=>location.reload()).catch(y=>alert(y.message))}}))),!events.length&&el('div',{className:'note'},'No patch added yet'),
    canMake&&el('button',{className:'star',textContent:'+ Add patch',ariaLabel:'Add a patch to '+venue,onclick:()=>add(venue)}))))),
  !venues.length&&el('p',{className:'note'},canMake?'Nothing here yet. Add a patch and name its venue.':'No patch added yet')))}
function homeView(v){
 const find=el('input',{type:'search',id:'q',placeholder:'Search a source, channel or port',ariaLabel:'Search patch',onkeydown:e=>{if(e.key==='Enter'&&find.value.trim()){q=find.value;go('Search')}}});
 const tiles=[['Sheets','The full patch, tab by tab'],['Devices','Consoles, devices and IO cages'],['Waves','Chains and inserts'],
  ['Stage Box Labels','Edit and export printable labels'],['Special Music','Each act’s patch and rehearsal time','Special Event'],['Check These',openIssues().length?openIssues().length+' conflicts and gaps to confirm':'All clear']];
 const today=new Date();today.setHours(0,0,0,0);
 const year=+(NOW?.name.match(/20\d\d/)||[today.getFullYear()])[0],MONTHS=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
 const soon=acts.map(a=>{const m=(a.rehearsal||'').match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d+),?\s+(\d+)(?::(\d\d))?\s*([ap])/i);if(!m||a.done)return;
   return{a,at:new Date(year,MONTHS.indexOf(m[1].toLowerCase()),+m[2],+m[3]%12+(m[5].toLowerCase()==='p'?12:0),+m[4]||0)}}).filter(x=>x&&x.at>=today).sort((x,y)=>x.at-y.at);
 v.append(el('div',{className:'home'},el('div',{className:'row'},find,el('button',{id:'export',textContent:'Export spreadsheet',onclick:e=>exportBook(e.currentTarget)})),
  el('div',{className:'tiles'},...tiles.map(([n,d,label])=>el('button',{onclick:()=>go(n)},el('b',{},label||n),el('span',{},d)))),
  soon.length>0&&el('div',{className:'card'},el('h2',{},'Upcoming rehearsals'),
   el('table',{},...soon.map(({a})=>el('tr',{},el('td',{},el('button',{textContent:a.name,onclick:()=>{opened.add(a);day='';go('Special Music')}})),el('td',{},a.rehearsal)))))))}
$('brand').onclick=$('event').onclick=()=>nav('Start');
</script>