'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),THREE=require('../three.min.js');
const stub={fillRect(){},strokeRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){},fill(){}};
global.window={GARDEN_MATERIALS:{}};global.document={createElement:()=>({width:256,height:128,getContext:()=>stub})};
for(const name of ['shop41.js'])vm.runInThisContext(fs.readFileSync(require('node:path').join(__dirname,'..',name),'utf8'),{filename:name});
const A=[],group=()=>new THREE.Group(),geo={box:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(1,9,7),ico:new THREE.IcosahedronGeometry(1,1),cyl:new THREE.CylinderGeometry(1,1,1,12),cone:new THREE.ConeGeometry(1,1,10)};
const mats=new Map();function mat(c){if(typeof c==='object')return c;if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c}));return mats.get(c)}
function mesh(g,G,c,x,y,z,sx=1,sy=sx,sz=sx,rot=0){let m=new THREE.Mesh(G,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=rot;g.add(m);return m}
let box=(g,c,x,y,z,w,h,d,r=0)=>mesh(g,geo.box,c,x,y,z,w,h,d,r),sphere=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo.sphere,c,x,y,z,w,h,d),ico=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo.ico,c,x,y,z,w,h,d),cyl=(g,c,x,y,z,r,h)=>mesh(g,geo.cyl,c,x,y,z,r,h,r),cone=(g,c,x,y,z,r,h)=>mesh(g,geo.cone,c,x,y,z,r,h,r);
function limb(g,c,a,b,r){let v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),dir=w.clone().sub(v);let m=cyl(g,c,0,0,0,r,dir.length());m.position.copy(v.add(w).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return m}
const seed=s=>{let n=s>>>0;return ()=>((n=(1664525*n+1013904223)>>>0)/4294967296)};
const glowMat=(c,p=.25)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:p}),glassMat=new THREE.MeshStandardMaterial({color:0x85b3bd,transparent:true,opacity:.30});
const add=(id,name,cat,icon,col,slot,make,desc,paint)=>A.push({id,name,cat,icon,col,slot,make,desc,paint}),H={THREE,group,box,sphere,ico,cyl,cone,limb,mesh,seed,C:{},glowMat,glassMat,add,invalidate(){}};

const shop=window.SunlitFlowerShop;
assert.equal(shop.register(H),14);
assert.equal(A.length,14);
assert.equal(new Set(A.map(x=>x.id)).size,A.length);
let total=0;
for(const item of A){const g=group();item.make(g,item.col,{});g.updateMatrixWorld(true);let n=0,tri=0;g.traverse(m=>{if(!m.isMesh)return;n++;const p=m.geometry?.attributes.position;assert(p&&p.array.every(Number.isFinite),item.id);assert(m.matrixWorld.elements.every(Number.isFinite),item.id);tri+=(m.geometry.index?.count||p.count)/3;});assert(n>=10,item.id);const bb=new THREE.Box3().setFromObject(g),s=bb.getSize(new THREE.Vector3());assert(s.toArray().every(Number.isFinite),item.id+' bbox');total+=tri;console.log(item.id,n,Math.round(tri)+' triangles',s.toArray().map(n=>n.toFixed(2)).join(' × '));}
assert(shop.recipes.every(r=>Object.values(r.cost).every(n=>Number.isInteger(n)&&n%3===0)), 'crop costs align to three per harvest');
const world={objects:[],inventory:{wheat:9,carrot:6,sunflower:3}};
shop.normalize(world); assert.deepEqual(world.shopUnlocks,[]);
assert(shop.quote(world,'flPavilion').ok);
const previous=JSON.stringify(world);
assert(shop.exchange(world,'flPavilion'));assert(shop.unlocked(world,'flPavilion'));assert.deepEqual(world.inventory,{wheat:0,carrot:0,sunflower:0});
assert(!shop.exchange(world,'flPavilion'));assert(!shop.exchange(world,'flEiffel'));assert.deepEqual(shop.quote(world,'flEiffel').missing,{corn:9,tomato:6,sunflower:3});
const save=JSON.parse(JSON.stringify(world));shop.normalize(save);assert(shop.unlocked(save,'flPavilion'));assert(!shop.unlocked({shopUnlocks:[]},'flPavilion'));
const undo=JSON.parse(previous);assert(!shop.unlocked(undo,'flPavilion'));assert.equal(undo.inventory.wheat,9);
assert(shop.unlocked(world,'bFoundation'));assert(!shop.exchange(world,'constructor'));assert(!shop.exchange({},'flEiffel'));
const invalid={shopUnlocks:['flPavilion','flPavilion','foobar']};shop.normalize(invalid);assert.deepEqual(invalid.shopUnlocks,['flPavilion']);
console.log('PASS',A.length,'original geometry factories,',Math.round(total),'triangles total; barter costs, insufficient inventory, duplicate protection, save/restore, per-plot isolation and basic catalog');
