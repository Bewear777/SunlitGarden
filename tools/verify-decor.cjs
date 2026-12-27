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
const all=new Map(A.map(a=>[a.id,a]));assert.equal(all.size,A.length,'duplicate IDs');
for(const a of A){const g=group();a.make(g,a.col,{stage:0,watered:false});g.updateMatrixWorld(true);let count=0;g.traverse(o=>{if(o.isMesh){count++;assert(o.geometry?.attributes.position?.count,a.id+' geometry');assert(o.matrixWorld.elements.every(Number.isFinite),a.id+' nonfinite transform');assert(o.geometry.attributes.position.array.every(Number.isFinite),a.id+' nonfinite geometry')}});assert(count>0,a.id+' empty')}
const game=fs.readFileSync(require('node:path').join(__dirname,'../game.js'),'utf8');
const oldIDs=new Set([...game.matchAll(/add\('([^']+)'/g)].map(m=>m[1]));
for(const id of ['carrot','tomato','wheat','cabbage','strawberry','pumpkin','sunflower','corn'])oldIDs.add(id);
const exists=id=>all.has(id)||oldIDs.has(id);
for(const [id,k] of Object.entries(pack.kits)){assert(k.entries.every(e=>exists(e[0])),id+' unknown asset');assert(k.entries.length>=5)}
for(const key of ['showcaseStreet','showcaseCafe','showcaseGarden','showcaseMarket','showcaseHillside','showcaseOrchard']){const w=window.SunlitTemplates(key);for(const o of w.objects){assert(exists(o.id),key+' missing '+o.id);assert(o.x>=-7&&o.x<=7&&o.z>=-7&&o.z<=7&&o.l>=0&&o.l<=2);assert(!['fineCafe','mart','bookshop','cottage','coastHouse','barn','chalet'].includes(o.id),key+' prefab');}console.log(key,w.objects.length,'independent rows')}
console.log('PASS',A.length,'modular geometry factories including',A.length-baseCount,'new standalone assets;',Object.keys(pack.kits).length,'editable kits')
