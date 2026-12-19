import {emitBurst} from './effects/effects.mjs';
import {COLORS,wordmarkColors,completedCircleColor,contrastingText,challengeActionColors,largestFittingSize,answerFeedbackSpec} from './layout.mjs';
export const assets=new URL('../../public/assets/',import.meta.url).href;
export const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
export const button=(text,fn,cls='pill')=>{const n=el('button',cls,text);n.type='button';n.addEventListener('click',fn);return n};
export const img=(path,cls='',alt='')=>{const n=el('img',cls);n.src=assets+path;n.alt=alt;return n};
export const icon=(name,cls='activity-icon')=>img('activities/'+name+'.png',cls);

// Render layout-only blank lines without changing the source prompt or answer tokens.
export function renderPromptText(node,text){
 const doc=node.ownerDocument??document;
 node.replaceChildren(...String(text??'').split(/(_{2,})/).filter(Boolean).map(part=>{
  if(!/^_{2,}$/.test(part))return doc.createTextNode(part);
  const blank=doc.createElement('span');blank.className='prompt-blank';blank.setAttribute('role','img');blank.setAttribute('aria-label','blank');
  blank.style.setProperty('--blank-length',Math.min(8,Math.max(1.7,part.length*.55))+'em');return blank;
 }));
 return node;
}
export const promptText=(tag,cls,text)=>renderPromptText(el(tag,cls),text);

// Single-use active-time delay: independent pause reasons, cancellation and stale callback guard.
export function activeDelay(onDone,{now=()=>performance.now(),setTimer=setTimeout,clearTimer=clearTimeout}={}){
 let remaining=null,startedAt=0,timer=null,disposed=false,generation=0;const pauses=new Set();
 function stop(){
  if(timer===null)return;
  clearTimer(timer);timer=null;generation++;remaining=Math.max(0,remaining-(now()-startedAt));
 }
 function reconcile(){
  if(disposed||remaining===null||pauses.size||timer!==null)return;
  startedAt=now();const token=++generation;
  timer=setTimer(()=>{if(disposed||token!==generation)return;timer=null;remaining=null;disposed=true;onDone()},remaining);
 }
 return {
  start(ms){if(disposed||remaining!==null)return;remaining=Math.max(0,ms);reconcile()},
  setPaused(reason,value){if(disposed)return;if(value)pauses.add(reason);else pauses.delete(reason);if(pauses.size)stop();else reconcile()},
  destroy(){stop();disposed=true;remaining=null}
 };
}

const paths=['backgrounds/blob-pattern-phone.svg','backgrounds/blob-pattern-ipad.svg','branding/bibloquest-logo.svg','ui/banner-left.svg','ui/banner-right.svg','ui/checkmark.svg','ui/checklist-checkbox.svg'];
const templates=new Map();
const feedbackImages=[];

