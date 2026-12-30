import {INFLATE} from './config.mjs';
import {createAnswerAction} from '../shared/answer-action.mjs';
export function createInflateAnswer(options){
 return createAnswerAction({...options,mode:'inflate',config:INFLATE.configure(options.config)});
}
