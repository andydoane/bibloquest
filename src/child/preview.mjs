import {showLordsPrayerInfo,prayerHint} from './prayer-view.mjs';
import {STEPS,stepsForDay,localDate,validDate,freshProgress,seedTestProgress,status,resumeScreen,startDay,dismissInstruction,shouldInstruct,instructionPreference,finishScreen,checkActivity,canReview,reviewScreen,saveTrailStep,assignChallengeGame,assignTrailSchedule,saveTimedTrailProgress,markTrailMapSeen,saveTrailTiming,collectFinalKey,treasureEarned,awardTreasure,finishTreasure,bestQuizRecord,recordQuizReplay,collectReadingGem,canCollectReadingGem} from './journey.mjs';
import {newPresentation,filledPrompt,displayPrompt,validateQuestionSessions,nextQuestion,recapKey} from './question-engine.mjs';
import {questionView} from './question-view.mjs';
import {questionArea} from './question-area.mjs';
import {newFinale,validFinale,finaleComplete,answerFinale,acknowledgeFinale,finaleTotals} from './finale/engine.mjs';
import {createFinaleView,quizScorePanel} from './finale/view.mjs';
import {createTreasureView} from './treasure/view.mjs';
import {createEffects,EFFECT_NAMES} from './effects/effects.mjs';
import {MICROGAMES,microgameById} from './microgames/registry.mjs';
import {loadConnectionArtwork} from './microgames/shared/connection-art.mjs';
import {loadMovingArtwork} from './microgames/shared/moving-art.mjs';
import {loadEliminationArtwork} from './microgames/shared/elimination-art.mjs';
import {createMicrogameHost} from './microgames/host.mjs';
import {createTrailHost,createTimedTrailHost} from './trail/host.mjs';
import {TRAIL_GAMES,gameById,assignedTrailGame} from './trail/registry.mjs';
import {JUMP_CONFIG,jumpConfig} from './trail/trail-jump/config.mjs';
import {createProgressMap} from './trail/progress-map.mjs';
import {createTrailDesigner,newTrailDraft} from './trail/designer.mjs';
import {el,button,img,icon,createShell,loadShellAssets,activeDelay,promptText,renderPromptText} from './ui-shell.mjs';
import {COLORS,devotionalPalette,pathTextColor,ACTIVITIES,SCREENS,TRAILS,tabletLayout,wordmarkColors,completedCircleColor,contrastingText,checklistRowState} from './layout.mjs';
import {renderChildPassage,scriptureBody,explanationBody,storyInfoBody,storyReadingBody,readingNavigation,framedStory,dailyCompletionBody} from './story-review.mjs';
import {gemSlot,addGem,createReadingGems} from './reading-gems.mjs';
import {readingWordCount,pacingThreshold,pacingEligible,createPacingVisit,renderBiteWords} from './reading-engagement.mjs';
import {STORY_PATHS,storyById,pathById,pathForStory,storyStatus} from './story-catalog.mjs';
import {catalogHeader,createPathCarousel,storyListView,storyDetailView,summaryDialog} from './story-selection.mjs';
import {isAppTesting} from './app-testing.mjs';
import {openProfiles,childProfile,replaceChild,journeyFor,gemBalance,ownedStories,selectQuest,questStatus,reserveDay,saveJourney,canAdvanceQA,advanceQA} from './profile-store.mjs';
const appEntry=document.body.dataset.entry==='app';
const appTesting=isAppTesting(document.body.dataset.entry,location.href);
const $=id=>document.getElementById(id);
const app=$('app'),stage=$('stage');
let gameHost=null,questionFit=null,playEffects=null,trailHost=null,activeTrailGame=null,activeTrailTotal=null,mapView=null,finaleView=null,treasureView=null,readingGemsView=null,pathCarousel=null;
let visualFinale=null,playFinale=null,replayFinale=null,visualBest=null,visualGems=[];
const trailDraft=newTrailDraft();let trailPlaySession=null,trailVisualSession=null;
const newTrailSession=(count=0)=>({count,firstFoot:count?'left':null,elapsedMs:count?null:0,introduced:false});
const seenGameInstructions=new Set();
let playgroundSession=null,scriptureSamples=null,scriptureSamplesRequest=null,scriptureSamplesFailed=false;
const gamePreferences=new Map();
const challengeFeedback=(result,anchor,done,images)=>answerFeedback(result,anchor,done,{preset:'challenge',images});
let questionAdvance=null,activityVisit=null;
const presentationPauses=new Set(document.hidden?['hidden']:[]);
function setPresentationPaused(reason,value){
 if(value)presentationPauses.add(reason);else presentationPauses.delete(reason);
 questionAdvance?.setPaused(reason,value);ui.setFeedbackPaused(reason,value);
 activityVisit?.pacing?.setPaused(reason,value);
 app.querySelector('.bite-poster-text')?.classList.toggle('bite-paused',presentationPauses.size>0);
}
function scheduleCorrectAdvance(next){
 if(questionAdvance)return;
 questionAdvance=activeDelay(next);
 for(const reason of presentationPauses)questionAdvance.setPaused(reason,true);
 questionAdvance.start(500);
}
function destroyPresentation(){pathCarousel?.destroy();pathCarousel=null;questionAdvance?.destroy();questionAdvance=null;readingGemsView?.destroy();readingGemsView=null;treasureView?.destroy();treasureView=null;finaleView?.destroy();finaleView=null;trailHost?.destroy();trailHost=null;activeTrailGame=null;activeTrailTotal=null;mapView?.destroy();mapView=null;gameHost?.destroy();gameHost=null;questionFit?.disconnect();questionFit=null;playEffects?.destroy();playEffects=null}
function modalChanged(open){setPresentationPaused('modal',open);readingGemsView?.setPaused('modal',open);treasureView?.setPaused('modal',open);finaleView?.setPaused('modal',open);gameHost?.setPaused('modal',open);trailHost?.setPaused('modal',open);mapView?.setPaused('modal',open)}
document.addEventListener('visibilitychange',()=>{setPresentationPaused('hidden',document.hidden);readingGemsView?.setPaused('hidden',document.hidden);treasureView?.setPaused('hidden',document.hidden);finaleView?.setPaused('hidden',document.hidden);gameHost?.setPaused('hidden',document.hidden);trailHost?.setPaused('hidden',document.hidden);mapView?.setPaused('hidden',document.hidden)});
window.addEventListener('pagehide',()=>{setPresentationPaused('pagehide',true);gameHost?.setPaused('pagehide',true);readingGemsView?.setPaused('pagehide',true);treasureView?.setPaused('pagehide',true);trailHost?.setPaused('pagehide',true);finaleView?.setPaused('pagehide',true)});window.addEventListener('pageshow',()=>{setPresentationPaused('pagehide',false);gameHost?.setPaused('pagehide',false);readingGemsView?.setPaused('pagehide',false);treasureView?.setPaused('pagehide',false);trailHost?.setPaused('pagehide',false);finaleView?.setPaused('pagehide',false)});
// Window deactivation can leave document.hidden false on desktop.
window.addEventListener('blur',()=>{activityVisit?.pacing?.setPaused('unfocused',true);gameHost?.setPaused('unfocused',true)});
window.addEventListener('focus',()=>{activityVisit?.pacing?.setPaused('unfocused',false);gameHost?.setPaused('unfocused',false)});
const ui=createShell({app,getTablet:()=>tablet,getSize:()=>size,onBack:()=>back(),onMenu:()=>menu(),onTextSize:()=>textSize(),onContinue:target=>continueReading(target),onModalChange:modalChanged});
for(const reason of presentationPauses)ui.setFeedbackPaused(reason,true);
const {svg,currentColor,mark,banner,nav,surface,footer,actionSlot,particles,answerFeedback,dialog,readPanel,updateFade,contentHeader}=ui;
const choices=(node,entries)=>{node.replaceChildren(...entries.map(([value,label])=>{const o=el('option','',label);o.value=value;return o}))};
const fillRange=(id,n,start=0)=>choices($(id),Array.from({length:n},(_,i)=>[String(i+start),String(i+start)]));
let data,lessons,active='welcome',tablet=false,size=1,vaultReadingDay=1;
let selectedPath=STORY_PATHS[0].id,selectedStory=STORY_PATHS[0].storyIds[0],storyReturn='welcome';
const pathScroll=new Map();
const state={day:1,progress:0,steps:0,question:0,theme:'default',unlocked:true};
let mode='visual',saved=null,sandbox=null,visualSnapshot=null,storageWarning='',reviewDay=null,revisiting=false,celebration=null,timer=null,dailyCompletionPop=false;
let profileStore=null;
const profile=()=>childProfile(profileStore.record);
const persistent=()=>mode==='guided';
const activeQuest=()=>persistent()?profile().activeStoryId:null;
const guided=()=>mode!=='visual';
const progress=()=>mode==='test'?sandbox:saved;
const today=()=>mode==='test'?$('test-date').value:appTesting?profileStore.date:localDate();
const hasTreasureAccess=()=>guided()?treasureEarned(progress()):state.unlocked;
function session(q,key=q.id){const p=progress();if(p.questionSessions[key])return p.questionSessions[key];const s=newPresentation(q);saveQuestion(key,s);return s}
function saveQuestion(key,s){const p=progress();persist({...p,questionSessions:{...p.questionSessions,[key]:s}})}
function questionsComplete(day,screen,p){if(screen==='ready'&&day.intro.kind==='recap')return p.questionSessions[recapKey]?.result==='correct';if(screen==='challenge')return day.day<6?!nextQuestion(day.questions,p.questionSessions):finaleComplete(p.finaleSession);return true}
function writeProfile(next,date=appTesting?profileStore.date:undefined){
 profileStore.write(replaceChild(profileStore.record,next),date);
 storageWarning=profileStore.warning;showWarning();
}
function persist(p){
 if(p.storyId!==data.id)return; // Never route a stale lesson callback into another story.
 if(mode==='test'){sandbox=p;return}
 if(!persistent())return;
 writeProfile(saveJourney(profile(),p,today()));saved=p;
}
function switchContext(id){
 if(!lessons[id]||data.id===id)return;
 // Flush the outgoing host's timing before changing the context.
 endActivityVisit();destroyPresentation();cancelCelebration();
 replayFinale=null;vaultReadingDay=1;reviewDay=null;revisiting=false;
 seenGameInstructions.clear();gamePreferences.clear();
 data=lessons[id];if(persistent())saved=journeyFor(profile(),id);
}
function restoreActive(){if(persistent())switchContext(activeQuest()&&lessons[activeQuest()]?activeQuest():'ot55')}
const currentStatus=()=>persistent()?questStatus(profile(),data.id,today()):status(progress(),today());
function showWarning(){$('progress-warning').textContent=storageWarning;$('progress-warning').hidden=!storageWarning||mode!=='guided'}
function cancelCelebration(){if(timer!==null)clearTimeout(timer);timer=null;celebration=null}
function go(screen){endActivityVisit();if(active==='treasure-quiz'&&screen!==active)replayFinale=null;if(screen==='trail-task'&&active!=='trail-task'&&!guided())trailVisualSession=null;cancelCelebration();active=screen;if($('screen'))$('screen').value=screen;if(screen==='welcome'){storyReturn='welcome';restoreActive()}render()}
function sync(){
 if(!guided())return;
 const p=progress();
 state.day=celebration?.day??reviewDay??Math.min(6,p.completedDates.length+1);
 state.progress=p.completedDates.length;
 state.steps=celebration?.steps??(state.day<=state.progress?6:p.step);
 state.question=0;state.theme='default';state.unlocked=treasureEarned(p);
}
function openStory(){reviewDay=null;revisiting=false;go('story')}
function openPaths(){go('story-paths')}
function choosePath(id){if(!pathById(id))return;selectedPath=id;go('story-list')}
function browseStory(id){
 const item=storyById(id);if(!item||!pathById(selectedPath).storyIds.includes(id))return;
 selectedStory=id;storyReturn='story-list';
 if(persistent()&&id===activeQuest()&&lessons[id]){switchContext(id);openStory();return}
 go('story-detail');
}
function beginCatalogStory(){
 const id=selectedStory,item=storyById(id),lesson=persistent()?lessons[id]:data;
 const p=persistent()?journeyFor(profile(),id):guided()?progress():null;
 if(storyStatus(item,lesson,p)==='coming-soon')return;
 if(persistent()){
  switchContext(id);
  if(treasureEarned(p)){go('treasure');return}
  writeProfile(selectQuest(profile(),id));saved=journeyFor(profile(),id);
 }
 if(guided())resume();else go('story');
}
function catalogPaths(){
 const path=pathById(selectedPath);surface(path.color,'catalog-screen path-screen');
 pathCarousel=createPathCarousel(ui,path,{onPath:id=>{selectedPath=id;app.style.setProperty('--theme',pathById(id).color)},onOpen:choosePath,keyboard:()=>app.dataset.input==='keyboard'});
 app.append(catalogHeader(ui),pathCarousel.node);
}
function catalogList(){
 const path=pathById(selectedPath);surface(path.color,'catalog-screen list-screen');const scroll=storyListView(ui,path,{lesson:data,progress:guided()?progress():null,lessons:persistent()?lessons:null,stories:persistent()?profile().stories:null,activeStoryId:activeQuest(),onSelect:browseStory,onScroll:y=>pathScroll.set(path.id,y)});
 app.append(catalogHeader(ui),scroll);scroll.scrollTop=pathScroll.get(path.id)??0;
}
function setPathText(path){
 app.style.setProperty('--path-ink',pathTextColor(path));
 app.style.setProperty('--path-title-ink',pathTextColor(path,true));
}
function catalogDetail(){
 const item=storyById(selectedStory),path=pathForStory(item.id);surface(path.color,'catalog-screen detail-screen');setPathText(path);app.append(catalogHeader(ui),storyDetailView(ui,item,{lesson:persistent()?lessons[item.id]:data,progress:persistent()?journeyFor(profile(),item.id):guided()?progress():null,color:path.color,onBegin:beginCatalogStory}));
}
function resume(){
 const p=progress(),date=today(),st=currentStatus();
  if (st === 'waiting') { openStory(); return }
  if (st === 'finished') { go(resumeScreen(p)); return }
 if(persistent()){
  if(activeQuest()!==data.id)writeProfile(selectQuest(profile(),data.id));
  const next=reserveDay(profile(),data.id,date);writeProfile(next);saved=journeyFor(next,data.id);
 }else{const next=startDay(p,date);if(next!==p)persist(next)}
 reviewDay=null;revisiting=false;go(resumeScreen(progress()));
}
// Replace only the disposable test clock session, never the saved journey.
function replaceTestProgress(next,start=false){
 if(mode!=='test')return;
 destroyPresentation();cancelCelebration();seenGameInstructions.clear();gamePreferences.clear();
 sandbox=next;replayFinale=null;vaultReadingDay=1;reviewDay=null;revisiting=false;
 $('test-day-error').hidden=true;
 if(start)resume();else openStory();
}
function startSelectedTestDay(){
 if(mode!=='test')return;
 const date=$('test-date'),error=$('test-day-error');
 if(!validDate(date.value))date.value=localDate();
 let next;
 try{next=seedTestProgress(data.id,Number($('test-start-day').value),date.value)}
 catch{error.textContent='Choose a valid simulated date with enough preceding days.';error.hidden=false;return}
 replaceTestProgress(next,true);
}
function openChecklist(){revisiting=false;go('checklist')}
function back(){
 if(active==='story-paths'){go('welcome');return}
 if(active==='story-list'){openPaths();return}
 if(active==='story-detail'){go('story-list');return}
 if(active==='story'&&storyReturn==='story-list'){go('story-list');return}
 if(active==='story-reading'){go('story-info');return}
 if(active==='story-info'||active==='treasure-quiz'){go('treasure');return}
 if(!guided()){go(({welcome:'welcome',story:'welcome',checklist:'story',bite:'think',treasure:'vault','treasure-discovery':'story',vault:'welcome'})[active]??'checklist');return}
 if(active==='welcome')return;
 if(active==='story'||active==='vault'){reviewDay=null;revisiting=false;go('welcome');return}
 if(active==='checklist'||active==='tomorrow'||active==='treasure-discovery'){openStory();return}
 if(active==='bite'){go('think');return}
 if(active==='treasure'){go('vault');return}
 openChecklist();
}
// A visit is independent of the DOM mount. Viewport-only redraws must not
// restart the pacing clock, repeat a reminder, or replay a Bible Bite.
function endActivityVisit(){activityVisit?.pacing?.destroy();activityVisit=null}
function enterActivityVisit(day){
 const key=JSON.stringify([mode,data.id,day.day,active,revisiting,reviewDay]);
 if(activityVisit?.key===key)return activityVisit;
 endActivityVisit();
 const eligible=pacingEligible({guided:guided(),screen:active,progress:guided()?progress():null,reviewing:revisiting||reviewDay!==null});
 const pacing=eligible?createPacingVisit(pacingThreshold(active,readingWordCount(active,day)),{initialPauses:[...presentationPauses,...(document.hasFocus()?[]:['unfocused'])]}):null;
 activityVisit={key,pacing,biteShown:false};return activityVisit;
}
function continueReading(target){
 const visit=activityVisit;
 if(!visit?.pacing){advance(target);return}
 // Native dialogs block the underlying button; also guard stale/rapid taps.
 if(presentationPauses.size||app.querySelector('dialog[open]'))return;
 if(!visit.pacing.takeReminder()){advance(target);return}
 const prayer=active==='prayer',screen=active;
 const copy=prayer?'Take a moment to talk to God before you move on.':'Take a little time to read and think about what God is saying.';
 dialog(prayer?'Time to Pray':'Take Your Time',el('p','help-copy',copy),{
  ...devotionalModal(),art:prayer?'prayer':screen==='think'?'think':'bible',
  action:prayer?'Keep Praying':'Keep Reading'
 });
}
function advance(target){
 if(!guided()){go(target);return}
 if(revisiting){if(active==='think')go('bite');else openChecklist();return}
 const p=progress();
 // Returning from a sub-screen to its predecessor never rolls back progress.
 if(active==='think'&&p.screen==='bite'){go('bite');return}
 if(active==='trail-task'&&p.screen==='trail'){go('trail');return}
 if(!questionsComplete(data.days[state.day-1],active,p))return;
 const next=finishScreen(p,active);
 if(next===p)return;
 persist(next);go(resumeScreen(next));
}
function acknowledge(){
 if(!guided()||reviewDay!==null||celebration)return;
 const p=progress(),date=today();
 if(persistent()&&(activeQuest()!==data.id||currentStatus()!=='resume')){openStory();return}
 const next=checkActivity(p,date);
 if(next===p){openStory();return}
 const day=p.completedDates.length+1;
 persist(next);celebration={day,steps:p.step+1,index:p.step};
 render();
 const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?150:1000;
 timer=setTimeout(()=>{timer=null;celebration=null;dailyCompletionPop=p.step===5&&day<6;go(dailyCompletionPop?'tomorrow':resumeScreen(progress()))},delay);
}
function visit(day,step){
 if(!canReview(progress(),day,step))return;
 revisiting=true;go(reviewScreen(day,step));
}
function validSavedQuestions(p){
 const lesson=lessons[p.storyId];
 // A temporarily unavailable story is retained and validated when restored
 // to the runtime catalog; do not discard its previously saved progress.
 return !lesson||validateQuestionSessions(lesson.days[Math.min(5,p.completedDates.length)],p.questionSessions)&&(!p.finaleSession||validFinale(lesson.days[5].questions,p.finaleSession));
}
function loadSaved(){
 if(!profileStore){
  let storage;
  try{storage=localStorage}catch{storage={getItem(){throw Error('Storage unavailable')}}}
  profileStore=openProfiles(storage,localDate(),{qa:appTesting,validate:validSavedQuestions});
 }
 storageWarning=profileStore.warning;restoreActive();saved=journeyFor(profile(),data.id);
}
function advanceAppTestDay(){
 if(!appTesting||!canAdvanceQA(profileStore.record,profileStore.date))return;
 writeProfile(profile(),advanceQA(profileStore.record,profileStore.date));reviewDay=null;revisiting=false;go('welcome');
}
function confirmResetTestJourney(){
 if(!appTesting)return;
 const body=el('div','modal-menu');
 body.append(el('p','help-copy','Start over at Day 1? This clears your testing progress, gems, quiz scores and treasures. Your normal journey will not change.'));
 const d=dialog('Reset Test Journey?',body,{color:COLORS.red,action:'Cancel'});
 body.append(button('Reset Test Journey',()=>{
  d.close();destroyPresentation();cancelCelebration();seenGameInstructions.clear();gamePreferences.clear();
  replayFinale=null;vaultReadingDay=1;reviewDay=null;revisiting=false;
  selectedPath=STORY_PATHS[0].id;selectedStory=STORY_PATHS[0].storyIds[0];pathScroll.clear();
  profileStore.resetQA(localDate());storageWarning=profileStore.warning;switchContext('ot55');saved=journeyFor(profile(),data.id);showWarning();go('welcome');
 }));
}
function changeMode(value){
 if(value===mode)return;
 if(mode==='visual')visualSnapshot={...state,active};
 destroyPresentation();cancelCelebration();seenGameInstructions.clear();gamePreferences.clear();playgroundSession=null;trailPlaySession=null;trailVisualSession=null;visualFinale=null;playFinale=null;replayFinale=null;vaultReadingDay=1;mode=value;reviewDay=null;revisiting=false;storyReturn='welcome';
 if(mode==='guided')loadSaved();
 else{switchContext('ot55');if(mode==='test'&&!sandbox)sandbox=freshProgress(data.id)}
 if(mode==='visual'&&visualSnapshot){const {active:screen,...rest}=visualSnapshot;Object.assign(state,rest);active=screen;updateQuestions();state.question=rest.question;$('question').value=String(state.question)}
 else active=mode==='guided'&&(saved.started||saved.completedDates.length)?'story':'welcome';
 $('visual-controls').hidden=guided();$('test-controls').hidden=mode!=='test';
 $('mode').value=mode;showWarning();
 const url=new URL(location.href);if(mode==='guided')url.searchParams.set('journey','1');else url.searchParams.delete('journey');history.replaceState(null,'',url);
 go(active);
}
const theme=defaultColor=>state.theme==='default'?COLORS[defaultColor]:COLORS[state.theme];
const readingPalette=()=>devotionalPalette(data.id,state.theme);
function devotionalSurface(cls=''){
 const palette=readingPalette();surface(palette.accent,'devotional-screen '+cls);return palette;
}
const devotionalModal=()=>{const p=readingPalette();return {color:p.accent,ink:p.ink}};
function menu(){const list=el('div','modal-menu');const d=dialog(appTesting?'Testing Journey':guided()?'Quest menu':'Preview navigation',list,{color:COLORS.blue});
 if(active==='treasure-quiz')list.append(button('Back to Treasure',()=>{d.close();go('treasure')}));
 if(guided()){
  list.append(button('Story',()=>{d.close();restoreActive();if(appEntry&&!activeQuest())openPaths();else openStory()}),button('Welcome',()=>{d.close();reviewDay=null;revisiting=false;go('welcome')}),button('Treasure Vault',()=>{d.close();reviewDay=null;revisiting=false;go('vault')}));
  if(persistent())list.append(button('Select a Story',()=>{d.close();openPaths()}));
  if(progress().started&&(!persistent()||activeQuest()===data.id&&currentStatus()==='resume'))list.append(button("Today's Quest",()=>{d.close();reviewDay=null;openChecklist()}));
  if(!progress().showInstructions)list.append(button('Show Activity Instructions',()=>{persist(instructionPreference(progress(),true));d.close()}));
  else if(progress().completedDates.length===6)list.append(button('Hide Activity Instructions',()=>{persist(instructionPreference(progress(),false));d.close()}));
  if(['ready','bible','think','challenge','prayer','trail-task'].includes(active))list.append(button(active==='bible'?'Look For':'Activity Instructions',()=>{d.close();instructions(false)}));
  list.append(button('Reading text size',()=>{d.close();textSize()}));
  if(appTesting){
   if(canAdvanceQA(profileStore.record,profileStore.date))list.append(button('Advance to Next Day',()=>{d.close();advanceAppTestDay()}));
   list.append(button('Reset Test Journey',()=>{d.close();confirmResetTestJourney()}));
  }
  return;
 }
 for(const [target,label] of [['welcome','Welcome'],['story','Story'],['checklist','Today’s Quest'],['vault','Treasure Vault']])list.append(button(label,()=>{d.close();go(target)}));
 list.append(button('Reading text size',()=>{d.close();textSize()}));
}
function textSize(){const list=el('div','modal-menu');const d=dialog('Reading text size',list,['ready','bible','think','bite','prayer','story-info','story-reading'].includes(active)?devotionalModal():{});
 ['Small','Normal','Large','Extra large'].forEach((label,i)=>{const b=button(label+(size===i?' ✓':''),()=>{size=i;app.style.setProperty('--reading-factor',[.82,1,1.18,1.36][size]);d.close();updateFade()});list.append(b)});
 if(active==='bible')list.append(button('Look For',()=>{d.close();instructions(false)}));
}
function wordHelp(h){dialog('Verse '+h.verse,el('p','help-copy',h.explanation),devotionalModal())}
function welcome(){
 surface(COLORS.blue,'welcome');app.append(nav({logo:false,right:'settings'}));
 const center=el('div','welcome-center');center.append(img('branding/welcome-illustration.png','welcome-art'),mark(),el('h1','welcome-heading',appEntry?'Welcome!':'Welcome back,'));
 if(!appEntry)center.append(el('p','welcome-name','Big Dave!'));
 if(appTesting)center.append(el('p','testing-journey-label','Testing journey · separate saved progress'));
 const p=guided()?progress():null;
 if(appEntry&&p&&activeQuest()===data.id&&p.treasureState!=='complete')center.append(button('Continue Story',()=>{storyReturn='welcome';openStory()}));
 center.append(button('Select a Story',()=>appEntry||persistent()||!guided()?openPaths():openStory(),appEntry&&p&&activeQuest()===data.id&&p.treasureState!=='complete'?'pill light':'pill'),button('Treasure Vault',()=>go('vault'),'vault-link'));center.lastChild.prepend(icon('treasure'));if(persistent())center.append(el('p','testing-journey-label','Gems collected: '+gemBalance(profile())));app.append(center);
}
function story(){
 const path=pathForStory(data.id);
 surface(appEntry?path.color:theme('green'),appEntry?'story catalog-active-story':'story');if(appEntry)setPathText(path);app.append(appEntry?catalogHeader(ui):nav({logo:false}));
 const center=el('div','story-center'),art=framedStory(data,collectedGems());
 center.append(art,el('h1','story-title',data.title));
 if(appEntry)center.append(el('p','catalog-detail-reference',data.storyReference),button('Summary',()=>summaryDialog(ui,storyById(data.id),data,path.color),'pill light'));
 const p=guided()?progress():null;
  const st = guided() ? currentStatus() : null;
  if (st === 'waiting') {
    center.append(el('p', 'story-title', p.completedDates.at(-1)===today()?'Day '+p.completedDates.length+' Complete!':'Today’s lesson is already reserved for another quest. Come back tomorrow.'));
  } else {
    const label = guided() ? (st === 'finished' ? (p.treasureState === 'complete' ? (appEntry ? 'View Treasure' : 'Quest Complete') : p.treasureState === 'earned' ? 'View Treasure' : 'Discover Treasure') : p.started || state.progress > 0 ? (appEntry ? 'Continue Story' : 'Continue Quest') : (appEntry ? 'Begin Story' : 'Begin Quest')) : state.progress === 0 ? 'Begin Quest' : 'Continue Quest';
    center.append(button(label, () => appEntry && p && treasureEarned(p) && p.treasureState === 'complete' ? go('treasure') : guided() ? resume() : go('checklist')));
  }
 
 const days=el('div','day-circles');for(let i=1;i<=6;i++){const b=guided()&&i<=state.progress?button('',()=>{reviewDay=i;revisiting=false;go('checklist')},'day-circle done'):el('span','day-circle '+(i<=state.progress?'done':i===state.progress+1?'current':'future'),i<=state.progress?'':String(i));if(i<=state.progress)b.append(svg('ui/checkmark.svg',{circle:completedCircleColor(currentColor())},'day-check-art'));b.setAttribute('aria-label','Day '+i+(i<=state.progress?' complete':i===state.progress+1?' next':' not complete'));days.append(b)}center.append(days);app.append(center);
}
function checklist(){
 surface(theme('green'),'checklist');app.append(nav({logo:false}));
 const card=el('section','check-card');card.append(img('stories/'+data.id+'.png','check-story',data.title),banner("Today's Quest",COLORS.charcoal,COLORS.offWhite));
 const p=guided()?progress():null,pending=!!(p?.pending&&reviewDay===null&&!celebration);
 const nextScreens=stepsForDay(state.day);
 nextScreens.forEach((activity,i)=>{
  const [normalLabel,art]=ACTIVITIES[STEPS.indexOf(activity)],label=state.day===6&&activity==='challenge'?'Final Quiz':normalLabel;
  const ready=pending&&i===p.step,done=i<state.steps,reviewable=guided()&&!celebration&&canReview(p,state.day,i);
  const rowState=checklistRowState(i,celebration?.index??state.steps);
  const row=el('div','check-row'+(rowState==='current'?' next':rowState==='upcoming'?' upcoming':''));
  const check=ready?button('',acknowledge,'check-box check-pending'):el('span','check-box');
  check.append(svg('ui/checklist-checkbox.svg',{'path511-3':currentColor()},'check-art'));if(done)check.append(img('ui/checklist-checkmark.svg','check-art'));
  if(ready){check.setAttribute('aria-label','Check off '+label);check.title='Tap to check off'}
  if(celebration?.index===i){check.classList.add('check-celebrate');particles(check)}
  const mapReview=guided()&&!celebration&&i===5&&state.day<=p.completedDates.length;
  const name=reviewable?button(label,()=>visit(state.day,i),'check-review'):mapReview?button(label,()=>{revisiting=true;go('trail')},'check-review'):el('strong','',label);
  if(reviewable||mapReview)name.setAttribute('aria-label',mapReview?'View completed trail map':'Revisit '+label);
  row.append(icon(art),name,check);row.setAttribute('aria-label',label+(done?' complete':ready?' ready to check off':i===state.steps?' next':' pending'));card.append(row);
 });
 app.append(card);
 if(!guided())app.append(footer('Continue',()=>go(nextScreens[Math.min(state.steps,5)])));
 else if(!pending&&!celebration)app.append(footer(reviewDay!==null?'Back to Story':'Continue',()=>reviewDay!==null?openStory():resume()));
}
const collectedGems=()=>guided()?progress().readingGems??[]:visualGems;
function mountReadingGems(day,bodies){
 const mountedStory=data.id,mountedMode=mode;
 const sections=bodies.filter(([section,body])=>body&&(!guided()||canCollectReadingGem(progress(),day.day,section))).map(([section,body])=>({section,body,slot:gemSlot(day.day,section),collected:collectedGems().includes(gemSlot(day.day,section))}));
 if(!sections.some(s=>!s.collected))return;
 readingGemsView=createReadingGems({root:app,scroll:app.querySelector('.reading-scroll'),sections,onCollect:slot=>{
  if(data.id!==mountedStory||mode!==mountedMode)return false;
  const found=sections.find(s=>s.slot===slot);if(!found)return false;
  if(guided()){const prior=progress(),next=collectReadingGem(prior,day.day,found.section);if(prior===next)return false;persist(next);return true}
  const next=addGem(visualGems,slot);if(next===visualGems)return false;visualGems=next;return true;
 }});
 for(const reason of presentationPauses)readingGemsView.setPaused(reason,true);
}
function bible(day){
 const p=devotionalSurface('bible-reading-screen');contentHeader(null,'bible',p.accent);
 const body=scriptureBody(ui,day,wordHelp,p);readPanel(app,body,{continueTo:'checklist'});mountReadingGems(day,[['scripture',body]]);
}
function think(day){
 const p=devotionalSurface('daily-think-screen');contentHeader('Think About It','think',p.accent,{dark:true,bannerInk:p.ink});
 const body=explanationBody(day);readPanel(app,body,{continueTo:'bite'});mountReadingGems(day,[['explanation',body]]);
}
function bite(day){
 devotionalSurface('bite');
 const card=el('div','bite-card'),poster=el('div','bite-poster-text');card.dataset.fitPoster='';
 renderBiteWords(poster,day.nugget,{animate:!activityVisit.biteShown});activityVisit.biteShown=true;
 poster.classList.toggle('bite-paused',presentationPauses.size>0);card.append(poster);
 app.append(nav({right:'menu'}),icon('bible-bite','bite-icon'),banner("Today's Bible Bite",COLORS.offWhite,COLORS.charcoal,{short:'Bible Bite'}),card,footer('Continue',()=>advance('checklist'),true));
}
function openLordsPrayerInfo(){
 showLordsPrayerInfo(dialog,data.lordsPrayerReading,readingPalette(),devotionalModal());
}
function plainContent(day,screen){
 const ready=screen==='ready',p=devotionalSurface();contentHeader(ready?'Begin with Prayer':'Prayer Time',ready?'get-ready':'prayer',p.accent,{right:'menu',bannerInk:p.ink});
 const body=el('article','reading-body');let continueTo='checklist';
 body.classList.add('prompt-body',ready?'ready-prompt':'prayer-prompt');
 if(ready){
  body.append(icon('prayer','prompt-art'),el('p','prompt-copy',day.openingPrayer.text));
  if(day.day!==1)body.append(icon('last-time','prompt-art section-prompt-art'));
  body.append(banner(day.day===1?'Story Intro':'Last Time',COLORS.charcoal,COLORS.offWhite,{level:2}));
  if(day.day===1)body.append(img('stories/'+data.id+'.png','intro-story',data.title));
  const prompt=promptText('p','intro-copy',day.intro.text??day.intro.prompt);body.append(prompt);
  if(day.intro.choices){
   if(guided()&&revisiting){renderPromptText(prompt,filledPrompt(day.intro,{result:'correct'}))}
   else if(guided()){
    const s=session(day.intro,recapKey),mountedStory=data.id,mountedMode=mode;continueTo=null;
    const currentContext=()=>data.id===mountedStory&&mode===mountedMode&&active==='ready';
    const solved=()=>{if(currentContext())scheduleCorrectAdvance(()=>{if(currentContext())advance('checklist')})};
    body.append(questionView(day.intro,s,next=>{if(currentContext())saveQuestion(recapKey,next)},{promptNode:prompt,preservePrompt:true,onFeedback:answerFeedback,onSolved:correct=>{if(correct)solved();updateFade()}}));
    if(s.result==='correct')solved();
   }else{const group=el('div','question-options recap-options');for(const choice of day.intro.choices)group.append(el('p','preview-choice',choice.text));body.append(group)}
  }
 }else{
  body.append(promptText('p','prompt-copy',day.prayer),icon('lords-prayer','prompt-art section-prompt-art'),banner("Lord’s Prayer",COLORS.charcoal,COLORS.offWhite,{level:2,onActivate:openLordsPrayerInfo,accessibleLabel:"Lord’s Prayer — learn more"}),el('p','prompt-category',day.lordsPrayer.label),promptText('p','prompt-copy petition-copy',day.lordsPrayer.prompt));
  const hint=prayerHint(day.lordsPrayer,dialog,devotionalModal());if(hint)body.append(hint);
 }
 readPanel(app,body,{continueTo});
}
// Shared challenge layout with independent play renderer and one action slot.
function makeQuestion(prompt,preset='standard'){
 const override=active==='playground'?$('question-preset')?.value:null;
 const area=questionArea(prompt,['compact','standard','expanded'].includes(override)?override:preset);
 app.append(area.node);
 area.fit();
 const resize=new ResizeObserver(area.fit);resize.observe(area.node);resize.observe(app);
 const mutation=new MutationObserver(area.fit);mutation.observe(area.text,{childList:true,characterData:true,subtree:true});
 const fitFrame=requestAnimationFrame(()=>{if(area.node.isConnected)area.fit()});
 questionFit={setPreset(value){area.setPreset(['compact','standard','expanded'].includes(value)?value:preset)},disconnect(){cancelAnimationFrame(fitFrame);resize.disconnect();mutation.disconnect()}};
 document.fonts.ready.then(()=>{if(area.node.isConnected)area.fit()});
 return area.text;
}
function presentQuestion(q,s,{onUpdate,onNext,counter,game,config,showIntro=false,introKey=''}){
 app.append(el('p','challenge-count',counter));const question=makeQuestion(displayPrompt(q,s),game?.questionPreset??(['sequence','matching','categorization'].includes(q.kind)?'compact':'standard'));
 const floating=game?.playLayout==='edge-to-edge';
 const area=el('div','game-preview playable-questions'),slot=actionSlot({floating,onInfo:game?()=>openGameInfo(game):null,onHelp:q.help?()=>openQuestionHelp(q):null});
 const updateAction=solved=>{slot.setHelpEnabled(!solved);if(solved){slot.update(null,null);scheduleCorrectAdvance(onNext)}};
 slot.update(null,null);updateAction(s.result==='correct');app.append(area,slot.node);
 if(floating){const updateClearance=()=>area.style.setProperty('--game-control-clearance',Math.max(44,area.getBoundingClientRect().bottom-slot.node.getBoundingClientRect().top+12)+'px');const controlObserver=new ResizeObserver(updateClearance);controlObserver.observe(area);controlObserver.observe(slot.node);const priorFit=questionFit;questionFit={setPreset:value=>priorFit?.setPreset(value),disconnect(){priorFit?.disconnect();controlObserver.disconnect()}};updateClearance()}
 if(!game){
  area.append(questionView(q,s,onUpdate,{promptNode:question,onFeedback:(result,anchor,done)=>{slot.setBusy(true);challengeFeedback(result,anchor,()=>{slot.setBusy(false);done()})},onSolved:updateAction,onSubmitAction:slot.update}));return;
 }
 area.classList.add('microgame-play');if(floating)area.classList.add('edge-to-edge-play');
 const live=el('p','question-feedback');live.setAttribute('role','status');live.setAttribute('aria-live','polite');area.append(live);
 if(!gamePreferences.has(game.id))gamePreferences.set(game.id,{});
 gameHost=createMicrogameHost({question:q,initial:s,maxChoices:game.maxChoices,wordAssembly:game.wordAssembly,makeGame:opts=>game.create({root:area,animationRoot:app,...opts,preferences:gamePreferences.get(game.id),config,controls:{cornerBounds:slot.cornerBounds,setInfoVisible:slot.setInfoVisible,updateAction:slot.update,playground:active==='playground'&&!guided()}}),
  onUpdate,onBusy:value=>slot.setBusy(value),onAnnounce:result=>{live.textContent=result==='correct'?'That’s right!':'Try again!'},
  onFeedback:(result,done)=>{if(result==='correct'&&q.kind==='fillBlank')renderPromptText(question,filledPrompt(q,{result}));challengeFeedback(result,question,done,game.feedbackImages)},onSolved:updateAction});
 const host=gameHost;for(const reason of presentationPauses)host.setPaused(reason,true);
 if(showIntro&&s.result!=='correct'){
  host.setPaused('intro',true);app.classList.add('challenge-instructing');
  dialog(game.name,el('p','help-copy',game.instructions),{color:COLORS.red,art:'challenge',action:"Let's Go!",instruction:true,onDismiss:()=>{
   if(gameHost!==host)return;seenGameInstructions.add(introKey);app.classList.remove('challenge-instructing');host.setPaused('intro',false)
  }});
 }
 host.start();
}
function openGameInfo(game){
 const host=gameHost;if(!host)return;
 const body=el('div','game-info-content');body.append(el('h3','','How to Play'),el('p','help-copy',game.instructions));
 const settings=host.settings();
 if(settings.length)body.append(el('h3','','Settings'));
 for(const setting of settings){
  if(setting.type!=='toggle')continue;
  const label=el('label','game-setting');const input=el('input');input.type='checkbox';input.checked=setting.value;input.disabled=setting.disabled;
  input.addEventListener('change',()=>{if(gameHost===host)setting.setValue(input.checked)});
  const copy=el('span','',setting.label);label.append(input,copy);body.append(label);
  if(setting.description)body.append(el('p','game-setting-description',setting.description));
 }
 dialog(game.name,body,{color:COLORS.red,action:'Close'});
}
function challenge(day,awaitingInstruction=false){
 if(day.day===6){mountFinale({guidedRun:guided(),awaitingInstruction});return}
 surface(theme('charcoal'),'challenge');app.append(nav());
 if(awaitingInstruction)return;
 if(guided()&&day.day<6){
  const p=progress(),q=nextQuestion(day.questions,p.questionSessions);
  if(!q){advance('checklist');return}
  const assigned=assignChallengeGame(p,q);if(assigned!==p)persist(assigned);
  const id=assigned.challengeGames?.find(e=>e.day===day.day&&e.questionId===q.id)?.gameId;
  const s=session(q),game=microgameById(q,id),key=day.day+':'+q.id,mountedStory=data.id,mountedMode=mode;
  const currentContext=()=>data.id===mountedStory&&mode===mountedMode&&active==='challenge';
  function advanceQuestion(){
   if(!currentContext())return;
   const current=progress().questionSessions[q.id];if(current?.result!=='correct'||current.acknowledged)return;
   saveQuestion(q.id,{...current,acknowledged:true});
   if(nextQuestion(day.questions,progress().questionSessions))render();else advance('checklist');
  }
  presentQuestion(q,s,{onUpdate:value=>{if(currentContext())saveQuestion(q.id,value)},onNext:advanceQuestion,counter:'Question '+(day.questions.indexOf(q)+1)+' of '+day.questions.length,game,showIntro:!!game&&progress().showInstructions&&!seenGameInstructions.has(key),introKey:key});return;
 }
 const q=day.questions[Math.min(state.question,day.questions.length-1)];
 const question=makeQuestion(displayPrompt(q),['sequence','matching','categorization'].includes(q.kind)?'compact':'standard');
 const area=el('div','game-preview');if(q.kind==='trueFalse'){area.append(el('span','true-preview','TRUE'),el('span','false-preview','FALSE'))}
 else if(q.choices){for(const c of q.choices)area.append(el('span','preview-choice',c.text))}
 else if(q.items){for(const c of q.items)area.append(el('span','preview-choice',c.text))}
 else if(q.pairs){for(const c of q.pairs)area.append(el('span','preview-choice',c.left+' / '+c.right))}
 app.append(area);
 app.append(el('p','preview-note',guided()?'Prototype only · finale quiz comes later':'Visual preview only · inspect question layout'));
 const slot=actionSlot({onHelp:q.help?()=>openQuestionHelp(q):null});if(guided())slot.update('Test: finish finale',()=>advance('checklist'));else slot.update(null,null);app.append(slot.node);
}
function mountFinale({guidedRun=false,dev=false,awaitingInstruction=false,section='finale'}={}){
 const questions=data.days[5].questions,mountedMode=mode,mountedStory=data.id,mountedProgress=guidedRun?progress():null;
 let initial=guidedRun?mountedProgress.finaleSession:dev?playFinale:visualFinale;
 if(!initial){initial=newFinale(questions);if(section==='quiz-results'){initial={...initial,tutorialSeen:true};const n=Number($('quiz-score').value);for(let i=0;i<questions.length;i++){const q=questions[i],id=i<n?q.correctChoiceId:q.choices.find(c=>c.id!==q.correctChoiceId).id;initial=acknowledgeFinale(answerFinale(questions,initial,id,5000))}}else if(section==='quiz-eliminations'){initial={...initial,tutorialSeen:true};const q=questions[0],order=[...initial.orders[0]],index=order.indexOf(q.correctChoiceId),target=Number($('quiz-correct-slot').value);[order[index],order[target]]=[order[target],order[index]];initial={...initial,orders:[order,...initial.orders.slice(1)]}}if(guidedRun)persist({...progress(),finaleSession:initial});else if(dev)playFinale=initial;else visualFinale=initial}
 surface(COLORS.charcoal,'challenge finale-screen');
 finaleView=createFinaleView({root:app,ui,questions,initial,initiallyPaused:awaitingInstruction,quick:dev&&$('quiz-quick').checked,forceElimination:section==='quiz-eliminations'?$('quiz-elimination').value:null,onReplay:dev?true:null,onRestart:section==='quiz-eliminations'?()=>{playFinale=null;render()}:null,onHelp:openFinaleHelp,
 onUpdate:next=>{if(guidedRun){if(mode!==mountedMode||data.id!==mountedStory||progress().completedDates.length!==5||progress().screen!=='challenge'||progress().pending)return;persist({...progress(),finaleSession:next})}else if(dev)playFinale=next;else visualFinale=next},
 onFinish:()=>{if(guidedRun){if(mode===mountedMode&&data.id===mountedStory&&active==='challenge')advance('checklist');}else if(dev){playFinale=null;render()}else{visualFinale=null;go('checklist')}}});
}
function treasureQuiz(){
 if(!hasTreasureAccess()){go('vault');return}
 const questions=data.days[5].questions,mountedMode=mode,mountedStory=data.id;
 if(!replayFinale){
  const known=guided()?bestQuizRecord(progress(),questions):visualBest;
  replayFinale={...newFinale(questions),tutorialSeen:!!known};
 }
 surface(COLORS.charcoal,'challenge finale-screen');
 finaleView=createFinaleView({root:app,ui,questions,initial:replayFinale,onHelp:openFinaleHelp,finishLabel:'Back to Treasure',
  onUpdate:next=>{
   if(mode!==mountedMode||data.id!==mountedStory||active!=='treasure-quiz'||!replayFinale)return;
   replayFinale=next;
   if(!finaleComplete(next))return;
   if(guided()){
    const p=progress(),updated=recordQuizReplay(p,questions,next);if(updated!==p)persist(updated);
   }else{
    const totals=finaleTotals(next);visualBest=visualBest?{correct:Math.max(visualBest.correct,totals.correct),points:Math.max(visualBest.points,totals.points)}:totals;
   }
  },
  onFinish:()=>go('treasure')});
}
// No fallback: only author-selected question-specific help is available.
function openFinaleHelp(q){if(q.help)openQuestionHelp(q)}
function openQuestionHelp(q){
 const body=el('div','help-reading'),multiple=q.help.groups?.length>1;
 const d=dialog(multiple?'Check Bible':q.help.reference,body,{color:currentColor()});
 renderChildPassage(body,q.help,{heading:multiple?reference=>el('h3','scripture-help-heading',reference):null,palette:readingPalette(),wordHelps:data.days.flatMap(x=>x.wordHelps),onWordHelp:h=>d.pushPage('Verse '+h.verse,el('p','help-copy',h.explanation),'Back to Reading')});
}
function trail(){
 surface(theme('purple'),'trail');app.append(nav());
 const p=guided()?progress():null;
 const live=guided()&&!revisiting&&reviewDay===null&&p.screen==='trail'&&!p.pending;
 const reached=live?state.day:state.progress;
 const animate=live&&!p.trailMapSeen;
 if(animate)persist(markTrailMapSeen(p));
 const group=el('div','trail-group'),next=footer('Continue',()=>advance('story'));next.disabled=true;
 mapView=createProgressMap({variant:tablet?'tablet':'phone',previous:animate?state.progress:reached,reached,animate,onDone:()=>{next.disabled=false}});
 group.append(mapView.scene,next);app.append(group);mapView.setPaused('hidden',document.hidden);mapView.start();
}
function treasureArt(cls,lesson=data){const frame=el('div',cls);frame.append(img('treasures/'+lesson.id+'.png','treasure-art',lesson.treasure.name));return frame;}
function vault(){
 surface(theme('purple'));contentHeader('My Treasures','treasure',theme('purple'),{dark:true,right:'menu',bannerColor:COLORS.yellow});
 const body=el('div','vault-list vault-grid');
 const owned=persistent()?ownedStories(profile()).filter(id=>lessons[id]):state.unlocked?[data.id]:[];
 for(const id of owned){
  const lesson=lessons[id],tile=button('',()=>{switchContext(id);go('treasure')},'treasure-tile unlocked');
  tile.append(treasureArt('treasure-thumb',lesson),el('span','',lesson.treasure.name));body.append(tile);
 }
 if(!owned.length)body.append(el('p','empty-vault','No treasures collected yet.'));
 if(!appEntry&&!persistent()&&(!guided()||!state.unlocked)){body.append(banner('Locked','#999999',COLORS.charcoal));const tile=el('div','treasure-tile locked');tile.append(img('ui/lock.svg','lock-icon','Locked'),el('span','',state.unlocked?'God Creates the World':data.title));body.append(tile)}
 if(guided()){
  const pending=persistent()?Object.values(profile().stories).filter(p=>p.treasureState==='pending'&&lessons[p.storyId]).map(p=>p.storyId):progress().treasureState==='pending'?[data.id]:[];
  for(const id of pending)body.append(button('Discover Treasure · '+lessons[id].title,()=>{switchContext(id);go('treasure-discovery')}));
 }
 readPanel(app,body);
}
function treasure(){
 if(!hasTreasureAccess()){go('vault');return}
 surface(theme('purple'),'treasure-detail-screen');contentHeader(data.treasure.name,'treasure',theme('purple'),{dark:true,right:'menu',bannerColor:COLORS.yellow});
 const body=el('article','vault-list treasure-detail-body');
 const info=button('Story Info',()=>go('story-info'),'pill treasure-info-button');
 const play=button('Play the Quiz',()=>go('treasure-quiz'),'pill treasure-quiz-button');
 const best=guided()?bestQuizRecord(progress(),data.days[5].questions):visualBest;
 body.append(treasureArt('treasure-detail'),el('p','treasure-description',data.treasure.description),info,play,quizScorePanel(ui,best,{title:'Best Score'}).panel);
 readPanel(app,body);
}
// Completed-story review has its own transient day selection, independent of
// the guided checklist's reviewDay and active-day state. Never calls advance.
function openStoryReading(day){
 if(!hasTreasureAccess()){go('vault');return}
 if(!readingNavigation(day,data.days.length))return;
 vaultReadingDay=day;
 if(!guided()){state.day=day;$('day').value=String(day);updateQuestions()}
 go('story-reading');
 if(app.dataset.input==='keyboard'){const title=app.querySelector('.scripture-reading .banner');if(title){title.tabIndex=-1;title.focus({preventScroll:true})}}
}
function storyInfo(){
 if(!hasTreasureAccess()){go('vault');return}
 const p=devotionalSurface('story-info-screen');contentHeader('Story Info','bible',p.accent,{bannerInk:p.ink});
 readPanel(app,storyInfoBody(ui,data,openStoryReading,collectedGems(),p));
}
function storyReading(){
 if(!hasTreasureAccess()){go('vault');return}
 if(!readingNavigation(vaultReadingDay,data.days.length)){go('story-info');return}
 const day=data.days[vaultReadingDay-1];
 const p=devotionalSurface('story-review-screen');contentHeader(null,'bible',p.accent);
 const page=storyReadingBody(ui,day,data.days.length,{onSelect:openStoryReading,onExit:()=>go('treasure'),onWordHelp:wordHelp,palette:p});readPanel(app,page);
 mountReadingGems(day,[['scripture',page.querySelector('.story-review-scripture .reading-body')],['explanation',page.querySelector('.story-review-think .reading-body')]]);
}
function instructions(auto=false){
 if(active==='trail-task'&&trailHost){trailInstruction(activeTrailGame,auto,activeTrailTotal);return}
 if(active==='playground'&&trailHost){trailInstruction(activeTrailGame,false,activeTrailTotal);return}
 const info={ready:['Get Ready','get-ready','Prepare your heart to read God’s Word.','green'],bible:['Bible Reading','look-for',data.days[state.day-1].lookFor,'green'],think:['Think About It','think','Read the explanation and consider what God is teaching you through this passage.','green'],bite:['Today’s Bible Bite','bible-bite','Remember this truth from today’s reading.','green'],challenge:state.day===6?['Finale Quiz','challenge','Answer ten questions. Earn points for correct answers and bonus points for answering quickly. You can check the Bible for help.','red']:['Story Challenge','challenge','Answer questions about today’s reading. You can check the Bible for help.','red'],prayer:['Prayer Time','prayer','Talk to God.','green'],trail:['Trail','trail','See how far you have traveled.','purple']};
 if(!info[active]){if(guided()||active==='playground')return;go('challenge')}
 const [title,art,text,color]=info[active]??info.challenge;
 const body=el('div','instruction-copy');body.append(el('p','help-copy',text));
 let opt=null;
 if(guided()&&active!=='bible'&&progress().completedDates.length===6){const label=el('label','instruction-opt');opt=el('input');opt.type='checkbox';label.append(opt,document.createTextNode(' Don’t show activity instructions again'));body.append(label)}
 const original=guided()?progress():null,shown=active;
 if(shown==='challenge')app.classList.add('challenge-instructing');
 dialog(title,body,{...(color==='green'?devotionalModal():{color:COLORS[color]}),art,action:"Let's Go!",instruction:true,onDismiss:()=>{
  if(guided()&&progress()===original&&active===shown){let next=auto?dismissInstruction(original):original;if(opt?.checked)next=instructionPreference(next,false);if(next!==original)persist(next)}
  if(active===shown&&shown==='challenge'){app.classList.remove('challenge-instructing');if(auto){if(finaleView)finaleView.begin();else render()}}
 }});

}
function trailInstruction(game,auto=false,total=game.total){
 const host=trailHost,shown=active,shownMode=mode;
 const body=el('div','instruction-copy');body.append(el('p','help-copy',game.instructions),el('p','help-copy',game.kind==='timed'?'Travel for '+total/1000+' seconds to reach the destination.':'Take '+total+' steps to reach the destination.'));
 dialog(game.name,body,{color:COLORS.green,art:'trail',action:"Let's Go!",instruction:true,onDismiss:()=>{
  if(auto&&guided()&&mode===shownMode&&active===shown&&trailHost===host&&progress().screen==='trail-task'){const p=progress();if(!p.instructed)persist(dismissInstruction(p))}
 }});
}
function trailInfo(game){
 const host=trailHost;if(!host)return;
 const body=el('div','game-info-content');body.append(el('h3','','How to Play'),el('p','help-copy',game.instructions));
 for(const setting of host.settings()){
  const label=el('label','game-setting'),input=el('input');input.type='checkbox';input.checked=setting.value;input.disabled=!!setting.disabled;
  input.addEventListener('change',()=>{if(trailHost===host)setting.setValue(input.checked)});
  label.append(input,el('span','',setting.label));body.append(label,el('p','game-setting-description',setting.description??''));
 }
 dialog(game.name,body,{color:COLORS.green});
}
function mountTrail({game=TRAIL_GAMES[0],dev=false,initial=0,total=game.total,firstFoot=initial?'left':null,elapsedMs=initial?null:0,distance=.076,speed=160,destination='checkmark',config={},debug=false,showOverlay=true,onStep,onTiming,onProgress,onContinue}){
 surface('#c17f4d','footsteps-screen');
 activeTrailGame=game;activeTrailTotal=total;
 const makeGame=options=>game.create({...options,root:app,distance,speed,destination,config,debug,showOverlay,makeActionSlot:()=>actionSlot({floating:true,onInfo:()=>trailInfo(game),infoLabel:'Trail information and settings'})});
 trailHost=game.kind==='timed'?createTimedTrailHost({initial,total,makeGame,onProgress,onContinue,saveIntervalMs:config.saveIntervalMs??JUMP_CONFIG.saveIntervalMs}):
  createTrailHost({initial,total,firstFoot,elapsedMs,makeGame,onStep,onTiming,onContinue});
 const host=trailHost;
 app.append(nav({center:dev?el('span','playground-wordmark','Dev Playground'):null}));
 for(const reason of presentationPauses)host.setPaused(reason,true);
 host.start();
}
function trailTask(){
 if(guided()){
  let p=progress();const assigned=assignTrailSchedule(p);
  if(assigned!==p){persist(assigned);p=assigned}
  const game=assignedTrailGame(p),mountedMode=mode,mountedDay=p.completedDates.length,mountedStory=data.id;
  const final=p.completedDates.length===5;
  const currentMount=()=>mode===mountedMode&&data.id===mountedStory&&guided()&&progress().completedDates.length===mountedDay;
  mountTrail({game,initial:game.kind==='timed'?p.trailProgressMs:p.trailSteps,firstFoot:p.trailFirstFoot,elapsedMs:p.trailElapsedMs,destination:final?'key':'checkmark',showOverlay:p.showInstructions,
   onStep:(n,t)=>{if(currentMount())persist(saveTrailStep(progress(),n,t))},
   onTiming:(n,t)=>{if(!currentMount())return;const current=progress(),next=saveTrailTiming(current,n,t);if(next!==current)persist(next)},
   onProgress:n=>{if(!currentMount())return;const current=progress(),next=saveTimedTrailProgress(current,n);if(next!==current)persist(next)},
   onContinue:()=>{
    if(!currentMount())return;
    if(!final){advance('trail');return}
    if(persistent()&&(activeQuest()!==data.id||currentStatus()!=='resume')){openStory();return}
    const current=progress(),next=collectFinalKey(current,today());
    if(next!==current){persist(next);go('treasure-discovery')}
   }});return;
 }
 const session=trailVisualSession??(trailVisualSession=newTrailSession());
 const update=(n,t)=>Object.assign(session,{count:n,...t});
 mountTrail({initial:session.count,firstFoot:session.firstFoot,elapsedMs:session.elapsedMs,destination:state.day===6?'key':'checkmark',onStep:update,onTiming:update,onContinue:()=>advance(state.day===6?'treasure-discovery':'trail')});
 if(!session.introduced){session.introduced=true;trailInstruction(TRAIL_GAMES[0])}
}
function treasureDiscovery(dev=false){
 const guidedRun=guided()&&!dev,mountedMode=mode,mountedStory=data.id;
 if(guidedRun&&progress().completedDates.length!==6){openStory();return}
 if(guidedRun&&progress().treasureState==='complete'){go('tomorrow');return}
 surface(COLORS.purple,'treasure-discovery-screen');app.append(nav({center:dev?el('span','playground-wordmark','Dev Playground'):null}));
 treasureView=createTreasureView({root:app,ui,storyId:data.id,treasure:data.treasure,earned:guidedRun&&treasureEarned(progress()),
  onAward:()=>{
   if(!guidedRun)return true;
   if(mode!==mountedMode||data.id!==mountedStory||active!=='treasure-discovery')return false;
   const current=progress(),next=awardTreasure(current);
   if(next===current)return false;persist(next);return true;
  },
  onFinish:()=>{
   if(guidedRun){if(mode!==mountedMode||data.id!==mountedStory||active!=='treasure-discovery')return;const current=progress(),next=finishTreasure(current);if(next===current)return;persist(next);go('tomorrow')}
   else if(dev)render();else{state.day=6;$('day').value='6';updateQuestions();go('tomorrow')}
  }});
 treasureView.setPaused('hidden',document.hidden);
}
function tomorrow(){
 const finished=guided()?progress().completedDates.length===6:state.day===6;
 if(finished){
  surface(COLORS.blue,'story');app.append(nav());const center=el('div','story-center');
  center.append(icon('treasure','header-art-placeholder'),el('h1','story-title','Quest Complete!'),button('View Treasure Vault',()=>go('vault')),button('Back to Story',openStory,'pill light'));app.append(center);return;
 }
 const palette=readingPalette();surface(palette.accent,'story daily-completion');
 app.style.setProperty('--path-title-ink',state.theme==='default'?pathTextColor(pathForStory(data.id),true):palette.ink);app.append(nav());
 const day=guided()?progress().completedDates.length:state.day;
 const {center,check}=dailyCompletionBody(ui,data,day,collectedGems(),{
  onExit:()=>go('welcome')
 });
 app.append(center);
 if(dailyCompletionPop||!guided()&&!activityVisit.completionShown){
  playEffects=createEffects(app);playEffects.animate(check,'pop');
 }
 dailyCompletionPop=false;activityVisit.completionShown=true;
}
function render(){
 if(!data)return;destroyPresentation();sync();ui.clear();setPresentationPaused('modal',false);const day=data.days[state.day-1];enterActivityVisit(day);
 const auto=guided()&&!revisiting&&reviewDay===null&&!celebration&&active===progress().screen&&shouldInstruct(progress());
 // Recover older saved states where the last answer was acknowledged on the now-removed completion screen.
 if(guided()&&active==='challenge'&&day.day<6&&!progress().pending&&!nextQuestion(day.questions,progress().questionSessions)){advance('checklist');return}
 ({welcome,'story-paths':catalogPaths,'story-list':catalogList,'story-detail':catalogDetail,story,checklist,ready:()=>plainContent(day,'ready'),bible:()=>bible(day),think:()=>think(day),bite:()=>bite(day),challenge:()=>challenge(day,auto),prayer:()=>plainContent(day,'prayer'),trail,'trail-task':trailTask,'treasure-discovery':()=>treasureDiscovery(),tomorrow,vault,treasure,'treasure-quiz':treasureQuiz,'story-info':storyInfo,'story-reading':storyReading,playground})[active]();ui.fit();
 if(!appEntry){
 $('playground-controls').hidden=guided()||active!=='playground';
 $('microgame-controls').hidden=$('playground-section').value!=='game';
 $('trail-activity-controls').hidden=$('playground-section').value!=='trail-activity';$('footsteps-controls').hidden=gameById($('trail-game').value)?.kind==='timed';$('trail-jump-controls').hidden=$('footsteps-controls').hidden===false;$('trail-designer-controls').hidden=$('playground-section').value!=='trail-designer';
 $('scripture-controls').hidden=$('playground-section').value!=='scripture';
 $('quiz-controls').hidden=!['finale','quiz-eliminations','quiz-results'].includes($('playground-section').value);
 }
 if(auto)instructions(true);
 // Pending checkbox is keyboard reachable without forcing a touch focus ring.
}
// Developer-only playground, never calls persist or changes guided/test state.
function playgroundQuestions(){
 return [...data.days.slice(0,5).flatMap(day=>day.questions.map(q=>({q,label:'Day '+day.day+' · '+q.prompt,counter:'Question '+(day.questions.indexOf(q)+1)+' of '+day.questions.length}))).sort((a,b)=>Number(b.q.kind==='trueFalse')-Number(a.q.kind==='trueFalse')),
  {q:{id:'fixture-true',kind:'trueFalse',prompt:'A triangle has three sides.',correct:true},label:'Fixture · True is correct'},
  {q:{id:'fixture-long',kind:'trueFalse',prompt:'This intentionally long developer test statement checks how a question card behaves when a child needs to read several lines of text on a smaller phone screen. It is not part of the approved devotional curriculum.',correct:true},label:'Fixture · Long question'},
  ...[
   ['singleWordChoice','Choose a whole number.',['40','4','14','400']],
   ['multipleChoice','Which answer is the longest?',['The very long answer spans several lines so the moving artwork and wrapped text can be tested.','Short answer','A longer alternative phrase','Another answer','One more answer']],
   ['fillBlank','The sky is _____.',['blue','green','orange']]
  ].map(([kind,prompt,labels])=>({q:{id:'fixture-'+kind,kind,prompt,choices:labels.map((text,i)=>({id:String(i),text})),correctChoiceId:'0'},label:'Fixture · '+kind+' ('+labels.length+' answers)'})),
  {q:{id:'fixture-unscramble',kind:'singleWordChoice',prompt:'Who defeated Goliath?',choices:['David','Saul','Jesse','Samuel'].map((text,i)=>({id:String(i),text})),correctChoiceId:'0'},label:'Fixture · Unscramble repeated letter'},
  {q:{id:'fixture-unscramble-phrase',kind:'multipleChoice',prompt:'Choose the name.',choices:['David','The king','A shepherd','The priest'].map((text,i)=>({id:String(i),text})),correctChoiceId:'0'},label:'Fixture · Unscramble phrase decoys'},
  {q:{id:'fixture-unscramble-long',kind:'fillBlank',prompt:'The answer is _____.',choices:['Nebuchadnezzar','A longer answer','Another answer'].map((text,i)=>({id:String(i),text})),correctChoiceId:'0'},label:'Fixture · Unscramble long word'},
  {q:{id:'fixture-multiple-select',kind:'multipleSelect',prompt:'Select the animals.',items:['Lion','Apple','Sheep','Pear'].map((text,i)=>({id:String(i),text,correct:i%2===0}))},label:'Fixture · Multiple Select'},
  {q:{id:'fixture-sequence',kind:'sequence',prompt:'Tap the events in the order they happened.',items:['First event','Second event','A longer third event to test balanced wrapping','Fourth event'].map((text,i)=>({id:String(i),text}))},label:'Fixture · Sequence'},
  {q:{id:'fixture-matching',kind:'matching',prompt:'Tap an item on the left, then tap its match on the right.',pairs:[['Mary','Mother'],['Joseph','Husband'],['Caesar','Emperor'],['Quirinius','Governor of Syria']].map(([left,right],i)=>({id:String(i),left,right}))},label:'Fixture · Matching'},
  {q:{id:'fixture-categorization',kind:'categorization',prompt:'Drag each item into the group where it belongs.',categories:[{id:'fruit',text:'Fruit'},{id:'animal',text:'Animals'}],items:['Apple','Lion','Orange','Sheep','Pear','Camel','Banana','Goat'].map((text,i)=>({id:String(i),text,categoryId:i%2?'animal':'fruit'}))},label:'Fixture · Categorization'}];
}
function scripturePlayground(){
 const p=devotionalSurface('bible-reading-screen');contentHeader(null,'bible',p.accent);
 if(!scriptureSamples){
  app.append(el('p','preview-note',scriptureSamplesFailed?'Scripture specimens unavailable. Restart playground to retry.':'Loading Scripture specimens…'));
  if(!scriptureSamplesRequest&&!scriptureSamplesFailed){
   scriptureSamplesRequest=fetch(new URL('../../api/scripture-samples.json',import.meta.url))
    .then(response=>{if(!response.ok)throw Error('Specimens unavailable');return response.json()})
    .then(samples=>{scriptureSamples=samples})
    .catch(()=>{scriptureSamplesFailed=true})
    .finally(()=>{scriptureSamplesRequest=null;if(!guided()&&active==='playground'&&$('playground-section').value==='scripture')render()});
  }
  return;
 }
 const reading=scriptureSamples[Number($('scripture-sample').value)];
 const body=scriptureBody(ui,{reading,wordHelps:[]},wordHelp,p);
 if($('scripture-view').value==='help'){
  body.append(button('Check Bible',()=>openQuestionHelp({help:reading})));
  readPanel(app,body);
 }else readPanel(app,body,{continueTo:'playground'});
}
function playground(){
 const section=$('playground-section').value;
 if(section==='scripture'){scripturePlayground();return}
 if(section==='treasure-discovery'){treasureDiscovery(true);return}
 if(['finale','quiz-eliminations','quiz-results'].includes(section)){mountFinale({dev:true,section});return}
 if(section==='trail-activity'){
  const game=gameById($('trail-game').value)??TRAIL_GAMES[0],timed=game.kind==='timed';
  let config={};
  if(timed){
   config=Object.fromEntries([...$('trail-jump-settings').querySelectorAll('input')].map(n=>[n.dataset.setting,Number(n.value)]));
   try{config=jumpConfig(config);$('trail-jump-error').hidden=true}
   catch(e){$('trail-jump-error').textContent=e.message+' Using defaults until settings are valid.';$('trail-jump-error').hidden=false;config=JUMP_CONFIG}
  }
  const total=timed?config.goalMs:Number($('trail-total').value),initial=timed?0:Math.min(total,Number($('trail-start').value));
  const session=trailPlaySession??(trailPlaySession=newTrailSession(initial));
  const update=(n,t)=>Object.assign(session,{count:n,...t});
  mountTrail({game,dev:true,total,initial:session.count,firstFoot:session.firstFoot,elapsedMs:session.elapsedMs,config,debug:$('trail-jump-debug').checked,distance:Number($('trail-distance').value),speed:Number($('trail-speed').value),destination:$('trail-destination').value,onStep:update,onTiming:update,onProgress:update,onContinue:()=>{trailPlaySession=null;$('playground-section').value=$('trail-destination').value==='key'?'treasure-discovery':'trail-designer';render()}});
  if(!session.introduced){session.introduced=true;trailInstruction(game,false,total)}return;
 }
 if(section==='trail-designer'){
  surface(COLORS.purple,'trail');app.append(nav({center:el('span','playground-wordmark','Dev Playground')}));
  mapView=createTrailDesigner({root:app,variant:$('trail-variant').value,day:Number($('trail-day').value),draft:trailDraft});return;
 }
 surface(COLORS.charcoal,'challenge');app.append(nav({center:el('span','playground-wordmark','Dev Playground')}));
 if(section==='effects'){
  makeQuestion('Visual Effects Playground');const field=el('div','game-preview playground-effects');app.append(field);
  const anchor=el('div','effect-demo-anchor','★');field.append(anchor);playEffects=createEffects(field);
  const controls=el('div','effect-demo-controls');for(const name of EFFECT_NAMES)controls.append(button(name,()=>['pop','shake','wiggle','pulse'].includes(name)?playEffects.animate(anchor,name):playEffects.play(name),'pill effect-demo-button'));
  controls.append(button('Correct feedback',()=>challengeFeedback('correct',anchor,()=>{}),'pill effect-demo-button'),button('Incorrect feedback',()=>challengeFeedback('retry',anchor,()=>{}),'pill effect-demo-button'));field.append(controls);return;
 }
 const entry=playgroundQuestions()[Number($('playground-question').value)]??playgroundQuestions()[0];
 const q=entry.q;
 if(section==='question'){
  app.append(el('p','challenge-count','Question 1 of 1'));makeQuestion($('question-length').value==='short'?'God is good.':$('question-length').value==='long'?'This is a long example question for the developer playground. It intentionally contains many words to test text fitting and the readable minimum at different device sizes and card presets. No approved curriculum is modified.':q.prompt);
  const area=el('div','game-preview');area.append(el('p','preview-note','Reserved gameplay space'));app.append(area,footer('Restart',()=>render(),true));return;
 }
 if(!playgroundSession||playgroundSession.id!==q.id)playgroundSession={id:q.id,state:newPresentation(q)};
 const selected=$('playground-game').value,game=microgameById(q,selected);
 const note=$('microgame-note');note.hidden=selected==='standard'||!!game;
 note.textContent='This game does not support the selected question. Showing Standard answers.';
 const config=playgroundGameConfig(game);
 presentQuestion(q,playgroundSession.state,{onUpdate:s=>{playgroundSession.state=s},onNext:()=>{playgroundSession=null;render()},counter:entry.counter??'Question 1 of 1',game,config});
}
const playgroundTunings=new Map();
function playgroundGameConfig(game){
 const panel=$('microgame-settings'),error=$('microgame-error');
 panel.replaceChildren();error.hidden=true;
 if(!game?.tuning)return undefined;
 const values=playgroundTunings.get(game.id)??{...game.tuning.defaults};
 for(const [key,setting] of Object.entries(game.tuning.settings)){
  const row=el('label','',setting.label+' '),input=el('input');
  const toggle=key==='showZone';input.type=toggle?'checkbox':'number';
  if(toggle)input.checked=!!values[key];else{input.min=String(setting.min);input.max=String(setting.max);input.step=setting.integer?'1':'any';input.value=String(values[key])}
  input.addEventListener('change',()=>{
   const next={...values,[key]:toggle?Number(input.checked):input.value===''?NaN:Number(input.value)};
   try{
    const config=game.tuning.configure(next);
    if(game.id==='spin-answer'&&config.maxSpeed<config.startSpeed)throw Error('Final rotation speed must not be less than initial speed.');
    Object.assign(values,next);playgroundTunings.set(game.id,{...values});error.hidden=true;
    // New/updated games explicitly support live tuning without discarding
    // the active question or already eliminated rows.
    if(gameHost?.configure(config))return;
    playgroundSession=null;go('playground');
   }catch(e){error.textContent=e.message+' Keeping the last valid settings.';error.hidden=false}
  });
  row.append(input);panel.append(row);
 }
 try{
  const config=game.tuning.configure(values);
  if(game.id==='spin-answer'&&config.maxSpeed<config.startSpeed)throw Error('Final rotation speed must not be less than initial speed.');
  return config;
 }catch(e){error.textContent=e.message+' Using defaults until settings are valid.';error.hidden=false;return game.tuning.defaults}
}
function updateQuestions(){choices($('question'),data.days[state.day-1].questions.map((q,i)=>[String(i),(i+1)+': '+q.kind]));state.question=0;$('question').value='0'}
async function init(){
 const response=await fetch(new URL('../../api/stories.json',import.meta.url));if(!response.ok)throw Error('Could not load approved stories');
 lessons=await response.json();data=lessons.ot55;
 await Promise.all([loadShellAssets(MICROGAMES.flatMap(g=>Object.values(g.feedbackImages??{}))),loadConnectionArtwork(),loadEliminationArtwork(),loadMovingArtwork()]);
 if(appEntry){mode='guided';loadSaved();showWarning();observeApp();render();document.fonts.ready.then(ui.fit);return}
 choices($('screen'),SCREENS.map(s=>[s,s==='playground'?'Developer Playground':s]));
 choices($('trail-game'),TRAIL_GAMES.map(g=>[g.id,g.name]));
 const trailTunables={goalMs:'Goal (ms)',scrollPerSecond:'Scroll (field heights/s)',stepMs:'Walking step (ms)',stepLift:'Step scale',shoeHeight:'Shoe height (field fraction)',shoeSpacing:'Shoe spacing (width fraction)',jumpMs:'Jump (ms)',jumpLift:'Jump scale',pitHeight:'Pit height (field fraction)',pitWidth:'Pit width (field width multiplier)',openingSafeMs:'Opening safe time (ms)',pitMinMs:'Minimum pit interval (ms)',pitMaxMs:'Maximum pit interval (ms)',collisionInset:'Pit inset (field fraction)',contactHalfHeight:'Player collision half-height',fallMs:'Fall (ms)',respawnDelayMs:'Respawn delay (ms)',blinkMs:'Respawn blink (ms)',blinkIntervalMs:'Blink interval (ms)',recoverySafeMs:'Safe recovery (ms)',overlayMs:'Instruction overlay (ms)'};
 for(const [setting,label] of Object.entries(trailTunables)){
  const row=el('label','',label+' '),input=el('input');input.type='number';input.min='0.001';input.step='any';input.value=String(JUMP_CONFIG[setting]);input.dataset.setting=setting;
  input.addEventListener('change',()=>{trailPlaySession=null;go('playground')});row.append(input);$('trail-jump-settings').append(row);
 }
 $('force-trail-pit').addEventListener('click',()=>{if(!guided()&&active==='playground')trailHost?.forcePit?.()});
 choices($('playground-game'),[['standard','Standard answers'],...MICROGAMES.map(g=>[g.id,g.name])]);$('playground-game').value='food-slice';choices($('playground-question'),playgroundQuestions().map((entry,i)=>[String(i),entry.label]));
 $('question-preset').addEventListener('change',()=>{if(!guided()&&active==='playground')questionFit?.setPreset($('question-preset').value)});
 for(const id of ['playground-section','playground-game','playground-question','question-length','trail-game','trail-jump-debug','trail-total','trail-start','trail-distance','trail-speed','trail-destination','trail-variant','trail-day','quiz-elimination','quiz-correct-slot','quiz-score','quiz-quick','scripture-sample','scripture-view'])$(id).addEventListener('change',()=>{if(!guided()){playgroundSession=null;trailPlaySession=null;playFinale=null;go('playground')}});
 $('restart-playground').addEventListener('click',()=>{if(!guided()){scriptureSamplesFailed=false;playgroundSession=null;trailPlaySession=null;playFinale=null;go('playground')}});fillRange('day',6,1);fillRange('progress',7);fillRange('steps',7);updateQuestions();
 for(const key of ['day','progress','steps','question','theme','unlocked'])$(key).addEventListener('change',()=>{if(guided())return;state[key]=key==='unlocked'?$(key).checked:key==='theme'?$(key).value:Number($(key).value);if(key==='day'){visualFinale=null;if(active==='story-reading')vaultReadingDay=state.day;updateQuestions()}render()});
 for(const key of Object.keys(COLORS)){const o=el('option','',key);o.value=key;$('theme').append(o)}
 $('screen').addEventListener('change',()=>{if(!guided()){if($('screen').value==='story-reading')vaultReadingDay=state.day;go($('screen').value)}});
 $('test-date').value=localDate();$('test-date').addEventListener('change',()=>{if(!validDate($('test-date').value))$('test-date').value=localDate();$('test-day-error').hidden=true;if(mode==='test')openStory()});
 $('start-test-day').addEventListener('click',startSelectedTestDay);
 $('reset-test').addEventListener('click',()=>{if(mode==='test'){$('test-start-day').value='1';replaceTestProgress(freshProgress(data.id))}});
 $('mode').addEventListener('change',()=>changeMode($('mode').value));
 $('device').addEventListener('change',()=>{stage.dataset.device=$('device').value;});
 $('reset-visual-gems').addEventListener('click',()=>{if(!guided()){visualGems=[];render()}});
 $('instructions').addEventListener('click',()=>instructions(false));
 $('hide-tools').addEventListener('click',()=>{$('tools').hidden=true;$('show-tools').hidden=false});
 $('show-tools').addEventListener('click',()=>{$('tools').hidden=false;$('show-tools').hidden=true});
 observeApp();render();if(new URL(location.href).searchParams.get('journey')==='1')changeMode('guided');document.fonts.ready.then(ui.fit);
}
function observeApp(){
 const observer=new ResizeObserver(()=>{const next=tabletLayout(app.clientWidth,app.clientHeight);if(next!==tablet){tablet=next;if(app.querySelector('dialog[open]'))ui.reposition();else render()}else{ui.reposition()}});observer.observe(app);tablet=tabletLayout(app.clientWidth,app.clientHeight);
}
init().catch(e=>{app.replaceChildren(el('p','preview-error',(appEntry?'BibloQuest unavailable: ':'Preview unavailable: ')+e.message))});
