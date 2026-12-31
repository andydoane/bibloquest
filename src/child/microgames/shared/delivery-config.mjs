import {tuning} from './config.mjs';
const common={
 rowHeight:[1.25,1,2.5,'Answer height multiplier'],
 rowSpacing:[.35,.15,.8,'Answer spacing (row fraction)'],
 targetScale:[1,.6,1.4,'Target artwork scale'],
 targetPosition:[1,0,1,'Target position toward bottom'],
 returnMs:[220,0,800,'Missed drag return (ms)']
};
const feeding={mouthX:[.5,0,1,'Feeding zone center X (fraction)'],mouthY:[.35,0,1,'Feeding zone center Y (fraction)'],mouthWidth:[.45,.05,1,'Feeding zone width (fraction)'],mouthHeight:[.18,.05,1,'Feeding zone height (fraction)'],showZone:[0,0,1,'Show Contact Zone',true]};
export const DOG=tuning({...common,...feeding,boneScale:[1,.5,1.6,'Dog biscuit artwork scale']});
export const CAT=tuning({...common,...feeding,fishScale:[1,.5,1.6,'Fish artwork scale'],wiggleDegrees:[15,0,30,'Fish wiggle amplitude (degrees)'],wiggleCycleMs:[400,200,1200,'Fish wiggle cycle (ms)']});
export const TRASH=tuning({...common,contactTolerance:[.08,0,.35,'Contact tolerance (target height)'],wigglePauseMs:[1500,0,4000,'Wiggle pause (ms)'],eliminateMs:[350,100,1000,'Elimination shrink (ms)'],wiggleMs:[750,200,2000,'Lid wiggle (ms)'],snapMs:[250,0,800,'Lid snap (ms)']});
