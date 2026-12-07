import test from 'node:test';
import assert from 'node:assert/strict';
import {parseUsjBook,compareVerseMaps} from '../src/scripture/usj.mjs';
const v=(n)=>({type:'verse',marker:'v',number:String(n),sid:'PSA 1:'+n});
const p=(marker,...content)=>({type:'para',marker,content});
const c=(marker,...content)=>({type:'char',marker,content});
const note={type:'note',marker:'f',content:[c('ft','Never render me')]};
const doc=(...content)=>({type:'USJ',version:'3.0',content:[{type:'book',marker:'id',code:'PSA'},{type:'chapter',marker:'c',number:'1',sid:'PSA 1'},...content]});
test('numbered titles, inline formatting and continuation lines; no metadata leakage',()=>{
 const rows=parseUsjBook(doc(p('d','Unnumbered heading'),p('s1','Publisher title'),p('d',v(1),'Numbered title.'),p('q1','One ',c('add','word'),note,';'),p('q2','second line.'),p('b'),p('q1',v(2),c('wj','Next verse.'))),'PSA');
 assert.equal(rows[0].text,'Numbered title. One word; second line.');
 assert.deepEqual(rows[0].segments.map(s=>s.marker),['d','q1','q2']);
 assert.equal(rows[0].segments[1].runs[1].style,'add');
 assert.equal(rows[1].segments[0].blankBefore,true);
 assert.equal(rows[1].segments[0].runs[0].style,'wj');
 assert.ok(!JSON.stringify(rows).includes('Never render me'));
 assert.ok(!JSON.stringify(rows).includes('Unnumbered heading'));
});
test('verse boundaries in shared paragraph do not copy adjacent text',()=>{
 const rows=parseUsjBook(doc(p('p',' ',v(1),'first ',v(3),'third')),'PSA');
 assert.deepEqual(rows.map(r=>[r.verse,r.text]),[[1,'first'],[3,'third']]);
 assert.equal(rows[0].segments[0].paragraph,rows[1].segments[0].paragraph);
 assert.ok(!JSON.stringify(rows[0]).includes('third'));
});
test('fail closed on unsupported, unnumbered, duplicate and invalid milestone content',()=>{
 for(const x of [doc(p('unexpected',v(1),'x')),doc(p('p','unnumbered')),doc(p('p',v(1),'one',v(1),'again')),doc(p('p',{...v(1),sid:'GEN 1:1'},'wrong')),doc(p('s1',v(1),'heading')),doc(p('p',v(1),{type:'weird',content:['x']}))])assert.throws(()=>parseUsjBook(x,'PSA'));
});
test('comparison reports exact, whitespace, dash spacing, other text, omissions, missing and added',()=>{
 const old=new Map([['a','same'],['b','two  spaces'],['c','word—word'],['d','old'],['e',''],['f','gone']]);
 const next=new Map([['a',{text:'same'}],['b',{text:'two spaces'}],['c',{text:'word — word'}],['d',{text:'new'}],['g',{text:'added'}]]);
 const r=compareVerseMaps(old,next);
 assert.deepEqual([r.exact,r.whitespaceOnly,r.dashSpacingOnly,r.otherTextDifferences,r.omitted,r.missing,r.additional],[1,1,1,1,1,1,1]);
 assert.equal(r.differences.length,5);
});
