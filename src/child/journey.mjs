import {assignedTrailGame,newTrailSchedule,validTrailSchedule} from './trail/registry.mjs';
import {selectMicrogame} from './microgames/registry.mjs';
import {gemSlot,validGems,addGem} from './reading-gems.mjs';
import {validFinale,finaleComplete,finaleTotals} from './finale/engine.mjs';
// Guided prototype progress is separate from visual preview state and curriculum.
// One active story in this slice. Treasure state belongs to that story.
export const STORAGE_KEY='bibloquest.guided-prototype.v1';
export const STEPS=Object.freeze(['ready','bible','think','challenge','prayer','trail']);
const FINAL_STEPS=Object.freeze(['ready','bible','think','prayer','challenge','trail']);
export const stepsForDay=day=>day===6?FINAL_STEPS:STEPS;
const REVIEWABLE=Object.freeze(['ready','bible','think','prayer']);
export const localDate=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
export function validDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const d=new Date(value+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;
}
export function freshProgress(storyId='ot55'){
 return {version:1,storyId,completedDates:[],started:false,step:0,screen:'ready',pending:false,instructed:false,showInstructions:true,questionSessions:{},challengeGames:[],trailSchedule:null,trailProgressMs:0,trailSteps:0,trailMapSeen:false,trailFirstFoot:null,trailElapsedMs:0,finaleSession:null,treasureState:null,quizBest:null,readingGems:[]};
}
// Developer test clock only. Date strings represent civil days; use UTC
// arithmetic so DST and local time zones cannot change the seeded dates.
export function seedTestProgress(storyId,day,date){
 if(!Number.isInteger(day)||day<1||day>6||!validDate(date))throw Error('Invalid test day or date');
 const completedDates=Array.from({length:day-1},(_,i)=>{
  const prior=new Date(date+'T12:00:00Z');
  prior.setUTCDate(prior.getUTCDate()-(day-1-i));
  return prior.toISOString().slice(0,10);
 });
 if(!completedDates.every(validDate))throw Error('Not enough preceding calendar dates');
 return {...freshProgress(storyId),completedDates};
}
function screens(day,step){const activity=stepsForDay(day)[step];return activity==='think'?['think','bite']:activity==='trail'?['trail-task','trail']:[activity]}
const activeDay=p=>Math.min(6,p.completedDates.length+1);
export function readProgress(raw,storyId='ot55'){
 if(raw===null||raw===undefined)return freshProgress(storyId);
 const p=JSON.parse(raw);
 if(!p||p.version!==1||p.storyId!==storyId||!Array.isArray(p.completedDates)||p.completedDates.length>6||
 !p.completedDates.every((d,i)=>validDate(d)&&(!i||d>p.completedDates[i-1]))||
 !Number.isInteger(p.step)||p.step<0||p.step>5||!screens(activeDay(p),p.step).includes(p.screen)||
 !['started','pending','instructed','showInstructions'].every(k=>typeof p[k]==='boolean')||
 (p.questionSessions!==undefined&&(!p.questionSessions||typeof p.questionSessions!=='object'||Array.isArray(p.questionSessions)))||
 (!p.started&&(p.step!==0||p.screen!=='ready'||p.pending||p.instructed||Object.keys(p.questionSessions??{}).length))||
 (p.started&&p.completedDates.length===6)||
 (p.pending&&p.screen!==screens(activeDay(p),p.step).at(-1)))throw Error('Unsupported or invalid prototype progress');
 const challengeGames=p.challengeGames??[];
 if(!validChallengeGames(challengeGames,p))throw Error('Invalid saved Challenge games');
 const trailSchedule=p.trailSchedule??null,trailProgressMs=p.trailProgressMs??0;
 if(trailSchedule!==null&&!validTrailSchedule(trailSchedule))throw Error('Invalid saved trail schedule');
 const game=assignedTrailGame(p);
 if(!Number.isInteger(trailProgressMs)||trailProgressMs<0||trailProgressMs>(game.kind==='timed'?game.total:0)||p.step!==5&&trailProgressMs)throw Error('Invalid saved timed trail progress');
 const trailSteps=p.trailSteps??(p.screen==='trail'&&game.kind==='steps'?game.total:0),trailMapSeen=p.trailMapSeen??(p.pending&&p.screen==='trail');
 if(!Number.isInteger(trailSteps)||trailSteps<0||trailSteps>(game.kind==='steps'?game.total:0)||typeof trailMapSeen!=='boolean'||(p.step!==5&&(trailSteps||trailMapSeen))||(p.screen==='trail'&&(game.kind==='timed'?trailProgressMs:trailSteps)!==game.total)||(trailMapSeen&&p.screen!=='trail'))throw Error('Invalid saved trail progress');
 const trailFirstFoot=p.trailFirstFoot===undefined?(trailSteps?'left':null):p.trailFirstFoot;
 const trailElapsedMs=p.trailElapsedMs===undefined?(trailSteps?null:0):p.trailElapsedMs;
 if((trailSteps?!['left','right'].includes(trailFirstFoot):trailFirstFoot!==null)||(trailElapsedMs!==null&&(!Number.isFinite(trailElapsedMs)||trailElapsedMs<0))||(!trailSteps&&trailElapsedMs!==0))throw Error('Invalid saved trail timing');
 const finaleSession=p.finaleSession??null;
 if(finaleSession!==null&&(!finaleSession||typeof finaleSession!=='object'||Array.isArray(finaleSession)||p.completedDates.length<5||p.completedDates.length===5&&(!p.started||p.step<stepsForDay(6).indexOf('challenge'))))throw Error('Invalid saved finale state');
 // Legacy six-day completions are entitled to a chest even without a saved finale.
 const treasureState=p.treasureState===undefined?(p.completedDates.length===6?'pending':null):p.treasureState;
 if(p.completedDates.length===6?!['pending','earned','complete'].includes(treasureState):treasureState!==null)throw Error('Invalid saved treasure state');
 const quizBest=p.quizBest??null;
 if(quizBest!==null&&(!['earned','complete'].includes(treasureState)||!validQuizBest(quizBest)))throw Error('Invalid saved quiz record');
 const readingGems=p.readingGems===undefined?[]:p.readingGems;
 if(!validGems(readingGems)||readingGems.some(slot=>!canCollectReadingGem(p,Math.ceil(slot/2),slot%2?'scripture':'explanation')))throw Error('Invalid saved reading gems');
 return {...freshProgress(storyId),...p,challengeGames,trailSchedule,trailProgressMs,trailSteps,trailMapSeen,trailFirstFoot,trailElapsedMs,finaleSession,treasureState,quizBest,readingGems};
}
export function status(p,date){
 if(!validDate(date))throw Error('Invalid local date');
 if(p.completedDates.length===6)return 'finished';
 if(p.completedDates.length&&date<=p.completedDates.at(-1))return 'waiting';
 return p.started?'resume':'available';
}
export const resumeScreen=p=>p.completedDates.length===6?(p.treasureState==='complete'?'tomorrow':'treasure-discovery'):p.pending?'checklist':p.screen;
export function startDay(p,date){
 if(status(p,date)!=='available')return p;
 return {...p,started:true};
}
export function dismissInstruction(p){
 if(!p.started||p.pending)return p;
 return {...p,instructed:true};
}
export function shouldInstruct(p){
 return p.started&&!p.pending&&!p.instructed&&(p.showInstructions||p.screen==='bible')&&(p.step<5&&p.screen===stepsForDay(activeDay(p))[p.step]||p.screen==='trail-task');
}
export function instructionPreference(p,show){
 // Opt-out only after the first complete story. Re-enable anytime.
 return show||p.completedDates.length===6?{...p,showInstructions:!!show}:p;
}
export function finishScreen(p,screen){
 if(!p.started||p.pending||p.screen!==screen)return p;
 if(screen==='trail-task'&&!trailComplete(p))return p;
 if(screen==='challenge'&&p.completedDates.length===5&&(!p.finaleSession||p.finaleSession.index!==10||p.finaleSession.answers?.length!==10))return p;
 const sequence=screens(activeDay(p),p.step);
 if(screen!==sequence.at(-1))return {...p,screen:sequence[1]};
 return {...p,pending:true};
}
export function checkActivity(p,date){
 if(!p.started||!p.pending||status(p,date)!=='resume')return p;
 if(p.step<5)return {...p,step:p.step+1,screen:screens(activeDay(p),p.step+1)[0],pending:false,instructed:false};
 return completeTrailDay(p,date);
}
function completeTrailDay(p,date){
 const final=p.completedDates.length===5;
 return {...freshProgress(p.storyId),showInstructions:p.showInstructions,challengeGames:p.challengeGames??[],trailSchedule:p.trailSchedule??null,completedDates:[...p.completedDates,date],finaleSession:final?p.finaleSession:null,treasureState:final?'pending':null,readingGems:p.readingGems??[]};
}
// On day six, tapping the final trail key is the Trail checkoff. Save
// the day and entitlement in one transition, before leaving Footsteps.
export function collectFinalKey(p,date){
 if(p.completedDates.length!==5||status(p,date)!=='resume'||p.pending||p.screen!=='trail-task'||!trailComplete(p))return p;
 return completeTrailDay(p,date);
}
export const treasureEarned=p=>p.completedDates.length===6&&['earned','complete'].includes(p.treasureState);
// Independent personal bests from completed attempts only. Keep the original
// finale intact; legacy completions without a recorded finale have no record.
function validQuizBest(b){
 return !!b&&Number.isInteger(b.correct)&&b.correct>=0&&b.correct<=10&&Number.isInteger(b.points)&&b.points%10===0&&b.points>=b.correct*100&&b.points<=b.correct*400;
}
function combineBest(a,b){
 if(!a)return b;if(!b)return a;
 return {correct:Math.max(a.correct,b.correct),points:Math.max(a.points,b.points)};
}
export function bestQuizRecord(p,questions){
 const original=validFinale(questions,p.finaleSession)&&finaleComplete(p.finaleSession)?finaleTotals(p.finaleSession):null;
 return combineBest(original,p.quizBest??null);
}
export function recordQuizReplay(p,questions,attempt){
 if(!treasureEarned(p)||!validFinale(questions,attempt)||!finaleComplete(attempt))return p;
 const prior=bestQuizRecord(p,questions),quizBest=combineBest(prior,finaleTotals(attempt));
 if(prior&&prior.correct===quizBest.correct&&prior.points===quizBest.points)return p;
 return {...p,quizBest};
}
export function awardTreasure(p){
 if(p.completedDates.length!==6||p.treasureState!=='pending')return p;
 return {...p,treasureState:'earned'};
}
export function finishTreasure(p){
 if(!treasureEarned(p)||p.treasureState!=='earned')return p;
 return {...p,treasureState:'complete'};
}
export function canReview(p,day,step){
 return Number.isInteger(day)&&day>=1&&day<=6&&Number.isInteger(step)&&REVIEWABLE.includes(reviewScreen(day,step))&&
 (day<=p.completedDates.length||(day===p.completedDates.length+1&&p.started&&step<p.step));
}
export const reviewScreen=(day,step)=>stepsForDay(day)[step];
export function canCollectReadingGem(p,day,section){
 return gemSlot(day,section)!==null&&(day<=p.completedDates.length||
  day===p.completedDates.length+1&&p.started&&p.step>=(section==='scripture'?1:2));
}
export function collectReadingGem(p,day,section){
 if(!canCollectReadingGem(p,day,section))return p;
 const prior=p.readingGems??[],readingGems=addGem(prior,gemSlot(day,section));
 return readingGems===prior?p:{...p,readingGems};
}

