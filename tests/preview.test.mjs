import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {loadPreview,loadStories,discoverStories,loadScriptureSamples,createPreviewServer,reference,storyReference} from '../scripts/preview-server.mjs';
import {renderChildScripture} from '../src/child/story-review.mjs';
import {renderReading} from '../src/scripture/reading.mjs';
import {readingWordCount,pacingThreshold} from '../src/child/reading-engagement.mjs';
import {COLORS,devotionalPalette,ACTIVITIES,TRAILS,tabletLayout,readingSize,wordmarkColors,completedCircleColor,contrastingText,challengeActionColors,largestFittingSize,checklistRowState,answerFeedbackSpec} from '../src/child/layout.mjs';
const data=await loadPreview();
test('exact approved export validates with all six days and selected canonical reading',()=>{
 assert.equal(data.title,'David and Goliath');assert.equal(data.days.length,6);
 assert.equal(data.days.flatMap(d=>d.questions).length,20);
 assert.equal(data.days[0].wordHelps.length,2);
 assert.ok(data.days[0].reading.blocks.some(b=>b.verse===16));
 assert.ok(!data.days[5].reading.blocks.some(b=>b.verse===51));
 assert.ok(data.days[4].reading.blocks.some(b=>b.verse===46&&b.isExcerpt&&b.omittedAfter));
 assert.ok(!JSON.stringify(data).includes('contentSha256'));
});
test('all six approved passages and explanations have nonzero bounded reminder thresholds without editorial or source changes',()=>{
 const snapshot=JSON.stringify(data);
 for(const day of data.days){
  for(const screen of ['bible','think']){
   const words=readingWordCount(screen,day);assert.ok(words>0);
   assert.equal(pacingThreshold(screen,words),Math.max(5000,Math.min(45000,words*200)));
  }
  assert.equal(pacingThreshold('prayer'),10000);
 }
 assert.equal(JSON.stringify(data),snapshot);
});
test('approved OT55 day-one supplied words stay in child Scripture without italic markup',()=>{
 const blocks=data.days[0].reading.blocks,snapshot=JSON.stringify(blocks);
 class Node{
  constructor(tag,value=''){this.tag=tag;this.textContent=value;this.childNodes=[];this.style={setProperty(){}};this.attrs={};}
  append(...nodes){this.childNodes.push(...nodes)}prepend(...nodes){this.childNodes.unshift(...nodes)}
  setAttribute(key,value){this.attrs[key]=value}addEventListener(){}replaceChildren(...nodes){this.childNodes=nodes}
 }
 const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),createDocumentFragment:()=>new Node('#fragment')};
 const editorial=new Node('div'),child=new Node('div');editorial.ownerDocument=child.ownerDocument=doc;
 renderReading(editorial,blocks);renderChildScripture(child,blocks,{palette:devotionalPalette(data.id)});
 const walk=n=>[n,...n.childNodes.flatMap(walk)],flatten=n=>n.textContent+n.childNodes.map(flatten).join('');
 const before=walk(editorial).filter(n=>n.tag==='em'),upright=walk(child).filter(n=>n.className==='scripture-supplied-upright');
 assert.ok(before.some(n=>flatten(n)==='he had'),'owner-observed supplied phrase in Day 1');
 assert.deepEqual(upright.map(flatten),before.map(flatten));
 assert.ok(!walk(child).some(n=>n.tag==='em'));assert.equal(flatten(child),flatten(editorial));
 assert.equal(JSON.stringify(blocks),snapshot);
});
test('layout tokens and trail overlays are bounded',()=>{
 assert.equal(COLORS.red,'#ff5a51');assert.equal(ACTIVITIES.length,6);
 assert.equal(tabletLayout(390,844),false);assert.equal(tabletLayout(768,1024),true);
 assert.equal(readingSize(22,1),22);
 for(const t of Object.values(TRAILS)){assert.equal(t.points.length,6);assert.ok(t.points.flat().every(n=>n>0&&n<1))}
});
test('loopback preview only exposes allowlisted assets and projected lesson',async t=>{
 const server=await createPreviewServer(data);server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 const runtime=await (await fetch(base+'/api/stories.json')).json();
 assert.deepEqual(runtime,JSON.parse(JSON.stringify(await loadStories())));
 for(const id of Object.keys(runtime))for(const folder of ['stories','treasures'])assert.equal((await fetch(base+'/public/assets/'+folder+'/'+id+'.png')).status,200);
 for(let i=1;i<=13;i++){
  const path='public/assets/story-path/story-path-cover-'+i+'.png';
  const response=await fetch(base+'/'+path);assert.equal(response.status,200,path);
  assert.match(response.headers.get('content-type'),/^image\/png/);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile(new URL('../'+path,import.meta.url)),path);
 }
 assert.equal((await fetch(base+'/content/approved/nt03.json')).status,404);
 for(const path of ['/preview.html','/app.html','/app.html?testing=1','/src/child/app-testing.mjs','/src/child/story-catalog.mjs','/src/child/story-selection.mjs','/src/child/treasure/geometry.mjs','/src/child/treasure/view.mjs','/src/child/treasure/discovery.css','/public/assets/activities/key.png','/public/assets/activities/treasure-back.png','/public/assets/activities/treasure-top.png','/src/child/reading-gems.mjs','/src/child/reading-engagement.mjs','/src/child/active-time.mjs','/src/child/story-review.mjs','/public/assets/ui/story-frame.png',...Array.from({length:12},(_,i)=>'/public/assets/gems/gem-'+String(i+1).padStart(2,'0')+'.png'),'/src/child/preview.mjs','/src/child/prayer-view.mjs','/public/assets/activities/lords-prayer.png','/public/assets/activities/last-time.png','/src/child/journey.mjs','/src/child/question-engine.mjs','/src/child/question-view.mjs','/src/child/ui-shell.mjs','/src/child/finale/engine.mjs','/src/child/finale/view.mjs','/src/child/finale/finale.css','/src/child/finale/eliminations/host.mjs','/src/child/finale/eliminations/hand-grab.mjs','/src/child/finale/eliminations/bomb-drop.mjs','/src/child/finale/eliminations/sword-slice.mjs','/src/child/finale/eliminations/novelty.mjs','/public/assets/quiz/boxing-glove.png','/public/assets/quiz/paw-grab-dark.png','/public/assets/quiz/paw-grab-light.png','/public/assets/quiz/pencil.png','/public/assets/quiz/plunger.png','/public/assets/quiz/snackman.gif','/public/assets/quiz/tire.png','/public/assets/quiz/tv-remote.png','/public/assets/quiz/vacuum-back.png','/public/assets/quiz/vacuum-front.png','/public/assets/quiz/bomb.png','/public/assets/ui/star.png','/src/child/trail/host.mjs','/src/child/trail/controls.mjs','/src/child/trail/registry.mjs','/src/child/trail/coordinates.mjs','/src/child/trail/progress-map.mjs','/src/child/trail/designer.mjs','/src/child/trail/footsteps/game.mjs','/src/child/trail/footsteps/game.css','/public/assets/trail-games/border-left.png','/src/child/trail/schedule.mjs','/src/child/trail/trail-jump/config.mjs','/src/child/trail/trail-jump/engine.mjs','/src/child/trail/trail-jump/game.mjs','/src/child/trail/trail-jump/game.css','/public/assets/trail-games/shoe-1.png','/public/assets/trail-games/pit-1.png','/public/assets/trail-games/pit-2.png','/public/assets/trail-games/pit-3.png','/public/assets/trail-games/footprint-right.png','/src/child/question-area.mjs','/src/child/effects/effects.mjs','/src/child/effects/effects.css','/src/child/microgames/host.mjs','/src/child/microgames/registry.mjs','/src/child/microgames/food-slice/physics.mjs','/src/child/microgames/food-slice/game.mjs','/src/child/microgames/food-slice/game.css','/src/child/microgames/shared/config.mjs','/src/child/microgames/shared/answer-action.mjs','/src/child/microgames/shared/answer-action.css','/src/child/microgames/shared/connection-art.mjs','/src/child/microgames/shared/connection-game.mjs','/src/child/microgames/shared/connection-game.css','/src/child/microgames/shared/delivery-drag.mjs','/src/child/microgames/shared/delivery-game.mjs','/src/child/microgames/shared/delivery-game.css','/src/child/microgames/shared/delivery-config.mjs','/src/child/microgames/shared/delivery-geometry.mjs','/src/child/microgames/shared/elimination-config.mjs','/src/child/microgames/shared/elimination-geometry.mjs','/src/child/microgames/shared/elimination-art.mjs','/src/child/microgames/shared/elimination-game.mjs','/src/child/microgames/shared/elimination-game.css','/src/child/microgames/poke-answers/game.mjs','/src/child/microgames/burn-answers/game.mjs','/src/child/microgames/step-answer/config.mjs','/src/child/microgames/step-answer/game.mjs','/src/child/microgames/step-answer/game.css','/src/child/microgames/unscramble/game.mjs','/src/child/microgames/unscramble/geometry.mjs','/src/child/microgames/unscramble/config.mjs','/src/child/microgames/unscramble/game.css','/public/assets/challenge-microgames/answer-impact-splat.svg','/src/child/microgames/shared/moving-config.mjs','/src/child/microgames/shared/moving-geometry.mjs','/src/child/microgames/shared/moving-art.mjs','/src/child/microgames/shared/moving-game.mjs','/src/child/microgames/shared/moving-game.css','/src/child/microgames/fish-answer/game.mjs','/src/child/microgames/car-answers/game.mjs','/src/child/microgames/bouncing-answers/game.mjs','/public/assets/challenge-microgames/fish-answer-pelvic-fin.svg','/public/assets/challenge-microgames/fish-answer-tail.svg','/public/assets/challenge-microgames/fish-answer-top-fin.svg','/public/assets/challenge-microgames/fish-answer-head.svg','/public/assets/challenge-microgames/answer-splat-8.svg','/public/assets/challenge-microgames/answer-splat-10.svg','/public/assets/challenge-microgames/answer-splat-6.svg','/public/assets/challenge-microgames/answer-splat-9.svg','/public/assets/challenge-microgames/answer-splat-4.svg','/public/assets/challenge-microgames/answer-splat-1.svg','/public/assets/challenge-microgames/answer-blob.svg','/public/assets/challenge-microgames/answer-splat-11.svg','/public/assets/challenge-microgames/answer-splat-7.svg','/public/assets/challenge-microgames/answer-splat-2.svg','/public/assets/challenge-microgames/answer-splat-5.svg','/public/assets/challenge-microgames/answer-splat-3.svg','/public/assets/challenge-microgames/fishhook.svg','/src/child/microgames/shared/rotation-config.mjs','/src/child/microgames/shared/rotation-geometry.mjs','/src/child/microgames/shared/rotation-game.mjs','/src/child/microgames/shared/rotation-game.css','/src/child/microgames/rotate-arrow/game.mjs','/src/child/microgames/rotating-answers/game.mjs','/public/assets/challenge-microgames/rotation-arrow.png','/public/assets/challenge-microgames/rotation-ball.png','/public/assets/challenge-microgames/rotation-ball-overlay.png','/public/assets/challenge-microgames/balloon.svg','/public/assets/challenge-microgames/thumbtack.png','/public/assets/challenge-microgames/matchstick-no-tip.png','/public/assets/challenge-microgames/matchstick-flame.svg','/public/assets/challenge-microgames/matchstick.png','/public/assets/challenge-microgames/foot-light.png','/public/assets/challenge-microgames/foot-dark.png','/public/assets/challenge-microgames/foot-shoe-light.png','/public/assets/challenge-microgames/foot-shoe-dark.png','/src/child/microgames/feed-dog/game.mjs','/src/child/microgames/feed-cat/game.mjs','/src/child/microgames/trash-answers/game.mjs','/public/assets/challenge-microgames/bone-end.svg','/public/assets/challenge-microgames/cat-correct.png','/public/assets/challenge-microgames/cat-incorrect.png','/public/assets/challenge-microgames/cat.png','/public/assets/challenge-microgames/dog-correct.png','/public/assets/challenge-microgames/dog-incorrect.png','/public/assets/challenge-microgames/dog.png','/public/assets/challenge-microgames/dog-bone.png','/public/assets/challenge-microgames/fish.png','/public/assets/challenge-microgames/trash-can-lid.png','/public/assets/challenge-microgames/trash-can.png','/src/child/microgames/plug-answer/config.mjs','/src/child/microgames/plug-answer/game.mjs','/src/child/microgames/insert-key/config.mjs','/src/child/microgames/insert-key/game.mjs','/public/assets/challenge-microgames/outlet.png','/public/assets/challenge-microgames/outlet-plugged.png','/public/assets/challenge-microgames/plug.png','/public/assets/challenge-microgames/lock.svg','/public/assets/challenge-microgames/key.png','/src/child/microgames/food-slice/config.mjs','/src/child/microgames/inflate-answer/config.mjs','/src/child/microgames/inflate-answer/game.mjs','/src/child/microgames/tap-answer/config.mjs','/src/child/microgames/tap-answer/game.mjs','/src/child/microgames/spin-answer/config.mjs','/src/child/microgames/spin-answer/game.mjs','/public/assets/activities/think.png','/public/assets/activities/get-ready.png','/public/assets/activities/look-for.png','/public/assets/fonts/nunito.ttf','/api/preview','/api/preview.json','/api/stories.json','/src/child/profile-store.mjs','/api/scripture-samples.json','/public/assets/ui/checkmark.svg','/public/assets/ui/lock.svg','/public/assets/ui/correct-answer.png','/public/assets/ui/incorrect-answer.png'])assert.equal((await fetch(base+path)).status,200,path);
 for(const [path,mime] of [['/vendor/three/build/three.module.js','text/javascript'],['/vendor/three/build/three.core.js','text/javascript'],['/vendor/three/examples/jsm/loaders/GLTFLoader.js','text/javascript'],['/vendor/three/examples/jsm/utils/BufferGeometryUtils.js','text/javascript'],['/vendor/three/examples/jsm/utils/SkeletonUtils.js','text/javascript'],['/vendor/three/LICENSE','text/plain'],['/public/assets/challenge-microgames/door_opening.glb','model/gltf-binary'],['/public/assets/challenge-microgames/squircle.svg','image/svg+xml'],...['game.mjs','geometry.mjs','renderer.mjs','config.mjs','game.css'].map(n=>['/src/child/microgames/knock-door/'+n,n.endsWith('.css')?'text/css':'text/javascript'])]){const response=await fetch(base+path);assert.equal(response.status,200,path);assert.ok(response.headers.get('content-type').startsWith(mime),path)}
 const entry=await fetch(base+'/app.html'),html=await entry.text(),map=html.match(/<script type="importmap">([^<]+)<\/script>/)[1],{createHash}=await import('node:crypto');assert.ok(entry.headers.get('content-security-policy').includes('sha256-'+createHash('sha256').update(map).digest('base64')));
 for(const path of ['/content/approved/ot55.json','/content/lessons/ot55.json','/review.html','/AGENTS.md','/docs/PRAYER-PROMPTS-REVIEW.md'])assert.equal((await fetch(base+path)).status,404,path);
 assert.equal((await fetch(base+'/api/preview',{method:'POST'})).status,405);
 assert.equal((await fetch(base+'/api/preview',{headers:{Origin:'https://example.org'}})).status,403);
});

