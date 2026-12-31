import {createMovingGame} from '../shared/moving-game.mjs';
import {CARS} from '../shared/moving-config.mjs';
export function createCarAnswers(options){return createMovingGame({...options,mode:'car',config:CARS.configure(options.config)})}
