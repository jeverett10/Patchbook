// The Settings page: your account, where the app opens, light or dark, and (for Admins) people.
let settingsBox;
function settingsView(v){if(settingsBox){v.append(settingsBox);return}
 const A=window.PB.account,campuses=Object.keys(TREE);
 const card=(title,...kids)=>el('div',{className:'card settings'},el('h2',{},title),...kids);
 const field=(label,props)=>el('input',{ariaLabel:label,placeholder:label,...props});
 // one form with a button, saying how it went
 const form=(button,inputs,run)=>{const status=el('p',{className:'note',role:'status'}),b=el('button',{textContent:button});
  return el('form',{onsubmit:async e=>{e.preventDefault();b.disabled=true;status.textContent='Saving…';try{status.textContent=await run()||'Saved'}catch(x){status.textContent=x.message}b.disabled=false}},el('div',{className:'row'},...inputs,b),status)};
 const boxes=[];
 if(!PB.viewer){
  const uname=field('Username',{id:'set-uname',value:A.username,pattern:'[A-Za-z0-9._\\-]{3,30}',title:'3 to 30 letters, numbers, dots, dashes or underscores',autocapitalize:'none'});
  const mail=field('New email',{id:'set-email',type:'email',required:true});
  const old=field('Current password',{id:'set-old',type:'password',autocomplete:'current-password',required:true}),
   pw=field('New password',{id:'set-new',type:'password',autocomplete:'new-password',minLength:8,required:true}),
   again=field('New password again',{id:'set-again',type:'password',autocomplete:'new-password',required:true});
  const mine=PB.isAdmin?'Admin: you can edit every campus.':A.campuses.length?`Campus user: you can edit ${A.campuses.join(', ')}.`:'You can view patches but not edit them yet. Ask an Admin for your campus.';
  boxes.push(card('Your account',el('p',{},`Signed in as ${A.email}`),el('p',{className:'note'},mine),
   el('h3',{},'Username'),form('Save username',[uname],()=>A.setUsername(uname.value)),
   el('h3',{},'Email'),form('Change email',[mail],async()=>{await A.setEmail(mail.value.trim());return'Check your email for the confirmation link. Nothing changes until you open it.'}),
   el('h3',{},'Password'),form('Change password',[old,pw,again],async()=>{if(pw.value!==again.value)throw new Error('The new passwords do not match.');await A.setPassword(old.value,pw.value);old.value=pw.value=again.value='';return'Password changed'})))}
 // where the app opens
 const pick=(label,id)=>el('select',{id,ariaLabel:label});
 const campus=pick('Default campus','set-campus'),venue=pick('Default venue','set-venue'),patch=pick('Default patch','set-patch');
 const fill=(sel,first,list,now)=>sel.replaceChildren(el('option',{value:'',textContent:first}),...list.map(([val,t])=>el('option',{value:val,textContent:t,selected:val===now})));
 const venues=()=>{fill(venue,'Any venue',Object.keys(TREE[campus.value]||{}).map(x=>[x,x]),usual.campus===campus.value?usual.venue:'');patches()};
 const patches=()=>fill(patch,'Newest patch',EVENTS.filter(e=>e.campus===campus.value&&e.venue===venue.value).map(e=>[e.id,e.name]),usual.event);
 fill(campus,'No default',campuses.map(x=>[x,x]),usual.campus);venues();campus.onchange=venues;venue.onchange=patches;
 boxes.push(card('Open to',el('p',{className:'note'},PB.viewer?'Remembered on this device.':'Follows your account to any device.'),
  form('Save default',[campus,venue,patch],async()=>{usual=campus.value?{campus:campus.value,venue:venue.value||undefined,event:patch.value||undefined}:{};await A.saveDefault(usual)})));
 const theme=pick('Theme','set-theme');fill(theme,'Match this device',[['light','Light'],['dark','Dark']],A.theme);theme.onchange=()=>A.setTheme(theme.value);
 boxes.push(card('Appearance',el('p',{className:'note'},'Remembered on this device.'),theme));
 boxes.push(card('Sign out',el('div',{className:'row'},el('button',{id:'set-out',textContent:'Sign out',onclick:()=>A.signOut('local')}),
  !PB.viewer&&el('button',{textContent:'Sign out on every device',onclick:()=>A.signOut('global')}))));
 if(PB.isAdmin&&PB.canAssign)boxes.push(peopleCard(card,field,campuses));
 settingsBox=el('div',{},...boxes);v.append(settingsBox)}
function peopleCard(card,field,campuses){const list=el('div'),status=el('p',{className:'note',role:'status'});
 const check=(label,on)=>{const box=el('input',{type:'checkbox',checked:on});return[box,el('label',{},box,' '+label)]};
 const person=m=>{const isNew=!m.email,mail=isNew?field('Email of the new person',{id:'set-person',type:'email'}):el('b',{},m.email+(m.username?` (${m.username})`:''));
  const places=campuses.map(c=>[c,...check(c,m.campuses.includes(c))]);
  const now=m.view_only?'view':m.is_admin?'admin':'campus';
  const role=el('select',{ariaLabel:'Role'},...[['campus','Campus user'],['admin','Admin'],['view','View only']].map(([value,textContent])=>el('option',{value,textContent,selected:value===now})));
  // only a campus user needs campuses ticked
  const ticks=el('div',{className:'checks',hidden:now!=='campus'},...places.map(x=>x[2]));role.onchange=()=>ticks.hidden=role.value!=='campus';
  const run=fn=>fn().then(()=>{status.textContent='Saved';return load()}).catch(e=>status.textContent=e.message);
  return el('details',{className:'person',open:isNew},el('summary',{},isNew?'+ Add a person':m.email+(m.is_admin?' · Admin':m.view_only?' · view only':m.campuses.length?' · '+m.campuses.join(', '):' · no campus')),
   isNew?mail:null,el('div',{className:'checks'},role),ticks,
   el('div',{className:'row'},el('button',{textContent:'Save person',onclick:()=>run(()=>PB.members.save({p_email:isNew?mail.value:m.email,p_campuses:places.filter(x=>x[1].checked).map(x=>x[0]),p_admin:role.value==='admin',p_view:role.value==='view'}))}),
    !isNew&&m.email!==PB.account.email&&el('button',{textContent:'Remove access',onclick:e=>{if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent='Sure?';return}run(()=>PB.members.remove(m.email))}})))};
 const load=()=>PB.members.list().then(all=>{const fresh=person({campuses:[],email:''});fresh.open=false;list.replaceChildren(...all.map(person),fresh)}).catch(e=>status.textContent=e.message);
 load();
 return card('People',el('p',{className:'note'},'A new person also needs a login: Supabase > Authentication > Users > Add user, with the same email.'),list,status)}
