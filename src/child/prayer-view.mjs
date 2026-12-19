import {el,button} from './ui-shell.mjs';
import {renderChildScripture} from './story-review.mjs';

// One shared native modal; the passage pushes a page within it so Back
// restores the explanation and its focus/scroll, not a second overlay.
export function showLordsPrayerInfo(dialog,passage,palette,theme){
 const body=el('div','lords-prayer-info');
 const copy=el('p','help-copy','Jesus taught His disciples the Lord’s Prayer to show them how to pray. In BibloQuest, we use one of its six parts each day to guide our prayers.');
 const link=button(passage.reference,()=>{
  const reading=el('div','help-reading');
  renderChildScripture(reading,passage.blocks,{palette});
  reading.append(el('p','prayer-passage-translation','Berean Standard Bible (BSB)'));
  d.pushPage(passage.reference,reading,'Back');
 },'prayer-info-reference prayer-help-link');
 link.setAttribute('aria-label','Read '+passage.reference);body.append(copy,link);
 const d=dialog('The Lord’s Prayer',body,theme);return d;
}
const commands=[
 ['Love God with all your heart','Loving God with all your heart','Matthew 22:37'],
 ['Love your neighbor','Loving your neighbor','Matthew 22:39'],
 ['Honor your father and mother','Honoring your father and mother','Ephesians 6:1–3'],
 ['Tell the truth','Telling the truth','Ephesians 4:25'],
 ['Forgive others','Forgiving others','Ephesians 4:32'],
 ['Be kind to others','Being kind to others','Ephesians 4:32']
];
const fruit=[['Love','Loving'],['Joy','Joyful'],['Peace','Peaceful'],['Patience','Patient'],['Kindness','Kind'],['Goodness','Good'],['Faithfulness','Faithful'],['Gentleness','Gentle'],['Self-control','Self-controlled']];
export function prayerHelpContent(helper){
 if(helper==='fruit'){
  const body=el('div','prayer-helper-content');
  body.append(el('p','prayer-helper-reference','Galatians 5:22–23'),el('p','help-copy','Choose a word to describe the kind of person you want God to help you become.'));
  const list=el('ul','prayer-helper-list');for(const [term,word] of fruit)list.append(el('li','',term+' — '+word));body.append(list);
  return {title:'Fruit of the Spirit',body};
 }
 if(helper==='commands'||helper==='commands-action'){
  const body=el('div','prayer-helper-content'),list=el('ul','prayer-helper-list');
  body.append(el('p','help-copy','Here are a few of God’s commands to think about as you pray.'));
  for(const [command,action,ref] of commands){const item=el('li','',helper==='commands-action'?action:command);item.append(el('span','prayer-helper-reference',ref));list.append(item)}
  body.append(list);return {title:'God’s Commands',body};
 }
 return null;
}
export function prayerHint(petition,dialog,theme){
 if(!petition.hint)return null;
 const hint=el('p','prayer-hint');
 const phrase=petition.helper==='fruit'?'fruit of the Spirit':petition.helper?.startsWith('commands')?"God's commands":null;
 if(!phrase||!petition.hint.includes(phrase)){hint.textContent=petition.hint;return hint}
 const pos=petition.hint.indexOf(phrase);
 const link=button(phrase,()=>{const info=prayerHelpContent(petition.helper);if(info)dialog(info.title,info.body,theme)},'prayer-help-link');
 link.setAttribute('aria-haspopup','dialog');
 hint.append(document.createTextNode(petition.hint.slice(0,pos)),link,document.createTextNode(petition.hint.slice(pos+phrase.length)));
 return hint;
}
