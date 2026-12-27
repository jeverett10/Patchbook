<style>
.home{max-width:980px;margin:0 auto}.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:18px}
.tiles button{text-align:left;padding:14px;border-radius:10px}.tiles b{display:block;font-size:16px}.tiles span{color:var(--mut);font-size:13px}
.pick{max-width:980px;margin:24px auto}.pick h3{font-size:13px;color:var(--mut);margin:0 0 6px}.campuses{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.campuses section{margin:0}.campuses h3{margin-top:12px}.events{display:flex;flex-direction:column;gap:6px}.events button{text-align:left;font-weight:600}.ev{display:flex;gap:6px}.ev button:first-child{flex:1}.newpatch label{display:block;margin-bottom:10px}.pick button.star{background:none;border:0;padding:0 6px;font-size:12px;font-weight:400;color:var(--mut)}.pick button.star[aria-pressed=true]{background:none;color:var(--acc)}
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
let adding=false;
const openPatch=e=>e.id===NOW?.id?go('Home'):PB.open(e.id).catch(x=>alert(x.message));
let excel;const loadExcel=()=>excel||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/exceljs.min.js';s.onload=()=>ok(window.ExcelJS);s.onerror=()=>{excel=null;no(new Error('Could not load the spreadsheet reader.'))};document.head.append(s)});
const newBoxes=()=>[[1,1],[33,9]].map(([start,ostart],i)=>({name:'SB-'+(i+1),src:'jacks',start,size:32,osrc:'mon',ostart,osize:8,edit:{},oedit:{}}));
function newPatchForm(){const status=el('p',{className:'note',role:'status'});
 const campus=el('select',{id:'npcampus',ariaLabel:'Campus',onchange:()=>venues()},...Object.keys(TREE).filter(c=>PB.canEditCampus(c)).map(c=>el('option',{value:c,textContent:c,selected:c===(NOW?.campus||'')})));
 const list=el('datalist',{id:'npvenues'}),venue=el('input',{id:'npvenue',placeholder:'Venue',ariaLabel:'Venue',value:NOW?.venue||''});venue.setAttribute('list','npvenues');
 const venues=()=>list.replaceChildren(...Object.keys(TREE[campus.value]||{}).map(v=>el('option',{value:v})));venues();
 const name=el('input',{id:'npname',placeholder:'Name, e.g. Christmas 2027',ariaLabel:'Patch name'});
 const from=el('select',{id:'npfrom',ariaLabel:'Start from',onchange:()=>swap()},...EVENTS.map(e=>el('option',{value:e.id,textContent:`Copy ${e.name} (${e.venue}, ${e.campus})`,selected:e.id===NOW?.id})),el('option',{value:'',textContent:'Import a spreadsheet (.xlsx)'}));
 const file=el('input',{type:'file',id:'npfile',accept:'.xlsx',ariaLabel:'Spreadsheet'}),acts=el('input',{type:'checkbox',id:'npacts'}),actsRow=el('label',{},acts,' Bring over special music acts (dates cleared)');
 const swap=()=>{file.hidden=!!from.value;actsRow.hidden=!from.value};swap();
 const make=el('button',{id:'npmake',textContent:'Create patch',onclick:async()=>{
  if(!venue.value.trim()||!name.value.trim()){status.textContent='Give it a venue and a name.';return}
  if(!from.value&&!file.files[0]){status.textContent='Choose a spreadsheet to import.';return}
  make.disabled=true;status.textContent='Creating…';
  try{const sheets=from.value?null:await PBWorkbook.read(await loadExcel(),await file.files[0].arrayBuffer());
   const id=`${campus.value} ${venue.value} ${name.value}`.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,60)+'-'+crypto.randomUUID().slice(0,4);
   await PB.create({p_id:id,p_campus:campus.value,p_venue:venue.value.trim(),p_name:name.value.trim(),p_from:from.value||null,p_sheets:sheets,p_boxes:from.value?null:newBoxes(),p_acts:acts.checked})}
  catch(e){status.textContent='Could not create it: '+e.message;make.disabled=false}}});
 return el('div',{className:'card newpatch'},el('h2',{},'New patch'),el('div',{className:'row'},campus,venue,list,name),el('div',{className:'row'},from,file),actsRow,el('div',{className:'row'},make),status)}
