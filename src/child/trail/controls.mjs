import {el} from '../ui-shell.mjs';
export function arcadeButton(label,accessible,fn){
 const b=el('button','arcade-button',label);b.type='button';b.setAttribute('aria-label',accessible);
 // Immediate pointer activation; native keyboard/assistive activation remains available.
 const pressed=new Set();
 b.addEventListener('pointerdown',e=>{if(e.button!==0||b.disabled)return;e.preventDefault();pressed.add(e.pointerId);b.classList.add('arcade-pressed');try{b.setPointerCapture(e.pointerId)}catch{}fn()});
 const release=e=>{pressed.delete(e.pointerId);if(!pressed.size)b.classList.remove('arcade-pressed')};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,release);
 b.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&!b.disabled)fn()});
 b.addEventListener('contextmenu',e=>e.preventDefault());return b;
}
export function progressBar(total,{label='Trail walking progress',describe=count=>count+' of '+total+' steps'}={}){
 const node=el('div','trail-progress-bar'),fill=el('div','trail-progress-fill');node.append(fill);
 node.setAttribute('role','progressbar');node.setAttribute('aria-label',label);node.setAttribute('aria-valuemin','0');node.setAttribute('aria-valuemax',String(total));
 return {node,update(count){node.setAttribute('aria-valuenow',String(count));node.setAttribute('aria-valuetext',describe(count));fill.style.width=count/total*100+'%'}};
}
