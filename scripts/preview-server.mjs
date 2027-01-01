import http from 'node:http';
import {readFile,readdir,lstat} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {storyById} from '../src/child/story-catalog.mjs';
import {loadCanonicalBsbLibrary} from '../src/scripture/structured.mjs';
import {createLessonValidator} from '../src/curriculum/validate.mjs';
import {buildReading,buildChildReading} from '../src/scripture/reading.mjs';
import {previewPetition,openingPrayer,LORDS_PRAYER_SPANS} from '../src/curriculum/prayer-preview.mjs';
import {BOOKS} from '../src/scripture/bsb.mjs';

const root=new URL('../',import.meta.url);
const file=path=>readFile(new URL(path,root));
const read=async path=>(await file(path)).toString('utf8');
const names=new Map(BOOKS.map(b=>[b.id,b.name]));
// Child-facing reference only. Preserve authored span order and whole-verse gaps;
// partial selection and omitted-text notation stay in the reading projection.
export function reference(spans){
 const groups=[];
 for(const s of spans){
  const prev=groups.at(-1),same=prev&&prev.book===s.book&&prev.chapter===s.chapter;
  if(same&&s.startVerse===prev.end+1){prev.end=s.endVerse;prev.lastExcerpt=!!s.excerpt;continue}
  if(same&&s.excerpt&&prev.lastExcerpt&&s.startVerse===s.endVerse&&s.startVerse===prev.end){continue}
  groups.push({book:s.book,chapter:s.chapter,start:s.startVerse,end:s.endVerse,lastExcerpt:!!s.excerpt});
 }
 return groups.map((g,i)=>{const prev=groups[i-1],range=g.start+(g.end===g.start?'':'–'+g.end);
  return prev?.book===g.book&&prev.chapter===g.chapter?', '+range:(i?'; ':'')+names.get(g.book)+' '+g.chapter+':'+range;
 }).join('');
}
// Prefer the owner's story-level display reference. Older approved lessons
// fall back to the unique ordered chapters represented by their reading spans.
export function storyReference(spans,authored){
 if(typeof authored==='string'&&authored.trim())return authored;
 return [...new Set(spans.map(s=>names.get(s.book)+' '+s.chapter))].join('; ');
}
// Shared projection for local and static discovery. Validate the signed-off artifact
// through the canonical validator (including its content and Scripture digests).
function projectLesson(lesson,bsb){
 const passage=spans=>buildChildReading(bsb,spans);
 const question=q=>({id:q.id,kind:q.kind,prompt:q.prompt,...(q.choices?{choices:q.choices}:{}),...(q.items?{items:q.items.map(({id,text,correct,categoryId})=>({id,text,...(typeof correct==='boolean'?{correct}:{}),...(categoryId?{categoryId}:{})}))}:{}),...(q.correctChoiceId?{correctChoiceId:q.correctChoiceId}:{}),...(typeof q.correct==='boolean'?{correct:q.correct}:{}),...(q.pairs?{pairs:q.pairs}:{}),...(q.categories?{categories:q.categories}:{}),...(q.checkBible?.spans?.length?{help:passage(q.checkBible.spans)}:{})});
 return {id:lesson.id,title:lesson.title,storySummary:lesson.storySummary,storyReference:storyReference(lesson.days.flatMap(d=>d.reading.spans),lesson.storyReference),importantIdea:lesson.importantIdea,treasure:lesson.treasure,lordsPrayerReading:{reference:reference(LORDS_PRAYER_SPANS),blocks:buildReading(bsb,LORDS_PRAYER_SPANS)},days:lesson.days.map(d=>({day:d.day,intro:d.intro.kind==='intro'?{text:d.intro.text}:question(d.intro),lookFor:d.lookFor.prompt,reading:passage(d.reading.spans),wordHelps:d.reading.wordHelps??[],explanation:d.explanation,nugget:d.nugget.truth,prayer:d.prayer.readingPrompt,openingPrayer:openingPrayer(lesson.id,d.day),lordsPrayer:previewPetition(d.prayer.petition,lesson.id),questions:(d.challenge.questions??lesson.quiz.questions).map(question)}))};
}
export const storyArtworkPaths=id=>['public/assets/stories/'+id+'.png','public/assets/treasures/'+id+'.png'];
async function isPng(path){
 try{
  if(!(await lstat(new URL(path,root))).isFile())return false;
  const bytes=await file(path);
  return bytes.length>=33&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&bytes.toString('ascii',12,16)==='IHDR'&&bytes.readUInt32BE(16)>0&&bytes.readUInt32BE(20)>0;
 }catch{return false}
}
// Injectable directory/read/validation adapters keep the discovery rule testable
// without creating or altering any owner's approved curriculum or artwork.
export async function discoverStories({entries,readLesson,validate,hasArtwork,project,warn=console.warn}){
 const lessons={};
 for(const name of [...entries].sort()){
  if(!name.endsWith('.json'))continue;
  const id=name.slice(0,-5);
  if(!storyById(id)){warn('Skipping unrecognized approved filename: '+JSON.stringify(name));continue}
  let lesson;
  try{
   lesson=await readLesson(name);
   if(lesson.id!==id||lesson.editorial?.status!=='approved'||!validate(lesson,{fileName:name}).valid)throw Error('Not a valid approved artifact');
  }catch{warn('Story '+id+' unavailable: invalid approved curriculum');continue}
  const paths=storyArtworkPaths(id),missing=[];
  for(const path of paths)if(!await hasArtwork(path))missing.push(path);
  if(missing.length){warn('Story '+id+' Coming Soon: missing or invalid PNG: '+missing.join(', '));continue}
  try{lessons[id]=project(lesson)}catch{warn('Story '+id+' unavailable: could not prepare reading')}
 }
 return lessons;
}
export async function loadStories(){
 const bsb=await loadCanonicalBsbLibrary(p=>read('content/scripture/'+p));
 const validate=createLessonValidator(JSON.parse(await read('schemas/lesson-v1.schema.json')),bsb);
 const entries=await readdir(new URL('content/approved/',root),{withFileTypes:true});
 const lessons=await discoverStories({entries:entries.filter(e=>e.isFile()).map(e=>e.name),
  readLesson:async name=>JSON.parse(await read('content/approved/'+name)),validate,
  hasArtwork:isPng,project:lesson=>projectLesson(lesson,bsb)});
 // The existing visual playground and fixture tests still use OT55 as their
 // known specimen. A broken original lesson must fail the build, not disappear.
 if(!lessons.ot55)throw Error('Approved OT55 and its two PNGs are required for the developer playground');
 return lessons;
}
export async function loadPreview(){return (await loadStories()).ot55}
// Developer specimens are separate from the verified OT55 journey payload.
export async function loadScriptureSamples(){
 const index=await loadCanonicalBsbLibrary(p=>read('content/scripture/'+p));
 const span=(book,chapter,startVerse,endVerse=startVerse)=>({book,chapter,startVerse,endVerse});
 return [
  [span('GEN',12,1,5),span('GEN',12,10,13)],
  [span('GEN',11,31,32),span('GEN',12,1)],
  [span('ROM',3,23),span('ROM',6,23)],
  [span('MAT',22,34,40),span('ROM',3,23)],
  [span('EXO',28,1,11),span('EXO',40,1,5),span('EXO',40,34,38)]
 ].map(spans=>buildChildReading(index,spans));
}
const files=new Map([
 ['/src/child/microgames/knock-door/config.mjs', 'src/child/microgames/knock-door/config.mjs'],['/src/child/microgames/knock-door/geometry.mjs', 'src/child/microgames/knock-door/geometry.mjs'],['/src/child/microgames/knock-door/game.mjs', 'src/child/microgames/knock-door/game.mjs'],['/src/child/microgames/knock-door/renderer.mjs', 'src/child/microgames/knock-door/renderer.mjs'],['/src/child/microgames/knock-door/game.css', 'src/child/microgames/knock-door/game.css'],['/vendor/three/LICENSE', 'vendor/three/LICENSE'],['/vendor/three/build/three.module.js', 'vendor/three/build/three.module.js'],['/vendor/three/build/three.core.js', 'vendor/three/build/three.core.js'],['/vendor/three/examples/jsm/loaders/GLTFLoader.js', 'vendor/three/examples/jsm/loaders/GLTFLoader.js'],['/vendor/three/examples/jsm/utils/BufferGeometryUtils.js', 'vendor/three/examples/jsm/utils/BufferGeometryUtils.js'],['/vendor/three/examples/jsm/utils/SkeletonUtils.js', 'vendor/three/examples/jsm/utils/SkeletonUtils.js'],
 ['/src/child/microgames/unscramble/game.mjs','src/child/microgames/unscramble/game.mjs'],['/src/child/microgames/unscramble/geometry.mjs','src/child/microgames/unscramble/geometry.mjs'],['/src/child/microgames/unscramble/config.mjs','src/child/microgames/unscramble/config.mjs'],['/src/child/microgames/unscramble/game.css','src/child/microgames/unscramble/game.css'],
 ['/src/child/microgames/shared/moving-config.mjs','src/child/microgames/shared/moving-config.mjs'],['/src/child/microgames/shared/moving-geometry.mjs','src/child/microgames/shared/moving-geometry.mjs'],['/src/child/microgames/shared/moving-art.mjs','src/child/microgames/shared/moving-art.mjs'],['/src/child/microgames/shared/moving-game.mjs','src/child/microgames/shared/moving-game.mjs'],['/src/child/microgames/shared/moving-game.css','src/child/microgames/shared/moving-game.css'],['/src/child/microgames/fish-answer/game.mjs','src/child/microgames/fish-answer/game.mjs'],['/src/child/microgames/car-answers/game.mjs','src/child/microgames/car-answers/game.mjs'],['/src/child/microgames/bouncing-answers/game.mjs','src/child/microgames/bouncing-answers/game.mjs'],
 ['/src/child/microgames/shared/rotation-config.mjs','src/child/microgames/shared/rotation-config.mjs'],['/src/child/microgames/shared/rotation-geometry.mjs','src/child/microgames/shared/rotation-geometry.mjs'],['/src/child/microgames/shared/rotation-game.mjs','src/child/microgames/shared/rotation-game.mjs'],['/src/child/microgames/shared/rotation-game.css','src/child/microgames/shared/rotation-game.css'],['/src/child/microgames/rotate-arrow/game.mjs','src/child/microgames/rotate-arrow/game.mjs'],['/src/child/microgames/rotating-answers/game.mjs','src/child/microgames/rotating-answers/game.mjs'],
 ...['geometry.mjs','view.mjs','discovery.css'].map(n=>['/src/child/treasure/'+n,'src/child/treasure/'+n]),
 ['/preview.html','preview.html'],['/app.html','app.html'],['/src/child/app-testing.mjs','src/child/app-testing.mjs'],['/src/child/story-catalog.mjs','src/child/story-catalog.mjs'],['/src/child/story-selection.mjs','src/child/story-selection.mjs'],['/src/child/finale/engine.mjs','src/child/finale/engine.mjs'],['/src/child/finale/view.mjs','src/child/finale/view.mjs'],['/src/child/finale/finale.css','src/child/finale/finale.css'],['/src/child/finale/eliminations/host.mjs','src/child/finale/eliminations/host.mjs'],['/src/child/finale/eliminations/hand-grab.mjs','src/child/finale/eliminations/hand-grab.mjs'],['/src/child/finale/eliminations/bomb-drop.mjs','src/child/finale/eliminations/bomb-drop.mjs'],['/src/child/finale/eliminations/sword-slice.mjs','src/child/finale/eliminations/sword-slice.mjs'],['/src/child/finale/eliminations/novelty.mjs','src/child/finale/eliminations/novelty.mjs'],['/src/child/trail/host.mjs','src/child/trail/host.mjs'],['/src/child/trail/controls.mjs','src/child/trail/controls.mjs'],['/src/child/trail/registry.mjs','src/child/trail/registry.mjs'],['/src/child/trail/coordinates.mjs','src/child/trail/coordinates.mjs'],['/src/child/trail/progress-map.mjs','src/child/trail/progress-map.mjs'],['/src/child/trail/designer.mjs','src/child/trail/designer.mjs'],['/src/child/trail/footsteps/game.mjs','src/child/trail/footsteps/game.mjs'],['/src/child/trail/footsteps/game.css','src/child/trail/footsteps/game.css'],['/src/child/trail/schedule.mjs','src/child/trail/schedule.mjs'],['/src/child/trail/trail-jump/config.mjs','src/child/trail/trail-jump/config.mjs'],['/src/child/trail/trail-jump/engine.mjs','src/child/trail/trail-jump/engine.mjs'],['/src/child/trail/trail-jump/game.mjs','src/child/trail/trail-jump/game.mjs'],['/src/child/trail/trail-jump/game.css','src/child/trail/trail-jump/game.css'],['/src/child/question-area.mjs','src/child/question-area.mjs'],['/src/child/effects/effects.mjs','src/child/effects/effects.mjs'],['/src/child/effects/effects.css','src/child/effects/effects.css'],['/src/child/microgames/host.mjs','src/child/microgames/host.mjs'],['/src/child/microgames/registry.mjs','src/child/microgames/registry.mjs'],['/src/child/microgames/food-slice/physics.mjs','src/child/microgames/food-slice/physics.mjs'],['/src/child/microgames/food-slice/game.mjs','src/child/microgames/food-slice/game.mjs'],['/src/child/microgames/food-slice/game.css','src/child/microgames/food-slice/game.css'],['/src/child/microgames/shared/config.mjs','src/child/microgames/shared/config.mjs'],['/src/child/microgames/shared/answer-action.mjs','src/child/microgames/shared/answer-action.mjs'],['/src/child/microgames/shared/answer-action.css','src/child/microgames/shared/answer-action.css'],['/src/child/microgames/shared/connection-art.mjs','src/child/microgames/shared/connection-art.mjs'],['/src/child/microgames/shared/connection-game.mjs','src/child/microgames/shared/connection-game.mjs'],['/src/child/microgames/shared/connection-game.css','src/child/microgames/shared/connection-game.css'],['/src/child/microgames/shared/delivery-drag.mjs','src/child/microgames/shared/delivery-drag.mjs'],['/src/child/microgames/shared/delivery-game.mjs','src/child/microgames/shared/delivery-game.mjs'],['/src/child/microgames/shared/delivery-game.css','src/child/microgames/shared/delivery-game.css'],['/src/child/microgames/shared/delivery-config.mjs','src/child/microgames/shared/delivery-config.mjs'],['/src/child/microgames/shared/delivery-geometry.mjs','src/child/microgames/shared/delivery-geometry.mjs'],['/src/child/microgames/shared/elimination-config.mjs','src/child/microgames/shared/elimination-config.mjs'],['/src/child/microgames/shared/elimination-geometry.mjs','src/child/microgames/shared/elimination-geometry.mjs'],['/src/child/microgames/shared/elimination-art.mjs','src/child/microgames/shared/elimination-art.mjs'],['/src/child/microgames/shared/elimination-game.mjs','src/child/microgames/shared/elimination-game.mjs'],['/src/child/microgames/shared/elimination-game.css','src/child/microgames/shared/elimination-game.css'],['/src/child/microgames/poke-answers/game.mjs','src/child/microgames/poke-answers/game.mjs'],['/src/child/microgames/burn-answers/game.mjs','src/child/microgames/burn-answers/game.mjs'],['/src/child/microgames/step-answer/config.mjs','src/child/microgames/step-answer/config.mjs'],['/src/child/microgames/step-answer/game.mjs','src/child/microgames/step-answer/game.mjs'],['/src/child/microgames/step-answer/game.css','src/child/microgames/step-answer/game.css'],['/src/child/microgames/feed-dog/game.mjs','src/child/microgames/feed-dog/game.mjs'],['/src/child/microgames/feed-cat/game.mjs','src/child/microgames/feed-cat/game.mjs'],['/src/child/microgames/trash-answers/game.mjs','src/child/microgames/trash-answers/game.mjs'],['/src/child/microgames/plug-answer/config.mjs','src/child/microgames/plug-answer/config.mjs'],['/src/child/microgames/plug-answer/game.mjs','src/child/microgames/plug-answer/game.mjs'],['/src/child/microgames/insert-key/config.mjs','src/child/microgames/insert-key/config.mjs'],['/src/child/microgames/insert-key/game.mjs','src/child/microgames/insert-key/game.mjs'],['/src/child/microgames/food-slice/config.mjs','src/child/microgames/food-slice/config.mjs'],['/src/child/microgames/inflate-answer/config.mjs','src/child/microgames/inflate-answer/config.mjs'],['/src/child/microgames/inflate-answer/game.mjs','src/child/microgames/inflate-answer/game.mjs'],['/src/child/microgames/tap-answer/config.mjs','src/child/microgames/tap-answer/config.mjs'],['/src/child/microgames/tap-answer/game.mjs','src/child/microgames/tap-answer/game.mjs'],['/src/child/microgames/spin-answer/config.mjs','src/child/microgames/spin-answer/config.mjs'],['/src/child/microgames/spin-answer/game.mjs','src/child/microgames/spin-answer/game.mjs'],['/src/child/journey.mjs','src/child/journey.mjs'],['/src/child/question-engine.mjs','src/child/question-engine.mjs'],['/src/child/question-view.mjs','src/child/question-view.mjs'],['/src/child/ui-shell.mjs','src/child/ui-shell.mjs'],['/src/child/reading-gems.mjs','src/child/reading-gems.mjs'],['/src/child/reading-engagement.mjs','src/child/reading-engagement.mjs'],['/src/child/active-time.mjs','src/child/active-time.mjs'],['/src/child/story-review.mjs','src/child/story-review.mjs'],['/src/child/prayer-view.mjs','src/child/prayer-view.mjs'],['/src/child/preview.mjs','src/child/preview.mjs'],['/src/child/layout.mjs','src/child/layout.mjs'],['/src/child/preview.css','src/child/preview.css'],
 ...['reading.mjs','bsb.mjs','word-helps.mjs','reading.css'].map(n=>['/src/scripture/'+n,'src/scripture/'+n]),
 ['/src/curriculum/explanation.mjs','src/curriculum/explanation.mjs']
]);
const types={html:'text/html; charset=utf-8',mjs:'text/javascript; charset=utf-8',js:'text/javascript; charset=utf-8',glb:'model/gltf-binary',css:'text/css; charset=utf-8',svg:'image/svg+xml',png:'image/png',gif:'image/gif',ttf:'font/ttf'};
export async function createPreviewServer(data,lessons=undefined){
 lessons??=await loadStories();
 const allowed=new Map(files);
 allowed.set('/src/child/profile-store.mjs','src/child/profile-store.mjs');
 for(const id of Object.keys(lessons))for(const path of storyArtworkPaths(id))allowed.set('/'+path,path);
 const manifest=await read('docs/prototype-assets.sha256');
 for(const line of manifest.trim().split(/\r?\n/)){const path=line.split('  ')[1];if(/^public\/assets\/[a-z0-9-]+\/[a-z0-9_-]+\.(svg|png|gif|glb)$/.test(path))allowed.set('/'+path,path)}
 for(const n of ['nunito.ttf','nunito-italic.ttf'])allowed.set('/public/assets/fonts/'+n,'public/assets/fonts/'+n);
 return http.createServer(async(req,res)=>{
  const host='127.0.0.1:'+req.socket.localPort;
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self' 'sha256-5ofpvxVlfjfLl2HabHI3myvhBlpBeaEb3J8JAsMbQOM='; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
  function reply(status,body,type='text/plain; charset=utf-8'){res.writeHead(status,{...headers,'Content-Type':type});res.end(body)}
  if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host)){reply(403,'Local preview only');return}
  if(req.method!=='GET'){reply(405,'Read-only preview');return}
  if(req.url==='/'){res.writeHead(302,{...headers,Location:'/preview.html'});res.end();return}
  if((req.url==='/api/preview'||req.url==='/api/preview.json')){reply(200,JSON.stringify(data),'application/json; charset=utf-8');return}
  if(req.url==='/api/stories.json'){reply(200,JSON.stringify(lessons),'application/json; charset=utf-8');return}
  if(req.url==='/api/scripture-samples.json'){
   try{reply(200,JSON.stringify(await loadScriptureSamples()),'application/json; charset=utf-8')}catch{reply(500,'Scripture specimens unavailable')}return;
  }
  const path=allowed.get(req.url==='/app.html?testing=1'?'/app.html':req.url);if(!path){reply(404,'Not found');return}
  try{reply(200,await file(path),types[path.split('.').at(-1)])}catch{reply(500,'Preview asset missing')}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const lessons=await loadStories();const server=await createPreviewServer(lessons.ot55,lessons);
 server.listen(4174,'127.0.0.1',()=>console.log('BibloQuest app: http://127.0.0.1:4174/app.html · Visual preview: http://127.0.0.1:4174/preview.html'));
}
