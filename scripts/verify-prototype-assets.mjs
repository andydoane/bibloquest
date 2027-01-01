import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const root = new URL('../', import.meta.url);
// Historical hashes are retained as provenance; only paths are authoritative.
export function validDoorGlb(bytes){
 try{
  if(bytes.length<20||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)return false;
  const length=bytes.readUInt32LE(12);
  if(length%4||length+20>bytes.length||bytes.toString('ascii',16,20)!=='JSON')return false;
  const json=JSON.parse(bytes.toString('utf8',20,20+length));
  return json.asset?.version==='2.0'&&json.animations?.some(a=>a.name==='DoorOpen')&&!(json.buffers??[]).some(b=>b.uri)&&!(json.images??[]).some(i=>i.uri);
 }catch{return false}
}
export function verifyPrototypeAssets(){
 const rows=readFileSync(new URL('docs/prototype-assets.sha256',root),'utf8').trim().split(/\r?\n/);
 const seen=new Set();
 for(const line of rows){
  const match=/^[a-f0-9]{64}  (public\/assets\/[a-z0-9-]+\/[a-z0-9_-]+\.(?:png|svg|gif|glb))$/.exec(line);
  if(!match||seen.has(match[1]))throw Error('Invalid or duplicate artwork inventory entry: '+line);
  const path=match[1],bytes=readFileSync(new URL(path,root));
  const valid=path.endsWith('.glb')?validDoorGlb(bytes):path.endsWith('.png')?bytes.length>=33&&bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a'&&bytes.toString('ascii',12,16)==='IHDR'&&bytes.readUInt32BE(16)>0&&bytes.readUInt32BE(20)>0:
   path.endsWith('.gif')?bytes.length>=14&&['GIF87a','GIF89a'].includes(bytes.toString('ascii',0,6))&&bytes.readUInt16LE(6)>0&&bytes.readUInt16LE(8)>0:
   /<svg(?:\s|>)/i.test(bytes.toString('utf8'))&&/(?:<\/svg\s*>|<svg\b[^>]*\/>)/i.test(bytes.toString('utf8'));
  if(!valid)throw Error('Invalid artwork format: '+path);
  if(path.endsWith('/challenge-microgames/balloon.svg')&&!/\bid\s*=\s*["']balloon["']/.test(bytes.toString('utf8')))throw Error('Balloon SVG missing balloon color hook');
  if(path.endsWith('/challenge-microgames/matchstick-flame.svg')&&!/<animate\b[^>]*\brepeatCount\s*=\s*["']indefinite["']/s.test(bytes.toString('utf8')))throw Error('Flame SVG missing looping animation');
  seen.add(path);
 }
 return [...seen].map(path=>({path}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log('Verified '+verifyPrototypeAssets().length+' registered artwork files (presence and format).');
