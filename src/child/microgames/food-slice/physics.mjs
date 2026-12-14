// Normalized arc motion; no DOM or global timers. True stays in the left lane.
export const FLIGHT_MS=2600;
export function flightPosition(elapsed,lane){
 const t=Math.max(0,Math.min(1,elapsed/FLIGHT_MS));
 const arc=4*t*(1-t),direction=lane===0?1:-1;
 return {x:(lane===0?.25:.75)+direction*.045*Math.sin(t*Math.PI*2),y:1.16-.89*arc,rotation:direction*(t-.5)*30};
}
