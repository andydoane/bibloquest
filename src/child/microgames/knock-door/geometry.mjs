import {balancedLines} from '../shared/moving-geometry.mjs';
// Monotonic timestamps; a late knock or switch is the first knock of a new sequence.
export function registerKnock(previous,id,now,{intervalMs,sequenceMs}){
 const continuing=previous?.id===id&&now>=previous.last&&now-previous.last<=intervalMs&&now-previous.first<=sequenceMs&&previous.count<3;
 const next=continuing?{id,first:previous.first,last:now,count:previous.count+1}:{id,first:now,last:now,count:1};
 return {next,complete:next.count===3};
}
export function doorLayout(options,width,height,aspect,config,measure){
 if(options.length<2||options.length>4||!Number.isFinite(aspect)||aspect<=0||width<=0||height<=0)return null;
 const rows=options.length>2?2:1,cellWidth=(width-config.columnGap-12)/2;
 const font=Math.max(18,Math.min(26,Math.floor(width*.055)));
 const lines=options.map(o=>balancedLines(o.label,cellWidth-20,s=>measure(s,font)));
 if(lines.some(l=>!l))return null;
 const labelHeight=Math.max(38,...lines.map(l=>Math.ceil(l.length*font*1.16+14)));
 const available=(height-(rows-1)*config.rowGap-12)/rows-labelHeight-config.labelGap;
 const maxDoorWidth=Math.min(cellWidth-10,available*aspect,260*config.scale);
 const doorWidth=Math.min(maxDoorWidth,maxDoorWidth*config.scale),doorHeight=doorWidth/aspect;
 if(doorWidth<56||doorHeight<64)return null;
 const rowHeight=labelHeight+config.labelGap+doorHeight,top=(height-rows*rowHeight-(rows-1)*config.rowGap)/2;
 return {font,labelHeight,items:options.map((o,i)=>{
  const cx=options.length===3&&i===2?width/2:width/2+(i%2===0?-1:1)*(cellWidth+config.columnGap)/2;
  const y=top+Math.floor(i/2)*(rowHeight+config.rowGap);
  return {o,lines:lines[i],label:{x:cx-cellWidth/2,y,w:cellWidth,h:labelHeight},door:{x:cx-doorWidth/2,y:y+labelHeight+config.labelGap,w:doorWidth,h:doorHeight}};
 })};
}
export function knockPose(progress,intensity){return {scale:1-intensity*Math.sin(Math.PI*Math.max(0,Math.min(1,progress))),x:0,angle:0}}
export function wrongPose(progress,intensity){const p=Math.max(0,Math.min(1,progress));return {scale:1,x:intensity*Math.sin(p*Math.PI*6)*(1-p),angle:-intensity*Math.sin(p*Math.PI*6)*(1-p)}}
