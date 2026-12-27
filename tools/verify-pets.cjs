'use strict';
const assert=require('node:assert/strict'),THREE=require('../three.min.js');
require('../pets.js');const {SPEC,kit,route}=globalThis.SunlitPets;
const animals=kit(THREE);
for(const key of Object.keys(SPEC)){
 const p=animals.make(key);
 p.root.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(p.root),size=box.getSize(new THREE.Vector3());
 let pieces=0;p.root.traverse(m=>{if(m.isMesh){pieces++;assert(m.geometry.attributes.position.array.every(Number.isFinite));assert(m.matrixWorld.elements.every(Number.isFinite));}});
 assert(pieces>=20,key+' too few detail pieces');assert(size.x>.25&&size.y>.35&&size.z>.35,key+' collapsed bounds');
 assert(p.legs.length>0&&p.head&&p.tail,key+' lacks articulations');
 for(let i=0;i<30;i++){animals.animate(p,i*.1,'idle',0,true);for(let type of ['feed','wand','ball','brush','scratch'])animals.animate(p,i*.1,type,i/30,false);p.root.updateMatrixWorld(true);assert(p.root.matrixWorld.elements.every(Number.isFinite))}
 console.log(key,pieces+' mesh details',size.toArray().map(n=>n.toFixed(2)).join(' × '),'walk/feed/play articulations OK');
}
for(const action of ['move','feed','wand','ball','brush','scratch']){
 for(const food of action==='feed'?['pet','veg','hay','grain']:['pet']){
  const p=animals.prop(action,food);let n=0;p.root.traverse(m=>{if(m.isMesh)n++});assert(n>=2);
  animals.animateProp(p,1,.5,false);p.root.updateMatrixWorld(true);assert(p.root.matrixWorld.elements.every(Number.isFinite));
  console.log(action,food,n+' mesh props');
 }
}
const allowed=(x,z)=>!(x>-.26&&x<.26&&z>=-2&&z<=2);
const path=route({x:-2,z:0},{x:2,z:0},allowed);
assert(path&&path.length>8,'routing must detour around wall');
assert(path.every(p=>allowed(p.x,p.z)));
assert.deepEqual(path.at(-1),{x:2,z:0});
assert.equal(route({x:-1,z:0},{x:0,z:0},allowed),null);
assert.equal(route({x:-1,z:0},{x:1,z:0},(x,z)=>x<0||x>0),null);
assert.equal(route({x:0,z:0},{x:8,z:0},()=>true),null);
console.log('PASS 8 animals, articulated motions, all props and obstacle-detour/rejection tests');
