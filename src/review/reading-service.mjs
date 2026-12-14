import {buildReading} from '../scripture/reading.mjs';
import {resolveSpans} from '../scripture/bsb.mjs';
export function previewReading(bsb,spans){
  if(!Array.isArray(spans)||!spans.length||spans.length>100)throw Error('Select one or more verse spans');
  let total=0;
  for(const [i,s] of spans.entries()){
    if(!s||typeof s!=='object'||!['chapter','startVerse','endVerse'].every(k=>Number.isSafeInteger(s[k])&&s[k]>0)||s.endVerse<s.startVerse||s.endVerse-s.startVerse>=200)throw Error('Reading span '+(i+1)+': enter a valid chapter and verse range (start must not exceed end).');
    total+=s.endVerse-s.startVerse+1;
    if(total>2000)throw Error('Reading is too large');
    try{resolveSpans(bsb,[s])}catch{throw Error('Reading span '+(i+1)+': verse or partial-verse selection could not be found. Check its book, chapter, range and selected words.');}
  }
  return buildReading(bsb,spans);
}
