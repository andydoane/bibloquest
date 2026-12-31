import {assets,el} from '../../ui-shell.mjs';
import {artworkImage} from './connection-art.mjs';
const directory=assets+'challenge-microgames/';
let balloon=null,flame=null;
export const FOOT_FILES=Object.freeze(['foot-light.png','foot-dark.png','foot-shoe-light.png','foot-shoe-dark.png']);
export async function loadEliminationArtwork(){
 await Promise.all([
  ...['balloon.svg','matchstick-flame.svg'].map(async filename=>{
   try{
    const r=await fetch(directory+filename);if(!r.ok)return;
    const doc=new DOMParser().parseFromString(await r.text(),'image/svg+xml');
    if(doc.documentElement.localName!=='svg'||doc.querySelector('parsererror,script,foreignObject'))return;
    if(filename==='balloon.svg'&&doc.querySelector('[id="balloon"]'))balloon=doc.documentElement;
    if(filename==='matchstick-flame.svg'&&doc.querySelector('animate'))flame=doc.documentElement;
   }catch{/* gameplay has stationary, local visual fallbacks */}
  }),
  ...['thumbtack.png','matchstick-no-tip.png',...FOOT_FILES].map(async filename=>{try{await artworkImage(filename).decode()}catch{/* retry on use */}})
 ]);
}
function clone(template,cls,color){
 const n=document.importNode(template,true);
 if(color)n.querySelector('[id="balloon"]').style.fill=color;
 n.removeAttribute('id');for(const item of n.querySelectorAll('[id]'))item.removeAttribute('id');
 n.setAttribute('class',cls);n.setAttribute('aria-hidden','true');n.setAttribute('focusable','false');return n;
}
export function balloonArtwork(color,template=balloon){
 if(template)return clone(template,'elimination-balloon-art',color);
 const n=el('span','elimination-balloon-fallback');n.style.backgroundColor=color;return n;
}
export function flameArtwork(template=flame){
 if(template)return clone(template,'elimination-flame');
 return el('span','elimination-flame elimination-flame-fallback');
}
