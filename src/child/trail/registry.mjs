import {createFootsteps} from './footsteps/game.mjs';
import {createTrailJump} from './trail-jump/game.mjs';
import {JUMP_CONFIG} from './trail-jump/config.mjs';
import {trailSchedule} from './schedule.mjs';
export const TRAIL_GAMES=Object.freeze([
 Object.freeze({id:'footsteps',name:'Footsteps',kind:'steps',total:50,instructions:'Tap either button to start. Keep alternating L and R to walk down the trail and reach the checkmark! In single-button mode, tap the button for each step.',create:createFootsteps}),
 Object.freeze({id:'trail-jump',name:'Trail Jump',kind:'timed',total:JUMP_CONFIG.goalMs,instructions:'Your shoes walk automatically. Tap the trail to jump over the pits! If you fall, try again. Your progress is saved.',create:createTrailJump})
]);
export const gameById=id=>TRAIL_GAMES.find(g=>g.id===id);
export const newTrailSchedule=(random=Math.random)=>trailSchedule(TRAIL_GAMES.map(g=>g.id),random);
export const validTrailSchedule=s=>Array.isArray(s)&&s.length===6&&s.every(id=>gameById(id));
export const assignedTrailGame=p=>gameById(p.trailSchedule?.[Math.min(5,p.completedDates.length)])??TRAIL_GAMES[0];
