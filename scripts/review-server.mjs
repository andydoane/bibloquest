import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {loadCanonicalBsbLibrary} from '../src/scripture/structured.mjs';
import {createLessonValidator} from '../src/curriculum/validate.mjs';
import {previewReading} from '../src/review/reading-service.mjs';
export {previewReading};
import {approveLesson} from '../src/curriculum/approval.mjs';
import {MAX_SESSION_BYTES} from '../src/review/session.mjs';

const root=new URL('../',import.meta.url);
const assets=new Map([
  ['/src/review/transport.mjs',['src/review/transport.mjs','text/javascript; charset=utf-8']],
  ['/review.html',['review.html','text/html; charset=utf-8']],
  ['/src/review/studio.mjs',['src/review/studio.mjs','text/javascript; charset=utf-8']],
  ['/src/review/review-state.mjs',['src/review/review-state.mjs','text/javascript; charset=utf-8']],
  ['/src/review/session.mjs',['src/review/session.mjs','text/javascript; charset=utf-8']],
  ['/src/review/studio.css',['src/review/studio.css','text/css; charset=utf-8']],
  ['/src/curriculum/explanation.mjs',['src/curriculum/explanation.mjs','text/javascript; charset=utf-8']],
  ['/src/curriculum/trails.mjs',['src/curriculum/trails.mjs','text/javascript; charset=utf-8']],
  ['/src/curriculum/question-limits.mjs',['src/curriculum/question-limits.mjs','text/javascript; charset=utf-8']],
  ['/src/curriculum/questions.mjs',['src/curriculum/questions.mjs','text/javascript; charset=utf-8']],
  ['/src/curriculum/scripture-links.mjs',['src/curriculum/scripture-links.mjs','text/javascript; charset=utf-8']],
  ['/src/curriculum/answer-support.mjs',['src/curriculum/answer-support.mjs','text/javascript; charset=utf-8']],
  ['/src/curriculum/editorial.mjs',['src/curriculum/editorial.mjs','text/javascript; charset=utf-8']],
  ['/src/scripture/word-helps.mjs',['src/scripture/word-helps.mjs','text/javascript; charset=utf-8']],
  ['/src/review/editor.mjs',['src/review/editor.mjs','text/javascript; charset=utf-8']],
  ['/src/review/markdown.mjs',['src/review/markdown.mjs','text/javascript; charset=utf-8']],
  ['/src/scripture/reading.mjs',['src/scripture/reading.mjs','text/javascript; charset=utf-8']],
  ['/src/scripture/bsb.mjs',['src/scripture/bsb.mjs','text/javascript; charset=utf-8']],
  ['/src/scripture/reading.css',['src/scripture/reading.css','text/css; charset=utf-8']],
  ['/maker.html',['maker.html','text/html; charset=utf-8']],
  ['/src/maker/maker.mjs',['src/maker/maker.mjs','text/javascript; charset=utf-8']],
  ['/src/maker/maker.css',['src/maker/maker.css','text/css; charset=utf-8']],
  ['/src/maker/state.mjs',['src/maker/state.mjs','text/javascript; charset=utf-8']],
  ['/src/maker/reference-parser.mjs',['src/maker/reference-parser.mjs','text/javascript; charset=utf-8']],
  ['/src/maker/paste-italics.mjs',['src/maker/paste-italics.mjs','text/javascript; charset=utf-8']]
]);
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
function reply(res,status,data,type='application/json; charset=utf-8',extraHeaders={}){
  res.writeHead(status,{...headers,...extraHeaders,'Content-Type':type});
  res.end(type.startsWith('application/json')?JSON.stringify(data):data);
}
export async function loadReviewServices(){
  const read=path=>readFile(new URL(path,root),'utf8');
  const schema=JSON.parse(await read('schemas/lesson-v1.schema.json'));
  const bsb=await loadCanonicalBsbLibrary(path=>read('content/scripture/'+path));
  return {validate:createLessonValidator(schema,bsb),preview:spans=>previewReading(bsb,spans)};
}
export async function loadReviewValidator(){return (await loadReviewServices()).validate}
export function createReviewServer(validate,preview){
  return http.createServer(async(req,res)=>{
    // Loopback-only listener plus exact Host/Origin checks mitigate cross-site
    // requests and DNS rebinding. No general file server, no CORS or logging.
    const port=req.socket.localPort;
    const host='127.0.0.1:'+port;
    if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host)){
      reply(res,403,{error:'Local Studio only'});return;
    }
    const path=req.url;
    if(req.method==='GET'&&path==='/'){
      res.writeHead(302,{...headers,Location:'/review.html'});res.end();return;
    }
    if(req.method==='GET'&&assets.has(path)){
      const [file,type]=assets.get(path);
      const pageHeaders=path==='/maker.html'?{
        'Content-Security-Policy':headers['Content-Security-Policy'].replace("connect-src 'self';","connect-src 'self' https://raw.githubusercontent.com/andydoane/eatyourbible/main/pwa/quiz/quiz_data/;")
      }:{};
      try{reply(res,200,await readFile(new URL(file,root)),type,pageHeaders)}catch{reply(res,500,{error:'Studio asset unavailable'})}
      return;
    }
    if(req.method!=='POST'||!['/api/validate','/api/reading','/api/approve'].includes(path)){reply(res,404,{error:'Not found'});return}
    if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json'||req.headers['x-bibloquest-review']!=='1'){
      reply(res,403,{error:'Local Studio request required'});return;
    }
    if(Number(req.headers['content-length'])>MAX_SESSION_BYTES){reply(res,413,{error:'Request too large'});return}
    try{
      let count=0,parts=[],tooLarge=false;
      for await(const part of req){
        count+=part.length;
        if(count>MAX_SESSION_BYTES){tooLarge=true;parts=[]}
        else if(!tooLarge)parts.push(part);
      }
      if(tooLarge){reply(res,413,{error:'Request too large'});return}
      let data;
      try{data=JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{reply(res,400,{error:'Invalid JSON'});return}
      if(path==='/api/reading'){
        if(!preview||!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length!==1||!Object.hasOwn(data,'spans')){reply(res,400,{error:'Invalid reading request'});return}
        try{reply(res,200,{blocks:preview(data.spans)})}catch(e){const msg=typeof e?.message==='string'&&/^(Reading span \d+:|Select one or more verse spans$|Reading is too large$)/.test(e.message)?e.message:'Selected reading could not be resolved in canonical BSB';reply(res,422,{error:msg})}
        return;
      }
      if(path==='/api/approve'){
        if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).some(k=>!['lesson','fileName','supportReviews','sectionReviews','blockerDecisions','reviewer','confirmed'].includes(k))||typeof data.fileName!=='string'){reply(res,400,{error:'Invalid approval request'});return}
        try{const lesson=approveLesson(validate,{working:data.lesson,fileName:data.fileName,supportReviews:data.supportReviews,sectionReviews:data.sectionReviews,blockerDecisions:data.blockerDecisions},data.reviewer,data.confirmed);reply(res,200,{lesson})}
        catch(e){reply(res,422,{error:e.message});}return;
      }
      if(!data||typeof data!=='object'||Array.isArray(data)||!Object.hasOwn(data,'lesson')||typeof data.fileName!=='string'||Object.keys(data).some(k=>!['lesson','fileName','supportReviews'].includes(k))){
        reply(res,400,{error:'Invalid validation request'});return;
      }
      // Only validate supplied data. Never read a path supplied by the caller.
      const result=validate(data.lesson,{fileName:data.fileName,reviewMode:true,supportReviews:data.supportReviews??[]});
      reply(res,200,result);
    }catch{if(!res.headersSent)reply(res,500,{error:'Validation failed; no approval inferred'})}
  });
}
async function main(){
  console.log('Loading canonical BSB and curriculum validator...');
  const {validate,preview}=await loadReviewServices();
  const server=createReviewServer(validate,preview);
  server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port 4173 is busy. Close the other local Studio or application and retry.':'Studio could not start.');process.exitCode=1});
  server.listen(4173,'127.0.0.1',()=>console.log('Review Studio: http://127.0.0.1:4173/review.html | Lesson Maker: http://127.0.0.1:4173/maker.html (Ctrl+C to stop)'));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
