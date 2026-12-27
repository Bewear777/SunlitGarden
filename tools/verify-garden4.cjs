const assert=require('node:assert/strict'),THREE=require('../three.min.js');require('../garden4.js');
const mats=new Map(),geo={box:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(1,9,7),ico:new THREE.IcosahedronGeometry(1,1),cyl:new THREE.CylinderGeometry(1,1,1,12),cone:new THREE.ConeGeometry(1,1,10)};
const group=()=>new THREE.Group(),mesh=(g,geometry,color,x,y,z,sx=1,sy=sx,sz=sx,rotation=0)=>{if(typeof color!=='object'){if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color}));color=mats.get(color)}const m=new THREE.Mesh(geometry,color);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=rotation;g.add(m);return m};
const box=(g,c,x,y,z,w,h,d)=>mesh(g,geo.box,c,x,y,z,w,h,d),sphere=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo.sphere,c,x,y,z,w,h,d),ico=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo.ico,c,x,y,z,w,h,d),cyl=(g,c,x,y,z,r,h)=>mesh(g,geo.cyl,c,x,y,z,r,h,r),cone=(g,c,x,y,z,r,h)=>mesh(g,geo.cone,c,x,y,z,r,h,r);
const limb=(g,c,a,b,r)=>{const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),dir=w.clone().sub(v),m=cyl(g,c,0,0,0,r,dir.length());m.position.copy(v.add(w).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return m};
const seed=s=>{let n=s>>>0;return ()=>((n=(1664525*n+1013904223)>>>0)/4294967296)};
const art=global.SunlitCropArt.create({THREE,mesh,box,sphere,ico,cyl,cone,limb,group,seed});
const tests={carrot:2,tomato:3,wheat:2,cabbage:2,strawberry:3,pumpkin:3,sunflower:3,corn:3};
for(const [id,max] of Object.entries(tests)){
 let last=null;for(let s=0;s<=max;s++){
  const g=group();art.crop(g,id,s,max,s%2===1);g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g);
  assert.ok(!b.isEmpty()&&b.min.toArray().concat(b.max.toArray()).every(Number.isFinite));assert.ok(b.max.y<1.2&&Math.max(Math.abs(b.min.x),Math.abs(b.max.x))<.8);
  let n=0;g.traverse(m=>{if(m.isMesh){assert.ok(m.geometry.attributes.position);n++}});assert.ok(n>8);if(s===0)last=n;if(s===max)assert.ok(n>=last)
 }
 console.log(id,'growth stages verified')
}
const soil=group();art.soil(soil,0x9e6d47);const b=new THREE.Box3().setFromObject(soil);assert.ok(b.max.x<=.5&&b.min.x>=-.5&&b.max.y>.1);
console.log('PASS 8 original botanical crop models, all growth stages and soil geometry');