test('wordmark and completion colors depend on actual background',()=>{
 for(const c of Object.values(COLORS)){
  assert.deepEqual(wordmarkColors(c),{biblo_text:c===COLORS.yellow?COLORS.red:COLORS.offWhite,quest_text:c===COLORS.charcoal?COLORS.yellow:COLORS.charcoal});
  assert.equal(completedCircleColor(c),c===COLORS.green?'#8aa560':COLORS.green);
  assert.equal(contrastingText(c),c===COLORS.charcoal?COLORS.offWhite:COLORS.charcoal);
 }
});
test('preview has both prayer prompts for each approved day',()=>{
 assert.deepEqual(data.days.map(d=>d.lordsPrayer.key),['praise','kingdom','obedience','needs','forgiveness','protection']);
 assert.ok(data.days.every(d=>d.prayer.trim()&&d.openingPrayer.text.trim()&&d.lordsPrayer.prompt.trim()));
 assert.equal(new Set(data.days.map(d=>d.openingPrayer.id)).size,6);
 assert.equal(data.days[0].lordsPrayer.prompt,'Our Father in heaven, you are a God who is ____ and ____.');
 assert.equal(data.days[2].lordsPrayer.helper,'fruit');
 assert.equal(data.days[5].lordsPrayer.id,'6-6');
 assert.equal(data.lordsPrayerReading.reference,'Matthew 6:9–13');
 assert.deepEqual(data.lordsPrayerReading.blocks.map(b=>[b.kind,b.book,b.chapter,b.verse]),[9,10,11,12,13].map(v=>['verse','MAT',6,v]));
 assert.ok(data.lordsPrayerReading.blocks.every(b=>b.text.trim()));
});
test('tablet trail uses smaller art-relative overlays, phone coordinates unchanged',()=>{
 assert.deepEqual(TRAILS.phone.points,[[.316,.733],[.783,.595],[.186,.480],[.720,.370],[.229,.285],[.64,.17]]);
 assert.ok(TRAILS.tablet.chestWidth<TRAILS.phone.chestWidth);
 assert.ok(TRAILS.tablet.markerWidth<TRAILS.phone.markerWidth);
});

