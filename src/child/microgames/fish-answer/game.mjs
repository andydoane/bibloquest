import {createMovingGame} from '../shared/moving-game.mjs';
import {FISH} from '../shared/moving-config.mjs';
export function createFishAnswer(options){return createMovingGame({...options,mode:'fish',config:FISH.configure(options.config)})}
