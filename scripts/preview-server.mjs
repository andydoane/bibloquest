import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {loadCanonicalBsbLibrary} from '../src/scripture/structured.mjs';
import {createLessonValidator} from '../src/curriculum/validate.mjs';
import {buildReading,buildChildReading} from '../src/scripture/reading.mjs';
import {previewPetition,openingPrayer,LORDS_PRAYER_SPANS} from '../src/curriculum/prayer-preview.mjs';
import {BOOKS} from '../src/scripture/bsb.mjs';

const root=new URL('../',import.meta.url);
const expected='49ef688099c8b4d4ae4803ab4d2ee7d65b322f9066cbfc29717641e8d15008d8';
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
// Story Info describes the chapters represented by the approved reading spans.
// Unlike the detailed daily references, do not imply a continuous verse range.
export function storyReference(spans){
 return [...new Set(spans.map(s=>names.get(s.book)+' '+s.chapter))].join('; ');
}
export async function loadPreview(){
 const bytes=await file('content/approved/ot55.json');
 if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Approved OT55 does not match the supplied export');
 const lesson=JSON.parse(bytes);
 const bsb=await loadCanonicalBsbLibrary(p=>read('content/scripture/'+p));
 const validate=createLessonValidator(JSON.parse(await read('schemas/lesson-v1.schema.json')),bsb);
 const result=validate(lesson,{fileName:'ot55.json'});
 if(lesson.editorial.status!=='approved'||!result.valid)throw Error('Approved lesson validation failed: '+result.issues.map(i=>i.code+' '+i.path).join('; '));
 const passage=spans=>buildChildReading(bsb,spans);
 const question=q=>({id:q.id,kind:q.kind,prompt:q.prompt,...(q.choices?{choices:q.choices}:{}),...(q.items?{items:q.items.map(({id,text,correct,categoryId})=>({id,text,...(typeof correct==='boolean'?{correct}:{}),...(categoryId?{categoryId}:{})}))}:{}),...(q.correctChoiceId?{correctChoiceId:q.correctChoiceId}:{}),...(typeof q.correct==='boolean'?{correct:q.correct}:{}),...(q.pairs?{pairs:q.pairs}:{}),...(q.categories?{categories:q.categories}:{}),...(q.checkBible?.spans?.length?{help:passage(q.checkBible.spans)}:{})});
 return {id:lesson.id,title:lesson.title,storyReference:storyReference(lesson.days.flatMap(d=>d.reading.spans)),importantIdea:lesson.importantIdea,treasure:lesson.treasure,lordsPrayerReading:{reference:reference(LORDS_PRAYER_SPANS),blocks:buildReading(bsb,LORDS_PRAYER_SPANS)},days:lesson.days.map(d=>({day:d.day,intro:d.intro.kind==='intro'?{text:d.intro.text}:question(d.intro),lookFor:d.lookFor.prompt,reading:passage(d.reading.spans),wordHelps:d.reading.wordHelps??[],explanation:d.explanation,nugget:d.nugget.truth,prayer:d.prayer.readingPrompt,openingPrayer:openingPrayer(lesson.id,d.day),lordsPrayer:previewPetition(d.prayer.petition,lesson.id),questions:(d.challenge.questions??lesson.quiz.questions).map(question)}))};
}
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
 ...['geometry.mjs','view.mjs','discovery.css'].map(n=>['/src/child/treasure/'+n,'src/child/treasure/'+n]),
 ['/preview.html','preview.html'],['/app.html','app.html'],['/src/child/app-testing.mjs','src/child/app-testing.mjs'],['/src/child/story-catalog.mjs','src/child/story-catalog.mjs'],['/src/child/story-selection.mjs','src/child/story-selection.mjs'],['/src/child/finale/engine.mjs','src/child/finale/engine.mjs'],['/src/child/finale/view.mjs','src/child/finale/view.mjs'],['/src/child/finale/finale.css','src/child/finale/finale.css'],['/src/child/finale/eliminations/host.mjs','src/child/finale/eliminations/host.mjs'],['/src/child/finale/eliminations/hand-grab.mjs','src/child/finale/eliminations/hand-grab.mjs'],['/src/child/finale/eliminations/bomb-drop.mjs','src/child/finale/eliminations/bomb-drop.mjs'],['/src/child/finale/eliminations/sword-slice.mjs','src/child/finale/eliminations/sword-slice.mjs'],['/src/child/trail/host.mjs','src/child/trail/host.mjs'],['/src/child/trail/controls.mjs','src/child/trail/controls.mjs'],['/src/child/trail/registry.mjs','src/child/trail/registry.mjs'],['/src/child/trail/coordinates.mjs','src/child/trail/coordinates.mjs'],['/src/child/trail/progress-map.mjs','src/child/trail/progress-map.mjs'],['/src/child/trail/designer.mjs','src/child/trail/designer.mjs'],['/src/child/trail/footsteps/game.mjs','src/child/trail/footsteps/game.mjs'],['/src/child/trail/footsteps/game.css','src/child/trail/footsteps/game.css'],['/src/child/question-area.mjs','src/child/question-area.mjs'],['/src/child/effects/effects.mjs','src/child/effects/effects.mjs'],['/src/child/effects/effects.css','src/child/effects/effects.css'],['/src/child/microgames/host.mjs','src/child/microgames/host.mjs'],['/src/child/microgames/registry.mjs','src/child/microgames/registry.mjs'],['/src/child/microgames/food-slice/physics.mjs','src/child/microgames/food-slice/physics.mjs'],['/src/child/microgames/food-slice/game.mjs','src/child/microgames/food-slice/game.mjs'],['/src/child/microgames/food-slice/game.css','src/child/microgames/food-slice/game.css'],['/src/child/journey.mjs','src/child/journey.mjs'],['/src/child/question-engine.mjs','src/child/question-engine.mjs'],['/src/child/question-view.mjs','src/child/question-view.mjs'],['/src/child/ui-shell.mjs','src/child/ui-shell.mjs'],['/src/child/reading-gems.mjs','src/child/reading-gems.mjs'],['/src/child/reading-engagement.mjs','src/child/reading-engagement.mjs'],['/src/child/active-time.mjs','src/child/active-time.mjs'],['/src/child/story-review.mjs','src/child/story-review.mjs'],['/src/child/prayer-view.mjs','src/child/prayer-view.mjs'],['/src/child/preview.mjs','src/child/preview.mjs'],['/src/child/layout.mjs','src/child/layout.mjs'],['/src/child/preview.css','src/child/preview.css'],
 ...['reading.mjs','bsb.mjs','word-helps.mjs','reading.css'].map(n=>['/src/scripture/'+n,'src/scripture/'+n]),
 ['/src/curriculum/explanation.mjs','src/curriculum/explanation.mjs']
]);
const types={html:'text/html; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',png:'image/png',ttf:'font/ttf'};
export async function createPreviewServer(data){
 const manifest=await read('docs/prototype-assets.sha256');
 for(const line of manifest.trim().split(/\r?\n/)){const path=line.split('  ')[1];if(/^public\/assets\/[a-z0-9-]+\/[a-z0-9-]+\.(svg|png)$/.test(path))files.set('/'+path,path)}
 for(const n of ['nunito.ttf','nunito-italic.ttf'])files.set('/public/assets/fonts/'+n,'public/assets/fonts/'+n);
 return http.createServer(async(req,res)=>{
  const host='127.0.0.1:'+req.socket.localPort;
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
  function reply(status,body,type='text/plain; charset=utf-8'){res.writeHead(status,{...headers,'Content-Type':type});res.end(body)}
  if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host)){reply(403,'Local preview only');return}
  if(req.method!=='GET'){reply(405,'Read-only preview');return}
  if(req.url==='/'){res.writeHead(302,{...headers,Location:'/preview.html'});res.end();return}
  if((req.url==='/api/preview'||req.url==='/api/preview.json')){reply(200,JSON.stringify(data),'application/json; charset=utf-8');return}
  if(req.url==='/api/scripture-samples.json'){
   try{reply(200,JSON.stringify(await loadScriptureSamples()),'application/json; charset=utf-8')}catch{reply(500,'Scripture specimens unavailable')}return;
  }
  const path=files.get(req.url==='/app.html?testing=1'?'/app.html':req.url);if(!path){reply(404,'Not found');return}
  try{reply(200,await file(path),types[path.split('.').at(-1)])}catch{reply(500,'Preview asset missing')}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const data=await loadPreview();const server=await createPreviewServer(data);
 server.listen(4174,'127.0.0.1',()=>console.log('BibloQuest app: http://127.0.0.1:4174/app.html · Visual preview: http://127.0.0.1:4174/preview.html'));
}