export async function loadShellAssets(){
 await Promise.all(paths.map(async path=>{const r=await fetch(assets+path);if(!r.ok)throw Error('Asset missing: '+path);const doc=new DOMParser().parseFromString(await r.text(),'image/svg+xml');if(doc.documentElement.localName!=='svg'||doc.querySelector('parsererror,script,foreignObject'))throw Error('Invalid SVG '+path);templates.set(path,doc.documentElement)}));
 // Preload exact owner artwork so first feedback appears promptly.
 await Promise.all(['correct','retry'].map(async result=>{const image=img(answerFeedbackSpec(result).asset);feedbackImages.push(image);try{await image.decode()}catch{/* feedback has an accessible text fallback */}}));
}
// One reusable shell for visual preview, guided journey and future games.
export function createShell({app,getTablet,getSize,onBack,onMenu,onTextSize,onContinue,onModalChange=()=>{}}){
 let fadeObserver=null,bannerObserver=null,feedbackTimer=null,feedbackNode=null;const feedbackPauses=new Set();
 // Track actual input modality, not the device or browser. Keep keyboard and AT focus visible.
 app.dataset.input='keyboard';
 document.addEventListener('pointerdown',()=>{app.dataset.input='pointer'},{capture:true,passive:true});
 document.addEventListener('keydown',()=>{app.dataset.input='keyboard'},true);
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
const mark=(color=currentColor())=>svg(paths[2],wordmarkColors(color),'wordmark');
function pattern(color){const n=svg(getTablet()?paths[1]:paths[0],{color_background:color},'pattern');n.setAttribute('preserveAspectRatio','xMidYMid slice');return n}
function banner(text,color,fg=contrastingText(color),{level=1,short=null}={}){
 const row=el('h'+level,'banner');row.style.setProperty('--banner',color);row.style.color=fg;
 const label=el('span','banner-text',text);if(short){label.dataset.full=text;label.dataset.short=short}
 const ns='http://www.w3.org/2000/svg',shape=document.createElementNS(ns,'svg');shape.setAttribute('class','banner-shape');shape.setAttribute('aria-hidden','true');shape.setAttribute('preserveAspectRatio','none');
 const left=svg(paths[3],{banner:color}),right=svg(paths[4],{banner:color});const middle=document.createElementNS(ns,'rect');middle.setAttribute('fill',color);shape.append(middle,left,right);row.append(shape,label);
 const fit=()=>{const w=row.clientWidth,h=row.clientHeight;if(!w||!h)return;const cap=Math.min(h,w/2);shape.setAttribute('viewBox',`0 0 ${w} ${h}`);for(const [node,x] of [[left,0],[right,w-cap]]){node.setAttribute('x',x);node.setAttribute('y',0);node.setAttribute('width',cap);node.setAttribute('height',h)}middle.setAttribute('x',Math.max(0,cap-1));middle.setAttribute('y',0);middle.setAttribute('width',Math.max(0,w-2*cap+2));middle.setAttribute('height',h)};
 bannerObserver??=new ResizeObserver(entries=>{for(const e of entries)e.target.fitBanner()});row.fitBanner=fit;bannerObserver.observe(row);
 return row;
}

function nav({logo=true,center=null,right='menu'}={}){
 const row=el('nav','nav'),back=button('',()=>{}, 'nav-btn');
 // Separate icon and accessible label, no text glyph dependence for back/menu.
 back.setAttribute('aria-label','Back');back.replaceChildren(img('ui/back.svg','nav-art'));back.onclick=onBack;
 const r=button(right==='size'?'Aa':right==='settings'?'⚙':'☰',()=>right==='size'?onTextSize():onMenu(),'nav-btn');
 r.setAttribute('aria-label',right==='size'?'Text size':right==='settings'?'Settings':'Menu');if(right!=='size')r.replaceChildren(img('ui/'+right+'.svg','nav-art'));
 row.append(back,center??(logo?mark():el('span')),r);return row;
}
function surface(color,cls=''){
 app.className='screen '+cls;app.style.setProperty('--theme',color);app.style.setProperty('--theme-ink',contrastingText(color));app.style.setProperty('--completed-circle',completedCircleColor(color));app.style.setProperty('--completed-ink',color===COLORS.green?COLORS.offWhite:COLORS.charcoal);app.style.setProperty('--reading-factor',[.82,1,1.18,1.36][getSize()]);
 const bg=pattern(color);app.append(bg);
}

function footer(text,fn,light=false){return button(text,fn,'pill footer'+(light?' light':''))}
function actionSlot({onInfo=null,onHelp=null,floating=false,infoLabel='Game information and settings'}={}){
 const node=el('div','challenge-action-slot'+(floating?' floating-action-slot':'')+(onInfo||onHelp?' with-corners':''));let handler=null,busy=false,enabled=false,helpEnabled=true;
 const action=button('Continue',()=>{if(!action.disabled)handler?.()});node.append(action);
 const help=onHelp?button('',onHelp,'game-info-button corner-help'):null;
 if(help){help.setAttribute('aria-label','Check Bible');help.append(icon('bible','corner-bible-art'));node.prepend(help)}
 const info=onInfo?button('i',onInfo,'game-info-button corner-info'):null;if(info){info.setAttribute('aria-label',infoLabel);node.append(info)}
 function sync(){action.disabled=busy||!enabled;if(info)info.disabled=busy;if(help)help.disabled=busy||!helpEnabled}
 function update(label,fn,{enabled:available=true}={}){
  handler=fn;action.textContent=label||'Continue';enabled=!!label&&available;
  action.classList.toggle('action-hidden',!label);action.setAttribute('aria-hidden',String(!label));
  const colors=challengeActionColors(currentColor());action.style.background=colors.background;action.style.color=colors.color;sync();
 }
 return {node,update,setHelpEnabled(value){helpEnabled=value;sync()},setBusy(value){busy=value;sync()}};
}
// Shared particle emitter: checklist, answer feedback and future trail/game rewards.
function particles(target,options){return emitBurst(target,options)}
function cancelFeedback(){
 feedbackTimer?.destroy();feedbackTimer=null;
 feedbackNode?.remove();feedbackNode=null;
}
function answerFeedback(result,anchor,onDone=()=>{},{preset='recap'}={}){
 const spec=answerFeedbackSpec(result,matchMedia('(prefers-reduced-motion: reduce)').matches);
 if(!spec){onDone();return}
 cancelFeedback();
 const node=el('div','answer-feedback'+(preset==='challenge'?' challenge-feedback':'')+(result==='retry'?' retry':''));node.setAttribute('aria-hidden','true');
 const image=img(spec.asset,'answer-feedback-art');
 image.addEventListener('error',()=>{image.replaceWith(el('span','answer-feedback-fallback',spec.announcement))},{once:true});
 particles(node,{count:spec.particles,gentle:result==='retry'});node.append(image);
 const screen=app.getBoundingClientRect(),target=anchor?.getBoundingClientRect();
 const size=Math.min(screen.width,screen.height)*.38;
 // Center over the visible question/choices, clamped inside the app, not the page.
 const x=preset==='challenge'?screen.width/2:target&&target.width?target.left+target.width/2-screen.left:screen.width/2;
 const y=preset==='challenge'?screen.height/2:target&&target.height?target.top+target.height/2-screen.top:screen.height/2;
 const bound=(n,length)=>Math.max(size/2,Math.min(length-size/2,n));
 node.style.left=bound(x,screen.width)+'px';node.style.top=bound(y,screen.height)+'px';
 app.append(node);feedbackNode=node;
 feedbackTimer=activeDelay(()=>{cancelFeedback();onDone()});
 for(const reason of feedbackPauses)feedbackTimer.setPaused(reason,true);
 node.classList.toggle('feedback-paused',feedbackPauses.size>0);feedbackTimer.start(spec.duration);
}
function setFeedbackPaused(reason,value){
 if(value)feedbackPauses.add(reason);else feedbackPauses.delete(reason);
 feedbackTimer?.setPaused(reason,value);feedbackNode?.classList.toggle('feedback-paused',feedbackPauses.size>0);
}
function dialog(title,body,{color=COLORS.green,ink=contrastingText(color),art=null,action='Close',instruction=false,onDismiss=null}={}){
 const d=el('dialog','modal'+(instruction?' instruction':''));d.style.setProperty('--accent',color);
 const card=el('section','modal-card');if(art)card.append(icon(art,'modal-icon'));
 d.style.setProperty('--accent-ink',ink);
 const h=el('h2','modal-heading',title);h.tabIndex=-1;h.setAttribute('autofocus','');
 const content=el('div','modal-content');content.append(body);card.append(h,content);d.setAttribute('aria-label',title);
 const pages=[];let current={title,body,action};
 const close=button(action,()=>pages.length?popPage():d.close(),'pill modal-action');d.append(card,close);
 function display(page){
  current=page;h.textContent=page.title;d.setAttribute('aria-label',page.title);
  content.replaceChildren(page.body);close.textContent=page.action;
 }
 function focusHeading(){h.focus({preventScroll:true})}
 function popPage(){
  const prior=pages.pop();if(!prior)return;
  display(prior.page);d.scrollTop=prior.scrollTop;
  if(app.dataset.input==='keyboard'&&prior.focus?.isConnected)prior.focus.focus({preventScroll:true});else focusHeading();
  // Restore after focus/layout as well; do not restore into a later page.
  const restored=current;requestAnimationFrame(()=>{if(d.open&&current===restored)d.scrollTop=prior.scrollTop});
 }
 d.pushPage=(nextTitle,nextBody,nextAction='Back')=>{
  if(!d.open)return;
  pages.push({page:current,scrollTop:d.scrollTop,focus:document.activeElement});
  display({title:nextTitle,body:nextBody,action:nextAction});d.scrollTop=0;focusHeading();
 };
 d.addEventListener('cancel',event=>{if(pages.length){event.preventDefault();popPage()}});
 const focus=document.activeElement;const rect=app.getBoundingClientRect();
 d.style.left=(rect.left+rect.width/2)+'px';d.style.top=(rect.top+rect.height/2)+'px';d.style.maxHeight=rect.height*.92+'px';app.append(d);
 d.addEventListener('close',()=>{d.remove();if(focus?.isConnected){if(app.dataset.input==='keyboard')focus.focus({preventScroll:true});else if(document.activeElement===focus)focus.blur()}onDismiss?.();onModalChange(!!app.querySelector('dialog[open]'))},{once:true});
 d.showModal();onModalChange(true);focusHeading();return d;
}

function readPanel(parent,body,{continueTo=null,canContinue=true}={}){
 const wrap=el('div','reading-wrap'),scroll=el('div','reading-scroll');scroll.tabIndex=0;scroll.setAttribute('aria-label','Reading content');if(continueTo){const action=el('div','reading-action');const next=button('Continue',()=>onContinue(continueTo));next.disabled=!canContinue;action.append(next);body.append(action);body.classList.add('with-action')}
 scroll.append(body);wrap.append(scroll,el('div','reading-fade'),el('div','reading-fade-top'));parent.append(wrap);
 const fade=()=>{wrap.classList.toggle('more',scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop>3);wrap.classList.toggle('scrolled',scroll.scrollTop>3)};scroll.addEventListener('scroll',fade,{passive:true});
 fadeObserver=new ResizeObserver(fade);fadeObserver.observe(scroll);fadeObserver.observe(body);requestAnimationFrame(fade);
}
function updateFade(){const sc=app.querySelector('.reading-scroll');if(sc)sc.dispatchEvent(new Event('scroll'))}
function contentHeader(title,art,color,{dark=false,right='size',bannerColor=color,bannerInk=contrastingText(bannerColor)}={}){
 app.classList.add('content-screen');if(dark)app.classList.add('dark-content');
 const top=el('header','content-header');const headBg=el('div','header-bg');headBg.append(pattern(color));top.append(headBg,nav({right}));
 top.append(icon(art,'header-art'));if(title!==null)top.append(banner(title,bannerColor,bannerInk));app.append(top);return top;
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

 function clear(){cancelFeedback();fadeObserver?.disconnect();fadeObserver=null;bannerObserver?.disconnect();bannerObserver=null;app.replaceChildren()}
 // Measure real wrapped text within a fixed available poster card. Keep a readable
 // minimum with scrolling for unusually long text; never use the Aa factor.
 function fitPoster(){
  for(const card of app.querySelectorAll('[data-fit-poster]')){
   const text=card.firstElementChild;if(!text||!card.clientHeight||!card.clientWidth)continue;
   const style=getComputedStyle(card),room=card.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
   const unit=Math.min(app.clientHeight/100,app.clientWidth*.025);
   const min=Math.max(22,Math.ceil(parseFloat(getComputedStyle(document.documentElement).fontSize)*1.4));
   const cap=Math.max(min,Math.min(96,Math.floor(8*unit)));
   const size=largestFittingSize(min,cap,n=>{text.style.fontSize=n+'px';return text.scrollHeight<=room+1&&text.scrollWidth<=text.clientWidth+1});
   text.style.fontSize=size+'px';
  }
 }
 function fit(){fitShortBanners();for(const b of app.querySelectorAll('.banner'))b.fitBanner();fitPoster()}
 function reposition(){fitShortBanners();fitPoster();const rect=app.getBoundingClientRect();for(const d of app.querySelectorAll('dialog[open]')){d.style.left=(rect.left+rect.width/2)+'px';d.style.top=(rect.top+rect.height/2)+'px';d.style.maxHeight=rect.height*.92+'px'}}
 return {svg,currentColor,mark,pattern,banner,nav,surface,footer,actionSlot,particles,answerFeedback,setFeedbackPaused,dialog,readPanel,updateFade,contentHeader,clear,fit,reposition};
}