// the open patch as a spreadsheet, with each engineer's Waves patch on its own tab
async function exportBook(button){const label=button.textContent;button.disabled=true;button.textContent='Exporting…';
 try{refreshCells();const waves=patchIds().map(p=>({name:'Waves - '+patchName(p).replace(/ Patch$/,''),rows:[['Source','Console','Send','Return','Plugins','Notes'],
   ...rowsFor(p).map(r=>{const way=route(p,r);return[value(p,r,'name'),value(p,r,'console'),way.send.map(slotName).join(' + '),way.ret.map(slotName).join(' + '),value(p,r,'plugins'),value(p,r,'notes')]}).filter(x=>x.some(Boolean))]})).filter(x=>x.rows.length>1);
  const data=await PBWorkbook.write(await loadExcel(),SHEETDATA.filter(s=>s.rows.length),waves);
  const a=el('a',{href:URL.createObjectURL(new Blob([data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),download:`${NOW?.name||'Patch'} ${NOW?.venue||''}`.trim().replace(/[^A-Za-z0-9 ._-]+/g,' ')+'.xlsx'});
  document.body.append(a);a.click();a.remove();button.textContent=label}
 catch(e){button.textContent='Export failed: '+e.message}button.disabled=false}
function startView(v){v.append(el('div',{className:'pick'},el('p',{className:'note'},'Choose a campus, venue and event. ☆ makes a campus or venue your default on this device.'),
 window.PB&&el('div',{className:'row'},PB.isAdmin&&PB.canAdd&&el('button',{textContent:adding?'Cancel':'+ New patch',onclick:()=>{adding=!adding;render()}}),el('button',{textContent:'Settings',onclick:()=>go('Settings')})),adding&&newPatchForm(),
 el('div',{className:'campuses'},...first(Object.entries(TREE),usual.campus).map(([campus,venues])=>el('section',{className:'card'},el('h2',{},campus,star(campus)),
  ...first(Object.entries(venues),usual.campus===campus?usual.venue:null).map(([venue,events])=>el('div',{},el('h3',{},venue,star(campus,venue)),el('div',{className:'events'},...events.map(e=>typeof e==='string'?el('button',{onclick:()=>go('Home')},e):el('div',{className:'ev'},el('button',{textContent:e.name,onclick:()=>openPatch(e)}),
    window.PB?.isAdmin&&PB.canAdd&&PB.canEditCampus(e.campus)&&e.id!==NOW.id&&el('button',{className:'star',textContent:'Remove',ariaLabel:'Remove '+e.name,onclick:x=>{if(!x.target.dataset.sure){x.target.dataset.sure=1;x.target.textContent='Sure?';return}
     PB.hide(e.id).then(()=>location.reload()).catch(y=>alert(y.message))}}))),!events.length&&el('div',{className:'note'},'No patch added yet')))),
  !Object.keys(venues).length&&el('div',{className:'note'},'No patch added yet'))))))}
function homeView(v){
 const find=el('input',{type:'search',id:'q',placeholder:'Search a source, channel or port',ariaLabel:'Search patch',onkeydown:e=>{if(e.key==='Enter'&&find.value.trim()){q=find.value;go('Search')}}});
 const tiles=[['Sheets','The full patch, tab by tab'],['Devices','Consoles, devices and IO cages'],['Waves','Chains and inserts'],
  ['Stage Box Labels','Edit and export printable labels'],['Special Music','Each act’s patch and rehearsal time'],['Check These',openIssues().length?openIssues().length+' conflicts and gaps to confirm':'All clear']];
 const today=new Date();today.setHours(0,0,0,0);
 const year=+(NOW?.name.match(/20\d\d/)||[today.getFullYear()])[0],MONTHS=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
 const soon=acts.map(a=>{const m=(a.rehearsal||'').match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d+),?\s+(\d+)(?::(\d\d))?\s*([ap])/i);if(!m||a.done)return;
   return{a,at:new Date(year,MONTHS.indexOf(m[1].toLowerCase()),+m[2],+m[3]%12+(m[5].toLowerCase()==='p'?12:0),+m[4]||0)}}).filter(x=>x&&x.at>=today).sort((x,y)=>x.at-y.at);
 v.append(el('div',{className:'home'},el('div',{className:'row'},find,el('button',{id:'export',textContent:'Export spreadsheet',onclick:e=>exportBook(e.currentTarget)})),
  el('div',{className:'tiles'},...tiles.map(([n,d])=>el('button',{onclick:()=>go(n)},el('b',{},n),el('span',{},d)))),
  soon.length>0&&el('div',{className:'card'},el('h2',{},'Upcoming special music rehearsals'),
   el('table',{},...soon.map(({a})=>el('tr',{},el('td',{},el('button',{textContent:a.name,onclick:()=>{opened.add(a);day='';go('Special Music')}})),el('td',{},a.rehearsal)))))))}
$('brand').onclick=$('event').onclick=()=>nav('Start');
</script>
