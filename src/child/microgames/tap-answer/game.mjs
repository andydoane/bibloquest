import {TAP} from './config.mjs';
import {createAnswerAction} from '../shared/answer-action.mjs';
export function createTapAnswer(options){
 return createAnswerAction({...options,mode:'tap',config:TAP.configure(options.config)});
}