test('static preview exports only child-facing files and works below a path prefix',async t=>{
 const {mkdtemp,readFile,readdir,rm}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const {buildPreview}=await import('../scripts/build-preview.mjs');
 const parent=await mkdtemp(join(tmpdir(),'bibloquest-test-'));t.after(()=>rm(parent,{recursive:true,force:true}));
 const out=await buildPreview(parent);
 const top=(await readdir(out)).sort();assert.deepEqual(top,['.nojekyll','api','app.html','index.html','public','src','vendor']);
 const html=await readFile(join(out,'index.html'),'utf8');assert.match(html,/src="\.\/src\/child\/preview.mjs"/);assert.match(html,/data-device="auto"/);
 const entry=await readFile(join(out,'app.html'),'utf8');assert.match(entry,/data-entry="app"/);assert.match(entry,/Content-Security-Policy/);assert.match(entry,/src="\.\/src\/child\/preview.mjs"/);assert.doesNotMatch(entry,/id="(?:tools|mode|device|test-date|screen|show-tools)"/);
 for(const path of ['src/child/story-catalog.mjs','src/child/story-selection.mjs','src/child/app-testing.mjs','src/child/profile-store.mjs'])assert.ok((await readFile(join(out,path))).length>0);
 const collection=JSON.parse(await readFile(join(out,'api','stories.json'),'utf8'));assert.deepEqual(collection,JSON.parse(JSON.stringify(await loadStories())));
 const projection=JSON.parse(await readFile(join(out,'api','preview.json'),'utf8'));assert.deepEqual(projection,JSON.parse(JSON.stringify(data)));
 const script=await readFile(join(out,'src','child','preview.mjs'),'utf8');assert.match(script,/new URL\('\.\.\/\.\.\/api\/stories\.json',import.meta.url\)/);
 assert.ok(!JSON.stringify(projection).includes('contentSha256'));
 assert.deepEqual((await readdir(join(out,'public','assets','gems'))).sort(),Array.from({length:12},(_,i)=>'gem-'+String(i+1).padStart(2,'0')+'.png'));
 assert.ok((await readFile(join(out,'src/child/reading-gems.mjs'))).length>0);
 assert.ok((await readFile(join(out,'src/child/reading-engagement.mjs'))).length>0);
 assert.deepEqual(JSON.parse(await readFile(join(out,'api/scripture-samples.json'),'utf8')),await loadScriptureSamples());
 assert.ok((await readFile(join(out,'src/child/active-time.mjs'))).length>0);
 const covers=Array.from({length:13},(_,i)=>'story-path-cover-'+(i+1)+'.png');
 assert.deepEqual((await readdir(join(out,'public','assets','story-path'))).sort(),covers.sort());
 for(const name of covers){
  const path='public/assets/story-path/'+name;
  assert.deepEqual(await readFile(join(out,path)),await readFile(new URL('../'+path,import.meta.url)),path);
 }
 const ui=await readdir(join(out,'public','assets','ui'));
 // Verify the exact child-facing asset set, including the wooden frame and matching link.
 assert.deepEqual(ui.sort(),["back.svg","banner-left.svg","banner-right.svg","checklist-checkbox.svg","checklist-checkmark.svg","checkmark.svg","correct-answer.png","correct-count.png","incorrect-answer.png","lock.svg","matching-link.png","menu.svg","points.png","settings.svg","star.png","story-frame.png"]);
 for(const name of ['look-for.png','lords-prayer.png','last-time.png'])assert.ok((await readdir(join(out,'public','assets','activities'))).includes(name));
 assert.ok((await readFile(join(out,'src/child/prayer-view.mjs'))).length>0);
});

