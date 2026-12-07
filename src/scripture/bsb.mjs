/** Pure shared Scripture lookup, browser and Node compatible. No network or mutable global state. */
const names = "Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalm|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation".split("|");
const codes = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
export const BOOKS = Object.freeze(codes.map((id,i)=>Object.freeze({id,name:names[i]})));
const byName = new Map(BOOKS.map(b=>[b.name,b.id]));
const byId = new Map(BOOKS.map(b=>[b.id,b.name]));
const key = (book,chapter,verse)=>book+":"+chapter+":"+verse;
const positive = n=>Number.isSafeInteger(n)&&n>0;

/** Strict publisher TSV parser; preserve verse text, including punctuation. Blank numbered rows are intentional omitted verses. */
export function parseBsbText(raw, manifest) {
 if(typeof raw!=="string") throw Error("BSB text must be a string");
 const lines=raw.replace(/^\uFEFF/,"").split(/\r?\n/u);
 if(lines[0]?.startsWith("The Holy Bible, Berean Standard Bible, BSB")!==true ||
    lines[1]?.includes("dedicated to the public domain")!==true ||
    lines[2]!=="Verse\tBerean Standard Bible") throw Error("Unexpected BSB source header");
 const verses=new Map(), books=new Set(); let omittedCount=0;
 for(let i=3;i<lines.length;i++){
   const line=lines[i]; if(i===lines.length-1&&line==="") continue;
   const m=/^(.+?) (\d+):(\d+)\t(.*)$/u.exec(line);
   if(!m) throw Error("Malformed BSB row "+(i+1));
   const book=byName.get(m[1]),chapter=Number(m[2]),verse=Number(m[3]);
   if(!book||!positive(chapter)||!positive(verse)) throw Error("Invalid BSB reference at row "+(i+1));
   const k=key(book,chapter,verse); if(verses.has(k)) throw Error("Duplicate BSB verse "+k);
   const text=m[4], omitted=text.trim()===""; if(omitted) omittedCount++;
   verses.set(k,Object.freeze({book,chapter,verse,text,omitted}));books.add(book);
 }
 if(books.size!==66||verses.size!==31102||omittedCount!==16) throw Error("Unexpected BSB snapshot counts");
 if(manifest&&(manifest.translation!=="BSB"||manifest.bookCount!==books.size||manifest.verseCount!==verses.size||manifest.omittedCount!==omittedCount)) throw Error("BSB manifest mismatch");
 return Object.freeze({bookCount:books.size,verseCount:verses.size,omittedCount,getVerse:(book,chapter,verse)=>verses.get(key(book,chapter,verse))});
}

/** Anchor strings are exact, unique, inclusive, and in order; never guess a half-verse. */
// Optional explicit offsets disambiguate repeated words. Older unique anchors
// remain valid. Offsets are UTF-16 indices into the exact pinned verse text.
export function excerptBounds(text,excerpt) {
 if(!excerpt||typeof excerpt.from!=="string"||typeof excerpt.through!=="string"||!excerpt.from.trim()||!excerpt.through.trim()) throw Error("Invalid BSB excerpt anchors");
 const explicit=Object.hasOwn(excerpt,"fromOffset")||Object.hasOwn(excerpt,"throughOffset");
 const locate=(anchor,offset)=>{
   if(explicit){if(!Number.isSafeInteger(offset)||offset<0||!text.startsWith(anchor,offset))throw Error("Invalid BSB excerpt occurrence");return offset;}
   const i=text.indexOf(anchor);if(i<0||text.indexOf(anchor,i+1)>=0)throw Error("Missing or ambiguous BSB excerpt anchor: "+anchor);return i;
 };
 const a=locate(excerpt.from,excerpt.fromOffset),b=locate(excerpt.through,excerpt.throughOffset),end=b+excerpt.through.length;
 if(b<a||end<a+excerpt.from.length) throw Error("Reversed BSB excerpt anchors");
 return {start:a,end};
}
export function selectExcerpt(text,excerpt) {
 const {start,end}=excerptBounds(text,excerpt);return text.slice(start,end);
}

/** Clip formatting runs to the same exact flattened substring as the excerpt.
 * No unselected run text survives; if a boundary includes a layout separator
 * that cannot be represented exactly, fall back to the exact excerpt text.
 */
function clipSegments(segments,text,selected,excerpt) {
 const {start,end}=excerptBounds(text,excerpt);
 let offset=0;const result=[];
 for(const s of segments){
   const runs=[];
   for(const r of s.runs){
     const a=Math.max(start,offset),b=Math.min(end,offset+r.text.length);
     if(a<b)runs.push(Object.freeze({style:r.style,text:r.text.slice(a-offset,b-offset)}));
     offset+=r.text.length;
   }
   if(runs.length)result.push(Object.freeze({paragraph:s.paragraph,marker:s.marker,blankBefore:s.blankBefore,runs:Object.freeze(runs)}));
   offset++; // flattened separator between segments
 }
 return result.map(s=>s.runs.map(r=>r.text).join('')).join(' ')===selected?Object.freeze(result):undefined;
}

/** Resolve ordered spans exactly as supplied; no sorting, expanding gaps, or silent fallback. */
export function resolveSpans(index,spans) {
 if(!Array.isArray(spans)||!spans.length) throw Error("At least one BSB span required");
 return spans.map(span=>{
   const {book,chapter,startVerse,endVerse,excerpt}=span??{};
   if(!byId.has(book)||![chapter,startVerse,endVerse].every(positive)||endVerse<startVerse) throw Error("Invalid BSB span");
   if(excerpt!==undefined&&startVerse!==endVerse) throw Error("Excerpt must be within one verse");
   const records=[];
   for(let verse=startVerse;verse<=endVerse;verse++){
     const record=index.getVerse(book,chapter,verse);
     if(!record) throw Error("BSB verse not found: "+key(book,chapter,verse));
     if(excerpt!==undefined&&record.omitted) throw Error("Cannot select excerpt from omitted BSB verse");
     const text=excerpt===undefined?record.text:selectExcerpt(record.text,excerpt);
     const segments=record.segments&&(excerpt===undefined?record.segments:clipSegments(record.segments,record.text,text,excerpt));
     records.push(Object.freeze({book:record.book,chapter:record.chapter,verse:record.verse,text,omitted:record.omitted,isExcerpt:excerpt!==undefined,...(excerpt!==undefined?{sourceStart:excerptBounds(record.text,excerpt).start}:{}),...(segments?{segments}:{})}));
   }
   const reference=byId.get(book)+" "+chapter+":"+startVerse+(endVerse===startVerse?"":"–"+endVerse);
   return Object.freeze({reference,records:Object.freeze(records)});
 });
}

/** Caller provides an asset reader (e.g. bundled fetch or Node readFile); no publisher request.
 * Byte integrity is independently enforced by verify-bsb.mjs before build/release.
 */
export async function loadBsbLibrary(manifest,readPart) {
 if(manifest?.format!=="utf8-tab-delimited-concatenated-parts-v1"||
    !Array.isArray(manifest.parts)||manifest.parts.length!==18||
    manifest.parts.some((p,i)=>p!=="part-"+String(i+1).padStart(2,"0")+".txt")) throw Error("Invalid BSB part manifest");
 const chunks=await Promise.all(manifest.parts.map(readPart));
 if(chunks.some(x=>typeof x!=="string")) throw Error("BSB asset reader must return text");
 return parseBsbText(chunks.join(""),manifest);
}
