import {feedbackCenter} from './layout.mjs';
import {activeDelay} from './active-time.mjs';
// One story has twelve stable award slots, independent of the randomly
// selected word. The owner SVG specifies centers in frame-relative percent.
export const GEM_POSITIONS=Object.freeze([
 [50,7.58],[71.36,13.63],[86.39,28.78],[92.51,50],[87.12,71.22],[71.43,86.75],
 [49.97,93.49],[28.57,86.75],[12.88,71.22],[6.78,50],[12.88,28.78],[28.86,13.78]
].map(Object.freeze));
export const GEM_WIDTH=14.8675/156.45474;
export const GEM_CUE_MS=1000;
export function gemSlot(day,section){
 return Number.isInteger(day)&&day>=1&&day<=6&&['scripture','explanation'].includes(section)?(day-1)*2+(section==='scripture'?1:2):null;
}
export const gemAsset=slot=>'gems/gem-'+String(slot).padStart(2,'0')+'.png';
export function validGems(gems){
 return Array.isArray(gems)&&gems.every(n=>Number.isInteger(n)&&n>=1&&n<=12)&&new Set(gems).size===gems.length;
}
export function addGem(gems,slot){
 return !validGems(gems)||!Number.isInteger(slot)||slot<1||slot>12||gems.includes(slot)?gems:[...gems,slot].sort((a,b)=>a-b);
}

