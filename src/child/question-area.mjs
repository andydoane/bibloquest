import {renderPromptText} from './ui-shell.mjs';
import {largestFittingSize} from './layout.mjs';
// One question card for fallback, microgames and development specimens.
export const QUESTION_AREA_PRESETS=Object.freeze({compact:16,standard:22,expanded:25});
export function questionArea(prompt,preset='standard'){
 const card=document.createElement('section');card.className='shared-question-area';
 card.style.setProperty('--question-height',QUESTION_AREA_PRESETS[preset]??QUESTION_AREA_PRESETS.standard);
 const text=document.createElement('h1');text.className='shared-question-text';renderPromptText(text,prompt);card.append(text);
 function fit(){
  const app=card.closest('#app');
  // Resolve the screen-relative geometry before measuring the card. This
  // also avoids depending on the first WebKit container-unit paint.
  if(app?.clientWidth&&app?.clientHeight){
   const unit=Math.min(app.clientHeight/100,app.clientWidth*.025);
   card.style.setProperty('--question-unit',unit+'px');
   card.style.setProperty('--question-height-limit',app.clientHeight*.25+'px');
  }
  if(!card.clientWidth||!card.clientHeight)return;
  const style=getComputedStyle(card),room=card.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
  const unit=Math.min((app?.clientHeight??card.clientHeight)/100,(app?.clientWidth??card.clientWidth)*.025);
  const min=Math.max(18,Math.ceil(parseFloat(getComputedStyle(document.documentElement).fontSize)*1.15));
  const cap=Math.max(min,Math.min(62,Math.floor(unit*5.2)));
  text.style.fontSize=largestFittingSize(min,cap,n=>{text.style.fontSize=n+'px';return text.scrollHeight<=room+1&&text.scrollWidth<=text.clientWidth+1})+'px';
  card.tabIndex=text.scrollHeight>room+1?0:-1;
  if(card.tabIndex===0)card.setAttribute('aria-label','Question, scroll to read');else card.removeAttribute('aria-label');
 }
 return {node:card,text,fit,setPreset(value){card.style.setProperty('--question-height',QUESTION_AREA_PRESETS[value]??QUESTION_AREA_PRESETS.standard);fit()}};
}
