// Structural/invariant integration tests for V4 environment. No network/WebGL.
const assert=require('node:assert/strict');
const THREE=require('../three.min.js');
function fakeCanvas(){
 const context={
   createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(){},
   fillRect(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){},fill(){}
 };
 return {width:1,height:1,style:{},getContext(){return context}};
}
const weatherFX=fakeCanvas();
global.document={getElementById(){return weatherFX},createElement(){return fakeCanvas()}};
global.window={};
require('../environment.js');
const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-12,12,10,-10,.1,120),root=new THREE.Group(),skyRoot=new THREE.Group(),buildRoot=new THREE.Group();
scene.add(root,skyRoot,buildRoot);camera.position.set(8,10,36);camera.lookAt(0,2,0);camera.updateMatrixWorld();
const geo={box:new THREE.BoxGeometry(),sphere:new THREE.SphereGeometry(1,9,7),ico:new THREE.IcosahedronGeometry(1,1),cyl:new THREE.CylinderGeometry(1,1,1,12)};
function mesh(g,geo,mat,x,y,z,sx=1,sy=sx,sz=sx,rot=0){const o=new THREE.Mesh(geo,mat);g.add(o);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=rot;o.castShadow=o.receiveShadow=true;return o;}
const H={THREE,mesh,box:(g,m,x,y,z,w,h,d,r=0)=>mesh(g,geo.box,m,x,y,z,w,h,d,r),sphere:(g,m,x,y,z,w,h,d)=>mesh(g,geo.sphere,m,x,y,z,w,h,d),ico:(g,m,x,y,z,w,h,d)=>mesh(g,geo.ico,m,x,y,z,w,h,d),cyl:(g,m,x,y,z,r,h)=>mesh(g,geo.cyl,m,x,y,z,r,h,r),
 group:()=>new THREE.Group(),seed:s=>()=>((s=(1664525*s+1013904223)>>>0)/4294967296),
 root,skyRoot,scene,camera,buildRoot,soft:true,viewport:{clientWidth:980,clientHeight:700,style:{},classList:{toggle(){}}},
 limb(g,c,a,b,r){let v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),d=w.clone().sub(v),o=H.cyl(g,c,0,0,0,r,d.length());o.position.copy(v.add(w).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
};
const env=window.SunlitEnvironment(H);
const archMat=new THREE.MeshStandardMaterial({color:0xffe8b9,roughness:.82});archMat.userData.architectural=true;
const arch=mesh(buildRoot,geo.box,archMat,0,.5,0);
for(let key of ['builderLake','fineLake','harbor','meadow','coast','autumn','alpine']){
 for(let container of [root,skyRoot]){container.traverse(o=>{if(o.userData.ownGeometry)o.geometry.dispose()});container.clear();}
 env.reset();let start=Date.now();
 if(key==='builderLake')env.scenery(4.05,'lake');
 else if(key==='fineLake')env.scenery(8.1,'tea');
 else {env.distant(key);if(key!=='harbor')env.landscape(key);}
 let triangles=0,meshes=0,tex=0,owned=0,clouds=0,invalid=0;
 scene.updateMatrixWorld(true);
 for(let container of [root,skyRoot])container.traverse(o=>{
   if(!o.isMesh)return;meshes++;if(o.material.map)tex++;if(o.userData.environmentOwned)owned++;if(container===skyRoot)clouds++;
   let p=o.geometry.getAttribute('position');triangles+=(o.geometry.index?.count||p.count)/3;
   if(!p.array.every(Number.isFinite)||!o.matrixWorld.elements.every(Number.isFinite))invalid++;
 });
 assert(meshes>(key==='harbor'?35:90)&&triangles>8000, key+' insufficient terrain detail: '+meshes+' / '+triangles);
 assert.equal(invalid,0,key+' invalid coordinates');
 assert.equal(meshes,owned,key+' missing environment tag');
 assert(triangles<110000,key+' triangles '+triangles);
 assert(clouds>=7,key+' insufficient clouds');
 // Seasons and weather may update appearance but never user placement.
 for(let s=0;s<4;s++){env.setSeason(s);for(let w=0;w<6;w++){env.setWeather(w);env.animate(Date.now()+s*1000+w*200);assert.equal(arch.position.y,.5);assert.equal(arch.material.roughness,w===3?.46:.82);}}
 env.setWeather(0);assert.equal(arch.material.color.getHex(),0xffe8b9);
 console.log(key,JSON.stringify({meshes,triangles,textureMapped:tex,clouds,buildMs:Date.now()-start}));
}
console.log('All environment themes, seasons, weather cycles and reset invariants pass.');
