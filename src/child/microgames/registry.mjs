import {createFoodSlice} from './food-slice/game.mjs';
export const MICROGAMES=Object.freeze([
 Object.freeze({id:'food-slice',name:'Food Slice',formats:Object.freeze(['trueFalse']),questionPreset:'standard',playLayout:'edge-to-edge',instructions:'Tap to slice the correct answer. True and False take turns flying up. If you miss one, it will come back!',create:createFoodSlice})
]);
export function compatibleGames(question){return MICROGAMES.filter(game=>game.formats.includes(question.kind))}
export function selectMicrogame(question){return compatibleGames(question)[0]??null}
