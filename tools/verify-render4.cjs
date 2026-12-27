// Test the actual CPU rasterizer with a miniature Three.js scene.
const assert=require('node:assert/strict'),THREE=require('../three.min.js');
let output;
class FakeCanvas{
 constructor(){this.width=1;this.height=1;this.context={createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:(frame)=>{this.frame={width:frame.width,height:frame.height,data:new Uint8ClampedArray(frame.data)}},clearRect(){},drawImage:(src)=>{output=src.frame}}}
 getContext(){return this.context}
}
global.document={createElement:()=>new FakeCanvas()};require('../render4.js');
const canvas=new FakeCanvas(),r=global.SunlitRender4.software(canvas,THREE);
r.setSize(384,320);
const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-4.2,4.2,3.5,-3.5,.1,60);camera.position.set(5,7,7);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.position.set(-5,7,4);scene.add(sun);
const ground=new THREE.Mesh(new THREE.BoxGeometry(7,.08,7),new THREE.MeshStandardMaterial({color:0xb8d7a2}));ground.receiveShadow=true;ground.position.y=-.05;scene.add(ground);
const block=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.8,1.3),new THREE.MeshStandardMaterial({color:0xe9baa1}));block.castShadow=true;block.receiveShadow=true;block.position.y=.9;scene.add(block);
r.shadowQuality=false;r.render(scene,camera);const noShadow=new Uint8ClampedArray(output.data);
r.shadowQuality=true;r.invalidateShadows();r.render(scene,camera);const shadowed=new Uint8ClampedArray(output.data);
let changed=0,dark=0;for(let i=0;i<shadowed.length;i+=4){if(noShadow[i+3]===255&&shadowed[i+3]===255&&shadowed[i]+8<noShadow[i]){dark++;changed+=noShadow[i]-shadowed[i]}}
assert.ok(dark>200,'cast shadow must affect a physical ground region');assert.ok(changed/dark>14);
r.weatherMode=2;r.invalidateShadows();r.render(scene,camera);const night=output.data;let sum=0,ns=0;for(let i=0;i<night.length;i+=4)if(night[i+3]===255){sum+=night[i]+night[i+1]+night[i+2];ns+=shadowed[i]+shadowed[i+1]+shadowed[i+2]}
assert.ok(sum<ns*.75,'night rendering should be darker than day');
console.log('PASS 3D CPU depth/shadow map: '+dark+' substantially darkened pixels, weather lighting is distinct.');
const batch=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0xcee2b0});
for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.24,.5,.4),mat);m.position.set(i*.19,.25,0);m.rotation.y=i*.1;m.castShadow=m.receiveShadow=true;batch.add(m)}
const beforeBox=new THREE.Box3().setFromObject(batch);const removed=global.SunlitRender4.mergeStatic(batch,THREE);const afterBox=new THREE.Box3().setFromObject(batch);assert.equal(removed,7);assert.equal(batch.children.length,1);assert.ok(beforeBox.min.distanceTo(afterBox.min)<1e-5);assert.ok(beforeBox.max.distanceTo(afterBox.max)<1e-5);
const ray=new THREE.Raycaster(new THREE.Vector3(.6,2,0),new THREE.Vector3(0,-1,0));batch.updateMatrixWorld(true);assert.ok(ray.intersectObject(batch,true).length>0);console.log('PASS static mesh batching preserved bounds and raycast selection');
// Simulated WebGL adapter verifies hardware-reflection integration and state
// restoration without claiming GPU shader execution on this headless host.
const glassScene=new THREE.Scene(),water=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.MeshStandardMaterial({color:0x71c6c8}));
water.userData.waterSurface=true;glassScene.add(water);
let target=null,oldColor=new THREE.Color(0x122233),alpha=0,rendered=false;
const fakeRenderer={clippingPlanes:[],shadowMap:{autoUpdate:true},getRenderTarget:()=>target,setRenderTarget:v=>{target=v},getClearAlpha:()=>alpha,getClearColor:c=>c.copy(oldColor),setClearColor:(c,a)=>{oldColor=new THREE.Color(c);alpha=a},clear(){},render(s,c){assert.equal(water.visible,false);assert.ok(target);assert.ok(c.position.y<0);rendered=true}};
const reflection=global.SunlitRender4.webglReflection(fakeRenderer,THREE);reflection.update(glassScene,camera,0,1000);assert.ok(rendered);assert.equal(water.visible,true);assert.equal(target,null);assert.deepEqual(fakeRenderer.clippingPlanes,[]);assert.equal(alpha,0);assert.equal(fakeRenderer.shadowMap.autoUpdate,true);
const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>'};
water.material.onBeforeCompile(shader);assert.match(shader.vertexShader,/vGardenWorld/);assert.match(shader.fragmentShader,/texture2D\(uGardenReflection/);assert.ok(shader.uniforms.uGardenReflectionStrength.value>0);console.log('PASS hardware reflection shader wiring / renderer state restoration (mock, not GPU execution)');