// Plain complete words only: no punctuation-only tokens, partial words
// separated by inline formatting, or Word Help spans. Offsets are UTF-16.
const wordChar=/[\p{L}\p{M}\p{N}'’\-]/u;
export function wordMatches(text,before='',after=''){
 return Array.from(text.matchAll(/\p{L}[\p{L}\p{M}]{3,}/gu),m=>({word:m[0],start:m.index,end:m.index+m[0].length}))
  .filter(m=>!wordChar.test(m.start?text[m.start-1]:before)&&!wordChar.test(m.end<text.length?text[m.end]:after));
}
export function cueClock(period=GEM_CUE_MS){
 let elapsed=0;
 return {tick(ms,visible){if(!visible)return false;elapsed+=Math.max(0,ms);if(elapsed<period)return false;elapsed=0;return true}};
}

function visible(rect,viewport){
 return rect.width>0&&rect.height>0&&rect.top>=viewport.top+4&&rect.bottom<=viewport.bottom-4&&rect.left>=viewport.left&&rect.right<=viewport.right;
}
function candidates(body,viewport){
 const doc=body.ownerDocument,result=[];
 for(const p of body.querySelectorAll('.scripture-paragraph,.explanation-paragraph,.explanation-poetry,.explanation-listItem,.explanation-quotation')){
  const walker=doc.createTreeWalker(p,4),nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  for(let i=0;i<nodes.length;i++){
   const node=nodes[i];
   if(node.parentElement.closest('sup,[role=button],button,a,.scripture-sr-only,.scripture-word-help'))continue;
   const before=nodes[i-1]?.data.slice(-1)??'',after=nodes[i+1]?.data[0]??'';
   for(const match of wordMatches(node.data,before,after)){
    const range=doc.createRange();range.setStart(node,match.start);range.setEnd(node,match.end);
    if(range.getClientRects().length===1&&visible(range.getBoundingClientRect(),viewport))result.push({node,...match});
   }
  }
 }
 return result;
}

// Host owns storage and screen lifecycle. This controller never gates reading,
// edits curriculum, or saves state directly. A return of true from onCollect
// means the host has already accepted and persisted the award.
export function createReadingGems({root,scroll,sections,onCollect,random=Math.random}){
 const doc=root.ownerDocument,win=doc.defaultView,paused=new Set(doc.hidden?['hidden']:[]);
 const slots=sections.filter(s=>s.body&&!s.collected).map(s=>({...s,clock:cueClock(),word:null,done:false}));
 const effects=new Set();let destroyed=false,last=win.performance.now(),lastScroll=-Infinity;
 const status=doc.createElement('div');status.className='reading-gem-status';status.setAttribute('role','status');root.append(status);
 function clearWave(s){s.word?.classList.remove('gem-waving');if(s.waveTimer!==undefined)win.clearTimeout(s.waveTimer);s.waveTimer=undefined}
 function restore(s){
  clearWave(s);
  if(s.word){const text=doc.createTextNode(s.word.dataset.word);const parent=s.word.parentNode;s.word.replaceWith(text);parent?.normalize();s.word=null}
 }
 function celebrate(slot,rect){
  const area=root.getBoundingClientRect(),wrap=doc.createElement('div'),art=doc.createElement('img');
  wrap.className='reading-gem-pop';wrap.setAttribute('aria-hidden','true');
  // Anchor the overlay to the app, never the scrolling passage. Its
  // inner art starts at the exact selected word and lands at the shared
  // Challenge correct-popup size, at the safe app center.
  const target=feedbackCenter(area,null,'challenge');
  wrap.style.left='50%';wrap.style.top='50%';
  const x=rect.left+rect.width/2-area.left,y=rect.top+rect.height/2-area.top;
  wrap.style.setProperty('--gem-origin-x',(x-target.x)+'px');
  wrap.style.setProperty('--gem-origin-y',(y-target.y)+'px');
  wrap.style.setProperty('--gem-start-scale',String(Math.min(.28,Math.max(.06,rect.height/Math.max(1,target.diameter)))));
  art.src=new URL('../../public/assets/'+gemAsset(slot),import.meta.url).href;art.alt='';wrap.append(art);root.append(wrap);
  const reduced=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
  const effect={wrap,timer:activeDelay(()=>{wrap.remove();effects.delete(effect)},{now:()=>win.performance.now(),setTimer:(fn,ms)=>win.setTimeout(fn,ms),clearTimer:id=>win.clearTimeout(id)})};
  effects.add(effect);for(const reason of paused)effect.timer.setPaused(reason,true);
  effect.timer.start(reduced?450:1200);
  status.textContent='You found a '+(slot%2?'Bible reading':'Think About It')+' gem!';
 }
 function reveal(s,match){
  const {node,start,end,word}=match,control=doc.createElement('span'),plain=doc.createElement('span'),wave=doc.createElement('span');
  control.className='reading-gem-word';control.dataset.word=word;control.tabIndex=0;control.setAttribute('role','button');control.setAttribute('aria-label',word+' — hidden gem');
  plain.className='reading-gem-text';plain.textContent=word;
  wave.className='reading-gem-letters';wave.setAttribute('aria-hidden','true');
  for(const [i,letter] of Array.from(word).entries()){
   const part=doc.createElement('span');part.dataset.letter=letter;part.style.setProperty('--letter',String(i));wave.append(part);
  }
  control.append(plain,wave);
  const accept=()=>{
   if(destroyed||paused.size||s.done||!onCollect(s.slot))return;
   const rect=control.getBoundingClientRect(),focused=doc.activeElement===control;s.done=true;restore(s);if(focused)scroll.focus({preventScroll:true});celebrate(s.slot,rect);
  };
  control.addEventListener('click',accept);
  control.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();accept()}});
  node.splitText(end);const selected=node.splitText(start);selected.replaceWith(control);
  // Leave surrounding text and all existing formatting/Word Help intact.
  s.word=control;
 }
 function pulse(s){
  clearWave(s);if(!s.word)return;
  s.word.classList.add('gem-waving');
  s.waveTimer=win.setTimeout(()=>clearWave(s),900);
 }
 function tick(){
  const now=win.performance.now(),dt=Math.min(350,Math.max(0,now-last));last=now;
  if(destroyed||paused.size||now-lastScroll<300)return;
  const viewport=scroll.getBoundingClientRect();
  for(const s of slots){
   if(s.done)continue;
   const rect=s.body.getBoundingClientRect();
   const inView=rect.bottom>viewport.top+12&&rect.top<viewport.bottom-12;
   if(!s.clock.tick(dt,inView&&(!s.word||visible(s.word.getBoundingClientRect(),viewport))))continue;
   if(!s.word){
    const eligible=candidates(s.body,viewport);
    if(!eligible.length)continue;
    const match=eligible[Math.floor(random()*eligible.length)];

    // TEMPORARY R01 DIAGNOSTIC
    const paragraph=match.node.parentElement.closest('.scripture-paragraph,.explanation-paragraph,.explanation-poetry,.explanation-listItem,.explanation-quotation');
    const rows=[];
    const panel=doc.createElement('pre');
    panel.setAttribute('aria-hidden','true');
    panel.style.cssText='position:absolute;top:2px;left:2px;z-index:99999;background:#000e;color:#fff;font:10px/1.4 monospace;padding:5px;margin:0;pointer-events:none;white-space:pre;';
    root.append(panel);

    const sample=label=>{
     if(destroyed)return;
     const round=n=>Math.round(n*100)/100;
     rows.push([
      label,
      round(scroll.scrollTop),
      scroll.scrollHeight,
      scroll.clientHeight,
      paragraph ? round(paragraph.getBoundingClientRect().height) : 'N/A'
     ].join(' | '));
     panel.textContent='R01: '+match.word+'\nStage | Top | Total | View | Para\n'+rows.join('\n');
    };

    sample('Before');
    reveal(s,match);
    sample('Wrapped');
    pulse(s);
    sample('Wave');
    win.requestAnimationFrame(()=>{
     sample('Frame 1');
     win.requestAnimationFrame(()=>sample('Frame 2'));
    });
    win.setTimeout(()=>sample('100ms'),100);
    win.setTimeout(()=>sample('500ms'),500);
    continue;
   }
   pulse(s);
  }
 }
 const onScroll=()=>{lastScroll=win.performance.now();slots.forEach(clearWave)};
 scroll.addEventListener('scroll',onScroll,{passive:true});
 const interval=slots.length?win.setInterval(tick,250):null;
 return {
  setPaused(reason,value){if(value){paused.add(reason);slots.forEach(clearWave)}else paused.delete(reason);for(const effect of effects){effect.timer.setPaused(reason,value);effect.wrap.classList.toggle('gem-pop-paused',paused.size>0)}last=win.performance.now()},
  destroy(){if(destroyed)return;destroyed=true;if(interval!==null)win.clearInterval(interval);scroll.removeEventListener('scroll',onScroll);slots.forEach(restore);for(const e of effects){e.timer.destroy();e.wrap.remove()}effects.clear();status.remove()}
 };
}
