<style>
.home{max-width:980px;margin:0 auto}.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:18px}
.tiles button{text-align:left;padding:14px;border-radius:10px}.tiles b{display:block;font-size:16px}.tiles span{color:var(--mut);font-size:13px}
header h1{cursor:pointer}.start #tabs,.start header div{display:none}
.pick{max-width:980px;margin:24px auto}.pick h3{font-size:13px;color:var(--mut);margin:0 0 6px}.campuses{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}.campuses section{margin:0}.campuses h3{margin-top:12px}.events{display:flex;flex-direction:column;gap:6px}.events button{text-align:left;font-weight:600}
</style>
<script>
const go=n=>{tab=n;render()};
// add campuses, venues and events here as their patch is loaded
const TREE={'West Des Moines':{'Worship Center':['Christmas 2026'],Chapel:[],Bridge:[],'The Well':[]},Ankeny:{},Waukee:{},'Hope+Elim':{},Grimes:{},'Iowa City':{},Ames:{}};
function startView(v){v.append(el('div',{className:'pick'},el('p',{className:'note'},'Choose a campus, venue and event.'),
 el('div',{className:'campuses'},...Object.entries(TREE).map(([campus,venues])=>el('section',{className:'card'},el('h2',{},campus),
  ...Object.entries(venues).map(([venue,events])=>el('div',{},el('h3',{},venue),el('div',{className:'events'},...events.map(n=>el('button',{onclick:()=>go('Home')},n)),!events.length&&el('div',{className:'note'},'No patch added yet')))),
  !Object.keys(venues).length&&el('div',{className:'note'},'No patch added yet'))))))}
function homeView(v){
 const find=el('input',{type:'search',id:'q',placeholder:'Search a source, channel or port',ariaLabel:'Search patch',onkeydown:e=>{if(e.key==='Enter'&&find.value.trim()){q=find.value;go('Search')}}});
 const tiles=[['Sheets','The full patch, tab by tab'],['Consoles','Inputs and outputs for each console'],['Waves','Chains and inserts'],
  ['Stage Box Labels','Edit and export printable labels'],['Special Music','Each act’s patch and rehearsal time'],['Check These',ISSUES.length+' conflicts and gaps to confirm']];
 const today=new Date();today.setHours(0,0,0,0);
 const soon=acts.map(a=>{const m=(a.rehearsal||'').match(/Dec (\d+),?\s+(\d+)(?::(\d\d))?\s*([ap])/i);if(!m||a.done)return;
   return{a,at:new Date(2026,11,+m[1],+m[2]%12+(m[4].toLowerCase()==='p'?12:0),+m[3]||0)}}).filter(x=>x&&x.at>=today).sort((x,y)=>x.at-y.at);
 v.append(el('div',{className:'home'},el('div',{className:'row'},find),
  el('div',{className:'tiles'},...tiles.map(([n,d])=>el('button',{onclick:()=>go(n)},el('b',{},n),el('span',{},d)))),
  soon.length>0&&el('div',{className:'card'},el('h2',{},'Upcoming special music rehearsals'),
   el('table',{},...soon.map(({a})=>el('tr',{},el('td',{},el('button',{textContent:a.name,onclick:()=>{opened.add(a);day='';go('Special Music')}})),el('td',{},a.rehearsal)))))))}
document.querySelector('header h1').onclick=()=>go('Start');
document.querySelector('header div').prepend(el('button',{textContent:'← All events',onclick:()=>go('Start')}));
</script>
