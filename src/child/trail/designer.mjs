import {el,button} from '../ui-shell.mjs';
import {TRAILS} from '../layout.mjs';
import {TRAIL_DOTS,normalizedPoint,validDot} from './coordinates.mjs';
import {mapScene,createProgressMap} from './progress-map.mjs';

// Drafts and undo stacks live only in developer memory, never in journey storage.
const copy=value=>JSON.parse(JSON.stringify(value));
const histories=new WeakMap();
export const newTrailDraft=()=>Object.fromEntries(Object.keys(TRAILS).map(variant=>[variant,{
 points:copy(TRAILS[variant].points),segments:copy(TRAIL_DOTS[variant])
}]));
export function trailDraftEditor(draft,variant,day){
 const data=draft[variant],segment=day-1;
 if(!histories.has(draft))histories.set(draft,new Map());
 const historiesBySegment=histories.get(draft),key=variant+':'+day;
 if(!historiesBySegment.has(key))historiesBySegment.set(key,[]);
 const history=historiesBySegment.get(key);
 const snapshot=()=>copy({point:data.points[segment],dots:data.segments[segment]});
 function restore({point,dots}){data.points[segment]=point;data.segments[segment]=dots}
 function change(fn){
  const before=snapshot();fn();
  if(JSON.stringify(before)===JSON.stringify(snapshot()))return false;
  history.push(before);return true;
 }
 const point=(mode,index)=>mode==='checkpoint'?data.points[segment]:data.segments[segment][index];
 return {data,point,
  move(mode,index,p){if(!validDot(p)||!point(mode,index))return false;return change(()=>{
   const next=p.map(n=>Math.round(n*1000)/1000);
   if(mode==='checkpoint')data.points[segment]=next;else data.segments[segment][index]=next;
  })},
  add(p){return validDot(p)&&change(()=>data.segments[segment].push(p.map(n=>Math.round(n*1000)/1000)))},
  delete(index){return !!point('dots',index)&&change(()=>data.segments[segment].splice(index,1))},
  clear(){return change(()=>data.segments[segment]=[])},
  reset(){return change(()=>restore({point:copy(TRAILS[variant].points[segment]),dots:copy(TRAIL_DOTS[variant][segment])}))},
  undo(){if(!history.length)return false;restore(history.pop());return true},
  canUndo:()=>history.length>0,
  export:()=>JSON.stringify({variant,points:data.points,segments:data.segments},null,2)
 };
}
const clamp=n=>Math.max(0,Math.min(1,n));
export function createTrailDesigner({root,variant,day,draft}){
 const group=el('div','trail-designer'),tools=el('div','trail-designer-tools'),output=el('textarea','trail-coordinates-output');
 output.readOnly=true;output.setAttribute('aria-label','Exported normalized coordinates');output.hidden=true;
 const editor=trailDraftEditor(draft,variant,day),segment=day-1,reasons=new Set();
 if(document.hidden)reasons.add('hidden');
 let view=null,disposed=false,previewing=false,mode='dots',selected=0,drag=null;
 const hint=el('p','designer-hint'),status=el('p','designer-hint');
 status.setAttribute('role','status');
 const modes=el('select'),selection=el('select');
 function label(text,control){const l=el('label','designer-field',text+' ');l.append(control);return l}
 function option(value,text){const o=el('option','',text);o.value=value;return o}
 modes.append(option('dots','Dots'),option('checkpoint','Checkpoint'));
 const x=el('input'),y=el('input');
 for(const input of [x,y]){input.type='number';input.min='0';input.max='1';input.step='.001';input.inputMode='decimal'}
 const fields=el('div','trail-designer-tools');
 fields.append(label('Mode',modes),label('Selected',selection),label('X',x),label('Y',y));
 const undo=button('Undo',()=>{editor.undo();draw()}),del=button('Delete dot',()=>{editor.delete(selected);draw()}),
 clear=button('Clear dots',()=>{editor.clear();draw()}),reset=button('Reset segment',()=>{editor.reset();draw()}),
 preview=button('Preview',showPreview),edit=button('Edit',draw);
 const arrows=[['←',-.001,0,'Nudge left'],['↑',0,-.001,'Nudge up'],['↓',0,.001,'Nudge down'],['→',.001,0,'Nudge right']].map(([text,dx,dy,name])=>{
  const b=button(text,()=>nudge(dx,dy));b.setAttribute('aria-label',name);return b
 });
 function current(){return editor.point(mode,selected)}
 function refreshControls(){
  const count=editor.data.segments[segment].length;
  selected=mode==='checkpoint'?0:Math.max(0,Math.min(selected,count-1));
  selection.replaceChildren(...(mode==='checkpoint'?[option(0,day===6?'Chest':'Day '+day)]:Array.from({length:count},(_,i)=>option(i,'Dot '+(i+1)))));
  selection.value=String(selected);selection.disabled=previewing||mode==='checkpoint'||!count;
  const p=current();x.value=p?p[0].toFixed(3):'';y.value=p?p[1].toFixed(3):'';
  for(const c of [x,y,...arrows])c.disabled=previewing||!p;
  modes.disabled=previewing;undo.disabled=previewing||!editor.canUndo();del.disabled=previewing||mode!=='dots'||!p;clear.disabled=previewing||!count;reset.disabled=previewing;preview.disabled=previewing;edit.disabled=!previewing;
  hint.textContent=previewing?'Previewing the selected segment. Choose Edit to return.':mode==='dots'?'Tap blank path to append a dot. Drag an existing dot to reposition it.':'Tap the new location or drag the selected checkpoint.';
 }
 function teardown(){drag=null;view?.destroy?.();view?.scene.remove()}
 function location(e,scene,clamped=false){
  const r=scene.getBoundingClientRect();
  return normalizedPoint(clamped?Math.max(r.left,Math.min(r.left+r.width,e.clientX)):e.clientX,clamped?Math.max(r.top,Math.min(r.top+r.height,e.clientY)):e.clientY,r);
 }
 function markSelection(){
  if(!view?.markers)return;
  view.markers.forEach((m,i)=>m.classList.toggle('designer-selected',mode==='checkpoint'&&i===segment));
  view.dots[segment].forEach((dot,i)=>dot.classList.toggle('designer-selected',mode==='dots'&&i===selected));
 }
 function draw(){
  if(disposed)return;teardown();previewing=false;
  const m=mapScene(variant,editor.data.segments,editor.data.points);view=m;
  m.markers.forEach((node,i)=>{m.marker(i,i<segment);if(i===segment&&mode==='checkpoint')node.dataset.editIndex='0'});
  m.dots.forEach((dots,i)=>dots.forEach((dot,j)=>{
   dot.hidden=i!==segment;dot.classList.add('designer-dot');
   if(i===segment){dot.textContent=String(j+1);if(mode==='dots')dot.dataset.editIndex=String(j)}
  }));
  m.scene.classList.add('designer-scene');m.scene.dataset.mode=mode;
  m.scene.addEventListener('pointerdown',e=>{
   if(disposed||drag||e.button!==0||!e.isPrimary)return;
   const node=e.target.closest('[data-edit-index]'),p=location(e,m.scene);
   if(!p)return;
   if(node){selected=Number(node.dataset.editIndex);refreshControls();markSelection()}
   drag={id:e.pointerId,node,startX:e.clientX,startY:e.clientY,point:current(),moved:false};
   m.scene.setPointerCapture(e.pointerId);e.preventDefault();
  });
  m.scene.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>3)drag.moved=true;
   if(!drag.moved||!drag.node)return;
   const r=m.scene.getBoundingClientRect(),p=drag.point.map((n,i)=>Math.round(clamp(n+(i===0?(e.clientX-drag.startX)/r.width:(e.clientY-drag.startY)/r.height))*1000)/1000);
   drag.next=p;drag.node.style.left=p[0]*100+'%';drag.node.style.top=p[1]*100+'%';x.value=p[0].toFixed(3);y.value=p[1].toFixed(3);
  });
  m.scene.addEventListener('pointerup',e=>{
   if(drag?.id!==e.pointerId)return;
   const d=drag;drag=null;
   if(d.node){if(d.next)editor.move(mode,selected,d.next)}
   else if(!d.moved){const p=location(e,m.scene,true);if(p){if(mode==='checkpoint')editor.move(mode,0,p);else if(editor.add(p))selected=editor.data.segments[segment].length-1}}
   draw();
  });
  function cancel(e){if(drag?.id===e.pointerId){drag=null;draw()}}
  m.scene.addEventListener('pointercancel',cancel);m.scene.addEventListener('lostpointercapture',cancel);
  group.prepend(m.scene);refreshControls();markSelection();output.value=editor.export();status.textContent='';
 }
 function showPreview(){
  teardown();previewing=true;
  view=createProgressMap({variant,previous:segment,reached:day,animate:true,segments:editor.data.segments,points:editor.data.points});
  group.prepend(view.scene);for(const reason of reasons)view.setPaused(reason,true);view.start();refreshControls();group.scrollTop=0;
 }
 function nudge(dx,dy){const p=current();if(!p||previewing)return;editor.move(mode,selected,[clamp(p[0]+dx),clamp(p[1]+dy)]);draw()}
 function numeric(){
  if(!x.value.trim()||!y.value.trim()||!validDot([Number(x.value),Number(y.value)])){refreshControls();status.textContent='Enter X and Y between 0 and 1.';return}
  editor.move(mode,selected,[Number(x.value),Number(y.value)]);draw();
 }
 x.addEventListener('change',numeric);y.addEventListener('change',numeric);
 modes.addEventListener('change',()=>{mode=modes.value;selected=0;draw()});
 selection.addEventListener('change',()=>{selected=Number(selection.value);refreshControls();markSelection()});
 group.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA'||previewing||!current())return;
  const delta={ArrowLeft:[-.001,0],ArrowRight:[.001,0],ArrowUp:[0,-.001],ArrowDown:[0,.001]}[e.key];
  if(delta){e.preventDefault();nudge(...delta)}
 });
 tools.append(...arrows,undo,del,clear,reset,preview,edit,button('Export',async()=>{
  output.hidden=false;output.value=editor.export();output.focus();output.select();
  try{await navigator.clipboard.writeText(output.value);if(!disposed)status.textContent='Coordinates copied.'}catch{if(!disposed)status.textContent='Select and copy the JSON below.'}
 }));
 group.append(hint,fields,tools,status,output);root.append(group);draw();
 return {destroy(){disposed=true;teardown();group.remove()},setPaused(reason,value){if(value)reasons.add(reason);else reasons.delete(reason);view?.setPaused?.(reason,value)}};
}
