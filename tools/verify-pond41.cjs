'use strict';
const assert=require('node:assert/strict'), THREE=require('../three.min.js');require('../pond41.js');
const P=globalThis.SunlitPond,kit=P.kit(THREE),g=new THREE.Group();
kit.makePond(g);g.updateMatrixWorld(true);
const box=new THREE.Box3().setFromObject(g),size=box.getSize(new THREE.Vector3());
assert(size.x>1.8&&size.x<2.1&&size.z>1.7&&size.z<2.1&&size.y>.3&&size.y<.8);
let count=0;g.traverse(m=>{if(m.isMesh){count++;assert(m.geometry.attributes.position.array.every(Number.isFinite));assert(m.matrixWorld.elements.every(Number.isFinite))}});assert(count>85);console.log('Pond geometry',count,'meshes, bounds',size.toArray().map(n=>n.toFixed(2)).join(' × '));
for(const [kind,s] of Object.entries(P.SPEC)){
 const a=kit.makeFish(kind),b=kit.makeFish(kind);a.root.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(a.root).getSize(new THREE.Vector3());
 assert(bounds.x>.035&&bounds.y>.05&&bounds.z>.18);
 let mesh=[];a.root.traverse(m=>{if(m.isMesh)mesh.push(m)});let list=[];b.root.traverse(m=>{if(m.isMesh)list.push(m)});assert(mesh.every((m,i)=>m.geometry===list[i].geometry&&m.material===list[i].material));
 assert(a.tail&&a.fins.length===2);assert(new Set(mesh[0].geometry.attributes.color.array).size>30);
 let max=0;for(let i=0;i<2000;i++){const p=kit.swimPose('f-'+kind,2,5,i*.11);assert(Object.values(p).every(Number.isFinite));max=Math.max(max,Math.hypot(p.x,p.z))}
 assert(max<.70,kind+' out of pond: '+max);console.log(kind,mesh.length,'mesh parts, visible size:',bounds.toArray().map(n=>n.toFixed(2)).join(' × '),'max travel',max.toFixed(2));
}
const pond={id:P.ID,uid:'o-pond',x:0,z:0,l:0,r:0},pond2={...pond,uid:'o-pond2',x:3,z:-2};
assert.deepEqual(P.normalize(pond),[]);for(const k of Object.keys(P.SPEC))assert(P.adopt(pond,k));
let before=JSON.parse(JSON.stringify(pond));const a=pond.fish[0];assert.equal(a.hunger,80);P.nextDay([pond]);assert.equal(pond.fish[0].hunger,70);
const fed=P.feed(pond,a.uid);assert.equal(fed.hunger,100);assert.equal(fed.bond,2);
assert.equal(P.release(pond,a.uid).uid,a.uid);assert.equal(pond.fish.length,4);
const restored=JSON.parse(JSON.stringify(before));assert.equal(P.normalize(restored).length,5);
for(let i=0;i<20;i++)P.adopt(pond2,'koi');assert.equal(pond2.fish.length,P.MAX_FISH);
const items=new Map([[P.ID,{slot:'pond'}],['wall',{slot:'wall'}],['floor',{slot:'floor'}],['soil',{slot:'soil'}],['rose',{slot:'decor'}]]);
assert.equal(P.placementError([],pond,items),'');assert(P.placementError([],{...pond,l:1},items));assert(P.placementError([],{...pond,z:7},items,{isLake:true,shore:7.8}));assert(P.placementError([],{...pond,x:7},items));
const floor={id:'floor',uid:'o-floor',x:1,z:0,l:0,r:0};assert(P.placementError([floor],pond,items));assert(P.placementError([pond],floor,items));
assert.equal(P.placementError([{...floor,x:2}],pond,items),'');assert.equal(P.placementError([pond],{...floor,l:1},items),'');
assert.equal(P.placementError([pond],{...pond,x:3},items,{ignoreUid:pond.uid}),'');
const scene=new THREE.Scene(),state={objects:[restored,pond2]},rt=kit.createRuntime({scene,getState:()=>state,doc:null});
const models=new Map();let model=new THREE.Group();model.position.set(1,.6,3);model.rotation.y=Math.PI/2;models.set(restored.uid,model);
rt.sync(state.objects,models,'a');assert(rt.hasActive());rt.animate(1000);let q=rt.state();assert.equal(q[0].x,1);assert.equal(q[0].z,3);assert.equal(q[0].fish.length,5);
const pos=q[0].fish[0];rt.animate(2000);q=rt.state();assert(Math.hypot(q[0].fish[0].x-pos.x,q[0].fish[0].z-pos.z)>.02);
model.position.set(-2,.6,1);rt.sync(state.objects,models,'a');assert.equal(rt.state()[0].x,-2);assert.equal(rt.state()[0].fish[0].uid,before.fish[0].uid);
state.objects=[pond2];rt.sync(state.objects,models,'a');assert.equal(rt.state().length,1);state.objects=[restored];rt.sync(state.objects,models,'a');assert.equal(rt.state()[0].fish.length,5);
state.objects=[];rt.sync(state.objects,models,'b');assert(!rt.hasActive());assert.equal(rt.state().length,0);
console.log('PASS five species, motion bounds, independent ponds, save/restore, feeding/release, capacity, ground occupancy, relocation + reset.');
