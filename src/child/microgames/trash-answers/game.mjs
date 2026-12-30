import {createDeliveryGame} from '../shared/delivery-game.mjs';
import {TRASH} from '../shared/delivery-config.mjs';
export function createTrashAnswers(options){return createDeliveryGame({...options,mode:'trash',config:TRASH.configure(options.config)})}
