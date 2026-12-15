import {createFootsteps} from './footsteps/game.mjs';
export const TRAIL_GAMES=Object.freeze([Object.freeze({id:'footsteps',name:'Footsteps',total:50,instructions:'Tap either button to start. Keep alternating L and R to walk down the trail and reach the checkmark! In single-button mode, tap the button for each step.',create:createFootsteps})]);
