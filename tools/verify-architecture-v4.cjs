'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),THREE=require('../three.min.js');
const stub={fillRect(){},strokeRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){},fill(){}};
global.window={GARDEN_MATERIALS:{}};global.document={createElement:()=>({width:256,height:128,getContext:()=>stub})};
for(const name of ['builder.js','decor-pack.js','templates.js'])vm.runInThisContext(fs.readFileSync(require('node:path').join(__dirname,'..',name),'utf8'),{filename:name});
const A=[],group=()=>new THREE.Group(),geo={box:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(1,9,7),ico:new THREE.IcosahedronGeometry(1,1),cyl:new THREE.CylinderGeometry(1,1,1,12),cone:new THREE.ConeGeometry(1,1,10)};
const mats=new Map();function mat(c){if(typeof c==='object')return c;if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c}));return mats.get(c)}
function mesh(g,G,c,x,y,z,sx=1,sy=sx,sz=sx,rot=0){let m=new THREE.Mesh(G,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=rot;g.add(m);return m}
let box=(g,c,x,y,z,w,h,d,r=0)=>mesh(g,geo.box,c,x,y,z,w,h,d,r),sphere=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo.sphere,c,x,y,z,w,h,d),ico=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo.ico,c,x,y,z,w,h,d),cyl=(g,c,x,y,z,r,h)=>mesh(g,geo.cyl,c,x,y,z,r,h,r),cone=(g,c,x,y,z,r,h)=>mesh(g,geo.cone,c,x,y,z,r,h,r);
function limb(g,c,a,b,r){let v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),dir=w.clone().sub(v);let m=cyl(g,c,0,0,0,r,dir.length());m.position.copy(v.add(w).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return m}
const seed=s=>{let n=s>>>0;return ()=>((n=(1664525*n+1013904223)>>>0)/4294967296)};
const glowMat=(c,p=.25)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:p}),glassMat=new THREE.MeshStandardMaterial({color:0x85b3bd,transparent:true,opacity:.30});
const add=(id,name,cat,icon,col,slot,make,desc,paint)=>A.push({id,name,cat,icon,col,slot,make,desc,paint}),H={THREE,group,box,sphere,ico,cyl,cone,limb,mesh,seed,C:{},glowMat,glassMat,add,invalidate(){}};
const builder=window.SunlitBuilder(H);const baseCount=A.length,pack=window.SunlitDecorPack({...H,builder});

const all=new Map(A.map(a=>[a.id,a]));
const build=(id,c=all.get(id).col)=>{const g=group();all.get(id).make(g,c,{stage:0,watered:false});g.updateMatrixWorld(true);return g};
function hits(g,mat,x,y){
 const ray=new THREE.Raycaster(new THREE.Vector3(x,y,2),new THREE.Vector3(0,0,-1),0,4);
 return ray.intersectObject(g,true).filter(o=>o.object.material===mat);
}
// Arched and round openings must remain genuine empty masonry cutouts. Wall
// paint only changes that masonry material; it must not remove the hole.
let c=0xefdbc2,plaster=builder.material('plaster',c),brick=builder.material('brick',c);
const round=build('dRoundWindow',c),arch=build('dArchWindow',c),door=build('bArchDoor',c);
assert.equal(hits(round,plaster,0,.97).length,0,'round open center');
assert(hits(round,plaster,.22,1.18).length,'round outer top corner filled');
assert(hits(round,plaster,0,.57).length,'round bottom wall');
assert.equal(hits(arch,plaster,0,1.22).length,0,'arch center open');
assert(hits(arch,plaster,.29,1.28).length,'arch top corners filled');
assert.equal(hits(door,brick,0,1.20).length,0,'arched door masonry center open');
assert(hits(door,brick,.31,1.28).length,'arched door top corners filled');
function visibleStats(g){let meshes=0,triangles=0;g.traverseVisible(m=>{if(m.isMesh){meshes++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3}});return {meshes,triangles}}
function geometries(g){const ge=[];g.traverse(o=>{if(o.isMesh)ge.push(o.geometry)});return ge}
function lights(g){const a=[];g.traverse(o=>{if(o.material?.userData?.windowLight)a.push(o)});return a}
for(const id of ['bWindow','bBlueWindow','bShopGlass','bWoodWindow','dArchWindow','dRoundWindow','dBayWindow','dFrenchDoor','dDeepBlueWindow','dLargeBlueWindow','dTinyBlueWindow','dGreenDoor']){
 assert(lights(build(id)).length,id+' is night-light addressable');
}
assert.equal(lights(build('dGlassRoof')).length,0,'glass roof is not a lit facade');
for(const id of ['bRoofL','bRoofR','bSlateL','bSlateR','dHighSlateL','dHighSlateR']){
 const g=build(id),a=visibleStats(g),gs=geometries(g),g2=build(id,0xa1b0bd),gs2=geometries(g2);
 let snow=0;g.traverse(o=>{if(o.userData.snowCap){snow++;assert(!o.visible,id+' default snow hidden')}});
 assert(snow>=3,id+' seasonal snow');
 assert(a.meshes<27,id+' efficient roof mesh count');
 assert(gs.some(o=>o.type==='BufferGeometry'&&gs2.includes(o)&&o.attributes.position.count>=90),id+' cached shaped tile geometry');
}
for(const id of ['dCypress','dWillow','dOrange','dBirch','dTopiary']){
 const g=build(id),g2=build(id,0xb3c489),gs=geometries(g),gs2=geometries(g2);
 assert(gs.some(o=>o.type==='BufferGeometry'&&gs2.includes(o)&&o.attributes.position.count>180),id+' batched irregular canopy');
}
for(const id of ['dLavender','dDaisy','dWildflowers','bFlowerbox','dWisteria','dPlanter','dPots']){
 const st=visibleStats(build(id));assert(st.triangles<=10000,id+' compact vegetation mesh');
}
let total={meshes:0,triangles:0}, worst=[];
for(const a of A){const st=visibleStats(build(a.id));total.meshes+=st.meshes;total.triangles+=st.triangles;worst.push([a.id,st.triangles,st.meshes])}
console.log('Visible geometry budget across',A.length,'component factories:',total);
console.log('Largest geometry factories:',worst.sort((a,b)=>b[1]-a[1]).slice(0,12));
for(const key of ['showcaseStreet','showcaseCafe','showcaseGarden','showcaseMarket','showcaseHillside','showcaseOrchard']){
 const w=window.SunlitTemplates(key),st={meshes:0,triangles:0};
 for(const o of w.objects)if(all.has(o.id)){let p=visibleStats(build(o.id,o.c??all.get(o.id).col));st.meshes+=p.meshes;st.triangles+=p.triangles}
 console.log(key,'modular factories only',st);
}
console.log('PASS: shaped openings, window light tags, efficient roof geometry reuse, seasonal snow and cached botanical mesh');
