// Normalized arcs and gravity. No DOM, clock or global state.
import {FOOD_SLICE} from './config.mjs';
export const FLIGHT_MS=FOOD_SLICE.defaults.flightMs;
export const laneForFlight=round=>round%2===0?0:1;
export function flightPosition(elapsed,lane,margin=.18,c=FOOD_SLICE.defaults){
 const t=Math.max(0,Math.min(1,elapsed/c.flightMs));
 const arc=4*t*(1-t),direction=lane===0?1:-1;
 const start=1+margin,peak=.23;
 return {x:(lane===0?.28:.72)+direction*c.drift*Math.sin(t*Math.PI*2),y:start-(start-peak)*arc,rotation:direction*(t-.5)*c.rotationRange};
}
export function splitPosition(origin,side,t,c=FOOD_SLICE.defaults){
 const sign=side==='left'?-1:1;
 return {x:Math.max(.10,Math.min(.90,origin.x+sign*(.025+c.separation*t))),
  y:origin.y-c.rise*t+c.gravity*t*t,rotation:origin.rotation+sign*(9+c.splitSpin*t)};
}

// Every candidate appears once per bag, with no adjacent repeat even at
// the boundary. True/False keeps its established alternating sequence.
export function createFlightBag(ids,random=Math.random){
 let bag=[],last=null;
 return ()=>{if(!bag.length){bag=[...ids];for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
  if(bag.length>1&&bag[0]===last){const j=1+Math.floor(random()*(bag.length-1));[bag[0],bag[j]]=[bag[j],bag[0]]}}
  last=bag.shift();return last};
}
