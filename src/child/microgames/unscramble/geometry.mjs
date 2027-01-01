import {shuffle} from '../../question-engine.mjs';
const kinds=new Set(['singleWordChoice','multipleChoice','fillBlank']);
export function wordLetters(text){
 if(typeof text!=='string'||!/^\p{L}+$/u.test(text))return null;
 const original=Array.from(text),upper=Array.from(text.toUpperCase());
 // Reject case expansions that would introduce extra letter instances.
 return upper.length===original.length?upper:null;
}
export function eligibleWord(q){return kinds.has(q.kind)&&!!wordLetters(q.choices?.find(c=>c.id===q.correctChoiceId)?.text)}
// Adapt Verse Scramble's randomized x/y rejection placement. If the
// random search cannot pack a dense field, use shuffled, jittered slots.
export function scatterLetters(count,width,height,size,gap,random=Math.random){
 const margin=3,maxX=width-size-margin,maxY=height-size-margin;
 if(maxX<margin||maxY<margin)return null;
 const placed=[];
 const fits=(x,y)=>placed.every(p=>x+size+gap<=p.x||p.x+size+gap<=x||y+size+gap<=p.y||p.y+size+gap<=y);
 for(let n=0;n<count;n++){
  let chosen=null;
  for(let t=0;t<360;t++){
   const x=margin+random()*(maxX-margin),y=margin+random()*(maxY-margin);
   if(fits(x,y)){chosen={x,y};break}
  }
  if(!chosen)break;placed.push(chosen);
 }
 if(placed.length===count)return placed;
 const columns=Math.floor((width-margin*2+gap)/(size+gap)),rows=Math.floor((height-margin*2+gap)/(size+gap));
 if(columns*rows<count)return null;
 const cw=(width-margin*2+gap)/columns,ch=(height-margin*2+gap)/rows;
 return shuffle(Array.from({length:columns*rows},(_,i)=>i),random).slice(0,count).map(i=>({
  x:margin+(i%columns)*cw+random()*Math.max(0,cw-size-gap),
  y:margin+Math.floor(i/columns)*ch+random()*Math.max(0,ch-size-gap)
 }));
}
export function scrambleLayout(count,width,height,config,random=Math.random){
 const gap=6,square=Math.min(config.squareSize,Math.floor((width-12-gap*(count-1))/count));
 if(square<28)return null;
 const fieldHeight=height-square-16;
 // Extra room for the 115% entrance pop; never shrink touch targets
 // below 48 CSS px and keep the glyph itself at least 36 CSS px.
 for(let size=Math.min(config.letterSize,Math.floor(width*.42),Math.floor(fieldHeight*.52));size>=42;size-=3){
  const tile=Math.max(48,Math.ceil(size*1.15)),points=scatterLetters(count,width,fieldHeight,tile,config.separation,random);
  if(points)return {square,gap,size,tile,fieldHeight,points};
 }
 const tile=48,points=scatterLetters(count,width,fieldHeight,tile,config.separation,random);
 return points?{square,gap,size:36,tile,fieldHeight,points}:null;
}
