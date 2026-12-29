// Exercise the shipped UI handlers and Three.js objects with a tiny, in-memory DOM.
// Run with Node 18+ in a checkout of the game. No browser or network required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const load=n=>fs.readFileSync(require("node:path").join(__dirname,"..",n),'utf8'),html=load('index.html');
const store={},dom={},listeners={};let now=100;
class El{
 constructor(id){
 this.id=id;this.value='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.children=[];this.events={};this.open=false;this.hidden=false;
 this.clientWidth=720;this.clientHeight=435;this.width=400;this.height=360;
 const classes=new Set();this.classList={add:n=>classes.add(n),contains:n=>classes.has(n),toggle:(n,on)=>on?classes.add(n):classes.delete(n),remove:n=>classes.delete(n)};
 }
 get options(){return this.children}
 getContext(t){
 if(t!=='2d')return null;
 const empty=(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h});
 return new Proxy({canvas:this,createImageData:empty,getImageData:(x,y,w,h)=>empty(w,h),putImageData(){},measureText:()=>({width:42}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})
 }
 toDataURL(){return 'data:image/png;base64,QQ=='}
 getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight}}
 setAttribute(k,v){this[k]=String(v)}
 getAttribute(k){return this[k]}
 addEventListener(k,f){(this.events[k]??=[]).push(f)}
 removeEventListener(){}
 setPointerCapture(){}
 replaceWith(){}
 querySelectorAll(){return []}
 querySelector(){return null}
 appendChild(n){this.children.push(n)}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 cloneNode(){return this}
 showModal(){this.open=true}
 close(){this.open=false;for(let f of this.events.close||[])f({target:this})}
 click(){if(!this.disabled){this.onclick?.({target:this});for(let f of this.events.click||[])f({target:this})}}
 scrollIntoView(){}
}
for(const m of html.matchAll(/\bid="([^"]+)"/g))dom[m[1]]=new El(m[1]);
const $=id=>dom[id]||null;
const doc={hidden:false,body:new El(),getElementById:$,createElement:n=>new El(n),createElementNS:(ns,n)=>new El(n),querySelectorAll:()=>[],querySelector:s=>s.startsWith('#')?$(s.slice(1)):null,addEventListener:(k,f)=>listeners[k]=f};
const ctx=vm.createContext({document:doc,console:{log:console.log,warn(){},error(){}},performance:{now:()=>now},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},atob,btoa,Option:class extends El{constructor(name,v){super();this.value=v;this.textContent=name}},Image:El,requestAnimationFrame:()=>{},addEventListener(){},removeEventListener(){},AbortController,URL,Blob,TextDecoder,TextEncoder,setTimeout:()=>{},clearTimeout(){},navigator:{userAgent:'test'},devicePixelRatio:1,matchMedia:()=>({matches:false})});
ctx.window=ctx;
for(const k of ['Date','Uint8ClampedArray','Uint8Array','Uint16Array','Uint32Array','Float32Array','Float64Array','Array','Object','Map','Set','Math','Number','String','JSON'])ctx[k]=global[k];
vm.runInContext("Math=Object.create(Math);let state42=105;Math.random=()=>((state42=(Math.imul(1664525,state42)+1013904223)>>>0)/4294967296)",ctx);

