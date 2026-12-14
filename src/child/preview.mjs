import {COLORS,ACTIVITIES,SCREENS,TRAILS,tabletLayout,wordmarkColors,completedCircleColor,contrastingText} from './layout.mjs';
import {renderReading} from '../scripture/reading.mjs';
import {renderExplanation} from '../curriculum/explanation.mjs';
const $=id=>document.getElementById(id);
const app=$('app'),stage=$('stage'),assets=new URL('../../public/assets/',import.meta.url).href;
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
const button=(text,fn,cls='pill')=>{const n=el('button',cls,text);n.type='button';n.addEventListener('click',fn);return n};
const img=(path,cls='',alt='')=>{const n=el('img',cls);n.src=assets+path;n.alt=alt;return n};
const icon=(name,cls='activity-icon')=>img('activities/'+name+'.png',cls);
const choices=(node,entries)=>{node.replaceChildren(...entries.map(([value,label])=>{const o=el('option','',label);o.value=value;return o}))};
const fillRange=(id,n,start=0)=>choices($(id),Array.from({length:n},(_,i)=>[String(i+start),String(i+start)]));
const paths=['backgrounds/blob-pattern-phone.svg','backgrounds/blob-pattern-ipad.svg','branding/bibloquest-logo.svg','ui/banner-left.svg','ui/banner-right.svg','ui/checkmark.svg','ui/checklist-checkbox.svg'];
const templates=new Map();
let data,active='welcome',tablet=false,size=1,fadeObserver=null,bannerObserver=null;
const state={day:1,progress:0,steps:0,question:0,theme:'default',unlocked:true};
function svg(path,fills,cls=''){
 const n=document.importNode(templates.get(path),true);if(path.startsWith('ui/banner-'))n.setAttribute('preserveAspectRatio','none');
 for(const [id,color] of Object.entries(fills)){
  const target=n.querySelector('[id="'+id+'"]');if(!target)throw Error('Missing SVG color hook '+id);
  target.style.fill=color;
  if(id==='biblo_text'||id==='quest_text')target.style.fillOpacity='1';
 }
 // The owner-provided files use only standalone geometry. Remove duplicate IDs
 // from inline copies; no generated HTML or external SVG references.
 n.removeAttribute('id');for(const child of n.querySelectorAll('[id]'))child.removeAttribute('id');
 n.removeAttribute('width');n.removeAttribute('height');n.setAttribute('class',cls);n.setAttribute('aria-hidden','true');n.setAttribute('focusable','false');return n;
}
const currentColor=()=>app.style.getPropertyValue('--theme').trim();
const mark=()=>svg(paths[2],wordmarkColors(currentColor()),'wordmark');
function pattern(color){const n=svg(tablet?paths[1]:paths[0],{color_background:color},'pattern');n.setAttribute('preserveAspectRatio','xMidYMid slice');return n}
function banner(text,color,fg=contrastingText(color),{level=1,short=null}={}){
 const row=el('h'+level,'banner');row.style.setProperty('--banner',color);row.style.color=fg;
 const label=el('span','banner-text',text);if(short){label.dataset.full=text;label.dataset.short=short}
 const ns='http://www.w3.org/2000/svg',shape=document.createElementNS(ns,'svg');shape.setAttribute('class','banner-shape');shape.setAttribute('aria-hidden','true');shape.setAttribute('preserveAspectRatio','none');
 const left=svg(paths[3],{banner:color}),right=svg(paths[4],{banner:color});const middle=document.createElementNS(ns,'rect');middle.setAttribute('fill',color);shape.append(middle,left,right);row.append(shape,label);
 const fit=()=>{const w=row.clientWidth,h=row.clientHeight;if(!w||!h)return;const cap=Math.min(h,w/2);shape.setAttribute('viewBox',`0 0 ${w} ${h}`);for(const [node,x] of [[left,0],[right,w-cap]]){node.setAttribute('x',x);node.setAttribute('y',0);node.setAttribute('width',cap);node.setAttribute('height',h)}middle.setAttribute('x',Math.max(0,cap-1));middle.setAttribute('y',0);middle.setAttribute('width',Math.max(0,w-2*cap+2));middle.setAttribute('height',h)};
 bannerObserver??=new ResizeObserver(entries=>{for(const e of entries)e.target.fitBanner()});row.fitBanner=fit;bannerObserver.observe(row);
 return row;
}
function go(screen){active=screen;$('screen').value=screen;render()}
function nav({logo=true,center=null,right='menu'}={}){
 const row=el('nav','nav'),back=button('',()=>{}, 'nav-btn');
 // Separate icon and accessible label, no text glyph dependence for back/menu.
 back.setAttribute('aria-label','Back');back.replaceChildren(img('ui/back.svg','nav-art'));back.onclick=()=>go(({welcome:'welcome',story:'welcome',checklist:'story',bite:'think',treasure:'vault',vault:'welcome'})[active]??'checklist');
 const r=button(right==='size'?'Aa':right==='settings'?'⚙':'☰',()=>right==='size'?textSize():menu(),'nav-btn');
 r.setAttribute('aria-label',right==='size'?'Text size':right==='settings'?'Settings':'Menu');if(right!=='size')r.replaceChildren(img('ui/'+right+'.svg','nav-art'));
 row.append(back,center??(logo?mark():el('span')),r);return row;
}
function surface(color,cls=''){
 app.className='screen '+cls;app.style.setProperty('--theme',color);app.style.setProperty('--theme-ink',contrastingText(color));app.style.setProperty('--completed-circle',completedCircleColor(color));app.style.setProperty('--completed-ink',color===COLORS.green?COLORS.offWhite:COLORS.charcoal);app.style.setProperty('--reading-factor',[.82,1,1.18,1.36][size]);
 const bg=pattern(color);app.append(bg);
}
const theme=defaultColor=>state.theme==='default'?COLORS[defaultColor]:COLORS[state.theme];
function footer(text,fn,light=false){return button(text,fn,'pill footer'+(light?' light':''))}
function dialog(title,body,{color=COLORS.green,art=null,action='Close',instruction=false}={}){
 const d=el('dialog','modal'+(instruction?' instruction':''));d.style.setProperty('--accent',color);
 const card=el('section','modal-card');if(art)card.append(icon(art,'modal-icon'));
 d.style.setProperty('--accent-ink',contrastingText(color));const h=el('h2','modal-heading',title);card.append(h,body);d.setAttribute('aria-label',title);
 const close=button(action,()=>d.close(),'pill modal-action');d.append(card,close);
 const focus=document.activeElement;const rect=app.getBoundingClientRect();d.style.left=(rect.left+rect.width/2)+'px';d.style.top=(rect.top+rect.height/2)+'px';d.style.maxHeight=rect.height*.92+'px';app.append(d);d.addEventListener('close',()=>{d.remove();if(focus?.isConnected)focus.focus()},{once:true});d.showModal();close.focus();return d;
}
function menu(){const list=el('div','modal-menu');const d=dialog('Preview navigation',list,{color:COLORS.blue});
 for(const [target,label] of [['welcome','Welcome'],['story','Story'],['checklist','Today’s Quest'],['vault','Treasure Vault']])list.append(button(label,()=>{d.close();go(target)}));
 list.append(button('Text size',()=>{d.close();textSize()}));
}
function textSize(){const list=el('div','modal-menu');const d=dialog('Text size',list);
 ['Small','Normal','Large','Extra large'].forEach((label,i)=>{const b=button(label+(size===i?' ✓':''),()=>{size=i;app.style.setProperty('--reading-factor',[.82,1,1.18,1.36][size]);d.close();updateFade()});list.append(b)});
}
function wordHelp(h){dialog('Verse '+h.verse,el('p','help-copy',h.explanation),{color:active==='challenge'?currentColor():COLORS.green})}
function readPanel(parent,body,{continueTo=null}={}){
 const wrap=el('div','reading-wrap'),scroll=el('div','reading-scroll');scroll.tabIndex=0;scroll.setAttribute('aria-label','Reading content');if(continueTo){const action=el('div','reading-action');action.append(button('Continue',()=>go(continueTo)));body.append(action);body.classList.add('with-action')}
 scroll.append(body);wrap.append(scroll,el('div','reading-fade'),el('div','reading-fade-top'));parent.append(wrap);
 const fade=()=>{wrap.classList.toggle('more',scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop>3);wrap.classList.toggle('scrolled',scroll.scrollTop>3)};scroll.addEventListener('scroll',fade,{passive:true});
 fadeObserver=new ResizeObserver(fade);fadeObserver.observe(scroll);fadeObserver.observe(body);requestAnimationFrame(fade);
}
function updateFade(){const sc=app.querySelector('.reading-scroll');if(sc)sc.dispatchEvent(new Event('scroll'))}
function contentHeader(title,art,color,{dark=false,right='size',bannerColor=color}={}){
 app.classList.add('content-screen');if(dark)app.classList.add('dark-content');
 const top=el('header','content-header');const headBg=el('div','header-bg');headBg.append(pattern(color));top.append(headBg,nav({right}),icon(art,'header-art'),banner(title,bannerColor));app.append(top);return top;
}
function welcome(){
 surface(COLORS.blue,'welcome');app.append(nav({logo:false,right:'settings'}));
 const center=el('div','welcome-center');center.append(img('branding/welcome-illustration.png','welcome-art'),mark(),el('h1','welcome-heading','Welcome back,'),el('p','welcome-name','Big Dave!'),button('Select a Story',()=>go('story')),button('Treasure Vault',()=>go('vault'),'vault-link'));center.lastChild.prepend(icon('treasure'));app.append(center);
}
function story(){
 surface(theme('green'),'story');app.append(nav({logo:false}));
 const center=el('div','story-center'),art=el('div','story-art');art.append(img('stories/story-image-background.svg','story-frame'),img('stories/ot55.png','story-image',data.title));
 center.append(art,el('h1','story-title',data.title),button(state.progress===0?'Begin Quest':'Continue Quest',()=>go('checklist')));
 const days=el('div','day-circles');for(let i=1;i<=6;i++){const b=el('span','day-circle '+(i<=state.progress?'done':i===state.progress+1?'current':'future'),i<=state.progress?'':String(i));if(i<=state.progress)b.append(svg('ui/checkmark.svg',{circle:completedCircleColor(currentColor())},'day-check-art'));b.setAttribute('aria-label','Day '+i+(i<=state.progress?' complete':i===state.progress+1?' next':' not complete'));days.append(b)}center.append(days);app.append(center);
}
const nextScreens=['ready','bible','think','challenge','prayer','trail'];
function checklist(){
 surface(theme('green'),'checklist');app.append(nav({logo:false}));
 const card=el('section','check-card');card.append(img('stories/ot55.png','check-story',data.title),banner("Today's Quest",COLORS.charcoal,COLORS.offWhite));
 ACTIVITIES.forEach(([label,art],i)=>{const row=el('div','check-row'+(i===state.steps?' next':''));const check=el('span','check-box');check.append(svg('ui/checklist-checkbox.svg',{'path511-3':currentColor()},'check-art'));if(i<state.steps)check.append(img('ui/checklist-checkmark.svg','check-art'));row.append(icon(art),el('strong','',label),check);row.setAttribute('aria-label',label+(i<state.steps?' complete':i===state.steps?' next':' pending'));card.append(row)});
 app.append(card,footer('Continue',()=>go(nextScreens[Math.min(state.steps,5)])));
}
function bible(day){
 surface(theme('green'));contentHeader(day.reading.reference,'bible',theme('green'));
 const body=el('article','reading-body');renderReading(body,day.reading.blocks,{wordHelps:day.wordHelps,onWordHelp:wordHelp,inlineWordHelps:true});body.append(el('p','translation','Berean Standard Bible (BSB)'));readPanel(app,body,{continueTo:'checklist'});
}
function think(day){
 surface(theme('green'));contentHeader('Think About It','think',theme('green'));
 const body=el('article','reading-body');renderExplanation(body,day.explanation);readPanel(app,body,{continueTo:'bite'});
}
function bite(day){
 surface(theme('green'),'bite');app.append(nav({right:'size'}),icon('bible-bite','bite-icon'),banner("Today's Bible Bite",COLORS.offWhite,COLORS.charcoal,{short:'Bible Bite'}),el('div','bite-card',day.nugget),footer('Continue',()=>go('checklist'),true));
}
function plainContent(day,screen){
 const ready=screen==='ready';surface(theme('green'));contentHeader(ready?'Get Ready':'Prayer Time',ready?'get-ready':'prayer',theme('green'));
 const body=el('article','reading-body');
 body.classList.add('prompt-body');
 if(ready){
  body.append(icon('prayer','prompt-art'),el('p','prompt-copy','Ask God to help you understand and apply his Word.'),banner(day.day===1?'Story Intro':'Last Time',COLORS.charcoal,COLORS.offWhite,{level:2}),el('p','intro-copy',day.intro.text??day.intro.prompt));
  if(day.intro.choices)for(const choice of day.intro.choices)body.append(el('p','preview-choice',choice.text));
  body.append(banner('Look For',COLORS.charcoal,COLORS.offWhite,{level:2}),el('p','prompt-copy',day.lookFor));
 }else{
  body.append(el('p','prompt-copy',day.prayer),banner("Lord’s Prayer",COLORS.charcoal,COLORS.offWhite,{level:2}),el('p','prompt-category',day.lordsPrayer.label),el('p','prompt-copy',day.lordsPrayer.prompt));
 }
 readPanel(app,body,{continueTo:'checklist'});
}
function challenge(day){
 surface(theme('charcoal'),'challenge');app.append(nav());
 const q=day.questions[Math.min(state.question,day.questions.length-1)];
 const question=el('div','question-card',q.prompt);app.append(question);
 const area=el('div','game-preview');if(q.kind==='trueFalse'){area.append(el('span','true-preview','TRUE'),el('span','false-preview','FALSE'))}
 else if(q.choices){for(const c of q.choices)area.append(el('span','preview-choice',c.text))}
 else if(q.items){for(const c of q.items)area.append(el('span','preview-choice',c.text))}
 else if(q.pairs){for(const c of q.pairs)area.append(el('span','preview-choice',c.left+' / '+c.right))}
 app.append(area);
 if(q.help)app.append(button('Check Bible',()=>{const body=el('div','help-reading');dialog(q.help.reference,body,{color:currentColor()});renderReading(body,q.help.blocks,{wordHelps:data.days.flatMap(x=>x.wordHelps),onWordHelp:wordHelp,inlineWordHelps:true})},'pill bible-help'+(currentColor()===COLORS.charcoal?' light':'')));
 app.append(el('p','preview-note','Visual preview only · game interaction comes later'));
}
function trail(){
 surface(theme('purple'),'trail');app.append(nav());
 const t=tablet?TRAILS.tablet:TRAILS.phone,scene=el('div','trail-scene');scene.style.setProperty('--ratio',t.ratio);scene.style.setProperty('--marker-width',t.markerWidth+'%');scene.style.setProperty('--chest-width',t.chestWidth+'%');
 scene.append(img('trails/'+t.file,'trail-image','Countryside trail'));
 t.points.forEach(([x,y],i)=>{const marker=el('div','trail-marker'+(i===5?' chest':'') );marker.style.left=x*100+'%';marker.style.top=y*100+'%';marker.setAttribute('aria-label',i===5?'Treasure destination':'Day '+(i+1)+(i<state.progress?' complete':' incomplete'));
 if(i===5)marker.append(icon('treasure'));else{marker.append(img('trails/progress-'+(i<state.progress?'checkmark':'number')+'.png'));if(i>=state.progress)marker.append(el('span','marker-number',String(i+1)))}scene.append(marker)});
 const group=el('div','trail-group');group.append(scene,footer('Continue',()=>go('story')));app.append(group);
}
function treasureArt(cls){const frame=el('div',cls);frame.append(img('treasures/ot55.png','treasure-art',data.treasure.name));return frame;}
function vault(){
 surface(theme('purple'));contentHeader('My Treasures','treasure',theme('purple'),{dark:true,right:'menu',bannerColor:COLORS.yellow});
 const body=el('div','vault-list vault-grid');if(state.unlocked){const tile=button('',()=>go('treasure'),'treasure-tile unlocked');tile.append(treasureArt('treasure-thumb'),el('span','',data.title));body.append(tile)}
 else body.append(el('p','empty-vault','No treasures collected yet.'));
 body.append(banner('Locked','#999999',COLORS.charcoal));const tile=el('div','treasure-tile locked');tile.append(img('ui/lock.svg','lock-icon','Locked'),el('span','',state.unlocked?'God Creates the World':data.title));body.append(tile);readPanel(app,body);
}
function treasure(){
 surface(theme('purple'));contentHeader(data.treasure.name,'treasure',theme('purple'),{dark:true,right:'menu',bannerColor:COLORS.yellow});
 const body=el('article','vault-list');body.append(treasureArt('treasure-detail'),el('p','',data.treasure.description),el('p','',data.treasure.reference),el('h2','','Important Idea'),el('p','',data.importantIdea),button('Back to Vault',()=>go('vault')));readPanel(app,body);
}
function instructions(){
 const info={ready:['Get Ready','get-ready','Prepare your heart to read God’s Word.','green'],bible:['Bible Reading','bible',data.days[state.day-1].lookFor,'green'],think:['Think About It','think','Think about what today’s reading means.','green'],bite:['Today’s Bible Bite','bible-bite','Remember this truth from today’s reading.','green'],challenge:['Story Challenge','challenge','Tap to slice the correct answer.','red'],prayer:['Prayer Time','prayer','Talk to God.','green'],trail:['Trail','trail','See how far you have traveled.','purple']};
 if(!info[active]){go('challenge')}const [title,art,text,color]=info[active]??info.challenge;dialog(title,el('p','help-copy',text),{color:COLORS[color],art,action:"Let's Go!",instruction:true});
}
function fitShortBanners(){
 for(const label of app.querySelectorAll('.banner-text[data-short]')){
  label.textContent=label.dataset.full;
  const style=getComputedStyle(label),ctx=document.createElement('canvas').getContext('2d');
  ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
  const available=label.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  if(ctx.measureText(label.dataset.full).width>available+1)label.textContent=label.dataset.short;
 }
}
function render(){
 if(!data)return;fadeObserver?.disconnect();fadeObserver=null;bannerObserver?.disconnect();bannerObserver=null;app.replaceChildren();const day=data.days[state.day-1];
 ({welcome,story,checklist,ready:()=>plainContent(day,'ready'),bible:()=>bible(day),think:()=>think(day),bite:()=>bite(day),challenge:()=>challenge(day),prayer:()=>plainContent(day,'prayer'),trail,vault,treasure})[active]();fitShortBanners();for(const b of app.querySelectorAll('.banner'))b.fitBanner();
}
function updateQuestions(){choices($('question'),data.days[state.day-1].questions.map((q,i)=>[String(i),(i+1)+': '+q.kind]));state.question=0;$('question').value='0'}
async function init(){
 const response=await fetch(new URL('../../api/preview.json',import.meta.url));if(!response.ok)throw Error('Could not load approved lesson');
 data=await response.json();
 await Promise.all(paths.map(async path=>{const r=await fetch(assets+path);if(!r.ok)throw Error('Asset missing: '+path);const doc=new DOMParser().parseFromString(await r.text(),'image/svg+xml');if(doc.documentElement.localName!=='svg'||doc.querySelector('parsererror,script,foreignObject'))throw Error('Invalid SVG '+path);templates.set(path,doc.documentElement)}));
 choices($('screen'),SCREENS.map(s=>[s,s]));fillRange('day',6,1);fillRange('progress',7);fillRange('steps',7);updateQuestions();
 for(const key of ['day','progress','steps','question','theme','unlocked'])$(key).addEventListener('change',()=>{state[key]=key==='unlocked'?$(key).checked:key==='theme'?$(key).value:Number($(key).value);if(key==='day')updateQuestions();render()});
 for(const key of Object.keys(COLORS)){const o=el('option','',key);o.value=key;$('theme').append(o)}
 $('screen').addEventListener('change',()=>go($('screen').value));
 $('device').addEventListener('change',()=>{stage.dataset.device=$('device').value;});
 $('instructions').addEventListener('click',instructions);
 $('hide-tools').addEventListener('click',()=>{$('tools').hidden=true;$('show-tools').hidden=false});
 $('show-tools').addEventListener('click',()=>{$('tools').hidden=false;$('show-tools').hidden=true});
 const observer=new ResizeObserver(()=>{const next=tabletLayout(app.clientWidth,app.clientHeight);if(next!==tablet){tablet=next;render()}else{fitShortBanners();const rect=app.getBoundingClientRect();for(const d of app.querySelectorAll('dialog[open]')){d.style.left=(rect.left+rect.width/2)+'px';d.style.top=(rect.top+rect.height/2)+'px';d.style.maxHeight=rect.height*.92+'px'}}});observer.observe(app);tablet=tabletLayout(app.clientWidth,app.clientHeight);render();document.fonts.ready.then(fitShortBanners);
}
init().catch(e=>{app.replaceChildren(el('p','preview-error','Preview unavailable: '+e.message))});
