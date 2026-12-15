import {el,button} from '../ui-shell.mjs';
import {TRAIL_DOTS,normalizedPoint} from './coordinates.mjs';
import {mapScene,createProgressMap} from './progress-map.mjs';
// Drafts live only in developer memory, with explicit export; never write journey state.
export const newTrailDraft=()=>JSON.parse(JSON.stringify(TRAIL_DOTS));
export function createTrailDesigner({root,variant,day,draft}){
 const group=el('div','trail-designer'),tools=el('div','trail-designer-tools'),output=el('textarea','trail-coordinates-output');
 output.readOnly=true;output.setAttribute('aria-label','Exported normalized coordinates');output.hidden=true;
 let view=null,disposed=false;
 function draw(){
  view?.destroy?.();view?.scene.remove();
  const m=mapScene(variant,draft[variant]);m.markers.forEach((_,i)=>m.marker(i,i<day-1));
  m.dots.forEach((dots,i)=>dots.forEach(d=>{d.hidden=i!==day-1;d.classList.add('designer-dot')}));
  m.scene.classList.add('designer-scene');m.scene.addEventListener('click',event=>{
   if(disposed)return;const p=normalizedPoint(event.clientX,event.clientY,m.scene.getBoundingClientRect());if(p){draft[variant][day-1].push(p);draw()}
  });group.prepend(m.scene);view=m;
  output.value=JSON.stringify(draft[variant],null,2);
 }
 const addLabel=el('p','designer-hint','Tap the path to add dots in travel order.');
 tools.append(button('Undo',()=>{draft[variant][day-1].pop();draw()}),button('Clear segment',()=>{draft[variant][day-1]=[];draw()}),
 button('Reset segment',()=>{draft[variant][day-1]=JSON.parse(JSON.stringify(TRAIL_DOTS[variant][day-1]));draw()}),
 button('Preview',()=>{view?.destroy?.();view?.scene.remove();view=createProgressMap({variant,previous:day-1,reached:day,animate:true,segments:draft[variant]});group.prepend(view.scene);view.start()}),
 button('Export',async()=>{output.hidden=false;output.value=JSON.stringify(draft[variant],null,2);output.focus();output.select();try{await navigator.clipboard.writeText(output.value)}catch{/* selectable fallback */}}),
 button('Edit',draw));
 group.append(addLabel,tools,output);root.append(group);draw();
 return {destroy(){disposed=true;view?.destroy?.();group.remove()},setPaused(reason,value){view?.setPaused?.(reason,value)}};
}
