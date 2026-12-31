import {tuning} from '../shared/config.mjs';
export const STEP=tuning({
 rowHeight:[1,1,2.5,'Answer height multiplier'],rowSpacing:[.32,.12,.8,'Answer gap (row fraction)'],
 footScale:[.85,.45,1.4,'Foot width (answer width fraction)'],
 descentMs:[313,80,800,'Foot descent (ms)'],squashMs:[100,30,400,'Squash duration (ms)'],holdMs:[188,0,600,'Impact hold (ms)'],retractMs:[313,80,800,'Retraction duration (ms)'],
 squash:[.15,.05,.5,'Squashed height fraction'],particles:[22,5,40,'Impact particles',true],
 footVariant:[0,0,4,'Foot variant (0 cycle, 1 light, 2 dark, 3 shoe light, 4 shoe dark)',true]
});
