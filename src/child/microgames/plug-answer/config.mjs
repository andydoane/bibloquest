import {tuning,CONNECTION_LAYOUT_SETTINGS} from '../shared/config.mjs';
export const PLUG=tuning({
 ...CONNECTION_LAYOUT_SETTINGS,
 cordWidth:[190,60,250,'Cord width (source pixels)'],
 cordCurve:[.65,.1,1.5,'Cord curvature'],
 connectedMs:[180,50,800,'Connection pause (ms)'],
 glowMs:[500,100,1500,'Correct glow (ms)'],
 burstMs:[400,150,1000,'Wrong burst (ms)']
});
