import {createEliminationGame} from '../shared/elimination-game.mjs';
import {BURN} from '../shared/elimination-config.mjs';
export function createBurnAnswers(options){return createEliminationGame({...options,mode:'burn',config:BURN.configure(options.config)})}
