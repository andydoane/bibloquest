import {mkdir,mkdtemp,copyFile,writeFile,readFile} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {loadStories,storyArtworkPaths,loadScriptureSamples} from './preview-server.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
export async function buildPreview(parent=join(root,'dist')){
 // Validate before writing any files. A fresh directory avoids deleting previous exports.
 const lessons=await loadStories(),data=lessons.ot55;
 const entries=(await readFile(join(root,'docs/prototype-assets.sha256'),'utf8')).trim().split(/\r?\n/).map(line=>{
  const m=/^([0-9a-f]{64})  (public\/assets\/[a-z0-9-]+\/[a-z0-9-]+\.(?:png|svg|gif))$/.exec(line);
  if(!m)throw Error('Invalid artwork manifest entry');
  return {hash:m[1],path:m[2]};
 });
 for(const {hash,path} of entries)if(createHash('sha256').update(await readFile(join(root,path))).digest('hex')!==hash)throw Error('Artwork hash mismatch: '+path);
 const paths=['src/child/treasure/geometry.mjs','src/child/treasure/view.mjs','src/child/treasure/discovery.css','src/child/finale/engine.mjs','src/child/finale/view.mjs','src/child/finale/finale.css','src/child/finale/eliminations/host.mjs','src/child/finale/eliminations/hand-grab.mjs','src/child/finale/eliminations/bomb-drop.mjs','src/child/finale/eliminations/sword-slice.mjs','src/child/finale/eliminations/novelty.mjs','src/child/trail/host.mjs','src/child/trail/controls.mjs','src/child/trail/registry.mjs','src/child/trail/coordinates.mjs','src/child/trail/progress-map.mjs','src/child/trail/designer.mjs','src/child/trail/footsteps/game.mjs','src/child/trail/footsteps/game.css','src/child/trail/schedule.mjs','src/child/trail/trail-jump/config.mjs','src/child/trail/trail-jump/engine.mjs','src/child/trail/trail-jump/game.mjs','src/child/trail/trail-jump/game.css','src/child/question-area.mjs','src/child/effects/effects.mjs','src/child/effects/effects.css','src/child/microgames/host.mjs','src/child/microgames/registry.mjs','src/child/microgames/food-slice/physics.mjs','src/child/microgames/food-slice/game.mjs','src/child/microgames/food-slice/game.css','src/child/microgames/shared/config.mjs','src/child/microgames/shared/answer-action.mjs','src/child/microgames/shared/answer-action.css','src/child/microgames/shared/connection-art.mjs','src/child/microgames/shared/connection-game.mjs','src/child/microgames/shared/connection-game.css','src/child/microgames/shared/delivery-drag.mjs','src/child/microgames/shared/delivery-game.mjs','src/child/microgames/shared/delivery-game.css','src/child/microgames/shared/delivery-config.mjs','src/child/microgames/shared/delivery-geometry.mjs','src/child/microgames/feed-dog/game.mjs','src/child/microgames/feed-cat/game.mjs','src/child/microgames/trash-answers/game.mjs','src/child/microgames/plug-answer/config.mjs','src/child/microgames/plug-answer/game.mjs','src/child/microgames/insert-key/config.mjs','src/child/microgames/insert-key/game.mjs','src/child/microgames/food-slice/config.mjs','src/child/microgames/inflate-answer/config.mjs','src/child/microgames/inflate-answer/game.mjs','src/child/microgames/tap-answer/config.mjs','src/child/microgames/tap-answer/game.mjs','src/child/microgames/spin-answer/config.mjs','src/child/microgames/spin-answer/game.mjs','src/child/reading-gems.mjs','src/child/reading-engagement.mjs','src/child/active-time.mjs','src/child/story-review.mjs','src/child/story-catalog.mjs','src/child/story-selection.mjs','src/child/prayer-view.mjs','src/child/preview.mjs','src/child/journey.mjs','src/child/app-testing.mjs','src/child/profile-store.mjs','src/child/question-engine.mjs','src/child/question-view.mjs','src/child/ui-shell.mjs','src/child/layout.mjs','src/child/preview.css','src/scripture/reading.mjs','src/scripture/bsb.mjs','src/scripture/word-helps.mjs','src/scripture/reading.css','src/curriculum/explanation.mjs','public/assets/fonts/nunito.ttf','public/assets/fonts/nunito-italic.ttf','public/assets/fonts/OFL.txt',...entries.map(e=>e.path),...Object.keys(lessons).flatMap(storyArtworkPaths)];
 await mkdir(parent,{recursive:true});const out=await mkdtemp(join(parent,'bibloquest-preview-'));
 for(const path of new Set(paths)){const dest=join(out,path);await mkdir(dirname(dest),{recursive:true});await copyFile(join(root,path),dest)}
 const secure=html=>html.replace('<title>','<meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\'; font-src \'self\'; connect-src \'self\'; base-uri \'none\'; form-action \'none\'"><title>');
 const html=secure(await readFile(join(root,'preview.html'),'utf8')).replace('value="auto">Window','value="auto" selected>Window').replace('value="phone" selected','value="phone"').replace('data-device="phone"','data-device="auto"');
 await writeFile(join(out,'index.html'),html);
 await writeFile(join(out,'app.html'),secure(await readFile(join(root,'app.html'),'utf8')));
 await mkdir(join(out,'api'));await writeFile(join(out,'api','preview.json'),JSON.stringify(data));
 await writeFile(join(out,'api','stories.json'),JSON.stringify(lessons));
 await writeFile(join(out,'api','scripture-samples.json'),JSON.stringify(await loadScriptureSamples()));
 await writeFile(join(out,'.nojekyll'),'');
 return out;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log('Static preview exported to '+await buildPreview());
