import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {loadCanonicalBsbLibrary} from '../src/scripture/structured.mjs';
import {createLessonValidator} from '../src/curriculum/validate.mjs';
import {MAX_SESSION_BYTES} from '../src/review/session.mjs';

const root=new URL('../',import.meta.url);
const assets=new Map([
  ['/review.html',['review.html','text/html; charset=utf-8']],
  ['/src/review/studio.mjs',['src/review/studio.mjs','text/javascript; charset=utf-8']],
  ['/src/review/session.mjs',['src/review/session.mjs','text/javascript; charset=utf-8']],
  ['/src/review/studio.css',['src/review/studio.css','text/css; charset=utf-8']]
]);
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
function reply(res,status,data,type='application/json; charset=utf-8'){
  res.writeHead(status,{...headers,'Content-Type':type});
  res.end(type.startsWith('application/json')?JSON.stringify(data):data);
}
export async function loadReviewValidator(){
  const read=path=>readFile(new URL(path,root),'utf8');
  const schema=JSON.parse(await read('schemas/lesson-v1.schema.json'));
  const bsb=await loadCanonicalBsbLibrary(path=>read('content/scripture/'+path));
  return createLessonValidator(schema,bsb);
}
export function createReviewServer(validate){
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
      try{reply(res,200,await readFile(new URL(file,root)),type)}catch{reply(res,500,{error:'Studio asset unavailable'})}
      return;
    }
    if(req.method!=='POST'||path!=='/api/validate'){reply(res,404,{error:'Not found'});return}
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
      if(!data||typeof data!=='object'||Array.isArray(data)||!Object.hasOwn(data,'lesson')||typeof data.fileName!=='string'||(data.reviewExists!==undefined&&data.reviewExists!==true)||Object.keys(data).some(k=>!['lesson','fileName','reviewExists'].includes(k))){
        reply(res,400,{error:'Invalid validation request'});return;
      }
      // Only validate supplied data. Never read a path supplied by the caller.
      const result=validate(data.lesson,{fileName:data.fileName,reviewExists:data.reviewExists});
      reply(res,200,result);
    }catch{if(!res.headersSent)reply(res,500,{error:'Validation failed; no approval inferred'})}
  });
}
async function main(){
  console.log('Loading canonical BSB and curriculum validator...');
  const validate=await loadReviewValidator();
  const server=createReviewServer(validate);
  server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port 4173 is busy. Close the other local Studio or application and retry.':'Studio could not start.');process.exitCode=1});
  server.listen(4173,'127.0.0.1',()=>console.log('Review Studio: http://127.0.0.1:4173/review.html (Ctrl+C to stop)'));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