import './journey.test.mjs';
import './app-testing.test.mjs';
import './question-engine.test.mjs';
import './microgames.test.mjs';
import './trail.test.mjs';
import './finale.test.mjs';
import './treasure.test.mjs';
import './story-review.test.mjs';
import './reading-gems.test.mjs';
import './story-catalog.test.mjs';

test('approved projection includes answer keys without editorial evidence',()=>{
 for(const day of data.days){if(day.intro.kind==='recap')assert.ok(day.intro.choices.some(c=>c.id===day.intro.correctChoiceId));for(const q of day.questions){if(q.choices)assert.ok(q.choices.some(c=>c.id===q.correctChoiceId));if(q.kind==='trueFalse')assert.equal(typeof q.correct,'boolean');if(q.kind==='multipleSelect')assert.ok(q.items.every(i=>typeof i.correct==='boolean'));assert.ok(!('evidence' in q)&&!('origin' in q))}}
});

test('child references coalesce consecutive selected verses, not omitted verses or reordered ranges',()=>{
 const s=(a,b=a,excerpt=false)=>({book:'1SA',chapter:17,startVerse:a,endVerse:b,...(excerpt?{excerpt:{from:'a',through:'b'}}:{})});
 assert.equal(reference([s(41,45),s(46,46,true),s(46,46,true),s(47)]),'1 Samuel 17:41–47');
 assert.equal(reference([s(41,45),s(47)]),'1 Samuel 17:41–45, 47');
 assert.equal(reference([s(46,46,true)]),'1 Samuel 17:46');
 assert.equal(reference([s(47),s(46,46,true)]),'1 Samuel 17:47, 46');
 assert.equal(data.days[0].reading.reference,'1 Samuel 17:1–11, 16');
 assert.equal(data.days[4].reading.reference,'1 Samuel 17:41–47');
 assert.equal(data.days[5].reading.reference,'1 Samuel 17:48–50, 52–53');
});
test('shared action palette, checklist states and bounded poster fitting',()=>{
 assert.deepEqual(challengeActionColors(COLORS.charcoal,true),{background:COLORS.yellow,color:COLORS.charcoal});
 assert.deepEqual(challengeActionColors(COLORS.charcoal),{background:COLORS.offWhite,color:COLORS.charcoal});
 for(const bg of Object.values(COLORS).filter(c=>c!==COLORS.charcoal))assert.deepEqual(challengeActionColors(bg,true),{background:COLORS.charcoal,color:COLORS.offWhite});
 assert.deepEqual([0,1,2,3].map(i=>checklistRowState(i,1)),['completed','current','upcoming','upcoming']);
 assert.equal(largestFittingSize(22,96,n=>n<=47),47);
 assert.equal(largestFittingSize(22,96,()=>false),22);
 assert.equal(largestFittingSize(22,96,()=>true),96);
});

