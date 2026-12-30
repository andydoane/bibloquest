import {createDeliveryGame} from '../shared/delivery-game.mjs';
import {CAT} from '../shared/delivery-config.mjs';
export function createFeedCat(options){return createDeliveryGame({...options,mode:'cat',config:CAT.configure(options.config)})}
