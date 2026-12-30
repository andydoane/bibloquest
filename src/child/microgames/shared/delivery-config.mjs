import {tuning} from './config.mjs';
const common={
 rowHeight:[1.25,1,2.5,'Answer height multiplier'],
 rowSpacing:[.35,.15,.8,'Answer spacing (row fraction)'],
 targetScale:[1,.6,1.4,'Target artwork scale'],
 targetPosition:[.85,0,1,'Target position toward bottom'],
 contactTolerance:[.08,0,.35,'Contact tolerance (target height)'],
 returnMs:[220,0,800,'Missed drag return (ms)']
};
export const DOG=tuning({...common,boneEnd:[1,0.7,1.4,'Bone end cap scale']});
export const CAT=tuning({...common,fishScale:[1,.5,1.6,'Fish artwork scale']});
export const TRASH=tuning({...common,eliminateMs:[350,100,1000,'Elimination shrink (ms)'],wiggleMs:[750,200,2000,'Lid wiggle (ms)'],snapMs:[250,0,800,'Lid snap (ms)']});
