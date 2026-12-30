import {tuning} from '../shared/config.mjs';
export const SPIN=tuning({
 holdMs:[2000,300,6000,'Hold (ms)'],
 startSpeed:[90,0,720,'Initial rotation (degrees/s)'],
 maxSpeed:[1440,360,3000,'Final rotation (degrees/s)'],
 resetMs:[350,100,1200,'Release recovery (ms)'],
 takeoffMs:[500,150,1500,'Takeoff (ms)'],
 takeoffScale:[4,1.2,6,'Takeoff scale']
});
