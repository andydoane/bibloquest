import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {OPENING_PRAYERS,LORDS_PRAYER_PROMPTS,PETITION_KEYS,PERSECUTION_COUNTRIES,PRAYER_PREFIX,LORDS_PRAYER_SPANS,openingPrayer,previewPetition} from '../src/curriculum/prayer-preview.mjs';
import {STORIES} from '../src/child/story-catalog.mjs';
import {prayerHint,prayerHelpContent,showLordsPrayerInfo} from '../src/child/prayer-view.mjs';
import {devotionalPalette} from '../src/child/layout.mjs';

test('approved prayer banks exactly match all 42 + 36 editorial rows',async()=>{
 const doc=await readFile(new URL('../docs/PRAYER-PROMPTS-REVIEW.md',import.meta.url),'utf8');
 assert.match(doc,/Owner approved/);
 const openings=[...doc.matchAll(/^\| (OP-\d\d) \| (.+?) \|$/gm)].map(([,id,text])=>({id,text}));
 const petitions=[...doc.matchAll(/^\| ([1-6]-[1-6]) \| (.+?) \| (.+?) \|$/gm)];
 assert.equal(openings.length,42);assert.deepEqual(OPENING_PRAYERS,openings);
 assert.equal(petitions.length,36);assert.deepEqual(LORDS_PRAYER_PROMPTS.map(({id,text,hint})=>[id,text,hint??'—']),petitions.map(x=>x.slice(1)));
 assert.equal(new Set(openings.map(x=>x.text)).size,42);
 assert.equal(new Set(petitions.map(x=>x[1])).size,36);
 for(const row of LORDS_PRAYER_PROMPTS){
  const n=(row.text.match(/_{2,}/g)||[]).length;
  assert.equal(!!row.hint,n>0,row.id);
  if(n===1){assert.match(row.hint,/the blank with/);assert.doesNotMatch(row.hint,/blanks/)}
  if(n===2)assert.match(row.hint,/blanks|first blank.*second/);
  assert.equal(row.prefix,!['1-6','4-5'].includes(row.id));
 }
});
test('catalog rotation stable, seven consecutive stories cover opening bank, six cover Lord’s Prayer bank',()=>{
 for(const {id} of STORIES){
  const opening=Array.from({length:6},(_,i)=>openingPrayer(id,i+1));
  assert.equal(new Set(opening.map(x=>x.id)).size,6);
  assert.equal(new Set(opening.map(x=>Math.floor((Number(x.id.slice(3))-1)/6))).size,6);
  for(const key of PETITION_KEYS)assert.deepEqual(previewPetition(key,id),previewPetition(key,id));
 }
 const ids=STORIES.map(s=>s.id);
 for(let i=0;i+7<=ids.length;i++)assert.equal(new Set(ids.slice(i,i+7).flatMap(id=>Array.from({length:6},(_,j)=>openingPrayer(id,j+1).id))).size,42);
 for(let i=0;i+6<=ids.length;i++)for(const key of PETITION_KEYS)assert.equal(new Set(ids.slice(i,i+6).map(id=>previewPetition(key,id).id)).size,6);
 assert.throws(()=>openingPrayer('missing',1));assert.throws(()=>openingPrayer('ot55',7));assert.throws(()=>previewPetition('unknown','ot55'));
});
test('prefix exceptions, helpers and all ten stable countries, no placeholder left',()=>{
 const projections=STORIES.flatMap(({id})=>PETITION_KEYS.map(key=>previewPetition(key,id)));
 assert.equal(new Set(projections.map(x=>x.id)).size,36);
 for(const p of projections){
  assert.equal(p.prompt.startsWith(PRAYER_PREFIX),!['1-6','4-5'].includes(p.id));
  assert.doesNotMatch(p.prompt,/\[country\]/);
  assert.equal(!!p.hint,p.prompt.includes('___'));
  if(p.id==='6-6'){assert.ok(PERSECUTION_COUNTRIES.includes(p.country));assert.ok(p.prompt.includes(p.country));assert.match(p.prompt,/persecuted \(being treated badly\)/)}
 }
 assert.deepEqual(new Set(projections.filter(x=>x.country).map(x=>x.country)),new Set(PERSECUTION_COUNTRIES));
 assert.deepEqual(new Set(projections.filter(x=>x.helper).map(x=>x.helper)),new Set(['commands-action','commands','fruit']));
 assert.deepEqual(LORDS_PRAYER_SPANS,[{book:'MAT',chapter:6,startVerse:9,endVerse:13}]);
});

test('reference opens a page in the same modal, helper link preserves exact hint and shows appropriate examples',()=>{
 const before=globalThis.document;
 class Node{
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.childNodes=[];this.attrs={};this.handlers={};this.style={setProperty(){}};this.ownerDocument=doc}
  append(...nodes){this.childNodes.push(...nodes)}prepend(...nodes){this.childNodes.unshift(...nodes)}
  replaceChildren(...nodes){this.childNodes=nodes}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.handlers[k]=f}
  click(){this.handlers.click?.()}
 }
 const doc={createElement:t=>new Node(t),createTextNode:t=>new Node('#text',t),createDocumentFragment:()=>new Node('#fragment')};
 const flatten=n=>n.textContent+n.childNodes.map(flatten).join('');
 globalThis.document=doc;
 try{
  const pages=[],dialogs=[];const dialog=(title,body,theme)=>{dialogs.push({title,body,theme});return {pushPage:(title,body,action)=>pages.push({title,body,action})}};
  const passage={reference:'Matthew 6:9–13',blocks:[{kind:'verse',book:'MAT',chapter:6,verse:9,text:'Test Scripture text.'}]};
  showLordsPrayerInfo(dialog,passage,devotionalPalette('ot55'),{});
  const link=dialogs[0].body.childNodes[1];assert.equal(link.type,'button');assert.equal(link.attrs['aria-label'],'Read Matthew 6:9–13');
  link.click();assert.equal(dialogs.length,1);assert.equal(pages[0].title,passage.reference);assert.equal(pages[0].action,'Back');assert.match(flatten(pages[0].body),/Test Scripture text\./);assert.match(flatten(pages[0].body),/Berean Standard Bible/);
  for(const helper of ['commands','commands-action','fruit']){
   const row=LORDS_PRAYER_PROMPTS.find(p=>p.helper===helper);
   const hint=prayerHint(row,dialog,{});assert.equal(flatten(hint),row.hint);
   const trigger=hint.childNodes[1];assert.equal(trigger.type,'button');assert.equal(trigger.attrs['aria-haspopup'],'dialog');trigger.click();
   const info=dialogs.at(-1);assert.equal(info.title,helper==='fruit'?'Fruit of the Spirit':'God’s Commands');
   if(helper==='fruit'){
    const list=info.body.childNodes.find(node=>node.tag==='ul');
    assert.ok(list);
    assert.ok(list.childNodes.every(node=>node.tag==='li'));
    assert.deepEqual(list.childNodes.map(flatten),['Loving','Joyful','Peaceful','Patient','Kind','Good','Faithful','Gentle','Self-controlled']);
   }else{
    assert.match(flatten(info.body),helper==='commands-action'?/Loving your neighbor/:/Love your neighbor/);
   }
  }
  assert.equal(prayerHint({hint:null},dialog,{}),null);
  assert.equal(prayerHelpContent('invalid'),null);
 }finally{if(before===undefined)delete globalThis.document;else globalThis.document=before}
});