test('shared feedback uses exact artwork, accessible announcements and reduced-motion policy',()=>{
 assert.deepEqual(answerFeedbackSpec('correct'),{asset:'ui/correct-answer.png',duration:950,particles:8,announcement:'That’s right!'});
 assert.deepEqual(answerFeedbackSpec('retry'),{asset:'ui/incorrect-answer.png',duration:950,particles:5,announcement:'Try again!'});
 assert.deepEqual(answerFeedbackSpec('correct',true),{asset:'ui/correct-answer.png',duration:450,particles:0,announcement:'That’s right!'});
 assert.equal(answerFeedbackSpec('unanswered'),null);
});

test('static microgame assets are explicitly exported',async t=>{const {mkdtemp,readFile,rm}=await import('node:fs/promises');const {tmpdir}=await import('node:os');const {join}=await import('node:path');const {buildPreview}=await import('../scripts/build-preview.mjs');const parent=await mkdtemp(join(tmpdir(),'bibloquest-games-'));t.after(()=>rm(parent,{recursive:true,force:true}));const out=await buildPreview(parent);for(const path of ["src/child/question-area.mjs","src/child/effects/effects.mjs","src/child/effects/effects.css","src/child/microgames/host.mjs","src/child/microgames/registry.mjs","src/child/microgames/food-slice/physics.mjs","src/child/microgames/food-slice/game.mjs","src/child/microgames/food-slice/game.css","src/child/microgames/shared/config.mjs","src/child/microgames/shared/answer-action.mjs","src/child/microgames/shared/answer-action.css","src/child/microgames/shared/connection-art.mjs","src/child/microgames/shared/connection-game.mjs","src/child/microgames/shared/connection-game.css","src/child/microgames/shared/delivery-drag.mjs","src/child/microgames/shared/delivery-game.mjs","src/child/microgames/shared/delivery-game.css","src/child/microgames/shared/delivery-config.mjs","src/child/microgames/shared/delivery-geometry.mjs","src/child/microgames/shared/elimination-config.mjs","src/child/microgames/shared/elimination-geometry.mjs","src/child/microgames/shared/elimination-art.mjs","src/child/microgames/shared/elimination-game.mjs","src/child/microgames/shared/elimination-game.css","src/child/microgames/poke-answers/game.mjs","src/child/microgames/burn-answers/game.mjs","src/child/microgames/step-answer/config.mjs","src/child/microgames/step-answer/game.mjs","src/child/microgames/step-answer/game.css","src/child/microgames/unscramble/game.mjs","src/child/microgames/unscramble/geometry.mjs","src/child/microgames/unscramble/config.mjs","src/child/microgames/unscramble/game.css","public/assets/challenge-microgames/answer-impact-splat.svg","src/child/microgames/shared/moving-config.mjs","src/child/microgames/shared/moving-geometry.mjs","src/child/microgames/shared/moving-art.mjs","src/child/microgames/shared/moving-game.mjs","src/child/microgames/shared/moving-game.css","src/child/microgames/fish-answer/game.mjs","src/child/microgames/car-answers/game.mjs","src/child/microgames/bouncing-answers/game.mjs","public/assets/challenge-microgames/fish-answer-pelvic-fin.svg","public/assets/challenge-microgames/fish-answer-tail.svg","public/assets/challenge-microgames/fish-answer-top-fin.svg","public/assets/challenge-microgames/fish-answer-head.svg","public/assets/challenge-microgames/answer-splat-8.svg","public/assets/challenge-microgames/answer-splat-10.svg","public/assets/challenge-microgames/answer-splat-6.svg","public/assets/challenge-microgames/answer-splat-9.svg","public/assets/challenge-microgames/answer-splat-4.svg","public/assets/challenge-microgames/answer-splat-1.svg","public/assets/challenge-microgames/answer-blob.svg","public/assets/challenge-microgames/answer-splat-11.svg","public/assets/challenge-microgames/answer-splat-7.svg","public/assets/challenge-microgames/answer-splat-2.svg","public/assets/challenge-microgames/answer-splat-5.svg","public/assets/challenge-microgames/answer-splat-3.svg","public/assets/challenge-microgames/fishhook.svg","src/child/microgames/shared/rotation-config.mjs","src/child/microgames/shared/rotation-geometry.mjs","src/child/microgames/shared/rotation-game.mjs","src/child/microgames/shared/rotation-game.css","src/child/microgames/rotate-arrow/game.mjs","src/child/microgames/rotating-answers/game.mjs","public/assets/challenge-microgames/rotation-arrow.png","public/assets/challenge-microgames/rotation-ball.png","public/assets/challenge-microgames/rotation-ball-overlay.png","public/assets/challenge-microgames/balloon.svg","public/assets/challenge-microgames/thumbtack.png","public/assets/challenge-microgames/matchstick-no-tip.png","public/assets/challenge-microgames/matchstick-flame.svg","public/assets/challenge-microgames/matchstick.png","public/assets/challenge-microgames/foot-light.png","public/assets/challenge-microgames/foot-dark.png","public/assets/challenge-microgames/foot-shoe-light.png","public/assets/challenge-microgames/foot-shoe-dark.png","src/child/microgames/feed-dog/game.mjs","src/child/microgames/feed-cat/game.mjs","src/child/microgames/trash-answers/game.mjs","public/assets/challenge-microgames/bone-end.svg","public/assets/challenge-microgames/cat-correct.png","public/assets/challenge-microgames/cat-incorrect.png","public/assets/challenge-microgames/cat.png","public/assets/challenge-microgames/dog-correct.png","public/assets/challenge-microgames/dog-incorrect.png","public/assets/challenge-microgames/dog.png","public/assets/challenge-microgames/dog-bone.png","public/assets/challenge-microgames/fish.png","public/assets/challenge-microgames/trash-can-lid.png","public/assets/challenge-microgames/trash-can.png","src/child/microgames/plug-answer/config.mjs","src/child/microgames/plug-answer/game.mjs","src/child/microgames/insert-key/config.mjs","src/child/microgames/insert-key/game.mjs","public/assets/challenge-microgames/outlet.png","public/assets/challenge-microgames/outlet-plugged.png","public/assets/challenge-microgames/plug.png","public/assets/challenge-microgames/lock.svg","public/assets/challenge-microgames/key.png","src/child/microgames/food-slice/config.mjs","src/child/microgames/inflate-answer/config.mjs","src/child/microgames/inflate-answer/game.mjs","src/child/microgames/tap-answer/config.mjs","src/child/microgames/tap-answer/game.mjs","src/child/microgames/spin-answer/config.mjs","src/child/microgames/spin-answer/game.mjs"])assert.ok((await readFile(join(out,path))).length>0,path)});

