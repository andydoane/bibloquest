import {PLUG} from './config.mjs';
import {createConnectionGame} from '../shared/connection-game.mjs';
export function createPlugAnswer(options){
 return createConnectionGame({...options,mode:'plug',config:PLUG.configure(options.config)});
}
