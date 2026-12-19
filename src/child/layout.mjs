import {pathForStory} from './story-catalog.mjs';
export const COLORS=Object.freeze({red:'#ff5a51',orange:'#ffa351',yellow:'#ffc751',green:'#a7cb6f',blue:'#40b9c5',purple:'#7f66c6',charcoal:'#333333',offWhite:'#f2f2f2'});
export const ACTIVITIES=Object.freeze([['Get Ready','get-ready'],['Bible','bible'],['Think','think'],['Challenge','challenge'],['Prayer','prayer'],['Trail','trail']]);
export const SCREENS=Object.freeze(['welcome','story-paths','story-list','story-detail','story','checklist','ready','bible','think','bite','challenge','prayer','trail','vault','treasure','treasure-quiz','story-info','story-reading','trail-task','treasure-discovery','tomorrow','playground']);
export const TRAILS=Object.freeze({
 phone:{file:'countryside-phone.png',ratio:941/1672,markerWidth:12,chestWidth:22,points:[[.316,.733],[.783,.595],[.186,.480],[.720,.370],[.229,.285],[.64,.17]]},
 tablet:{file:'countryside-tablet.png',ratio:1086/1448,markerWidth:9,chestWidth:16,points:[[.363,.733],[.744,.624],[.220,.505],[.694,.398],[.261,.308],[.62,.187]]}
});
export const tabletLayout=(w,h)=>w/h>=.66;
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export const readingSize=(base,level)=>base*[.82,1,1.18,1.36][clamp(level,0,3)];

// Colors follow the actual background, not the screen name.
export function wordmarkColors(background){
 return {biblo_text:background===COLORS.yellow?COLORS.red:COLORS.offWhite,quest_text:background===COLORS.charcoal?COLORS.yellow:COLORS.charcoal};
}
export const completedCircleColor=background=>background===COLORS.green?'#8aa560':COLORS.green;
export const contrastingText=background=>background===COLORS.charcoal?COLORS.offWhite:COLORS.charcoal;
// The path is the single source of truth for devotional accents. A developer
// preview may still inspect a different named theme. Keep small verse numbers
// readable against the cream paper by tinting charcoal with the path hue.
export function devotionalPalette(storyId,override='default'){
 const color=Object.hasOwn(COLORS,override)?override:pathForStory(storyId)?.color??'green';
 const accent=COLORS[color],ink=color==='purple'?'#ffffff':color==='red'?'#222222':contrastingText(accent);
 const verseInk='#'+accent.slice(1).match(/../g).map(n=>Math.round(parseInt(n,16)*.35+51*.65).toString(16).padStart(2,'0')).join('');
 return {accent,ink,verseInk};
}


// Match the shared CSS feedback sizes: min(viewport-width %, unit-height).
// Used by feedback and reading rewards for safe, app-relative placement.
export function feedbackDiameter(width,height,preset='recap'){
 const units=Math.min(height/100,width*.025);
 return preset==='challenge'?Math.min(width*.66,33*units):Math.min(width*.38,19*units);
}
export function feedbackCenter(area,anchor=null,preset='recap'){
 const diameter=feedbackDiameter(area.width,area.height,preset);
 const bound=(n,length)=>Math.max(diameter/2,Math.min(length-diameter/2,n));
 const x=anchor?.width?anchor.left+anchor.width/2-area.left:area.width/2;
 const y=anchor?.height?anchor.top+anchor.height/2-area.top:area.height/2;
 return {x:bound(x,area.width),y:bound(y,area.height),diameter};
}

// Presentation choices are independent of curriculum and the adjustable reading size.
export function challengeActionColors(background,help=false){
 return {background:background===COLORS.charcoal?(help?COLORS.yellow:COLORS.offWhite):COLORS.charcoal,
  color:background===COLORS.charcoal?COLORS.charcoal:COLORS.offWhite};
}
export function largestFittingSize(min,max,fits){
 let lo=Math.ceil(min),hi=Math.max(lo,Math.floor(max)),best=lo;
 while(lo<=hi){const mid=Math.floor((lo+hi)/2);if(fits(mid)){best=mid;lo=mid+1}else hi=mid-1}
 return best;
}
export const checklistRowState=(index,current)=>index<current?'completed':index===current?'current':'upcoming';

// Shared feedback policy; timers and DOM animation live in the UI shell.
export function answerFeedbackSpec(result,reducedMotion=false){
 if(result!=='correct'&&result!=='retry')return null;
 const correct=result==='correct';
 return {asset:correct?'ui/correct-answer.png':'ui/incorrect-answer.png',
  duration:reducedMotion?450:950,particles:reducedMotion?0:correct?8:5,
  announcement:correct?'That’s right!':'Try again!'};
}
