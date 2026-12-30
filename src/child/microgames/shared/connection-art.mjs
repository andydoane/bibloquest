import {assets} from '../../ui-shell.mjs';
const directory=assets+'challenge-microgames/';
export const CONNECTION_ART=Object.freeze({
 plug:Object.freeze({target:'outlet.png',connected:'outlet-plugged.png',tool:'plug.png',targetWidth:612,targetHeight:500,toolWidth:563,toolHeight:900}),
 key:Object.freeze({target:'lock.svg',tool:'key.png',targetWidth:400,targetHeight:506,toolWidth:257,toolHeight:568})
});
export const LOCK_VIEWBOX=Object.freeze({width:105.83333,height:133.87917});
// The owner's raised-shackle reference changes only the vertical translation:
// -47.873795 -> -79.623797 in the original 400 x 506 SVG.
export const SHACKLE_LIFT=31.750002/LOCK_VIEWBOX.height;
let lockTemplate=null;
export function artworkImage(filename){
 const n=document.createElement('img');n.src=directory+filename;n.alt='';n.draggable=false;n.setAttribute('aria-hidden','true');return n;
}
export async function loadConnectionArtwork(){
 // Fetch only owner artwork; a failed preload must not prevent opening the app.
 await Promise.all([
  (async()=>{try{
   const response=await fetch(directory+'lock.svg');if(!response.ok)return;
   const doc=new DOMParser().parseFromString(await response.text(),'image/svg+xml');
   if(doc.documentElement.localName==='svg'&&!doc.querySelector('parsererror,script,foreignObject')&&doc.querySelector('[id="shackle"]'))lockTemplate=doc.documentElement;
  }catch{/* static image fallback */}})(),
  ...['outlet.png','outlet-plugged.png','plug.png','key.png'].map(async file=>{try{await artworkImage(file).decode()}catch{/* browser can retry the image on use */}})
 ]);
}
export function shackleTranslation(lift=0,shake=0){
 return 'translate('+(shake*LOCK_VIEWBOX.width)+' '+(-lift*LOCK_VIEWBOX.height)+')';
}
export function animatedLock(template=lockTemplate){
 if(!template)return {node:artworkImage('lock.svg'),moveShackle(){}};
 const node=document.importNode(template,true);
 const shackle=node.querySelector('[id="shackle"]');
 // Wrap rather than overwrite the author's existing transform.
 const wrapper=document.createElementNS('http://www.w3.org/2000/svg','g');
 shackle.parentNode.insertBefore(wrapper,shackle);wrapper.append(shackle);
 node.removeAttribute('id');for(const item of node.querySelectorAll('[id]'))item.removeAttribute('id');
 node.setAttribute('overflow','visible');node.setAttribute('aria-hidden','true');
 return {node,moveShackle(lift,shake){wrapper.setAttribute('transform',shackleTranslation(lift,shake))}};
}
