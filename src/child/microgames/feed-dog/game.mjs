import {createDeliveryGame} from '../shared/delivery-game.mjs';
import {DOG} from '../shared/delivery-config.mjs';
export function createFeedDog(options){return createDeliveryGame({...options,mode:'dog',config:DOG.configure(options.config)})}
