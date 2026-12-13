import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {loadPreview,createPreviewServer} from '../scripts/preview-server.mjs';
import {COLORS,ACTIVITIES,TRAILS,tabletLayout,readingSize,wordmarkColors,completedCircleColor,contrastingText} from '../src/child/layout.mjs';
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
test('layout tokens and trail overlays are bounded',()=>{
 assert.equal(COLORS.red,'#ff5a51');assert.equal(ACTIVITIES.length,6);
 assert.equal(tabletLayout(390,844),false);assert.equal(tabletLayout(768,1024),true);
 assert.equal(readingSize(22,1),22);
 for(const t of Object.values(TRAILS)){assert.equal(t.points.length,6);assert.ok(t.points.flat().every(n=>n>0&&n<1))}
});
test('loopback preview only exposes allowlisted assets and projected lesson',async t=>{
 const server=await createPreviewServer(data);server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 for(const path of ['/preview.html','/src/child/preview.mjs','/public/assets/activities/think.png','/public/assets/fonts/nunito.ttf','/api/preview'])assert.equal((await fetch(base+path)).status,200,path);
 for(const path of ['/content/approved/ot55.json','/content/lessons/ot55.json','/review.html','/AGENTS.md'])assert.equal((await fetch(base+path)).status,404,path);
 assert.equal((await fetch(base+'/api/preview',{method:'POST'})).status,405);
 assert.equal((await fetch(base+'/api/preview',{headers:{Origin:'https://example.org'}})).status,403);
});

test('wordmark and completion colors depend on actual background',()=>{
 for(const c of Object.values(COLORS)){
  assert.deepEqual(wordmarkColors(c),{biblo_text:c===COLORS.yellow?COLORS.red:COLORS.offWhite,quest_text:c===COLORS.charcoal?COLORS.yellow:COLORS.charcoal});
  assert.equal(completedCircleColor(c),c===COLORS.green?'#617d3b':COLORS.green);
  assert.equal(contrastingText(c),c===COLORS.charcoal?COLORS.offWhite:COLORS.charcoal);
 }
});
test('preview has both prayer prompts for each approved day',()=>{
 assert.deepEqual(data.days.map(d=>d.lordsPrayer.key),['praise','kingdom','obedience','needs','forgiveness','protection']);
 assert.ok(data.days.every(d=>d.prayer.trim()&&d.lordsPrayer.prompt.includes('___')));
 assert.equal(data.days[0].lordsPrayer.prompt,'I praise you for being ___.');
});
test('tablet trail uses smaller art-relative overlays, phone coordinates unchanged',()=>{
 assert.deepEqual(TRAILS.phone.points,[[.316,.733],[.783,.595],[.186,.480],[.720,.370],[.229,.285],[.64,.17]]);
 assert.ok(TRAILS.tablet.chestWidth<TRAILS.phone.chestWidth);
 assert.ok(TRAILS.tablet.markerWidth<TRAILS.phone.markerWidth);
});
