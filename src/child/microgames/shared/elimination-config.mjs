import {tuning} from './config.mjs';
const common={
 rowHeight:[2,1.5,2.8,'Answer height multiplier'],
 rowSpacing:[.43,.2,.9,'Row gap (answer height fraction)'],
 toolScale:[1,.6,1.5,'Tool scale'],
 targetScale:[1,.6,1.3,'Target scale'],
 contactTolerance:[.035,0,.12,'Contact tolerance (target height)'],
 returnMs:[220,0,800,'Tool return (ms)'],
 showZone:[0,0,1,'Show Contact Zone',true]
};
export const POKE=tuning({...common,driftX:[.06,0,.12,'Balloon horizontal drift (fraction)'],driftY:[.08,0,.15,'Balloon vertical drift (fraction)'],rotation:[4,0,10,'Balloon rotation (degrees)'],floatMs:[3000,1000,8000,'Balloon float cycle (ms)'],popMs:[400,100,1000,'Pop burst duration (ms)'],particles:[22,5,40,'Pop particles',true]});
export const BURN=tuning({...common,flameScale:[.4,.25,.65,'Flame height (matchstick fraction)'],flameOverlap:[.07,0,.2,'Flame overlap (flame height fraction)'],burnMs:[700,200,1600,'Burn duration (ms)'],particles:[24,0,60,'Burn particles',true]});
