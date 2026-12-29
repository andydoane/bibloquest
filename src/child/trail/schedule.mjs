// Draw a shuffled bag of eligible activities; never repeat at a bag boundary.
export function trailSchedule(ids,random=Math.random,days=6){
 if(!ids.length||new Set(ids).size!==ids.length)throw Error('Trail registry needs distinct games');
 const result=[];
 while(result.length<days){
  const bag=[...ids];
  for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
  if(bag.length>1&&bag[0]===result.at(-1))[bag[0],bag[1]]=[bag[1],bag[0]];
  result.push(...bag);
 }
 return result.slice(0,days);
}
