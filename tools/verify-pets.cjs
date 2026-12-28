'use strict';
const assert=require('node:assert/strict'),THREE=require('../three.min.js');
require('../pets.js');const {SPEC,kit,route,planInteraction}=globalThis.SunlitPets;
const animals=kit(THREE);
for(const key of Object.keys(SPEC)){
 const p=animals.make(key);
 p.root.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(p.root),size=box.getSize(new THREE.Vector3());
 let pieces=0;p.root.traverse(m=>{if(m.isMesh){pieces++;assert(m.geometry.attributes.position.array.every(Number.isFinite));assert(m.matrixWorld.elements.every(Number.isFinite));}});
 assert(pieces>=20,key+' too few detail pieces');assert(size.x>.25&&size.y>.35&&size.z>.35,key+' collapsed bounds');
 assert(p.legs.length>0&&p.head&&p.tail,key+' lacks articulations');
 for(let i=0;i<30;i++){animals.animate(p,i*.1,'idle',0,true);for(let type of ['feed','wand','ball','brush','scratch','social'])animals.animate(p,i*.1,type,i/30,false);p.root.updateMatrixWorld(true);assert(p.root.matrixWorld.elements.every(Number.isFinite))}
 console.log(key,pieces+' mesh details',size.toArray().map(n=>n.toFixed(2)).join(' × '),'walk/feed/play articulations OK');
}
for(const action of ['move','feed','wand','ball','brush','scratch']){
 for(const food of action==='feed'?['pet','veg','hay','grain','bamboo']:['pet']){
  const p=animals.prop(action,food);let n=0;p.root.traverse(m=>{if(m.isMesh)n++});assert(n>=2);
  animals.animateProp(p,1,.5,false);p.root.updateMatrixWorld(true);assert(p.root.matrixWorld.elements.every(Number.isFinite));
  console.log(action,food,n+' mesh props');
 }
}
// V4.0 continuous geometry, reusable materials, and ground-contact gait.
const vector=new THREE.Vector3();
function meshList(rig){const list=[];rig.root.traverse(o=>{if(o.isMesh)list.push(o)});return list}
for(const kind of Object.keys(SPEC)){
 const p=animals.make(kind),q=animals.make(kind),pm=meshList(p),qm=meshList(q);
 assert.equal(pm.length,qm.length);
 assert(pm.every((m,i)=>m.geometry===qm[i].geometry&&m.material===qm[i].material),kind+' cache must share between adopted pets');
 assert(pm.every(m=>!m.userData.uniqueGeo),kind+' cached geometry must survive deleting an adopted sibling');
 const triangles=pm.reduce((n,m)=>n+(m.geometry.index?.count||m.geometry.attributes.position.count)/3,0);
 assert(triangles<11000,kind+' software-render triangle budget');
 let highest=0;
 for(let i=0;i<80;i++){
  animals.animate(p,i*.051,'idle',0,true);p.root.updateMatrixWorld(true);
  for(const l of p.legs){
   const lift=l.ankle.getWorldPosition(vector).y-l.sole;
   assert(lift>=-.012&&lift<=.118,kind+' foot slipped under or floated above the grass');
   highest=Math.max(highest,lift);
  }
 }
 assert(highest>.035,kind+' no actual swing step');
 animals.animate(p,.51,'feed',.5,false);p.root.updateMatrixWorld(true);
 assert(new THREE.Box3().setFromObject(p.head).min.y>-.06,kind+' lowered face buried underground');
 const current=p.head.rotation.x;animals.animate(p,.51,'feed',1,false);assert(Math.abs(p.head.rotation.x)<current*.5,kind+' must stand back up after feeding');
 console.log(kind,triangles+' shared triangles; grounded gait + feeding posture OK');
}
// Exercise browser-like procedural image generation without installing canvas or a browser.
globalThis.document={createElement(type){
 assert.equal(type,'canvas');let canvas={width:0,height:0};
 canvas.getContext=()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(img){canvas.pixels=img.data}});
 return canvas;
}};
try{
 const textured=kit(THREE),seen=new Set();
 for(const kind of Object.keys(SPEC)){
  const p=textured.make(kind),q=textured.make(kind),pm=meshList(p),qm=meshList(q),maps=pm.filter(x=>x.material.map);
  assert(maps.length>=1,kind+' expected coat texture');
  maps.forEach(m=>{
   let tex=m.material.map;assert(tex.isCanvasTexture);assert.equal(tex.image.width,128);assert.equal(tex.image.height,128);assert.equal(tex.image.pixels.length,65536);
   assert(new Set(tex.image.pixels).size>20,kind+' coat must contain real fine color variations');seen.add(tex)
  });
  assert(pm.every((m,i)=>m.material===qm[i].material),kind+' multiple animals must share texture/material cache');
 }
 assert(seen.size>=8);
 console.log(seen.size+' procedural coats shared; no external assets');
}finally{delete globalThis.document}
const bowl=animals.prop('feed','veg'),before=bowl.extras.pieces.filter(x=>x.visible).length;
animals.animateProp(bowl,1,.82,false);assert(bowl.extras.pieces.filter(x=>x.visible).length<before);
const horse=animals.make('horse'),brush=animals.prop('brush');horse.root.position.set(0,.015,-1);brush.root.position.set(0,.015,0);
animals.animateProp(brush,1,.5,false,horse);assert(brush.extras.brush.position.y>1);
animals.animateProp(brush,2,1,false,horse);assert(Math.abs(brush.extras.brush.position.y)<.001);
console.log('3D food removal, horse flank brushing, cache safety OK');
const allowed=(x,z)=>!(x>-.26&&x<.26&&z>=-2&&z<=2);
const path=route({x:-2,z:0},{x:2,z:0},allowed);
assert(path&&path.length>8,'routing must detour around wall');
assert(path.every(p=>allowed(p.x,p.z)));
assert.deepEqual(path.at(-1),{x:2,z:0});
assert.equal(route({x:-1,z:0},{x:0,z:0},allowed),null);
assert.equal(route({x:-1,z:0},{x:1,z:0},(x,z)=>x<0||x>0),null);
assert.equal(route({x:0,z:0},{x:8,z:0},()=>true),null);
// 4.1 flexible click: exact pet path no longer requires a whole tile at the toy.
const blocked=(x,z)=>!(Math.abs(x-.5)<.51&&Math.abs(z)<.48);
const clear=(x,z)=>blocked(x,z)&&Math.hypot(x-1.5,z)<100;
let p=planInteraction({x:-2,z:0},{x:.5,z:0},'cat','wand',blocked,clear,blocked);
assert(p&&p.adjusted,'blocked click must move toy to nearby reachable point');
assert(p.path.every(o=>blocked(o.x,o.z)));assert(blocked(p.prop.x,p.prop.z));
assert(Math.hypot(p.prop.x-.5,p.prop.z)<=1);
p=planInteraction({x:0,z:0},{x:7,z:7},'panda','move',()=>true);
assert.equal(p.goal.x,7);assert.equal(p.goal.z,7);
p=planInteraction({x:0,z:0},{x:3,z:1,distance:1.04},'panda','social',()=>true,(x,z)=>Math.hypot(x-3,z-1)>.85);
assert(p&&Math.hypot(p.goal.x-3,p.goal.z-1)>.85&&Math.hypot(p.goal.x-3,p.goal.z-1)<1.5);
p=planInteraction({x:0,z:0},{x:6,z:0},'cat','feed',(x,z)=>x<2);
assert(p&&p.goal.x<2&&p.prop.x<2,'tool in unreachable room reroutes on original side');
const panda=animals.make('panda'),capy=animals.make('capybara');
assert(panda.eyes.length===2&&capy.eyes.length===2);
animals.animate(panda,.4,'social',.5,false);assert(panda.body.position.y<.2);
console.log('PASS 10 animals, articulated motions, bamboo feeding, social play, forgiving target planner and 7-cell route bounds');