export function saveTrailStep(p,count,{firstFoot=p.trailFirstFoot??'left',elapsedMs=p.trailElapsedMs}={}){
 if(!p.started||p.pending||p.screen!=='trail-task'||!Number.isInteger(count)||assignedTrailGame(p).kind!=='steps'||count!==p.trailSteps+1||count>assignedTrailGame(p).total)return p;
 if(!['left','right'].includes(firstFoot)||(p.trailSteps&&p.trailFirstFoot!==firstFoot)||!validElapsed(p.trailElapsedMs,elapsedMs))return p;
 return {...p,trailSteps:count,trailFirstFoot:firstFoot,trailElapsedMs:elapsedMs};
}
export function markTrailMapSeen(p){
 if(!p.started||p.pending||p.screen!=='trail'||p.trailMapSeen)return p;
 return {...p,trailMapSeen:true};
}

function validElapsed(previous,next){return previous===null?next===null:Number.isFinite(next)&&next>=previous}
export function saveTrailTiming(p,count,{firstFoot,elapsedMs}){
 if(!p.started||p.pending||p.screen!=='trail-task'||count!==p.trailSteps||count===0||count===assignedTrailGame(p).total||firstFoot!==p.trailFirstFoot||!validElapsed(p.trailElapsedMs,elapsedMs)||elapsedMs===p.trailElapsedMs)return p;
 return {...p,trailElapsedMs:elapsedMs};
}

