// Sign-in, loading and live sync for the hosted version. No patch data lives in this file.
(()=>{
// which patch is open; the events table lists them all
const FIRST={id:'wdm-wc-christmas-2026',campus:'West Des Moines',venue:'Worship Center',name:'Christmas 2026'};
let EVENT=FIRST.id;
const stored=(box,key)=>{try{return box.getItem(key)}catch{return null}},store=(box,key,v)=>{try{box.setItem(key,v)}catch{}};
// the one picked in this tab, then the newest in your default venue or campus, then the last one opened
function pickEvent(list){let usual={};try{usual=JSON.parse(stored(localStorage,'patchbook:default'))||{}}catch{}
 const byId=id=>list.find(e=>e.id===id),newest=test=>[...list].reverse().find(test);
 return byId(stored(sessionStorage,'patchbook:event'))||byId(usual.event)||(usual.campus&&newest(e=>e.campus===usual.campus&&(!usual.venue||e.venue===usual.venue)))||byId(stored(localStorage,'patchbook:last'))||list.at(-1)||FIRST}
// light or dark, remembered on this device
const theme=()=>{try{return localStorage.getItem('patchbook:theme')||''}catch{return''}};
const applyTheme=t=>{if(t)document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme};applyTheme(theme());
const VIEWER='viewer@patchbook.local'; // the shared view-only login; its password is the code people type
const db=supabase.createClient(CONFIG.url,CONFIG.key);
const $=i=>document.getElementById(i);
const gate=$('gate'),msg=$('gatemsg'),state=$('state');
const copy=x=>JSON.parse(JSON.stringify(x));
const isObj=x=>x!==null&&typeof x==='object';

// ---- change tracking -------------------------------------------------------
// what differs between the last synced copy and the live object, as [{p:path,v:value}]
function diff(a,b,p=[],out=[]){
 if(!isObj(a)||!isObj(b)||Array.isArray(a)!==Array.isArray(b)||(Array.isArray(a)&&a.length!==b.length)){
  if(JSON.stringify(a)!==JSON.stringify(b))out.push(b===undefined?{p}:{p,v:copy(b)});return out}
 for(const k of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[k],b[k],[...p,k],out);
 return out}
function apply(obj,changes){for(const c of changes){let o=obj;for(const k of c.p.slice(0,-1))o=o?.[k];if(!o)continue;
 const k=c.p.at(-1);if('v' in c)o[k]=copy(c.v);else delete o[k]}}
// update in place so the inputs on screen keep pointing at the same objects
function assign(t,s){for(const k of Object.keys(t))if(!(k in s))delete t[k];
 for(const[k,v]of Object.entries(s)){if(isObj(v)&&isObj(t[k])&&Array.isArray(v)===Array.isArray(t[k])){assign(t[k],v);if(Array.isArray(v))t[k].length=v.length}else t[k]=copy(v)}}

const items=new Map(); // "kind/id" -> {kind,id,pos,obj,base,isNew,gone,busy}
const list=kind=>kind==='act'?acts:kind==='box'?boxes:kind==='ok'?oks:kind==='wave'?waveItems:cells;
function track(row){const it={kind:row.kind,id:row.id,pos:row.pos,obj:copy(row.value),base:copy(row.value),isNew:false,gone:false,busy:false};
 items.set(it.kind+'/'+it.id,it);return it}
const pending=it=>it.isNew||it.gone||diff(it.base,it.obj).length>0;
function scan(){ // notice acts, boxes and cell edits added or removed by the page
 for(const kind of['act','box','cell','ok','wave']){const now=list(kind);
  for(const obj of now)if(![...items.values()].some(i=>i.obj===obj)){
   const id=obj.key||crypto.randomUUID(); /* one row per cell, allowed check or Waves entry */
   items.set(kind+'/'+id,{kind,id,pos:Date.now(),obj,base:{},isNew:true,gone:false,busy:false})}
  for(const it of items.values())if(it.kind===kind&&!it.deleted&&!now.includes(it.obj))it.gone=true}}

let timer,failed=false;
function status(){const n=[...items.values()].some(i=>!i.deleted&&(i.busy||pending(i)));
 state.textContent=window.PB.viewOnly?'View only':failed?'Not saved — retrying':n?'Saving…':'Saved'}
function changed(){if(window.PB.viewOnly)return;scan();status();clearTimeout(timer);timer=setTimeout(flush,500)}
async function flush(){
 let again=false;failed=false;
 for(const it of items.values()){
  if(it.deleted||!pending(it))continue;
  if(it.busy){again=true;continue}
  it.busy=true;status();
  const where={event:EVENT,kind:it.kind,id:it.id};
  const sent=copy(it.obj);let res;
  try{
   if(it.gone){res=it.isNew?{}:await db.from('items').update({deleted:true}).match(where);if(!res.error)it.deleted=true}
   else if(it.isNew){res=await db.from('items').insert({...where,pos:it.pos,value:sent});if(!res.error){it.isNew=false;it.base=sent}}
   else{res=await db.rpc('change_item',{p_event:EVENT,p_kind:it.kind,p_id:it.id,p_changes:diff(it.base,sent)});if(!res.error)it.base=sent}
  }catch(e){res={error:e}}
  it.busy=false;
  // someone else saved this cell first: take their row, then save ours on top of it
  if(res.error?.code==='23505'){it.isNew=false;again=true;await pull(it.kind,it.id);continue}
  if(res.error){failed=true;console.warn(res.error)}else if(!it.deleted){if(pending(it))again=true;await pull(it.kind,it.id)}
 }
 status();if(failed||again){clearTimeout(timer);timer=setTimeout(flush,failed?5000:200)}}

// ---- changes from other people --------------------------------------------
function merge(row){const key=row.kind+'/'+row.id;let it=items.get(key);
 if(row.deleted){if(it&&!it.deleted){it.deleted=true;const l=list(it.kind),i=l.indexOf(it.obj);if(i>=0){l.splice(i,1);return true}}return false}
 if(!it){it=track(row);const l=list(it.kind);let i=l.findIndex(o=>[...items.values()].find(x=>x.obj===o)?.pos>row.pos);l.splice(i<0?l.length:i,0,it.obj);return true}
 if(it.busy||it.gone||it.deleted||!diff(it.base,row.value).length)return false;
 const mine=diff(it.base,it.obj);it.base=copy(row.value);assign(it.obj,row.value);apply(it.obj,mine);return true}
let stale=false;
const typing=()=>$('view').contains(document.activeElement)&&document.activeElement.matches('input:not([type=checkbox]),textarea,select,[contenteditable]');
function redraw(){if(typing()){stale=true;return}stale=false;
 // keep the sheet where it was scrolled to
 const a=$('sheet'),x=a?.scrollLeft,y=a?.scrollTop;render();const b=$('sheet');if(a&&b){b.scrollLeft=x;b.scrollTop=y}}
document.addEventListener('focusout',()=>setTimeout(()=>{if(stale&&!typing())redraw()},100));
async function pull(kind,id){const{data,error}=await db.from('items').select('*').match({event:EVENT,kind,id});
 if(!error&&data[0]&&merge(data[0]))redraw()}
async function pullAll(){const{data,error}=await db.from('items').select('*').eq('event',EVENT).order('pos');
 if(!error&&data.map(merge).some(Boolean))redraw()}

// ---- loading ---------------------------------------------------------------
let rows=[];
window.PB={changed,start(kind){return rows.filter(r=>r.kind===kind&&!r.deleted).map(r=>track(r).obj)}};
const must=r=>{if(r.error)throw new Error(r.error.message);return r.data};
// each patch is loaded fresh, so switching reloads the page once everything is saved
window.PB.open=async id=>{clearTimeout(timer);await flush();if(failed)throw new Error('Your last change has not saved yet. Try again in a moment.');
 store(sessionStorage,'patchbook:event',id);store(sessionStorage,'patchbook:go','1');store(localStorage,'patchbook:last',id);location.reload()};
window.PB.create=async a=>{must(await db.rpc('create_event',a));await window.PB.open(a.p_id)};
window.PB.hide=async id=>{must(await db.from('events').update({hidden:true}).match({id}));window.PB.events=window.PB.events.filter(e=>e.id!==id)};
window.PB.history=async()=>{const history=must(await db.from('history').select('*').eq('event',EVENT).order('n',{ascending:false}).limit(500));
 const items=must(await db.from('items').select('*').eq('event',EVENT).order('pos'));
 return{history,items,names:must(await db.rpc('member_names'))}};
// show files live in private storage; the files table says what each one is
const bucket=()=>db.storage.from('showfiles');
window.PB.files={
 async list(){return must(await db.from('files').select('*').eq('event',EVENT).order('uploaded_at',{ascending:false}))},
 async upload(file,note){const path=`${EVENT}/${Date.now()}-${file.name.replace(/[^A-Za-z0-9._-]+/g,'_')}`;
  must(await bucket().upload(path,file));
  must(await db.from('files').insert({path,event:EVENT,name:file.name,note,size:file.size}))},
 async download(f){location.assign(must(await bucket().createSignedUrl(f.path,60,{download:f.name})).signedUrl)},
 async remove(f){must(await bucket().remove([f.path]));must(await db.from('files').delete().match({path:f.path}))}};
function show(html){gate.hidden=false;for(const id of['signin','importer','signout'])$(id).hidden=id!==html;$('viewform').hidden=html!=='signin'}
async function load(){
 const{data:{session}}=await db.auth.getSession();
 if(!session){show('signin');return}
 msg.textContent='Loading…';
 const me=await db.from('members').select('*').eq('email',session.user.email.toLowerCase());
 if(me.error){msg.textContent='Could not reach the database: '+me.error.message;return}
 if(!me.data.length){msg.textContent=session.user.email+' is not on the member list. Ask your admin to add it.';show('signout');return}
 const m=me.data[0],roles='campuses' in m; // false until roles.sql has been run
 window.PB.viewer=!!m.view_only;window.PB.isAdmin=!m.view_only&&!!m.is_admin;window.PB.canMake=window.PB.isAdmin||!m.view_only&&!!m.campuses?.length;window.PB.canAssign=roles;
 window.PB.canEditCampus=campus=>!m.view_only&&(!roles||!!m.is_admin||m.campuses.includes(campus));
 // your default follows your account
 const usual=session.user.user_metadata?.usual;if(usual&&!m.view_only)store(localStorage,'patchbook:default',JSON.stringify(usual));
 window.PB.account=account(session.user,m);whoAmI(m.username||session.user.email);
 const events=await db.from('events').select('*').order('created_at');
 window.PB.canAdd=!events.error; // false until events.sql has been run
 window.PB.events=events.error?[FIRST]:events.data.filter(e=>!e.hidden);
 window.PB.event=pickEvent(window.PB.events);EVENT=window.PB.event.id;
 window.PB.viewOnly=!window.PB.canEditCampus(window.PB.event.campus);
 const patch=await db.from('patch').select('key,value').eq('event',EVENT);
 const got=await db.from('items').select('*').eq('event',EVENT).order('pos');
 if(patch.error||got.error){msg.textContent='Could not load: '+(patch.error||got.error).message;show('signout');return}
 const P=Object.fromEntries(patch.data.map(r=>[r.key,r.value]));
 if(!['data','sheets','labels','issues'].every(k=>k in P)){
  msg.textContent=window.PB.isAdmin?'No patch loaded yet. Choose your patchbook-seed.json file.':'No patch loaded yet. Ask your admin to import it.';
  show(window.PB.isAdmin?'importer':'signout');return}
 rows=got.data;start(P)}
function start(P){
 for(const k of['data','sheets','labels','issues'])$(k).textContent=JSON.stringify(P[k]);
 $('music').textContent='[]';
 const s=document.createElement('script');s.textContent=$('app').textContent;document.body.append(s);
 gate.hidden=true;msg.textContent='';$('account').hidden=false;$('sidefoot').append($('account'));status();
 db.channel('items').on('postgres_changes',{event:'*',schema:'public',table:'items',filter:'event=eq.'+EVENT},p=>{if(p.new?.id&&merge(p.new))redraw()})
  .subscribe(s=>{if(s==='SUBSCRIBED')pullAll()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)pullAll()});
 setInterval(()=>{if(!document.hidden)pullAll()},60000);
 window.addEventListener('beforeunload',e=>{if([...items.values()].some(i=>!i.deleted&&pending(i)))e.preventDefault()})}

async function importSeed(file){
 try{msg.textContent='Importing…';const seed=JSON.parse(await file.text());
  const patch=['data','sheets','labels','issues'].map(key=>{if(!seed[key])throw new Error('not a Patchbook seed file');return{event:EVENT,key,value:seed[key]}});
  const items=[...seed.acts.map((value,i)=>({event:EVENT,kind:'act',id:'act'+i,pos:i,value})),...seed.boxes.map((value,i)=>({event:EVENT,kind:'box',id:'box'+i,pos:i,value}))];
  let r=await db.from('items').upsert(items,{onConflict:'event,kind,id',ignoreDuplicates:true});if(r.error)throw r.error;
  r=await db.from('patch').upsert(patch,{onConflict:'event,key'});if(r.error)throw r.error;
  await load()}catch(e){msg.textContent='Import failed: '+e.message}}

$('signin').onsubmit=async e=>{e.preventDefault();msg.textContent='Signing in…';
 let email=$('email').value.trim();const password=$('password').value;
 // no @ means a username: the database gives back its email only if the password is right
 if(!email.includes('@')){const r=await db.rpc('login_email',{p_name:email,p_password:password});
  if(r.error||!r.data){msg.textContent=r.error?r.error.message:'That username and password did not work. You can also sign in with your email.';return}
  email=r.data}
 const{error}=await db.auth.signInWithPassword({email,password});
 if(error)msg.textContent=error.message;else{$('password').value='';load()}};
$('viewform').onsubmit=async e=>{e.preventDefault();msg.textContent='Opening…';
 const{error}=await db.auth.signInWithPassword({email:VIEWER,password:$('viewcode').value.trim()});
 if(error)msg.textContent=error.message==='Invalid login credentials'?'That view-only code did not work.':error.message;else{$('viewcode').value='';load()}};
$('seed').onchange=e=>e.target.files[0]&&importSeed(e.target.files[0]);
const signOut=async scope=>{await db.auth.signOut({scope});if(scope==='global')store(sessionStorage,'patchbook:event','');location.reload()};
$('signout').onclick=$('out').onclick=()=>signOut('local');
const whoAmI=name=>$('who').textContent=window.PB.viewer?'Shared view-only login':'Signed in as '+name;
function account(user,m){return{email:user.email.toLowerCase(),username:m.username||'',campuses:m.campuses||[],get theme(){return theme()},
 setTheme(t){store(localStorage,'patchbook:theme',t);applyTheme(t)},
 async setUsername(name){const{error}=await db.rpc('set_username',{p_name:name});if(error)throw new Error(error.code==='23505'?'That username is taken':error.message);this.username=name.trim().toLowerCase();whoAmI(this.username||user.email)},
 async setEmail(email){must(await db.auth.updateUser({email},{emailRedirectTo:location.origin+location.pathname}))},
 async setPassword(current,next){const r=await db.auth.signInWithPassword({email:user.email,password:current});if(r.error)throw new Error('Your current password is not right.');must(await db.auth.updateUser({password:next}))},
 async saveDefault(usual){store(localStorage,'patchbook:default',JSON.stringify(usual));if(!m.view_only)must(await db.auth.updateUser({data:{usual}}))},
 signOut}}
window.PB.members={async list(){return must(await db.rpc('list_members'))},async save(a){must(await db.rpc('save_member',a))},async remove(email){must(await db.rpc('remove_member',{p_email:email}))}};
load();
})();