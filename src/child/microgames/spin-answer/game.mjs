import {SPIN} from './config.mjs';
import {createAnswerAction} from '../shared/answer-action.mjs';
export function createSpinAnswer(options){
 const config=SPIN.configure(options.config);
 if(config.maxSpeed<config.startSpeed)throw Error('Final rotation speed must not be less than initial speed');
 return createAnswerAction({...options,mode:'spin',config});
}