// The hook lives only in this VM. No changes to production code or actual browser storage.
function boot(){
for(let m of html.matchAll(/<script src="([^"?]+)[^"]*"/g)){
 const n=m[1];let code=load(n);if(n==='game.js')code=code.replace('window.SunlitGarden=',"window.qa=src=>eval(src);window.SunlitGarden=");
 vm.runInContext(code,ctx,{filename:n});
}
}
try{
boot();
const G=ctx.SunlitGarden,qa=ctx.qa;
const click=id=>$(id).click(),tick=(frames,dt=81)=>{for(let k=0;k<frames;k++){now+=dt;qa('animatePet('+now+')')}};
const obj=()=>G.getSnapshot().objects;
function lesson(i){click('help');$('lesson-menu').children[i-1].click();click('lesson-try')}
function done(id){assert(JSON.parse(store['sunlit-lessons-v42']).done.includes(id),id+' not done')}
lesson(14);assert(qa("rectMode"));
qa("areaClick({x:-1,z:-2});areaClick({x:1,z:-1})");
done("area");assert.equal(obj().length,6);click('undo');assert.equal(obj().length,0);click('redo');assert.equal(obj().length,6);
qa("selectAsset('bBrick');place(0,-1);editWallArt(state.objects.at(-1).uid)");click('art-apply');
const wall=obj().at(-1);assert(wall.art);
qa("selectAsset('aVault');place(0,-1);selectAsset('aFan');place(0,-1);selectAsset('aDaisy');place(0,-1)");
assert.equal(obj().length,10);
for(let l=1;l<=5;l++){
 click('add-storey');assert($('storey-dialog').open);assert(!$('storey-apply').disabled,$('storey-summary').textContent);
 click('storey-apply');assert.equal(G.controls.level,l);assert.equal(obj().length,10+7*l);
 assert.equal(obj().find(o=>o.id==='aVault').l,l);
 const w=obj().find(o=>o.l===l&&o.id==='bBrick');
 assert.equal(w.art.data,wall.art.data);assert.notEqual(w.uid,wall.uid)
}
assert($('add-storey').disabled);
assert.equal(new Set(obj().map(o=>o.uid)).size,obj().length);
assert.equal(obj().filter(o=>o.id==='aDaisy').length,1);
const tower=JSON.stringify(obj());
click('undo');assert.equal(obj().length,38);click('redo');assert.equal(JSON.stringify(obj()),tower);
qa('setLevel(1)');click('add-storey');assert($('storey-apply').disabled);click('storey-cancel');
assert.equal(JSON.stringify(obj()),tower);
qa("setLevel(5);selectAsset('aPoppy');place(0,-1)");
assert.equal(obj().at(-1).l,5);click('slice-level');qa("setMode('water')");
assert(qa("!models.get(state.objects[0].uid).visible&&models.get(state.objects.at(-1).uid).visible"));
qa("water(0,-1);applyWeather(0);nextDay()");
assert.equal(obj().at(-1).stage,2);
assert.equal(obj().find(o=>o.id==='aDaisy').stage,0);
qa("setMode('harvest');harvest(0,-1)");
assert.equal(obj().at(-1).stage,0);assert.equal(G.getSnapshot().inventory.aPoppy,3);
qa("setLevel(0);water(0,-1);nextDay()");assert.equal(obj().find(o=>o.id==='aDaisy').stage,1);
qa("setMode('view')");
assert(qa("Array.from(models.values()).every(m=>m.visible)"));
assert(qa("state.objects.every(o=>Math.abs(new THREE.Vector3(o.x,o.l*floorHeight,o.z).project(camera).y)<.96)"));
assert(qa("validSave(JSON.parse(localStorage.getItem(SAVE_KEY)))"));
assert(!qa("validSave({version:2,worlds:{builderLake:{objects:[{...state.objects[0],l:6}]}}})"));
console.log('PASS 6-storey UI, roof lift, wall art, conflict guard, history, fit, multi-storey beds');
qa('newPlot()');
lesson(15);assert(qa("place(2,2)"));done("bloom");
qa("selectAsset('aIris');place(1,2);selectAsset('aDaisy');place(0,2);selectAsset('aVault');place(1,2);selectAsset('aPoppy');place(2,2)");
assert.equal(obj().length,4);
qa("applyWeather(3);nextDay();applyWeather(0);farmWaterAll();nextDay();setMode('view');applyWeather(0);atrium.animate(1500,0)");
assert.equal(obj().find(o=>o.id==='aIris').stage,3);
const insects=()=>qa("scene.children.filter(m=>m.name==='flower-visitor'&&m.visible).length");
assert.equal(insects(),3);
qa('applyWeather(2);atrium.animate(3000,2)');assert.equal(insects(),0);
qa("farmHarvestAll()");assert.equal(obj().length,4);assert.equal(G.getSnapshot().harvest,9);
assert(qa("flowerShop.exchange(state,'aCart')"));assert(Object.values(G.getSnapshot().inventory).every(v=>v===0));qa("selectAsset('aCart');place(-1,-1);refresh()");
assert.equal(obj().at(-1).id,'aCart');
qa("setMode('relocate');relocateObject({hit:state.objects[0].uid});relocateObject({x:3,z:2})");assert.equal(obj()[0].x,3);
qa("undo()");assert.equal(obj()[0].x,2);
qa("selectAsset('soil');place(-3,-2);selectAsset('wheat');place(-3,-2);selectAsset('aPoppy')");
assert(!qa("place(-3,-2)"));
qa("selectAsset('soil')");assert(!qa("place(2,2)"));
console.log('PASS three cut-flower cycles, weather, butterflies, barter, transplant, soil exclusion');
lesson(16);click('pet-hunt');assert(G.getPetState().task);assert(qa('!!petCamera'));assert.equal(G.getSnapshot().pet.finds,0);
click('pet-film-stroke');assert(!G.getPetState().task);assert.equal(G.getSnapshot().pet.finds,0);click('pet-film-exit');
for(let d=1;d<=3;d++){
 click('pet-hunt');assert(G.getPetState().task);
 tick(300);
 assert.equal(G.getSnapshot().pet.finds,d);
 assert.equal(G.getSnapshot().inventory[['aPoppy','aIris','aDaisy'][d-1]],3);
 click('pet-film-exit');assert($('pet-hunt').disabled);click('pet-hunt');assert(!G.getPetState().task);
 if(d<3)click('next-day')
}
done('hunt');
$('pet-style').onchange({target:{value:'blue'}});assert(qa("!!petActors.get(state.pet.id).rig.pin"));assert.equal(G.getSnapshot().pet.pin,'blue');
const home=G.getBiome();
qa("adoptPet('panda')");assert(!$('pet-hunt').disabled);click('pet-hunt');tick(300);
assert.equal(G.getSnapshot().pet.finds,1);assert.equal(G.getSnapshot().otherPets[0].finds,3);
qa('switchBiome("showcaseAtrium")');console.log("PASS independent hunts, gear unlock, interruption, persistence");
assert.equal(G.getSnapshot().objects.filter(o=>o.stage>=2).length,4);
assert(qa("state.objects.every(o=>items.has(o.id))"));

assert(qa("validSave(JSON.parse(localStorage.getItem(SAVE_KEY)))"));
qa('switchBiome("'+home+'")');assert.equal(G.getSnapshot().otherPets[0].pin,'blue');
qa("switchBiome('builderLake')");assert(obj().some(o=>o.l===5));
qa("selectAsset('aTile');setLevel(5)");
const before=JSON.stringify(obj()), view=qa('({x:center.x,z:center.z,yaw:azimuth,zoom})');
function touch(event,id,x,y){
 for(const fn of $('world').events['pointer'+event])fn({pointerType:'touch',pointerId:id,clientX:x,clientY:y,button:0})
}
touch('down',1,100,200);touch('down',2,300,200);touch('move',1,110,204);touch('move',2,310,204);
assert(Math.abs(qa('zoom')-view.zoom)<.0001);
assert(Math.hypot(qa('center.x')-view.x,qa('center.z')-view.z)>.01);
touch('move',2,360,204);assert(qa('zoom')>view.zoom);
touch('up',1,110,204);touch('move',2,390,220);touch('up',2,390,220);
assert.equal(qa('azimuth'),view.yaw);assert.equal(JSON.stringify(obj()),before);
qa("setMode('pet')");assert(qa('center.y<3'));
console.log('PASS two-finger pan and zoom with no stray placement or rotation, pet camera height');
}catch(e){console.error(String(e.stack).split('\n').map(l=>l.slice(0,200)).join('\n'));process.exitCode=1}
