import {el,button,img,icon} from './ui-shell.mjs';
import {COLORS,pathTextColor} from './layout.mjs';
import {STORY_PATHS,storyById,pathForStory,runtimeStory,storyStatus,storySummary,stepPath,swipeDirection} from './story-catalog.mjs';

// The charcoal header stays visually constant on all catalog screens.
export function catalogHeader(ui){
 const header=el('header','catalog-header');
 header.append(ui.pattern(COLORS.charcoal),ui.nav({right:'size',center:ui.mark(COLORS.charcoal)}));return header;
}
export function storyPortrait(story,cls=''){
 const frame=el('div','catalog-portrait '+cls);frame.append(img('stories/story-image-background.svg','catalog-portrait-frame'));
 if(story.artwork)frame.append(img(story.artwork,'catalog-portrait-art',story.title));
 else{
  const empty=el('div','catalog-portrait-placeholder');empty.append(icon('bible','catalog-placeholder-icon'));frame.append(empty);
 }
 return frame;
}
export function pathView(ui,path,{onPath,onOpen}){
 const content=el('section','catalog-path-content');
 content.style.setProperty('--path-ink',pathTextColor(path));
 const title=ui.banner(path.title,COLORS.charcoal,COLORS.offWhite);
 const card=button('',()=>onOpen(path.id),'catalog-path-cover');
 card.setAttribute('aria-label','Explore '+path.title);
 function placeholder(){
  const art=el('div','catalog-cover-placeholder');art.append(icon('bible','catalog-cover-icon'),el('span','catalog-cover-note','Cover coming soon'));card.append(art);
 }
 if(path.cover){
  const art=img(path.cover,'catalog-cover-art');
  art.addEventListener('error',()=>{art.remove();placeholder()},{once:true});
  card.append(art);
 }else placeholder();
 const arrows=el('div','catalog-path-arrows');
 for(const [delta,label] of [[-1,'Previous Story Path'],[1,'Next Story Path']]){
  const control=button('',()=>onPath(stepPath(path.id,delta),delta),'nav-btn catalog-path-arrow'+(delta>0?' next':''));
  control.setAttribute('aria-label',label);control.append(img('ui/back.svg','nav-art'));arrows.append(control);
 }
 const desc=el('p','catalog-path-description',path.description);
 const label=el('p','catalog-path-position',(STORY_PATHS.findIndex(p=>p.id===path.id)+1)+' of '+STORY_PATHS.length);
 content.append(title,card,arrows,desc,label);
 // Pointer scrolling remains native vertically. A horizontal swipe changes
 // one path without accidentally activating the cover under the finger.
 let start=null,suppressClick=false;
 content.addEventListener('pointerdown',event=>{suppressClick=false;if(event.isPrimary&&event.button===0)start={x:event.clientX,y:event.clientY,id:event.pointerId}});
 content.addEventListener('pointercancel',()=>{start=null});
 content.addEventListener('pointerup',event=>{
  if(!start||start.id!==event.pointerId)return;
  const delta=swipeDirection(event.clientX-start.x,event.clientY-start.y);start=null;
  if(delta){suppressClick=true;onPath(stepPath(path.id,delta),delta)}
 });
 content.addEventListener('click',event=>{if(suppressClick){event.stopImmediatePropagation();event.preventDefault();suppressClick=false}},true);
 content.addEventListener('keydown',event=>{
  const delta=event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0;
  if(delta){event.preventDefault();onPath(stepPath(path.id,delta),delta)}
 });
 return content;
}
// Keep the header outside this clipped viewport. The single translating track
// contains two full-width, independently themed pages, so their edges stay joined.
export function createPathCarousel(ui,initialPath,{onPath,onOpen,keyboard=()=>false,reducedMotion=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false}){
 const node=el('div','catalog-path-viewport'),track=el('div','catalog-path-track');
 let current,animation=null,disposed=false;
 function page(path){
  const panel=el('div','catalog-path-page');
  panel.style.setProperty('--theme',path.color);
  panel.append(pathView(ui,path,{
   onPath:(id,delta)=>{if(panel===current)move(id,delta)},
   onOpen:id=>{if(!disposed&&!animation&&panel===current)onOpen(id)}
  }));
  return panel;
 }
 function release(panel){ui.releaseBanners(panel);panel.remove()}
 function move(id,delta){
  if(disposed||animation)return;
  const path=STORY_PATHS.find(p=>p.id===id);if(!path)return;
  const outgoing=current,incoming=page(path),restoreFocus=keyboard()&&node.contains(document.activeElement);
  current=incoming;
  if(delta>0)track.append(incoming);else track.prepend(incoming);
  onPath(id);ui.fit();
  function settle(){
   release(outgoing);track.inert=false;
   if(restoreFocus&&keyboard()&&node.isConnected&&(document.activeElement===document.body||node.contains(document.activeElement))){
    incoming.querySelector('.catalog-path-arrow'+(delta>0?'.next':':not(.next)'))?.focus({preventScroll:true});
   }
  }
  if(reducedMotion()||typeof track.animate!=='function'){settle();return}
  track.inert=true;
  const positions=delta>0?['0%','-100%']:['-100%','0%'];
  const motion=track.animate(positions.map(x=>({transform:`translateX(${x})`})),{duration:350,easing:'ease-in-out',fill:'both'});
  animation=motion;
  const finish=()=>{
   if(disposed||animation!==motion)return;
   animation=null;
   motion.cancel();settle();
  };
  motion.onfinish=finish;motion.oncancel=finish;
 }
 current=page(initialPath);track.append(current);node.append(track);
 return {node,destroy(){
  if(disposed)return;disposed=true;
  const motion=animation;animation=null;
  if(motion){motion.onfinish=null;motion.oncancel=null;motion.cancel()}
  for(const panel of Array.from(track.children))release(panel);
  node.remove();
 }};
}
export function storyListView(ui,path,{lesson,progress,lessons,stories,activeStoryId,onSelect,onScroll}){
 const content=el('section','catalog-list-scroll');
 content.setAttribute('aria-label',path.title+' stories');content.tabIndex=0;
 const title=ui.banner(path.title,COLORS.charcoal,COLORS.offWhite);
 const grid=el('div','catalog-story-grid');
 for(const [index,id] of path.storyIds.entries()){
  const storyNumber='Story '+(index+1);
  const current=lessons?lessons[id]:lesson,p=stories?stories[id]:progress;
  const story=runtimeStory(id,current),status=storyStatus(story,current,p);
  const tile=button('',()=>onSelect(id),'catalog-story-tile');
  tile.dataset.storyId=id;
  const label=el('div','catalog-story-label');label.append(el('span','catalog-story-code',storyNumber.toUpperCase()),el('span','catalog-story-name',story.title));
  const secondary=({'completed':'Completed','available':'Available','coming-soon':'Coming Soon'})[status];
  const progressLabel=status==='available'&&p?.storyId===id&&(p.started||p.completedDates.length)?(id===activeStoryId?'Continue':'Resume')+' · Day '+Math.min(6,p.completedDates.length+1):null;
  if(secondary)label.append(el('span','catalog-story-state',secondary));
  if(progressLabel)label.append(el('span','catalog-story-state',progressLabel));
  tile.setAttribute('aria-label',storyNumber+' '+story.title+(secondary?', '+secondary:''));
  const portrait=storyPortrait(story);
  if(status==='completed')portrait.append(ui.svg('ui/checkmark.svg',{circle:COLORS.green},'catalog-complete-check'));
  tile.append(portrait,label);grid.append(tile);
 }
 content.append(title,grid);
 content.addEventListener('scroll',()=>onScroll(content.scrollTop),{passive:true});
 return content;
}
export function summaryDialog(ui,story,lesson,color){
 const summary=storySummary(story,lesson);
 return ui.dialog('Summary',el('p','help-copy',summary??'A summary will be available when this story is ready.'),{color,ink:pathTextColor(pathForStory(story.id))});
}
export function storyDetailView(ui,story,{lesson,progress,color,onBegin}){
 const content=el('section','catalog-detail-scroll');
 const status=storyStatus(story,lesson,progress);
 const action=button(status==='coming-soon'?'Coming Soon':status==='completed'?'View Treasure':progress?.started||progress?.completedDates.length?'Resume Story':'Begin Story',()=>{if(status!=='coming-soon')onBegin()},'pill catalog-detail-action');
 action.disabled=status==='coming-soon';
 content.append(storyPortrait(runtimeStory(story.id,lesson),'catalog-detail-portrait'),el('h1','catalog-detail-title',story.title));
 if(status!=='coming-soon'&&lesson.storyReference)content.append(el('p','catalog-detail-reference',lesson.storyReference));
 content.append(button('Summary',()=>summaryDialog(ui,story,lesson,color),'pill light catalog-detail-summary'),action);
 return content;
}
