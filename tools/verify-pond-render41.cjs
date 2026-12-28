'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),THREE=require('../three.min.js');let output;
class FakeCanvas{
 constructor(){this.width=1;this.height=1;this.context={createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),putImageData:(frame)=>{this.frame={width:frame.width,height:frame.height,data:new Uint8ClampedArray(frame.data)}},clearRect(){},drawImage:(src)=>{output=src.frame}}}
 getContext(){return this.context}
}
global.document={createElement:()=>new FakeCanvas()};require('../render4.js');require('../pond41.js');
const P=globalThis.SunlitPond,kit=P.kit(THREE),canvas=new FakeCanvas(),r=SunlitRender4.software(canvas,THREE);
r.setSize(520,440);const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1.5,1.5,1.3,-1.3,.1,80);camera.position.set(6,7.5,7);camera.lookAt(0,.1,0);camera.updateMatrixWorld(true);
const sun=new THREE.DirectionalLight(0xfff3e4,2.6);sun.position.set(-5,17,7);sun.castShadow=true;scene.add(sun);
const ground=new THREE.Mesh(new THREE.BoxGeometry(6,.08,6),new THREE.MeshStandardMaterial({color:0x9acf94}));ground.receiveShadow=true;ground.position.y=-.05;scene.add(ground);
const pond=new THREE.Group();kit.makePond(pond);SunlitRender4.mergeStatic(pond,THREE);scene.add(pond);
const row={id:P.ID,uid:'o-pond',x:0,z:0,l:0,r:0},state={objects:[row]},runtime=kit.createRuntime({scene,getState:()=>state,doc:null});
runtime.sync(state.objects,new Map([[row.uid,pond]]),'plot');
runtime.animate(1200);r.render(scene,camera);const empty=output.data.slice();
for(const kind of Object.keys(P.SPEC))P.adopt(row,kind);
runtime.sync(state.objects,new Map([[row.uid,pond]]),'plot');
runtime.animate(1200);r.render(scene,camera);const first=output.data.slice();
runtime.animate(2500);r.render(scene,camera);const second=output.data.slice();
function pixelsDifferent(a,b){let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>30)n++;return n}
let visible=pixelsDifferent(first,empty),movement=pixelsDifferent(second,first);console.log('Visible fish render pixels',visible,'moving pixels',movement);assert(visible>150&&movement>200,'fish must be visible and move in CPU renderer');
if(process.argv[2]){const {width:w,height:h}=output,p=Buffer.alloc(w*h*3);for(let i=0,j=0;i<second.length;i+=4){p[j++]=second[i];p[j++]=second[i+1];p[j++]=second[i+2]}fs.writeFileSync(process.argv[2],Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),p]));}
console.log('PASS actual CPU render with fish and their moving silhouette.');
