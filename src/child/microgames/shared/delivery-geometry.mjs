// Sizer.svg: the untransformed back can is 178.37993 x 222.76683
// at (21.44626,52.606941); the overlaid lid is 185.40918 x 104.79649
// at (17.931612,10.790519). The clipped foreground can has the same bounds.
export const TRASH_LID=Object.freeze({
 x:(17.931612-21.44626)/178.37993,
 y:(10.790519-52.606941)/222.76683,
 width:185.40918/178.37993,height:104.79649/222.76683
});
export function lidGeometry(can){
 const width=can.width*TRASH_LID.width,height=can.height*TRASH_LID.height;
 return {width,height,home:{x:can.right+Math.max(4,can.width*.08)+width/2,y:can.bottom-height/2},
  closed:{x:can.left+can.width*TRASH_LID.x+width/2,y:can.top+can.height*TRASH_LID.y+height/2}};
}
export const trashDestination=can=>({x:can.left+can.width/2,y:can.top+can.height*.17});
export function createElimination(ids){
 const remaining=new Set(ids);
 return {
  canEliminate:id=>remaining.size>1&&remaining.has(id),
  eliminate(id){if(!this.canEliminate(id))return false;remaining.delete(id);return true},
  get survivor(){return remaining.size===1?[...remaining][0]:null},
  has:id=>remaining.has(id),
  reset(){remaining.clear();for(const id of ids)remaining.add(id)}
 };
}

// The dock may extend below the play field into the shared control band.
// Its reserved height ends at the target bottom, not above the controls.
export function deliveryDockGeometry(fieldBottom,cornerBottom,height,slack,position){
 const bottom=fieldBottom-cornerBottom+slack*(1-position);
 return {bottom,height:Math.max(0,height+bottom)};
}
export const FISH_ANCHOR_Y=.15;
export function deliveryBodyCenter(point,height,anchorY=.5,angle=0){
 const offset=height*(.5-anchorY),radians=angle*Math.PI/180;
 return {x:point.x-Math.sin(radians)*offset,y:point.y+Math.cos(radians)*offset};
}
