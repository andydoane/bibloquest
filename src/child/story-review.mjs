import {el,button,img,icon} from './ui-shell.mjs';
import {GEM_POSITIONS,GEM_WIDTH,gemAsset,validGems} from './reading-gems.mjs';
import {COLORS,devotionalPalette} from './layout.mjs';
import {renderReading} from '../scripture/reading.mjs';
import {renderExplanation} from '../curriculum/explanation.mjs';

// Reading and explanation use the same approved renderer in both the daily
// quest and completed-story review. The returned bodies have no progress action.
export function renderChildScripture(container,blocks,{palette=devotionalPalette(),...options}={}){
 container.style.setProperty('--scripture-verse-number-color',palette.verseInk);
 renderReading(container,blocks,{...options,inlineWordHelps:true,publisherItalics:false});
}
// All child passage consumers use the same group boundaries. The heading
// factory selects a banner for reading pages or a compact label for dialogs.
export function renderChildPassage(container,passage,{heading,...options}={}){
 const groups=passage.groups??[{reference:passage.reference,start:0,end:passage.blocks.length}];
 groups.forEach((group,i)=>{
  const section=el('section','scripture-passage-group'),reading=el('div','scripture-passage-text');
  if(heading)section.append(heading(group.reference,i));
  renderChildScripture(reading,passage.blocks.slice(group.start,group.end),options);
  section.append(reading);container.append(section);
 });
}
export function scriptureBody(ui,day,onWordHelp,palette=devotionalPalette()){
 const body=el('article','reading-body scripture-reading');
 renderChildPassage(body,day.reading,{wordHelps:day.wordHelps,onWordHelp,palette,heading:(reference,i)=>ui.banner(reference,palette.accent,palette.ink,{level:i===0?1:2})});
 body.append(el('p','translation','Berean Standard Bible (BSB)'));
 return body;
}
export function explanationBody(day){
 const body=el('article','reading-body');renderExplanation(body,day.explanation);return body;
}

export function readingNavigation(day,total=6){
 if(!Number.isInteger(total)||total<1||!Number.isInteger(day)||day<1||day>total)return null;
 return {previous:day>1?day-1:null,next:day<total?day+1:null,label:'Day '+day+' of '+total};
}

// Owner's SVG lays a story image of width 117.21768 under a frame of
// width 156.45474. Preserve the frame PNG's 1000×1010 aspect ratio;
// gem overlays occupy their exact supplied settings.
export const STORY_FRAME=Object.freeze({aspect:1000/1010,storyWidth:117.21768/156.45474});
export function framedStory(story,collected=[]){
 const frame=el('div','framed-story');frame.style.aspectRatio=String(STORY_FRAME.aspect);
 frame.style.setProperty('--framed-art-width',(STORY_FRAME.storyWidth*100)+'%');
 frame.append(img('stories/'+story.id+'.png','framed-story-image',story.title),img('ui/story-frame.png','framed-story-ring'));
 const gems=validGems(collected)?collected:[];
 frame.setAttribute('role','img');frame.setAttribute('aria-label',story.title+' — '+gems.length+' of 12 reading gems collected');
 for(const slot of gems){
  const [x,y]=GEM_POSITIONS[slot-1],gem=img(gemAsset(slot),'framed-story-gem');
  gem.style.left=x+'%';gem.style.top=y+'%';gem.style.width=(GEM_WIDTH*100)+'%';
  frame.append(gem);
 }
 return frame;
}
// Share the story frame and actual gem slots with the title and review.
export function dailyCompletionBody(ui,story,day,collected,{onExit}){
 const center=el('div','story-center');
 const check=ui.svg('ui/checkmark.svg',{circle:COLORS.charcoal,checkmark:COLORS.offWhite},'daily-completion-check');
 const result=el('div','daily-completion-result');
 result.append(check,el('h1','story-title daily-completion-title','Day '+day+' Complete!'));
 center.append(framedStory(story,collected),result,button('See You Tomorrow',onExit));
 
 return {center,check};
}
export function storyInfoBody(ui,story,onSelect,collected=[],palette=devotionalPalette(story.id)){
 const body=el('article','story-info-body');
 const heading=el('div','story-info-title');
 heading.append(el('h2','',story.title),el('p','story-info-reference',story.storyReference));
 const readings=el('section','story-info-readings');
 const grid=el('div','story-reading-grid');
 for(const {day} of story.days){
  const control=button(String(day),()=>onSelect(day),'story-reading-day');
  control.setAttribute('aria-label','Read Day '+day);grid.append(control);
 }
 readings.append(ui.banner('Readings',palette.accent,palette.ink,{level:2}),el('p','story-info-prompt','Tap a day to read it again.'),grid);
 body.append(framedStory(story,collected),heading,readings);return body;
}
export function storyReadingBody(ui,day,total,{onSelect,onExit,onWordHelp,palette=devotionalPalette()}){
 const nav=readingNavigation(day.day,total);
 if(!nav)throw Error('Invalid story reading day');
 const page=el('div','story-review-page');
 const scripture=el('section','story-review-scripture');
 scripture.append(scriptureBody(ui,day,onWordHelp,palette));
 const thought=el('section','story-review-think');
 thought.append(icon('think','story-review-think-icon'),ui.banner('Think About It',palette.accent,palette.ink,{level:2}),explanationBody(day));
 const actions=el('div','story-review-actions'),arrows=el('div','story-review-navigation');
 function arrow(target,next=false){
  if(target===null){const placeholder=el('span','story-review-arrow-placeholder');placeholder.setAttribute('aria-hidden','true');return placeholder}
  const control=button('',()=>onSelect(target),'nav-btn story-review-arrow'+(next?' next':''));
  control.setAttribute('aria-label',(next?'Next':'Previous')+' reading, Day '+target);
  control.append(img('ui/back.svg','nav-art'));
  return control;
 }
 arrows.append(arrow(nav.previous),el('span','story-review-day-label',nav.label),arrow(nav.next,true));
 actions.append(arrows,button('Exit Story',onExit,'pill light story-review-exit'));
 page.append(scripture,thought,actions);return page;
}
