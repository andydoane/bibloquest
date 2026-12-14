import {createFoodSlice} from './food-slice/game.mjs';
export const MICROGAMES=Object.freeze([
 Object.freeze({id:'food-slice',name:'Food Slice',formats:Object.freeze(['trueFalse']),instructions:'Tap the flying food with the correct answer. If you miss it, more food will come!',create:createFoodSlice})
]);
export function compatibleGames(question){return MICROGAMES.filter(game=>game.formats.includes(question.kind))}
export function selectMicrogame(question){return compatibleGames(question)[0]??null}
