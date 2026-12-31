import {tuning} from './config.mjs';
const common={cycleMs:[5000,1500,10000,'Full rotation (ms)'],snapTolerance:[15,5,45,'Snap tolerance (degrees)'],snapMs:[200,0,500,'Snap duration (ms)']};
export const ARROW=tuning({...common,arrowScale:[.35,.2,.6,'Arrow diameter (field width fraction)'],answerGap:[24,8,64,'Answer/arrow spacing (px)']});
const wheel=tuning({...common,arcAngle:[0,0,165,'Arc angle (0 auto, 90–165 manual)'],arcThickness:[.32,.2,.48,'Arc thickness (radius fraction)'],ballScale:[.42,.25,.65,'Ball diameter (wheel diameter fraction)'],arcGap:[.06,.02,.18,'Ball clearance (radius fraction)'],cornerRadius:[8,0,20,'Arc corner radius (px)']});

export const ROTATING={...wheel,configure(values){const c=wheel.configure(values);if(c.arcAngle!==0&&c.arcAngle<90)throw Error('Arc angle must be 0 (auto) or 90–165 degrees');return c}};
