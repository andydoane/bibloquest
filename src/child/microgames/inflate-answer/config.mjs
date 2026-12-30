import {tuning} from '../shared/config.mjs';
export const INFLATE=tuning({
 holdMs:[1500,250,6000,'Hold (ms)'],
 maxScale:[2.8,1.2,5,'Inflation scale'],
 resetMs:[200,50,1000,'Release recovery (ms)'],
 burstMs:[400,150,1000,'Burst (ms)']
});
