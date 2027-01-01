import {tuning} from '../shared/config.mjs';
export const DOOR=tuning({
 scale:[1,.65,1.25,'Door scale'],labelGap:[8,0,24,'Answer-to-door gap (px)'],
 columnGap:[16,8,40,'Horizontal door gap (px)'],rowGap:[16,8,40,'Vertical door gap (px)'],
 intervalMs:[500,200,1200,'Maximum knock interval (ms)',true],sequenceMs:[1000,400,3000,'Maximum sequence duration (ms)',true],
 knockMs:[100,50,250,'Individual knock duration (ms)',true],knockIntensity:[.07,.02,.18,'Knock compression (fraction)'],
 openingSpeed:[2.5,.5,5,'Door opening playback speed'],wobbleMs:[350,150,900,'Incorrect wobble duration (ms)',true],wobbleIntensity:[.06,.02,.15,'Incorrect wobble distance (door width fraction)']
});
