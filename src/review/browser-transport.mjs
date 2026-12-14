import {loadCanonicalBsbLibrary} from '../scripture/structured.mjs';
import {createValidatorFromStructural} from '../curriculum/validate-core.mjs';
import {approveLesson} from '../curriculum/approval.mjs';
import {previewReading} from './reading-service.mjs';
import {MAX_SESSION_BYTES} from './session.mjs';
import structural from './generated/structural.mjs';
// This file is copied to transport.mjs only in the static build.
// All imported lesson data stays in this browser, never passed to fetch.
let pending;
async function services(){
 if(!pending)pending=loadCanonicalBsbLibrary(async path=>{
  const response=await fetch(new URL('../../content/scripture/'+path,import.meta.url));
  if(!response.ok)throw Error('Scripture asset unavailable');
  return response.text();
 }).then(bsb=>({bsb,validate:createValidatorFromStructural(structural,bsb)})).catch(error=>{pending=null;throw error});
 return pending;
}
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
export async function requestReview(operation,data){
 if(new TextEncoder().encode(JSON.stringify(data)).length>MAX_SESSION_BYTES)return reply({error:'Request too large'},413);
 try{
  const {bsb,validate}=await services();
  if(operation==='reading'){try{return reply({blocks:previewReading(bsb,data.spans)})}catch(e){return reply({error:e.message},422)}}
  if(operation==='validate')return reply(validate(data.lesson,{fileName:data.fileName,reviewMode:true,supportReviews:data.supportReviews??[]}));
  if(operation==='approve'){try{return reply({lesson:approveLesson(validate,{working:data.lesson,fileName:data.fileName,supportReviews:data.supportReviews,sectionReviews:data.sectionReviews,blockerDecisions:data.blockerDecisions},data.reviewer,data.confirmed)})}catch(e){return reply({error:e.message},422)}}
  return reply({error:'Unknown operation'},404);
 }catch{return reply({error:'Browser validation unavailable; no approval inferred'},500)}
}
