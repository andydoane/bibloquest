import {createFoodSlice} from './food-slice/game.mjs';
import {FOOD_SLICE} from './food-slice/config.mjs';
import {createInflateAnswer} from './inflate-answer/game.mjs';
import {INFLATE} from './inflate-answer/config.mjs';
import {createTapAnswer} from './tap-answer/game.mjs';
import {TAP} from './tap-answer/config.mjs';
import {createSpinAnswer} from './spin-answer/game.mjs';
import {SPIN} from './spin-answer/config.mjs';
import {createPlugAnswer} from './plug-answer/game.mjs';
import {PLUG} from './plug-answer/config.mjs';
import {createInsertKey} from './insert-key/game.mjs';
import {KEY} from './insert-key/config.mjs';
import {createFeedDog} from './feed-dog/game.mjs';
import {createFeedCat} from './feed-cat/game.mjs';
import {createTrashAnswers} from './trash-answers/game.mjs';
import {DOG,CAT,TRASH} from './shared/delivery-config.mjs';
import {createPokeAnswers} from './poke-answers/game.mjs';
import {createBurnAnswers} from './burn-answers/game.mjs';
import {POKE,BURN} from './shared/elimination-config.mjs';
import {createStepAnswer} from './step-answer/game.mjs';
import {STEP} from './step-answer/config.mjs';
import {createRotateArrow} from './rotate-arrow/game.mjs';
import {createRotatingAnswers} from './rotating-answers/game.mjs';
import {ARROW,ROTATING} from './shared/rotation-config.mjs';
import {createFishAnswer} from './fish-answer/game.mjs';
import {createCarAnswers} from './car-answers/game.mjs';
import {createBouncingAnswers} from './bouncing-answers/game.mjs';
import {FISH,CARS,BOUNCE} from './shared/moving-config.mjs';
import {createUnscramble} from './unscramble/game.mjs';
import {UNSCRAMBLE} from './unscramble/config.mjs';
import {eligibleWord} from './unscramble/geometry.mjs';
import {createKnockDoor} from './knock-door/game.mjs';
import {DOOR} from './knock-door/config.mjs';
const movingLayout=Object.freeze({questionPreset:'compact',playLayout:'edge-to-edge',maxChoices:4});
const animalFeedback=animal=>Object.freeze({correct:'challenge-microgames/'+animal+'-correct.png',retry:'challenge-microgames/'+animal+'-incorrect.png'});
const choiceFormats=Object.freeze(['singleWordChoice','multipleChoice','trueFalse','fillBlank']);
const choiceGame=(id,name,instructions,create,tuning,layout={})=>Object.freeze({id,name,formats:choiceFormats,questionPreset:'standard',playLayout:'reserved',instructions,create,tuning,...layout});
const connectionLayout=Object.freeze({playLayout:'edge-to-edge',questionPreset:'compact',maxChoices:3});
export const MICROGAMES=Object.freeze([
 Object.freeze({id:'food-slice',name:'Food Slice',formats:choiceFormats,maxChoices:3,questionPreset:'standard',playLayout:'edge-to-edge',instructions:'Tap to slice the correct answer as it flies up. If you miss it, it will come back!',create:createFoodSlice,tuning:FOOD_SLICE}),
 choiceGame('inflate-answer','Inflate the Answer','Hold the correct answer until it grows and pops!',createInflateAnswer,INFLATE),
 choiceGame('tap-answer','Tap the Answer','Keep tapping the correct answer until it grows and pops!',createTapAnswer,TAP),
 choiceGame('spin-answer','Spin the Answer','Hold the correct answer until it spins and takes off!',createSpinAnswer,SPIN),
 choiceGame('plug-answer','Plug In the Right Answer','Drag the plug to the outlet beside the correct answer.',createPlugAnswer,PLUG,connectionLayout),
 choiceGame('insert-key','Insert the Key','Drag the key to the lock beside the correct answer.',createInsertKey,KEY,connectionLayout),
 choiceGame('feed-dog','Feed the Dog','Drag the correct answer to feed the dog.',createFeedDog,DOG,{...connectionLayout,feedbackImages:animalFeedback('dog')}),
 choiceGame('feed-cat','Feed the Cat','Drag the correct answer to feed the cat.',createFeedCat,CAT,{...connectionLayout,feedbackImages:animalFeedback('cat')}),
 choiceGame('trash-answers','Trash the Wrong Answers','Drag wrong answers into the trash can. Close the lid when one answer remains.',createTrashAnswers,TRASH,connectionLayout),
 choiceGame('poke-answers','Poke the Wrong Answers','Drag the thumbtack to pop the wrong answers. Leave the correct answer!',createPokeAnswers,POKE,connectionLayout),
 choiceGame('burn-answers','Burn the Wrong Answers','Drag the match to burn the wrong answers. Leave the correct answer!',createBurnAnswers,BURN,connectionLayout),
 choiceGame('step-answer','Step on the Answer','Tap the correct answer to stomp it!',createStepAnswer,STEP,{maxChoices:3}),
 choiceGame('rotate-arrow','Rotate the Arrow','Tap the arrow to stop it pointing at the correct answer. Tap again to resume. Press Check Answer when ready.',createRotateArrow,ARROW,{maxChoices:2,questionPreset:'compact'}),
 choiceGame('rotating-answers','Rotating Answers','Hold the ball to rotate the answers. Release when the correct answer is at the top, then press Check Answer.',createRotatingAnswers,ROTATING,{maxChoices:2,questionPreset:'compact'}),
 choiceGame('fish-answer','Fish the Answer','Tap the fish carrying the correct answer.',createFishAnswer,FISH,movingLayout),
 choiceGame('car-answers','Car Answers','Tap the car carrying the correct answer.',createCarAnswers,CARS,movingLayout),
 choiceGame('bouncing-answers','Bouncing Answers','Find the correct answer above, then tap its matching bouncing target.',createBouncingAnswers,BOUNCE,movingLayout),
 choiceGame('unscramble','Unscramble','Tap the letters in order to spell the answer.',createUnscramble,UNSCRAMBLE,{formats:Object.freeze(['singleWordChoice','multipleChoice','fillBlank']),eligible:eligibleWord,wordAssembly:true,questionPreset:'compact'}),
 choiceGame('knock-door','Knock on the Door','Knock three times quickly on the door of the correct answer!',createKnockDoor,DOOR,{maxChoices:4,questionPreset:'compact'})
]);
export function compatibleGames(question){return MICROGAMES.filter(game=>game.enabled!==false&&game.formats.includes(question.kind)&&(!game.eligible||game.eligible(question)))}
// Prefer an eligible game not yet seen in this devotional; once eligible
// games are exhausted, avoid the preceding selection when possible.
export function selectMicrogame(question,history=[],random=Math.random){
 const eligible=compatibleGames(question);
 if(!eligible.length)return null;
 const used=new Set(history.filter(Boolean)),unused=eligible.filter(g=>!used.has(g.id));
 let pool=unused.length?unused:eligible;
 const alternatives=pool.filter(g=>g.id!==history.filter(Boolean).at(-1));
 if(alternatives.length)pool=alternatives;
 return pool[Math.floor(random()*pool.length)];
}
export function microgameById(question,id){return compatibleGames(question).find(g=>g.id===id)??null}
