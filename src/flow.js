<style>
.flows{max-width:1200px}.flows>.card{margin-bottom:14px}.flows h2{margin:0 0 4px}
.flows label{display:block;font-size:12px;color:var(--mut)}.flows label input,.flows label select,.flows label textarea{display:block;width:100%;font:inherit;font-size:13px;padding:4px 6px}
.flows label textarea{color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:8px;resize:vertical}
.board{overflow:auto;border:1px solid var(--line);border-radius:8px;background:var(--bg);margin:10px 0;max-height:75vh}
.board.editing{background-image:radial-gradient(var(--line) 1px,transparent 1px);background-size:20px 20px}
.stage{position:relative}.stage svg{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.stage svg path{fill:none;stroke:var(--mut);stroke-width:2}.stage svg path.dashed{stroke-dasharray:7 5}.stage svg path.on{stroke:var(--acc);stroke-width:3}
.stage svg marker path{fill:var(--mut);stroke:none}
.node{position:absolute;width:190px;padding:8px 10px;border-radius:8px;background:var(--card);border:1px solid var(--line);border-left:5px solid var(--hue,var(--mut));overflow-wrap:anywhere;user-select:none}
.node small{display:block;color:var(--mut);font-size:12px}.node b{display:block;font-size:14px}.node .chip{display:inline-block;margin:4px 0 0;font-size:12px;line-height:1.3;padding:1px 6px}
.node .more{font-size:12px;color:var(--mut);white-space:pre-wrap;margin-top:4px}
.node.note{border:1px dashed var(--warn);background:var(--wbg);white-space:pre-wrap;font-size:13px}
.editing .node{cursor:move;touch-action:none}.editing.linking .node{cursor:crosshair}.node.on{outline:2px solid var(--acc);outline-offset:2px}
.wire{position:absolute;transform:translate(-50%,-50%);font-size:12px;line-height:1.3;padding:1px 7px;border-radius:6px;background:var(--bg);color:var(--acc);border:1px solid var(--line);white-space:nowrap;margin:0}
button.wire{cursor:pointer}.wire.on{border-color:var(--acc);outline:1px solid var(--acc)}
.pick-panel{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;border:1px solid var(--acc);border-radius:8px;padding:10px;margin-bottom:10px}
.pick-panel .wide{grid-column:1/-1}.pick-panel .row{margin:0}
</style>
<datalist id="desks"><option value="FOH"><option value="Broadcast"><option value="Monitors"><option value="Waves"><option value="Stage box"></datalist>
<script>
// Signal flow: diagrams of boxes, lines and notes, saved with the patch under "meta|flow|id".
// Boxes and lines are kept by id so two people can work on one diagram without overwriting each other.
const flows=()=>waveItems.filter(x=>x.key.startsWith('meta|flow|')).sort((a,b)=>(a.n||0)-(b.n||0));
const liveFlows=()=>flows().filter(f=>!f.removed);
const editingFlows=new Set();
let picked=null,linking=null; // the box or line being edited, and the line being drawn
const uid=p=>p+Math.random().toString(36).slice(2,8);
const HUES={foh:'#35b8c4',broadcast:'#a47cf0',bcast:'#a47cf0',monitors:'#e39a3b',mon:'#e39a3b',waves:'#4f8ff0','stage box':'#5cb878'};
// a chain entered as a list of steps becomes a column of boxes joined by lines
function fromSteps(steps){const nodes={},links={};
 (steps||[]).filter(s=>s.desk||s.channel||s.waves||s.out).forEach((s,i,all)=>{
  nodes['s'+i]={x:80,y:30+i*150,type:'box',desk:s.desk||'',title:s.channel||'',waves:s.waves||'',text:''};
  if(s.out&&i<all.length-1)links['l'+i]={from:'s'+i,to:'s'+(i+1),label:s.out,dashed:false};
  else if(s.out){nodes.end={x:80,y:30+(i+1)*150,type:'box',desk:'',title:s.out,waves:'',text:''};links.end={from:'s'+i,to:'end',label:'',dashed:false}}});
 return{nodes,links}}
const parts=f=>f.nodes?{nodes:f.nodes,links:f.links||{}}:fromSteps(f.steps);
function convert(f){if(!f.nodes){Object.assign(f,fromSteps(f.steps));delete f.steps;window.PB?.changed()}}
// where the line from the middle of one box towards a point leaves that box
function edge(c,towards,w,h){const dx=towards.x-c.x,dy=towards.y-c.y;if(!dx&&!dy)return c;
 const t=Math.min(dx?(w/2+4)/Math.abs(dx):Infinity,dy?(h/2+4)/Math.abs(dy):Infinity,1);return{x:c.x+dx*t,y:c.y+dy*t}}
function drawBoard(f){const board=document.querySelector(`.board[data-key="${f.key}"]`);if(!board)return;
 const edit=board.classList.contains('editing'),{nodes,links}=parts(f),stage=board.firstChild;
 const on=(kind,id)=>edit&&picked?.key===f.key&&picked.kind===kind&&picked.id===id;
 const made={};
 stage.replaceChildren();
 for(const[id,n]of Object.entries(nodes)){const note=n.type==='note';
  const d=el('div',{className:`node${note?' note':''}${on('node',id)||linking?.key===f.key&&linking.from===id?' on':''}`,style:`left:${n.x}px;top:${n.y}px`},
   ...note?[n.text||'Empty note']:[n.desk&&el('small',{},n.desk),el('b',{},n.title||'Unnamed'),n.waves&&el('span',{className:'chip'},`Waves: ${n.waves}`),n.text&&el('div',{className:'more'},n.text)].filter(Boolean));
  const hue=HUES[(n.desk||'').trim().toLowerCase()];if(!note&&hue)d.style.setProperty('--hue',hue);
  if(edit){d.tabIndex=0;d.setAttribute('role','button');d.onpointerdown=e=>grab(e,f,id);
   d.onkeydown=e=>{const step={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
    if(e.key==='Enter'){e.preventDefault();tapNode(f,id)}else if(step){e.preventDefault();n.x=Math.max(0,n.x+step[0]);n.y=Math.max(0,n.y+step[1]);window.PB?.changed();drawBoard(f);stage.querySelector(`[data-id="${id}"]`)?.focus()}}}
  d.dataset.id=id;stage.append(d);made[id]=d}
 const box=id=>{const d=made[id],n=nodes[id];return{w:d.offsetWidth,h:d.offsetHeight,c:{x:n.x+d.offsetWidth/2,y:n.y+d.offsetHeight/2}}};
 const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg'),tip='tip-'+f.key.slice(10);
 svg.innerHTML=`<defs><marker id="${tip}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>`;
 stage.prepend(svg);
 const wires=Object.entries(links).filter(([,l])=>made[l.from]&&made[l.to]);
 let width=0,height=0;
 for(const[id,l]of wires){const a=box(l.from),b=box(l.to);
  // a send and its return between the same two boxes bow apart so both can be read
  const same=wires.filter(([,o])=>[o.from,o.to].sort().join()===[l.from,l.to].sort().join()),at=same.findIndex(([x])=>x===id);
  const[p,q]=[l.from,l.to].sort().map(x=>box(x).c),len=Math.hypot(q.x-p.x,q.y-p.y)||1,bow=(at-(same.length-1)/2)*(Math.abs(q.y-p.y)>Math.abs(q.x-p.x)?150:70);
  const mid={x:(a.c.x+b.c.x)/2-(q.y-p.y)/len*bow,y:(a.c.y+b.c.y)/2+(q.x-p.x)/len*bow};
  const s=edge(a.c,mid,a.w,a.h),t=edge(b.c,mid,b.w,b.h);
  const path=document.createElementNS(NS,'path');path.setAttribute('d',`M${s.x} ${s.y} Q${mid.x} ${mid.y} ${t.x} ${t.y}`);
  path.setAttribute('marker-end',`url(#${tip})`);path.setAttribute('class',`${l.dashed?'dashed':''}${on('link',id)?' on':''}`);svg.append(path);
  const x=(s.x+2*mid.x+t.x)/4,y=(s.y+2*mid.y+t.y)/4;
  if(edit||l.label){const tag=el(edit?'button':'div',{className:`wire${on('link',id)?' on':''}`,style:`left:${x}px;top:${y}px`},l.label||'＋ label');
   if(edit){tag.type='button';tag.onclick=()=>{picked={key:f.key,kind:'link',id};linking=null;render()}}
   stage.append(tag);width=Math.max(width,x+tag.offsetWidth/2);height=Math.max(height,y+tag.offsetHeight/2)}}
 for(const id of Object.keys(made)){const b=box(id);width=Math.max(width,nodes[id].x+b.w);height=Math.max(height,nodes[id].y+b.h)}
 stage.style.width=(edit?Math.max(width+240,800):width+30)+'px';stage.style.height=(edit?Math.max(height+160,460):Math.max(height+30,80))+'px';
 svg.setAttribute('width',1);svg.setAttribute('height',1)}
// a click on a box picks it, or finishes the line being drawn
function tapNode(f,id){
 if(linking?.key===f.key){
  if(!linking.from)linking.from=id;
  else if(linking.from!==id){const l=uid('l');f.links??={};f.links[l]={from:linking.from,to:id,label:'',dashed:false};linking=null;picked={key:f.key,kind:'link',id:l};window.PB?.changed()}}
 else picked={key:f.key,kind:'node',id};
 render()}
// drag a box; a press that doesn't move is a click
function grab(e,f,id){if(e.button)return;e.preventDefault();
 const x0=e.clientX,y0=e.clientY,n=f.nodes[id],from={x:n.x,y:n.y};let moved=false;
 const move=m=>{const dx=m.clientX-x0,dy=m.clientY-y0;if(!moved&&Math.hypot(dx,dy)<5||linking)return;moved=true;
  const node=f.nodes[id];if(!node)return;node.x=Math.max(0,Math.round((from.x+dx)/10)*10);node.y=Math.max(0,Math.round((from.y+dy)/10)*10);drawBoard(f)};
 const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
  if(moved){picked={key:f.key,kind:'node',id};window.PB?.changed();render()}else tapNode(f,id)};
 addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
// put a new box where it can be seen and isn't on top of another
function addNode(f,type){const board=document.querySelector(`.board[data-key="${f.key}"]`);
 let x=Math.round((board?.scrollLeft||0)/10)*10+40,y=Math.round((board?.scrollTop||0)/10)*10+30;
 const taken=()=>Object.values(f.nodes).some(n=>Math.abs(n.x-x)<200&&Math.abs(n.y-y)<90);
 while(taken())y+=130;
 const id=uid('n');f.nodes[id]=type==='note'?{x,y,type,text:''}:{x,y,type,desk:'',title:'',waves:'',text:''};
 picked={key:f.key,kind:'node',id};linking=null;window.PB?.changed();render();
 document.querySelector('.pick-panel input,.pick-panel textarea')?.focus({preventScroll:true})}
function pickPanel(f){if(picked?.key!==f.key)return null;
 const thing=(picked.kind==='node'?f.nodes:f.links)?.[picked.id];if(!thing)return null;
 const keep=()=>{window.PB?.changed();drawBoard(f)};
 const field=(k,label,hint,list)=>{const i=el('input',{value:thing[k]||'',placeholder:hint,oninput:()=>{thing[k]=i.value;keep()}});if(list)i.setAttribute('list',list);return el('label',{},label,i)};
 const area=(k,label,hint)=>{const i=el('textarea',{rows:2,value:thing[k]||'',placeholder:hint,oninput:()=>{thing[k]=i.value;keep()}});return el('label',{className:'wide'},label,i)};
 const remove=()=>{if(picked.kind==='node'){for(const[id,l]of Object.entries(f.links||{}))if(l.from===picked.id||l.to===picked.id)delete f.links[id];delete f.nodes[picked.id]}else delete f.links[picked.id];picked=null;window.PB?.changed();render()};
 const name=id=>{const n=f.nodes[id];return n?.type==='note'?'note':n?.title||'Unnamed'};
 const fields=picked.kind==='link'?[el('div',{className:'wide note'},`Line from ${name(thing.from)} to ${name(thing.to)}`),field('label','Label on the line','e.g. MADI A7-31/32'),
   el('label',{},'Line style',el('select',{onchange:e=>{thing.dashed=e.target.value==='1';keep()}},el('option',{value:'',textContent:'Solid',selected:!thing.dashed}),el('option',{value:'1',textContent:'Dashed',selected:!!thing.dashed})))]
  :thing.type==='note'?[area('text','Note','Explain what is happening here')]
  :[field('title','Name','e.g. BCAST Mastering'),field('desk','Desk','FOH, Broadcast…','desks'),field('waves','Waves insert','optional'),area('text','Extra detail','optional')];
 return el('div',{className:'pick-panel'},...fields,el('div',{className:'row wide'},
  picked.kind==='link'&&el('button',{textContent:'Reverse direction',onclick:()=>{[thing.from,thing.to]=[thing.to,thing.from];window.PB?.changed();render()}}),
  el('button',{textContent:picked.kind==='link'?'Delete line':thing.type==='note'?'Delete note':'Delete box',onclick:remove}),
  el('button',{textContent:'Close',onclick:()=>{picked=null;render()}})))}
function flowView(v){const ro=!!window.PB?.viewOnly,keep=()=>window.PB?.changed();
 const gone=flows().filter(f=>f.removed);
 if(!ro)v.append(el('div',{className:'row'},el('button',{id:'addflow',textContent:'+ Add diagram',onclick:()=>{const id=uid('f');
   wput(`meta|flow|${id}`,{name:'',note:'',n:Date.now(),removed:false,nodes:{},links:{}});editingFlows.add(`meta|flow|${id}`);render();jump('.flows>.card',liveFlows().length-1)}}),
  gone.length>0&&el('select',{ariaLabel:'Bring back a removed diagram',onchange:e=>{wget(e.target.value).removed=false;keep();render()}},
   el('option',{value:'',textContent:`Restore removed (${gone.length})`}),...gone.map(f=>el('option',{value:f.key,textContent:f.name||'Unnamed diagram'})))));
 const card=f=>{const edit=!ro&&editingFlows.has(f.key);
  const field=(k,label,hint)=>{const i=el('input',{value:f[k]||'',placeholder:hint,oninput:()=>{f[k]=i.value;keep()}});return el('label',{},label,i)};
  const toggle=!ro&&el('button',{textContent:edit?'✓ Done':'Edit diagram',onclick:()=>{if(edit)editingFlows.delete(f.key);else{convert(f);editingFlows.add(f.key)}picked=linking=null;render()}});
  const board=el('div',{className:`board${edit?' editing':''}${edit&&linking?.key===f.key?' linking':''}`},el('div',{className:'stage'}));board.dataset.key=f.key;
  if(!edit)return el('div',{className:'card'},el('h2',{},f.name||'Unnamed diagram'),f.note&&el('div',{className:'note'},f.note),
   Object.keys(parts(f).nodes).length?board:el('p',{className:'note'},'Nothing drawn yet.'),toggle&&el('div',{},toggle));
  const drawing=linking?.key===f.key;
  return el('div',{className:'card'},field('name','Diagram name','e.g. Broadcast mastering'),field('note','Notes','optional'),
   el('div',{className:'row',style:'margin-top:10px'},el('button',{textContent:'+ Box',onclick:()=>addNode(f,'box')}),el('button',{textContent:'+ Note',onclick:()=>addNode(f,'note')}),
    el('button',{textContent:'Draw line',ariaPressed:String(drawing),onclick:()=>{linking=drawing?null:{key:f.key,from:null};picked=null;render()}}),toggle,
    el('span',{className:'note'},drawing?(linking.from?'Now click the box it goes to.':'Click the box the line starts from.'):'Drag to move. Click a box or a line label to edit it.')),
   board,pickPanel(f),
   el('div',{},el('button',{textContent:'Remove diagram',onclick:e=>{if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent='Click again to remove';return}f.removed=true;editingFlows.delete(f.key);picked=linking=null;keep();render()}})))};
 const list=liveFlows();
 // keep each diagram where it was scrolled to
 v.append(el('div',{className:'flows'},...list.length?list.map(card):[el('p',{className:'note'},ro?'No diagrams yet.':'No diagrams yet. Add one to draw out a signal path, like drums to broadcast.')]));
 for(const f of list){const b=v.querySelector(`.board[data-key="${f.key}"]`);if(!b)continue;drawBoard(f);const s=flowScroll.get(f.key);if(s){b.scrollLeft=s[0];b.scrollTop=s[1]}b.onscroll=()=>flowScroll.set(f.key,[b.scrollLeft,b.scrollTop])}}
const flowScroll=new Map();
</script>