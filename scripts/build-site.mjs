import {mkdir,copyFile,writeFile,readFile,rename,appendFile} from 'node:fs/promises';
import {join,dirname,relative,isAbsolute} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import Ajv2020 from 'ajv/dist/2020.js';
import standaloneCode from 'ajv/dist/standalone/index.js';
import {AJV_OPTIONS} from '../src/curriculum/validate.mjs';
import {buildPreview} from './build-preview.mjs';
import {loadCanonicalBsbLibrary,USJ_DIRECTORY} from '../src/scripture/structured.mjs';
import {BOOKS} from '../src/scripture/bsb.mjs';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFile(join(root,path),'utf8');
// Compile the existing trusted schema at build time. No runtime eval, CDN,
// Node builtins or npm dependency installation in the browser.
export async function compileStructural(){
 const schema=JSON.parse(await read('schemas/lesson-v1.schema.json'));
 const ajv=new Ajv2020({...AJV_OPTIONS,code:{source:true}});
 const generated=standaloneCode(ajv,ajv.compile(schema));
 const modules=new Map(),allowed=new Set(['ajv/dist/runtime/ucs2length','ajv/dist/runtime/equal','fast-deep-equal']);
 async function rewrite(code,parent){
  const matches=[...code.matchAll(/\brequire\(\s*(['"])([^'"]+)\1\s*\)/g)];
  let result='',last=0;
  for(const m of matches){
   if(!allowed.has(m[2]))throw Error('Unexpected standalone runtime dependency: '+m[2]);
   const resolved=createRequire(parent).resolve(m[2]);
   const rel=relative(join(root,'node_modules'),resolved);
   if(!isAbsolute(resolved)||rel.startsWith('..')||isAbsolute(rel))throw Error('Runtime dependency outside node_modules');
   if(!modules.has(resolved)){
    const id=modules.size;modules.set(resolved,{id,body:''});
    modules.get(resolved).body=await rewrite(await readFile(resolved,'utf8'),resolved);
   }
   result+=code.slice(last,m.index)+'load('+modules.get(resolved).id+')';last=m.index+m[0].length;
  }
  result+=code.slice(last);
  if(/\brequire\s*\(/.test(result))throw Error('Unresolved standalone require');
  return result;
 }
 const body=await rewrite(generated,join(root,'package.json'));
 return '// Generated from the pinned Ajv schema and runtime helpers. See THIRD-PARTY-LICENSES.\nconst factories=['+[...modules.values()].map(m=>'function(module,exports,load){\n'+m.body+'\n}').join(',\n')+'];\nconst cache=[];function load(i){if(cache[i])return cache[i].exports;const module={exports:{}};cache[i]=module;factories[i](module,module.exports,load);return module.exports;}\nconst compiled={exports:{}};(function(module,exports,load){\n'+body+'\n})(compiled,compiled.exports,load);\nexport default compiled.exports;\n';
}
const reviewFiles=[
 'src/review/studio.mjs','src/review/studio.css','src/review/review-state.mjs','src/review/session.mjs','src/review/editor.mjs','src/review/markdown.mjs','src/review/reading-service.mjs',
 'src/curriculum/validate-core.mjs','src/curriculum/approval.mjs','src/curriculum/sha256.mjs','src/curriculum/answer-support.mjs','src/curriculum/editorial.mjs','src/curriculum/question-limits.mjs','src/curriculum/questions.mjs','src/curriculum/scripture-links.mjs','src/curriculum/trails.mjs','src/scripture/structured.mjs'
];
const makerFiles=[
 'src/maker/maker.mjs','src/maker/maker.css','src/maker/state.mjs','src/maker/reference-parser.mjs','src/maker/paste-italics.mjs'
];
export async function buildSite(parent=join(root,'dist')){
 // Verify full canonical derived data before copying into public authoring tool.
 await loadCanonicalBsbLibrary(path=>read('content/scripture/'+path));
 const manifest=JSON.parse(await read('content/scripture/'+USJ_DIRECTORY+'manifest.json'));
 for(const book of manifest.books){
  const bytes=await readFile(join(root,'content/scripture',USJ_DIRECTORY,book.file));
  if(createHash('sha256').update(bytes).digest('hex')!==book.sha256)throw Error('Scripture hash mismatch: '+book.file);
 }
 const compiled=await compileStructural();
 const out=await buildPreview(parent);
 async function copy(path,target=path){const dest=join(out,target);await mkdir(dirname(dest),{recursive:true});await copyFile(join(root,path),dest)}
 await rename(join(out,'index.html'),join(out,'preview.html'));
 await copy('site-index.html','index.html');await copy('src/child/workspace.css');
 for(const path of reviewFiles)await copy(path);
 await copy('src/review/browser-transport.mjs','src/review/transport.mjs');
 await mkdir(join(out,'src/review/generated'),{recursive:true});
 await writeFile(join(out,'src/review/generated/structural.mjs'),compiled);
 for(const path of makerFiles)await copy(path);
 const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; style-src \'self\'; connect-src \'self\'; img-src \'self\' blob:; base-uri \'none\'; form-action \'none\'">';
 const html=(await read('review.html')).replace('<title>',csp+'<title>');
 await writeFile(join(out,'review.html'),html);
 const makerCsp=csp.replace("connect-src 'self';","connect-src 'self' https://raw.githubusercontent.com/andydoane/eatyourbible/main/pwa/quiz/quiz_data/;");
 const makerHtml=(await read('maker.html')).replace('<title>',makerCsp+'<title>');
 await writeFile(join(out,'maker.html'),makerHtml);
 for(const p of ['active.json',USJ_DIRECTORY+'manifest.json',...BOOKS.map(b=>USJ_DIRECTORY+b.id+'.json')])await copy('content/scripture/'+p);
 await copy('node_modules/ajv/LICENSE','THIRD-PARTY-LICENSES/ajv.txt');
 await copy('node_modules/fast-deep-equal/LICENSE','THIRD-PARTY-LICENSES/fast-deep-equal.txt');
 return out;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const out=await buildSite();console.log('Pages site exported to '+out);
 if(process.env.GITHUB_OUTPUT)await appendFile(process.env.GITHUB_OUTPUT,'path='+out+'\n');
}
