import {readFile,readdir,lstat} from 'node:fs/promises';
import {loadCanonicalBsbLibrary} from '../src/scripture/structured.mjs';
import {createLessonValidator} from '../src/curriculum/validate.mjs';
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const schema=JSON.parse(await read('schemas/lesson-v1.schema.json'));
const scripture=await loadCanonicalBsbLibrary(path=>read('content/scripture/'+path));
const validate=createLessonValidator(schema,scripture);
const entries=await readdir(new URL('content/lessons/',root),{withFileTypes:true});
const real=entries.filter(e=>e.name.endsWith('.json'));
if(!real.length)throw new Error('No real lesson files found');
const approved=(await readdir(new URL('content/approved/',root),{withFileTypes:true})).filter(e=>e.name.endsWith('.json'));
let failures=0;
for(const [path,allowFixture] of [...real.map(e=>['content/lessons/'+e.name,false]),...approved.map(e=>['content/approved/'+e.name,false]),['examples/ot55-fixture.json',true]]){
  try {
    const fileName=path.split('/').at(-1);
    const id=allowFixture?fileName.replace(/-fixture\.json$/,''):fileName.replace(/\.json$/,'');
    if(!/^(?:ot(?:0[1-9]|[1-6][0-9]|7[0-9])|nt(?:0[1-9]|[1-3][0-9]|4[0-4]))$/.test(id))throw new Error('Invalid lesson filename');
    if(!(await lstat(new URL(path,root))).isFile())throw new Error('Lesson must be a regular file');
    const lesson=JSON.parse(await read(path));
    const result=validate(lesson,{fileName,allowFixture});
    if(path.startsWith('content/approved/')&&lesson.editorial?.status!=='approved')throw Error('Expected approved curriculum');
    console.log((result.valid?'PASS':'FAIL')+' '+path);
    // No lesson text in CI logs.
    for(const issue of result.issues)console.log('  '+issue.severity+' '+issue.code+' '+JSON.stringify(issue.path));
    if(!result.valid)failures++;
  }catch{console.error('FAIL '+JSON.stringify(path)+' (could not read or validate)');failures++;}
}
if(failures)process.exitCode=1;
