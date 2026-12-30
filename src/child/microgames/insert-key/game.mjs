import {KEY} from './config.mjs';
import {createConnectionGame} from '../shared/connection-game.mjs';
export function createInsertKey(options){
 return createConnectionGame({...options,mode:'key',config:KEY.configure(options.config)});
}