// Assign once at first trail entry and persist the entire six-day bag. No
// cross-version reshuffling or migration is needed for the owner test cycle.
export function assignTrailSchedule(p,random=Math.random){
 if(p.trailSchedule||p.trailSteps||p.screen!=='trail-task'||!p.started||p.pending)return p;
 return {...p,trailSchedule:newTrailSchedule(random)};
}
export function trailComplete(p){
 const game=assignedTrailGame(p);
 return (game.kind==='timed'?p.trailProgressMs:p.trailSteps)===game.total;
}
export function saveTimedTrailProgress(p,ms){
 const game=assignedTrailGame(p);
 if(!p.started||p.pending||p.screen!=='trail-task'||game.kind!=='timed'||!Number.isInteger(ms)||ms<=p.trailProgressMs||ms>game.total)return p;
 return {...p,trailProgressMs:ms};
}

// A per-story history, independent of daily question sessions. Unknown
// retired game IDs remain harmless history rather than invalidating a quest.
function validChallengeGames(entries,p){
 if(!Array.isArray(entries)||entries.length>25)return false;
 const seen=new Set();let lastDay=0;
 for(const entry of entries){
  if(!entry||!Number.isInteger(entry.day)||entry.day<1||entry.day>5||
     entry.day>p.completedDates.length+(p.started&&p.step>=3?1:0)||entry.day<lastDay||
     typeof entry.questionId!=='string'||!entry.questionId||
     !(entry.gameId===null||typeof entry.gameId==='string'&&entry.gameId.length>0))return false;
  const key=entry.day+':'+entry.questionId;
  if(seen.has(key))return false;
  seen.add(key);lastDay=entry.day;
 }
 return true;
}
export function assignChallengeGame(p,question,random=Math.random){
 const day=activeDay(p),history=p.challengeGames??[];
 if(!p.started||p.pending||p.screen!=='challenge'||day>5||history.some(e=>e.day===day&&e.questionId===question.id))return p;
 const game=selectMicrogame(question,history.map(e=>e.gameId),random);
 return {...p,challengeGames:[...history,{day,questionId:question.id,gameId:game?.id??null}]};
}
