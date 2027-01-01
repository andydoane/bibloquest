import {assets} from '../../ui-shell.mjs';
const directory=assets+'challenge-microgames/';
const parts={head:'fish-head',tail:'tail_fin','top-fin':'top-fin','pelvic-fin':'pelvic-fin'};
const templates=new Map();
export async function loadMovingArtwork(){
 await Promise.all([...Object.keys(parts).map(p=>'fish-answer-'+p+'.svg'),'fishhook.svg','answer-blob.svg'].map(async file=>{
  try{const response=await fetch(directory+file);if(!response.ok)return;
   const doc=new DOMParser().parseFromString(await response.text(),'image/svg+xml');
   if(doc.documentElement.localName==='svg'&&!doc.querySelector('parsererror,script,foreignObject'))templates.set(file,doc.documentElement);
  }catch{/* static choice fallback if artwork is unavailable */}
 }));
}
export function fishArtAvailable(){return Object.keys(parts).every(p=>templates.has('fish-answer-'+p+'.svg'))&&templates.has('fishhook.svg')}
export function fishPart(part,color){
 const node=document.importNode(templates.get('fish-answer-'+part+'.svg'),true);
 const base=node.querySelector('[id="'+parts[part]+'"]');if(base)base.style.fill=color;
 for(const item of node.querySelectorAll('[id]'))item.removeAttribute('id');
 node.removeAttribute('id');node.setAttribute('aria-hidden','true');node.classList.add('moving-fish-part','fish-'+part);
 return node;
}
export function createHook(){
 const node=document.importNode(templates.get('fishhook.svg'),true);node.setAttribute('aria-hidden','true');node.classList.add('moving-hook-art');return node;
}
export function hookAnchors(node){
 const root=node.getCTM(),bounds=node.viewBox.baseVal;
 const point=id=>{
  const marker=node.querySelector('[id="'+id+'"]'),b=marker.getBBox(),m=root.inverse().multiply(marker.getCTM());
  const p=new DOMPoint(b.x+b.width/2,b.y+b.height/2).matrixTransform(m);
  return {x:(p.x-bounds.x)/bounds.width,y:(p.y-bounds.y)/bounds.height,diameter:b.width*Math.hypot(m.a,m.b)/bounds.width};
 };
 return {eye:point('fish_line_attachment_center'),tip:point('point_of_hook'),ratio:bounds.height/bounds.width};
}

export function blobAspect(){const v=templates.get('answer-blob.svg')?.getAttribute('viewBox')?.trim().split(/\s+/).map(Number);return v?.length===4&&v[2]>0&&v[3]>0?v[3]/v[2]:93.133333/163.31248}