test('static trail assets and modules exported',async t=>{const {mkdtemp,readFile,readdir,rm}=await import('node:fs/promises');const {tmpdir}=await import('node:os');const {join}=await import('node:path');const {buildPreview}=await import('../scripts/build-preview.mjs');const parent=await mkdtemp(join(tmpdir(),'bibloquest-trail-'));t.after(()=>rm(parent,{recursive:true,force:true}));const out=await buildPreview(parent);assert.deepEqual((await readdir(join(out,'public/assets/trail-games'))).sort(),['border-left.png','border-right.png',...Array.from({length:4},(_,i)=>'dirt-'+(i+1)+'.png'),'footprint-left.png','footprint-right.png',...Array.from({length:3},(_,i)=>'pit-'+(i+1)+'.png'),...Array.from({length:6},(_,i)=>'rocks-'+(i+1)+'.png'),'shoe-1.png']);for(const path of ["src/child/trail/host.mjs","src/child/trail/controls.mjs","src/child/trail/registry.mjs","src/child/trail/coordinates.mjs","src/child/trail/progress-map.mjs","src/child/trail/designer.mjs","src/child/trail/footsteps/game.mjs","src/child/trail/footsteps/game.css","src/child/trail/schedule.mjs","src/child/trail/trail-jump/config.mjs","src/child/trail/trail-jump/engine.mjs","src/child/trail/trail-jump/game.mjs","src/child/trail/trail-jump/game.css"])assert.ok((await readFile(join(out,path))).length>0,path)});

