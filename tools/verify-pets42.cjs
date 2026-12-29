'use strict';
const assert=require('node:assert/strict'),T=require('../three.min.js');
require('../pets.js');
const {SPEC,kit,segment,route,field,planInteraction}=global.SunlitPets,K=kit(T);
const point=new T.Vector3(),world=new T.Vector3();
for(const [kind,s] of Object.entries(SPEC)){
 const rig=K.make(kind);
 for(const pin of ['spring','citrus','blue','bow']){
  const previous=rig.pin;
  K.dress(rig,pin);assert.equal(rig.pin.parent,rig.head);
  if(previous)assert.equal(previous.parent,null);
  for(const action of ['walk','hunt','feed','social','brush',s.toy])for(let f=0;f<=32;f++){
   K.animate(rig,f*.071,action,f/32,action==='walk',s.stride*f/32);rig.root.updateMatrixWorld(true);
   const reach=['hunt','feed'].includes(action)?s.grazing:s.clearance;
   rig.pin.traverse(m=>{
    if(!m.isMesh)return;
    const pos=m.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
     world.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
     assert(world.y<=s.height&&world.y>0&&Math.hypot(world.x,world.z)<=reach+.002,kind+' '+pin+' '+action);
    }
   })
  }
 }
 K.dress(rig,'');assert(!rig.pin);
 let planted=0,under=Infinity,span=0,stretch=0,stand=0;
 for(const action of ['walk','hunt','feed','social','brush',s.toy]){
  for(let f=0;f<=32;f++){
   const walk=action==='walk',dist=s.stride*f/32,t=f*.071;
   K.animate(rig,t,action,f/32,walk,dist);
   rig.root.updateMatrixWorld(true);
   for(const l of rig.legs){
    l.ankle.getWorldPosition(point);const y=point.y-l.sole;
    assert(Math.abs(l.node.rotation.x+l.knee.rotation.x+l.hock.rotation.x+l.ankle.rotation.x+rig.body.rotation.x)<1e-6);
    assert(l.front?l.knee.rotation.x<=0:l.knee.rotation.x>=0);
    if(walk&&y<=1e-6){
     if(l.stand!=null){assert(Math.abs(l.stand-point.z-dist)<1e-5,kind+' sliding foot');planted++}
     l.stand=point.z+dist
    }else l.stand=null;
    stretch=Math.max(stretch,l.upper.scale.y);
   }
   rig.root.traverse(m=>{
    if(!m.isMesh)return;
    const pos=m.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
     world.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
     const r=Math.hypot(world.x,world.z);
     under=Math.min(under,world.y);span=Math.max(span,r);stand=Math.max(stand,world.y);
     assert(r<=(['hunt','feed'].includes(action)?s.grazing:s.clearance)+.002,kind+' collision envelope at '+action+' '+r);
    }
   })
  }
 }
 assert(planted>20&&under>-.003&&stretch<1.225&&stand<=s.height,kind+' '+[planted,under,stretch,stand]);
 console.log(kind,'stance samples',planted,'lowest vertex',under.toFixed(3),'radial reach',span.toFixed(3));
}
const nav=field(T),models=new Map(),items=new Map(),rows=[];
function add(id,slot,x,y,z,w,h,d,angle=0,l=0){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d));m.position.set(x,y,z);m.rotation.y=angle;
 rows.push({uid:id,id,x,z,l,r:angle});models.set(id,m);items.set(id,{slot})
}
add('deck','floor',0,.055,-3,1,.11,1);
add('wall','wall',0,.75,0,3.8,1.5,.07,Math.PI/2);
add('fishPond','pond',3,.11,3,1.98,.25,1.91);
add('ceiling','floor',2,1.60,-3,1,.10,1,0,1);
add('rock','decor',-2,.32,-3,1,.64,1);
nav.rebuild(rows,models,items,5);
const cat=(x,z)=>nav.allows(x,z,SPEC.cat.clearance,SPEC.cat.height);
assert(Math.abs(nav.height(0,-3)-.11)<1e-5);assert(nav.height(.71,-3)<.001);
assert(cat(2,-3));assert(!nav.allows(2,-3,SPEC.horse.clearance,SPEC.horse.height));
assert(!cat(1.48,3)&&!cat(3,3)&&cat(1.1,3)&&!cat(0,4.49)&&!cat(-2,-3));
assert(!segment({x:-2,z:0},{x:2,z:0},cat));
assert(!segment({x:-.22,z:0},{x:.24,z:0},(x,z)=>Math.abs(x)>.04));
const from={x:-3,z:0},to={x:3,z:0},path=route(from,to,cat);assert(path&&path.length>12);
let p=from;for(const q of path){assert(segment(p,q,cat));p=q}
assert.deepEqual(p,to);
assert(!planInteraction(from,to,'dog','feed',cat,()=>false,cat),'never fall back to an occupied endpoint');
const block=(x,z)=>cat(x,z)&&Math.hypot(x+3,z-1.6)>1.43;
const plan=planInteraction(from,{x:-3,z:1.6},'cat','move',block);
assert(plan?.adjusted&&plan.path.every(p=>block(p.x,p.z)));
const offGrid={x:1.69005,z:1.5};
const congested=planInteraction(offGrid,{x:1,z:3},'capybara','feed',
 (x,z)=>Math.hypot(x-offGrid.x,z-offGrid.z)<.22,
 (x,z)=>Math.hypot(x-offGrid.x,z-offGrid.z)<.06,()=>true);
assert(congested);assert.deepEqual(congested.goal,offGrid);assert.deepEqual(congested.path,[]);
console.log('PASS foot plant, joint limits, whole-body envelopes, floor and headroom, obstacles, shoreline, reroute, occupied goals');
