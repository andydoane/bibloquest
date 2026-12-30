import {tuning} from '../shared/config.mjs';
export const TAP=tuning({
 tapCount:[10,2,30,'Taps required',true],
 maxScale:[2.8,1.2,5,'Inflation scale'],
 bounceMs:[150,50,500,'Tap bounce (ms)'],
 burstMs:[400,150,1000,'Burst (ms)']
});
