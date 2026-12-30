import {tuning} from '../shared/config.mjs';
export const FOOD_SLICE=tuning({
 flightMs:[1500,600,4000,'Flight (ms)'],
 rotationRange:[30,0,90,'Flight rotation (degrees)'],
 drift:[.035,0,.12,'Horizontal drift'],
 separation:[.34,.05,.8,'Half separation per second'],
 rise:[.23,0,.6,'Half upward impulse'],
 gravity:[3.1,.5,7,'Half gravity'],
 splitSpin:[150,30,360,'Half spin (degrees/s)']
});
