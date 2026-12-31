import {createEliminationGame} from '../shared/elimination-game.mjs';
import {POKE} from '../shared/elimination-config.mjs';
export function createPokeAnswers(options){return createEliminationGame({...options,mode:'poke',config:POKE.configure(options.config)})}
