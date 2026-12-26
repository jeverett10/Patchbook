<style>
.home{max-width:980px;margin:0 auto}.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:18px}
.tiles button{text-align:left;padding:14px;border-radius:10px}.tiles b{display:block;font-size:16px}.tiles span{color:var(--mut);font-size:13px}
.pick{max-width:980px;margin:24px auto}.pick h3{font-size:13px;color:var(--mut);margin:0 0 6px}.campuses{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.campuses section{margin:0}.campuses h3{margin-top:12px}.events{display:flex;flex-direction:column;gap:6px}.events button{text-align:left;font-weight:600}.pick button.star{background:none;border:0;padding:0 6px;font-size:12px;font-weight:400;color:var(--mut)}.pick button.star[aria-pressed=true]{background:none;color:var(--acc)}
</style>
<script>
const go=n=>{tab=n;render()};
// add campuses, venues and events here as their patch is loaded
const TREE={'West Des Moines':{'Worship Center':['Christmas 2026'],Chapel:[],Bridge:[],'The Well':[]},Ankeny:{},Waukee:{},'Hope+Elim':{},Grimes:{},'Iowa City':{},Ames:{}};
// the default campus or venue is remembered on this device
const HOMEKEY='patchbook:default';let usual={};try{usual=JSON.parse(localStorage.getItem(HOMEKEY))||{}}catch{}
function setUsual(campus,venue){const same=usual.campus===campus&&usual.venue===venue;usual=same?{}:{campus,venue};try{localStorage.setItem(HOMEKEY,JSON.stringify(usual))}catch{}render()}
function star(campus,venue){const on=usual.campus===campus&&usual.venue===venue;
 return el('button',{className:'star',textContent:on?'★ Default':'☆',title:on?'Stop using as default':'Make default',ariaLabel:`${on?'Default':'Make default'}: ${venue||campus}`,ariaPressed:String(on),onclick:()=>setUsual(campus,venue)})}
const first=(list,name)=>list.sort((a,b)=>(b[0]===name)-(a[0]===name));
// a default venue with patch in it opens straight to that event
if(TREE[usual.campus]?.[usual.venue]?.length)tab='Home';
function startView(v){v.append(el('div',{className:'pick'},el('p',{className:'note'},'Choose a campus, venue and event. ☆ makes a campus or venue your default on this device.'),
 el('div',{className:'campuses'},...first(Object.entries(TREE),usual.campus).map(([campus,venues])=>el('section',{className:'card'},el('h2',{},campus,star(campus)),
  ...first(Object.entries(venues),usual.campus===campus?usual.venue:null).map(([venue,events])=>el('div',{},el('h3',{},venue,star(campus,venue)),el('div',{className:'events'},...events.map(n=>el('button',{onclick:()=>go('Home')},n)),!events.length&&el('div',{className:'note'},'No patch added yet')))),
  !Object.keys(venues).length&&el('div',{className:'note'},'No patch added yet'))))))}
function homeView(v){
 const find=el('input',{type:'search',id:'q',placeholder:'Search a source, channel or port',ariaLabel:'Search patch',onkeydown:e=>{if(e.key==='Enter'&&find.value.trim()){q=find.value;go('Search')}}});
 const tiles=[['Sheets','The full patch, tab by tab'],['Devices','Consoles, devices and IO cages'],['Waves','Chains and inserts'],
  ['Stage Box Labels','Edit and export printable labels'],['Special Music','Each act’s patch and rehearsal time'],['Check These',openIssues().length?openIssues().length+' conflicts and gaps to confirm':'All clear']];
 const today=new Date();today.setHours(0,0,0,0);
 const soon=acts.map(a=>{const m=(a.rehearsal||'').match(/Dec (\d+),?\s+(\d+)(?::(\d\d))?\s*([ap])/i);if(!m||a.done)return;
   return{a,at:new Date(2026,11,+m[1],+m[2]%12+(m[4].toLowerCase()==='p'?12:0),+m[3]||0)}}).filter(x=>x&&x.at>=today).sort((x,y)=>x.at-y.at);
 v.append(el('div',{className:'home'},el('div',{className:'row'},find),
  el('div',{className:'tiles'},...tiles.map(([n,d])=>el('button',{onclick:()=>go(n)},el('b',{},n),el('span',{},d)))),
  soon.length>0&&el('div',{className:'card'},el('h2',{},'Upcoming special music rehearsals'),
   el('table',{},...soon.map(({a})=>el('tr',{},el('td',{},el('button',{textContent:a.name,onclick:()=>{opened.add(a);day='';go('Special Music')}})),el('td',{},a.rehearsal)))))))}
$('brand').onclick=$('event').onclick=()=>nav('Start');
</script>