test('static finale assets and modules exported',async t=>{const {mkdtemp,readFile,rm}=await import('node:fs/promises');const {tmpdir}=await import('node:os');const {join}=await import('node:path');const {buildPreview}=await import('../scripts/build-preview.mjs');const parent=await mkdtemp(join(tmpdir(),'bibloquest-finale-'));t.after(()=>rm(parent,{recursive:true,force:true}));const out=await buildPreview(parent);for(const path of ["src/child/treasure/geometry.mjs","src/child/treasure/view.mjs","src/child/treasure/discovery.css","public/assets/activities/key.png","public/assets/activities/treasure-back.png","public/assets/activities/treasure-top.png","src/child/finale/engine.mjs","src/child/finale/view.mjs","src/child/finale/finale.css","src/child/finale/eliminations/host.mjs","src/child/finale/eliminations/hand-grab.mjs","src/child/finale/eliminations/bomb-drop.mjs","src/child/finale/eliminations/sword-slice.mjs","src/child/finale/eliminations/novelty.mjs","public/assets/quiz/boxing-glove.png","public/assets/quiz/paw-grab-dark.png","public/assets/quiz/paw-grab-light.png","public/assets/quiz/pencil.png","public/assets/quiz/plunger.png","public/assets/quiz/snackman.gif","public/assets/quiz/tire.png","public/assets/quiz/tv-remote.png","public/assets/quiz/vacuum-back.png","public/assets/quiz/vacuum-front.png","public/assets/quiz/bomb.png","public/assets/quiz/hand-grab-dark.png","public/assets/quiz/hand-grab-light.png","public/assets/quiz/sword.png","public/assets/ui/star.png","public/assets/ui/points.png","public/assets/ui/correct-count.png","src/child/story-review.mjs","public/assets/ui/story-frame.png"])assert.ok((await readFile(join(out,path))).length>0,path)});

test('story chapter reference is deduplicated and distinct from exact daily selections',()=>{assert.equal(storyReference([{book:'1SA',chapter:17},{book:'1SA',chapter:17},{book:'1SA',chapter:18},{book:'GEN',chapter:1}]),'1 Samuel 17; 1 Samuel 18; Genesis 1');assert.equal(data.days[0].reading.reference,'1 Samuel 17:1–11, 16')});

test('authored Story Reference takes precedence over all six reading chapters',()=>{
 const spans=[{book:'GEN',chapter:6},{book:'GEN',chapter:7},{book:'ROM',chapter:6},{book:'HEB',chapter:11}];
 assert.equal(storyReference(spans,'Genesis 6-7'),'Genesis 6-7');
 assert.equal(storyReference(spans,'Genesis 6–7;  Hebrews 11'),'Genesis 6–7;  Hebrews 11');
 for(const value of [undefined,'','   '])assert.equal(storyReference(spans,value),'Genesis 6; Genesis 7; Romans 6; Hebrews 11');
});

import './prayer.test.mjs';

