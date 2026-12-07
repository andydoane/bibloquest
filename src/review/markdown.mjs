// Deliberately small Markdown subset for editorial sidecars. No HTML parsing,
// external loads, active links, or injection of markup from imported documents.
export function renderNotes(container,text){
 const doc=container.ownerDocument;
 const make=(tag,content)=>{const n=doc.createElement(tag);if(content!==undefined)n.textContent=content;return n};
 function inline(node,s){
  const pattern=/(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^\n)]*\))/g;
  let last=0;
  for(const m of s.matchAll(pattern)){
   node.append(doc.createTextNode(s.slice(last,m.index)));
   const v=m[0];
   if(v.startsWith('`'))node.append(make('code',v.slice(1,-1)));
   else if(v.startsWith('**'))node.append(make('strong',v.slice(2,-2)));
   else if(v.startsWith('*'))node.append(make('em',v.slice(1,-1)));
   else {const split=v.indexOf('](');node.append(make('span',v.slice(1,split)+' ('+v.slice(split+2,-1)+')'))}
   last=m.index+v.length;
  }
  node.append(doc.createTextNode(s.slice(last)));
 }
 const fragment=doc.createDocumentFragment();
 const lines=String(text??'').replace(/\r\n?/g,'\n').split('\n');
 const cells=s=>s.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
 for(let i=0;i<lines.length;){
  const line=lines[i];
  if(!line.trim()){i++;continue}
  const heading=/^(#{1,6})\s+(.+)$/.exec(line);
  if(heading){const n=make('h'+Math.min(6,heading[1].length+2));inline(n,heading[2]);fragment.append(n);i++;continue}
  if(/^\s*```/.test(line)){const body=[];i++;while(i<lines.length&&!/^\s*```/.test(lines[i]))body.push(lines[i++]);if(i<lines.length)i++;fragment.append(make('pre',body.join('\n')));continue}
  if(line.includes('|')&&i+1<lines.length&&/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[i+1])){
   const wrap=make('div');wrap.className='notes-table';const table=make('table'),thead=make('thead'),head=make('tr');
   for(const cell of cells(line)){const n=make('th');n.scope='col';inline(n,cell);head.append(n)}thead.append(head);table.append(thead);i+=2;
   const body=make('tbody');while(i<lines.length&&lines[i].trim()&&lines[i].includes('|')){const row=make('tr');for(const cell of cells(lines[i++])){const n=make('td');inline(n,cell);row.append(n)}body.append(row)}
   table.append(body);wrap.append(table);fragment.append(wrap);continue;
  }
  const bullet=/^\s*([-+*]|\d+\.)\s+(.+)$/.exec(line);
  if(bullet){const ordered=/\d/.test(bullet[1]);const list=make(ordered?'ol':'ul');while(i<lines.length){const m=/^\s*([-+*]|\d+\.)\s+(.+)$/.exec(lines[i]);if(!m||/\d/.test(m[1])!==ordered)break;const item=make('li');inline(item,m[2]);list.append(item);i++}fragment.append(list);continue}
  if(/^\s*---+\s*$/.test(line)){fragment.append(make('hr'));i++;continue}
  const p=make('p');inline(p,line);fragment.append(p);i++;
 }
 container.replaceChildren(fragment);
}
