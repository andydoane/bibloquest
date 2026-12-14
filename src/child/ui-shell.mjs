import {COLORS,wordmarkColors,completedCircleColor,contrastingText,challengeActionColors,largestFittingSize} from './layout.mjs';
export const assets=new URL('../../public/assets/',import.meta.url).href;
export const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
export const button=(text,fn,cls='pill')=>{const n=el('button',cls,text);n.type='button';n.addEventListener('click',fn);return n};
export const img=(path,cls='',alt='')=>{const n=el('img',cls);n.src=assets+path;n.alt=alt;return n};
export const icon=(name,cls='activity-icon')=>img('activities/'+name+'.png',cls);

const paths=['backgrounds/blob-pattern-phone.svg','backgrounds/blob-pattern-ipad.svg','branding/bibloquest-logo.svg','ui/banner-left.svg','ui/banner-right.svg','ui/checkmark.svg','ui/checklist-checkbox.svg'];
const templates=new Map();

export async function loadShellAssets(){
 await Promise.all(paths.map(async path=>{const r=await fetch(assets+path);if(!r.ok)throw Error('Asset missing: '+path);const doc=new DOMParser().parseFromString(await r.text(),'image/svg+xml');if(doc.documentElement.localName!=='svg'||doc.querySelector('parsererror,script,foreignObject'))throw Error('Invalid SVG '+path);templates.set(path,doc.documentElement)}));
}
// One reusable shell for visual preview, guided journey and future games.
export function createShell({app,getTablet,getSize,onBack,onMenu,onTextSize,onContinue}){
 let fadeObserver=null,bannerObserver=null;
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
const mark=()=>svg(paths[2],wordmarkColors(currentColor()),'wordmark');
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
function actionSlot(){
 const node=el('div','challenge-action-slot');let handler=null;
 const action=button('Continue',()=>handler?.());node.append(action);
 function update(label,fn,{help=false}={}){
  handler=fn;action.textContent=label||'Continue';action.disabled=!label;
  action.classList.toggle('action-hidden',!label);action.setAttribute('aria-hidden',String(!label));
  const colors=challengeActionColors(currentColor(),help);action.style.background=colors.background;action.style.color=colors.color;
 }
 return {node,update};
}
function dialog(title,body,{color=COLORS.green,art=null,action='Close',instruction=false,onDismiss=null}={}){
 const d=el('dialog','modal'+(instruction?' instruction':''));d.style.setProperty('--accent',color);
 const card=el('section','modal-card');if(art)card.append(icon(art,'modal-icon'));
 d.style.setProperty('--accent-ink',contrastingText(color));const h=el('h2','modal-heading',title);card.append(h,body);d.setAttribute('aria-label',title);
 const close=button(action,()=>d.close(),'pill modal-action');d.append(card,close);
 const focus=document.activeElement;const rect=app.getBoundingClientRect();d.style.left=(rect.left+rect.width/2)+'px';d.style.top=(rect.top+rect.height/2)+'px';d.style.maxHeight=rect.height*.92+'px';app.append(d);d.addEventListener('close',()=>{d.remove();if(focus?.isConnected){if(app.dataset.input==='keyboard')focus.focus({preventScroll:true});else if(document.activeElement===focus)focus.blur()}onDismiss?.()},{once:true});h.tabIndex=-1;h.setAttribute('autofocus','');d.showModal();h.focus({preventScroll:true});return d;
}

function readPanel(parent,body,{continueTo=null,canContinue=true}={}){
 const wrap=el('div','reading-wrap'),scroll=el('div','reading-scroll');scroll.tabIndex=0;scroll.setAttribute('aria-label','Reading content');if(continueTo){const action=el('div','reading-action');const next=button('Continue',()=>onContinue(continueTo));next.disabled=!canContinue;action.append(next);body.append(action);body.classList.add('with-action')}
 scroll.append(body);wrap.append(scroll,el('div','reading-fade'),el('div','reading-fade-top'));parent.append(wrap);
 const fade=()=>{wrap.classList.toggle('more',scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop>3);wrap.classList.toggle('scrolled',scroll.scrollTop>3)};scroll.addEventListener('scroll',fade,{passive:true});
 fadeObserver=new ResizeObserver(fade);fadeObserver.observe(scroll);fadeObserver.observe(body);requestAnimationFrame(fade);
}
function updateFade(){const sc=app.querySelector('.reading-scroll');if(sc)sc.dispatchEvent(new Event('scroll'))}
function contentHeader(title,art,color,{dark=false,right='size',bannerColor=color}={}){
 app.classList.add('content-screen');if(dark)app.classList.add('dark-content');
 const top=el('header','content-header');const headBg=el('div','header-bg');headBg.append(pattern(color));top.append(headBg,nav({right}),icon(art,'header-art'),banner(title,bannerColor));app.append(top);return top;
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

 function clear(){fadeObserver?.disconnect();fadeObserver=null;bannerObserver?.disconnect();bannerObserver=null;app.replaceChildren()}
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
 return {svg,currentColor,mark,pattern,banner,nav,surface,footer,actionSlot,dialog,readPanel,updateFade,contentHeader,clear,fit,reposition};
}
