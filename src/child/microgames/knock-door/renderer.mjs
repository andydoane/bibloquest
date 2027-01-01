// Loaded only by the door microgame. The import map resolves the unmodified vendor modules.
import * as THREE from 'three';
import {GLTFLoader} from '../../../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {assets} from '../../ui-shell.mjs';
export async function loadDoorRenderer({signal,onLost}){
 let gltf,renderer,disposed=false,canvas,scene,models=new Map();
 const disposeModel=()=>{
  const geometries=new Set(),materials=new Set(),textures=new Set();
  gltf?.scene.traverse(n=>{if(n.geometry)geometries.add(n.geometry);for(const m of Array.isArray(n.material)?n.material:n.material?[n.material]:[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v)}});
  for(const t of textures)t.dispose();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();
 };
 function lost(e){e.preventDefault();onLost?.()}
 function destroy(){if(disposed)return;disposed=true;canvas?.removeEventListener('webglcontextlost',lost);for(const model of models.values()){model.mixer.stopAllAction();model.mixer.uncacheRoot(model.inner)}models.clear();scene?.clear();disposeModel();if(renderer){renderer.dispose();renderer.forceContextLoss()}canvas?.remove()}
 try{
  const response=await fetch(assets+'challenge-microgames/door_opening.glb',{signal});
  if(!response.ok)throw Error('Door artwork unavailable');
  const buffer=await response.arrayBuffer();
  if(signal.aborted)throw Error('Door load canceled');
  gltf=await new GLTFLoader().parseAsync(buffer,assets+'challenge-microgames/');
  if(signal.aborted)throw Error('Door load canceled');
  const clip=gltf.animations.find(a=>a.name==='DoorOpen');
  if(!clip||!(clip.duration>0))throw Error('DoorOpen animation missing');
  // Measure the closed frame at clip time zero, not an arbitrary exported pose.
  const probe=new THREE.AnimationMixer(gltf.scene),probeAction=probe.clipAction(clip);
  probeAction.play();probe.update(0);gltf.scene.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(gltf.scene),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  probe.stopAllAction();probe.uncacheRoot(gltf.scene);
  if(!(size.x>0&&size.y>0&&Number.isFinite(size.x/size.y)))throw Error('Door bounds invalid');
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  canvas=renderer.domElement;canvas.className='door-canvas';canvas.setAttribute('aria-hidden','true');
  canvas.addEventListener('webglcontextlost',lost);renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(2,globalThis.devicePixelRatio||1));
  scene=new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff,0xcac0b0,2.0));
  const light=new THREE.DirectionalLight(0xffffff,1.6);light.position.set(-200,300,500);scene.add(light);
  const camera=new THREE.OrthographicCamera(0,1,0,-1,.1,40000);camera.position.set(0,0,10000);
  function ensure(id){
   if(models.has(id))return models.get(id);
   const group=new THREE.Group(),inner=gltf.scene.clone(true);inner.position.sub(center);group.add(inner);scene.add(group);
   const mixer=new THREE.AnimationMixer(inner),action=mixer.clipAction(clip);
   action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;
   const model={group,inner,mixer,action,rect:null};models.set(id,model);pose(id,0);return model;
  }
  function pose(id,time){
   const m=models.get(id);if(!m)return;
   m.action.reset().play();m.mixer.setTime(Math.max(0,Math.min(clip.duration,time)));
  }
  function transform(id,{scale=1,x=0,angle=0}={}){
   const m=models.get(id);if(!m?.rect)return;
   const r=m.rect;m.group.position.set(r.x+r.w/2+x*r.w,-r.y-r.h/2,0);
   m.group.scale.setScalar(r.h/size.y*scale);m.group.rotation.z=angle;
  }
  function layout(w,h,items){
   renderer.setSize(w,h,false);camera.right=w;camera.bottom=-h;camera.updateProjectionMatrix();
   const ids=new Set(items.map(x=>x.o.id));for(const [id,m] of models){m.group.visible=ids.has(id)}
   for(const {o,door} of items){const m=ensure(o.id);m.group.visible=true;m.rect=door;transform(o.id)}
  }
  return {canvas,aspect:size.x/size.y,duration:clip.duration,layout,pose,transform,render(){if(!disposed)renderer.render(scene,camera)},destroy};
 }catch(error){destroy();throw error}
}
