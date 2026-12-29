// All Trail Jump tuning. Distances are fractions of field height unless noted.
export const JUMP_CONFIG=Object.freeze({
 goalMs:30000, scrollPerSecond:.58, playerY:.66,
 shoeHeight:.104, shoeSpacing:.18, stepMs:220, stepLift:1.15,
 jumpMs:700, jumpLift:1.4, pitHeight:.25, pitWidth:1.08, // width is fraction of field width
 collisionInset:.035, contactHalfHeight:.012,
 pitMinMs:2500,pitMaxMs:4500,openingSafeMs:3000,
 fallMs:350,fallScale:.05,respawnDelayMs:400,blinkMs:1000,blinkIntervalMs:150,recoverySafeMs:1500,
 landingBursts:2,overlayMs:2500,saveIntervalMs:500,
 scenerySpacing:.11,borderTileHeight:1.994,maxStepMs:8,maxFrameMs:100,
 shoe:'shoe-1',pits:Object.freeze(['pit-1','pit-2','pit-3'])
});
// Developer tuning must remain physically playable. Also used by pure tests.
export function jumpConfig(overrides={}){
 const c={...JUMP_CONFIG,...overrides};
 for(const k of Object.keys(JUMP_CONFIG)){
  if(typeof JUMP_CONFIG[k]==='number'&&(!Number.isFinite(c[k])||c[k]<=0))throw Error('Invalid Trail Jump setting: '+k);
 }
 if(!Number.isInteger(c.goalMs)||c.goalMs<1||c.pits.length<1||c.collisionInset*2>=c.pitHeight||c.pitMinMs>c.pitMaxMs||
    c.scrollPerSecond*c.jumpMs/1000<=c.pitHeight-2*c.collisionInset+2*c.contactHalfHeight||
    c.pitMinMs<=c.jumpMs+(c.pitHeight+2*c.contactHalfHeight)/c.scrollPerSecond*1000)
  throw Error('Trail Jump needs enough jump distance and pit spacing.');
 return c;
}
