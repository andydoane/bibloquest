import {tuning} from '../shared/config.mjs';
import {SHACKLE_LIFT} from '../shared/connection-art.mjs';
export const KEY=tuning({
 artworkScale:[1,.65,1.5,'Artwork scale'],
 contactTolerance:[.18,0,.5,'Contact tolerance (target height)'],
 enlargedScale:[1,.5,1.3,'Enlarged lock (feedback diameter)'],
 moveMs:[300,100,1000,'Move to center / return (ms)'],
 liftFraction:[SHACKLE_LIFT,0,.4,'Shackle lift (lock height)'],
 liftMs:[250,80,1000,'Unlock (ms)'],
 shakeFraction:[.075,.01,.2,'No shake (lock width)'],
 shakeMs:[360,100,1000,'No shake (ms)'],
 holdMs:[500,100,1500,'Unlocked pause (ms)']
});
