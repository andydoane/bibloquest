// Shared numeric tuning validation, used equally in guided play and Playground.
// Each descriptor is [default, minimum, maximum, label, integer?].
export function tuning(spec){
 const settings=Object.freeze(Object.fromEntries(Object.entries(spec).map(([key,[value,min,max,label,integer=false]])=>[key,Object.freeze({value,min,max,label,integer})])));
 const defaults=Object.freeze(Object.fromEntries(Object.entries(settings).map(([key,s])=>[key,s.value])));
 function configure(overrides={}){
  const config={...defaults};
  for(const [key,s] of Object.entries(settings)){
   if(!Object.hasOwn(overrides,key))continue;
   const v=overrides[key];
   if(!Number.isFinite(v)||v<s.min||v>s.max||s.integer&&!Number.isInteger(v))throw Error('Invalid setting: '+s.label);
   config[key]=v;
  }
  return config;
 }
 return {settings,defaults,configure};
}
