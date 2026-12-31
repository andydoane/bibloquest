import {createMovingGame} from '../shared/moving-game.mjs';
import {BOUNCE} from '../shared/moving-config.mjs';
export function createBouncingAnswers(options){return createMovingGame({...options,mode:'bounce',config:BOUNCE.configure(options.config)})}
