import {activeClock} from './active-time.mjs';
// Gentle, storage-free pacing invitations. These are tuning defaults, not
// literacy or prayer standards; no timer ever controls quest completion.
export const READING_WORDS_PER_SECOND=5;
export const PRAYER_REMINDER_MS=10000;
const READING_SCREENS=['bible','think','prayer'];
export function readingWordCount(screen,day){
 const blocks=screen==='bible'?day.reading.blocks.filter(b=>b.kind==='verse'):
  screen==='think'?day.explanation.filter(b=>b.kind!=='heading'):[];
 // Count only the exact projected/assigned words, including Word Help text
 // once. No verse labels, omitted sections, headings, or attribution.
 return blocks.reduce((count,b)=>count+(b.text.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’\-][\p{L}\p{M}\p{N}]+)*/gu)?.length??0),0);
}
export function pacingThreshold(screen,words=0){
 if(screen==='prayer')return PRAYER_REMINDER_MS;
 if(screen!=='bible'&&screen!=='think')return null;
 return Math.min(45000,Math.max(5000,words*1000/READING_WORDS_PER_SECOND));
}
export function pacingEligible({guided,screen,progress,reviewing=false}){
 return !!(guided&&!reviewing&&READING_SCREENS.includes(screen)&&progress?.started&&!progress.pending&&progress.screen===screen);
}

// A visit's monotonic active time survives view-only redraws. Multiple
// independent pause reasons exclude time once, without a running timer.
export function createPacingVisit(threshold,options={}){
 const clock=activeClock(options);let reminded=false;
 return {
  get elapsedMs(){return clock.elapsedMs},
  setPaused:clock.setPaused,
  takeReminder(){
   if(clock.inactive||reminded||clock.elapsedMs>=threshold)return false;
   reminded=true;return true;
  },
  destroy:clock.destroy
 };
}

// The actual text always occupies its final layout and remains readable
// to assistive technology. Whitespace stays in ordinary text nodes.
export function renderBiteWords(node,text,{animate=true}={}){
 const doc=node.ownerDocument,parts=text.split(/(\s+)/u).filter(Boolean),count=parts.filter(p=>!/^[\s]+$/u.test(p)).length;
 const step=Math.min(55,900/Math.max(1,count-1));let index=0;
 node.replaceChildren(...parts.map(part=>{
  if(/^\s+$/u.test(part))return doc.createTextNode(part);
  const word=doc.createElement('span');word.className='bite-word';word.textContent=part;
  word.style.setProperty('--bite-delay',Math.round(index++*step)+'ms');return word;
 }));
 node.classList.toggle('bite-animating',animate&&count>0);return node;
}
