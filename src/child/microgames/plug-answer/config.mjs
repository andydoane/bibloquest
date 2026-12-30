import {tuning} from '../shared/config.mjs';
export const PLUG=tuning({
 artworkScale:[1,.65,1.5,'Artwork scale'],
 contactTolerance:[.18,0,.5,'Contact tolerance (target height)'],
 cordWidth:[190,60,250,'Cord width (source pixels)'],
 cordCurve:[.65,.1,1.5,'Cord curvature'],
 connectedMs:[180,50,800,'Connection pause (ms)'],
 glowMs:[500,100,1500,'Correct glow (ms)'],
 burstMs:[400,150,1000,'Wrong burst (ms)']
});