test('canonical developer Scripture specimens cover the approved grouping examples without entering the journey payload',async()=>{
 const samples=await loadScriptureSamples();
 assert.deepEqual(samples.map(p=>p.groups.map(g=>g.reference)),[
  ['Genesis 12:1–5, 10–13'],['Genesis 11:31–12:1'],['Romans 3:23','Romans 6:23'],
  ['Matthew 22:34–40','Romans 3:23'],['Exodus 28:1–11','Exodus 40:1–5, 34–38']
 ]);
 assert.deepEqual(samples.map(p=>p.blocks.filter(b=>b.kind==='gap').length),[1,0,0,0,1]);
 assert.equal(samples[1].blocks.length,3);
 assert.ok(!Object.hasOwn(data,'scriptureSamples'));
 for(const day of data.days){
  assert.equal(day.reading.groups.length,1);
  assert.equal(day.reading.groups[0].end,day.reading.blocks.length);
 }
 assert.equal(data.lordsPrayerReading.groups,undefined);
});


test('automatic discovery needs an approved artifact, known ID and both PNGs, without a registry edit',async()=>{
 const make=id=>({id,editorial:{status:'approved'},days:Array.from({length:6},()=>({}))});
 const candidates={'ot55.json':make('ot55'),'nt03.json':make('nt03'),'nt04.json':make('nt04'),'nt05.json':{...make('nt05'),editorial:{status:'draft'}},'nt06.json':make('nt07'),'nt08.json':make('nt08'),'unknown.json':make('unknown')};
 const art=new Set(['public/assets/stories/ot55.png','public/assets/treasures/ot55.png','public/assets/stories/nt03.png','public/assets/treasures/nt03.png','public/assets/stories/nt04.png']);
 const warnings=[];
 const options={entries:Object.keys(candidates),readLesson:async n=>candidates[n],validate:l=>({valid:l.id!=='nt08'}),hasArtwork:p=>art.has(p),project:l=>({id:l.id,days:l.days}),warn:m=>warnings.push(m)};
 const result=await discoverStories(options);
 assert.deepEqual(Object.keys(result),['nt03','ot55']);
 assert.ok(warnings.some(m=>m.includes('public/assets/treasures/nt04.png')));
 art.add('public/assets/treasures/nt04.png');
 assert.deepEqual(Object.keys(await discoverStories(options)),['nt03','nt04','ot55']);
});
test('approved story summaries and Day 1 introductions are projected independently', async () => {
    const { readFile } = await import('node:fs/promises');
    const lessons = await loadStories();
    for (const [id, lesson] of Object.entries(lessons)) {
        const source = JSON.parse(await readFile(
            new URL('../content/approved/' + id + '.json', import.meta.url), 'utf8'
        ));
        assert.equal(lesson.storySummary, source.storySummary);
        assert.equal(lesson.storyReference, source.storyReference??storyReference(source.days.flatMap(d=>d.reading.spans)));
        assert.equal(lesson.days[0].intro.text, source.days[0].intro.text);
    }
});

// Test the exact local-only import map, including its CSP hash, and shipped dependencies.
test('D093 door assets, vendored modules and CSP import map export',async t=>{
 const {readFile,mkdtemp,rm}=await import('node:fs/promises');const {tmpdir}=await import('node:os');const {join}=await import('node:path');const {createHash}=await import('node:crypto');const {buildPreview}=await import('../scripts/build-preview.mjs');const {validDoorGlb}=await import('../scripts/verify-prototype-assets.mjs');
 const parent=await mkdtemp(join(tmpdir(),'bibloquest-door-'));t.after(()=>rm(parent,{recursive:true,force:true}));const out=await buildPreview(parent);
 for(const path of ['src/child/microgames/knock-door/config.mjs', 'src/child/microgames/knock-door/geometry.mjs', 'src/child/microgames/knock-door/game.mjs', 'src/child/microgames/knock-door/renderer.mjs', 'src/child/microgames/knock-door/game.css', 'vendor/three/LICENSE', 'vendor/three/build/three.module.js', 'vendor/three/build/three.core.js', 'vendor/three/examples/jsm/loaders/GLTFLoader.js', 'vendor/three/examples/jsm/utils/BufferGeometryUtils.js', 'vendor/three/examples/jsm/utils/SkeletonUtils.js', 'public/assets/challenge-microgames/door_opening.glb', 'public/assets/challenge-microgames/squircle.svg'])assert.ok((await readFile(join(out,path))).length>0,path);
 for(const entry of ['index.html','app.html']){const html=await readFile(join(out,entry),'utf8'),map=html.match(/<script type="importmap">([^<]+)<\/script>/)[1];assert.deepEqual(JSON.parse(map),{imports:{three:'./vendor/three/build/three.module.js'}});assert.ok(html.includes('sha256-'+createHash('sha256').update(map).digest('base64')));assert.ok(html.includes('knock-door/game.css'))}
 const model=await readFile(join(out,'public/assets/challenge-microgames/door_opening.glb'));assert.ok(validDoorGlb(model));assert.equal(validDoorGlb(model.subarray(0,20)),false);
});
