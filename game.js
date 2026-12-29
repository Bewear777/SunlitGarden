/* 晴日小筑 · original procedural low-poly models, grid sandbox and local save */
(() => {
'use strict';
const $=id=>document.getElementById(id);
let handbook;
let canvas=$('world');const viewport=$('viewport');
let renderer,soft=false;
try {renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'high-performance'});} catch(e){const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh;renderer=canvasRenderer(canvas);soft=true;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.4)); renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const waterReflection=soft?null:window.SunlitRender4.webglReflection(renderer,THREE);
const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-12,12,10,-10,.1,120);
const ambient=new THREE.HemisphereLight(0xf0f9f6,0xa5b8a2,2.4); scene.add(ambient);
const sun=new THREE.DirectionalLight(0xffe6bd,3.3);sun.position.set(-7,17,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.5,far:45});sun.shadow.normalBias=.025;sun.shadow.bias=-.00012;sun.shadow.radius=2.5;scene.add(sun);
const fill=new THREE.DirectionalLight(0xb2d9e7,.75);fill.position.set(6,5,-12);scene.add(fill);
if(!soft){try{const sky=document.createElement('canvas');sky.width=512;sky.height=256;const sx=sky.getContext('2d'),grad=sx.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#5376ae');grad.addColorStop(.46,'#bed5db');grad.addColorStop(.57,'#ffd59b');grad.addColorStop(.69,'#ad8a94');grad.addColorStop(1,'#54677f');sx.fillStyle=grad;sx.fillRect(0,0,512,256);let gl=sx.createRadialGradient(320,130,1,320,130,45);gl.addColorStop(0,'#ffffff');gl.addColorStop(.2,'#ffe7b9');gl.addColorStop(1,'#ffffff00');sx.fillStyle=gl;sx.fillRect(275,85,90,90);const tex=new THREE.CanvasTexture(sky);tex.colorSpace=THREE.SRGBColorSpace;tex.mapping=THREE.EquirectangularReflectionMapping;const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(tex).texture;tex.dispose();pmrem.dispose();}catch(e){console.warn('Environment reflection unavailable',e)}}

// Software 3D rendering for devices whose browsers disable WebGL. It uses the same
// THREE scene graph, geometry, camera and hit testing; only rasterization changes.
function canvasRenderer(canvas){return window.SunlitRender4.software(canvas,THREE)}
const geo={box:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(1,9,7),ico:new THREE.IcosahedronGeometry(1,1),cyl:new THREE.CylinderGeometry(1,1,1,12),cone:new THREE.ConeGeometry(1,1,10),torus:new THREE.TorusGeometry(1,.15,6,16)};
const materialCache=new Map();
const M=(color,rough=.85)=>{const key=color+':'+rough;if(!materialCache.has(key))materialCache.set(key,new THREE.MeshStandardMaterial({color,roughness:rough}));return materialCache.get(key)};
const C={ivory:0xfff2d2,cream:0xf9dfaa,oak:0xa8754d,wood:0xbe8f60,deep:0x735640,white:0xfff9e9,window:0x75afc2,glass:0x9ecbd6,leaf:0x74a66b,darkleaf:0x488b65,soil:0x946241,stone:0xc2c5b4,roof:0xc96b55};
const group=()=>new THREE.Group();
function mesh(g,geometry,color,x,y,z,sx=1,sy=sx,sz=sx,rot=0){const m=new THREE.Mesh(geometry,typeof color==='object'?color:M(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=rot;m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
const box=(g,c,x,y,z,w,h,d,r=0)=>mesh(g,geo.box,c,x,y,z,w,h,d,r);
const sphere=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo.sphere,c,x,y,z,w,h,d);
const ico=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,geo.ico,c,x,y,z,w,h,d);
const cyl=(g,c,x,y,z,r,h)=>mesh(g,geo.cyl,c,x,y,z,r,h,r);
const cone=(g,c,x,y,z,r,h)=>mesh(g,geo.cone,c,x,y,z,r,h,r);
function limb(g,c,a,b,r){const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),dir=w.clone().sub(v);let m=cyl(g,c,0,0,0,r,dir.length());m.position.copy(v.add(w).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return m}
function seed(s){let n=s>>>0;return ()=>((n=(1664525*n+1013904223)>>>0)/4294967296)}
function tree(g,kind='oak',color=C.leaf,scale=1){let t=group();g.add(t);t.scale.setScalar(scale);cyl(t,C.oak,0,.49,0,.07,1);
if(kind==='pine'){for(let i=0;i<3;i++)cone(t,i%2?0x749e83:color,0,.75+i*.35,0,.43-i*.09,.72-i*.05);}
else if(kind==='palm'){limb(t,C.oak,[0,0,0],[.12,1.4,0],.065);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;let leaf=ico(t,color,.12+Math.cos(a)*.35,1.38,Math.sin(a)*.35,.49,.08,.14);leaf.rotation.y=-a;}}
else {limb(t,C.oak,[0,.6,0],[-.22,1.02,.1],.035);limb(t,C.oak,[0,.7,0],[.21,1.13,-.08],.04);for(const [x,y,z,s] of [[0,1.3,0,.49],[-.31,1.13,.05,.36],[.3,1.18,.05,.36],[.03,1.15,-.3,.33],[-.14,1.58,-.06,.29]])ico(t,color,x,y,z,s,s*.87,s);if(kind==='fruit')for(let i=0;i<7;i++){let a=i*2.4;sphere(t,0xe89b62,Math.cos(a)*.36,1.13+(i%3)*.17,Math.sin(a)*.36,.063);}}
return t}
function shrub(g,color=C.leaf){for(let i=0;i<5;i++){let a=i*2.4;ico(g,color,Math.cos(a)*.24,.2+(i%2)*.08,Math.sin(a)*.22,.25,.23,.24)}}
function blossoms(g,color=0xe7a7aa){for(let i=0;i<7;i++){let a=i*2.399,x=Math.cos(a)*(.12+(i%3)*.105),z=Math.sin(a)*(.12+(i%3)*.105),h=.14+(i%3)*.06;limb(g,C.darkleaf,[x,0,z],[x,h,z],.013);for(let j=0;j<5;j++){let b=j*Math.PI*.4;sphere(g,color,x+Math.cos(b)*.042,h,z+Math.sin(b)*.042,.037,.023,.037)}sphere(g,0xffd05e,x,h+.02,z,.03,.021,.03)}}
function windowFrame(g,x,y,z,w=.48,h=.55,col=C.white){box(g,C.deep,x,y,z,w+.07,h+.07,.05);box(g,C.window,x,y,z+.035,w,h,.035);box(g,0xaed8da,x-.07,y+.1,z+.056,w*.22,h*.3,.009);for(const a of [-1,1]){box(g,col,x+a*w/2,y,z+.07,.045,h+.07,.04);box(g,col,x,y+a*h/2,z+.07,w+.045,.045,.04)}box(g,col,x,y,z+.07,.032,h,.04);box(g,col,x,y,z+.07,w,.033,.04);box(g,C.wood,x,y-h/2-.06,z+.095,w+.16,.065,.15)}
function doorFrame(g,x,y,z,col){box(g,C.deep,x,y,z,.54,.91,.06);box(g,col,x,y,z+.04,.46,.85,.04);for(let i=0;i<3;i++)box(g,C.wood,x+(i-1)*.14,y,z+.065,.014,.82,.014);sphere(g,0xeed17c,x+.15,y,z+.09,.035)}
function prism(g,col,w,h,d,y){const shape=new THREE.Shape();shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0);shape.closePath();const geom=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});geom.translate(0,0,-d/2);const m=mesh(g,geom,col,0,y,0);return m}
function gable(g,col,w=1.18,d=1.12,y=1.55,h=.46){prism(g,C.cream,w-.14,h-.06,d-.1,y);let a=Math.atan2(h,w/2),len=Math.hypot(w/2,h);for(const s of [-1,1]){let m=box(g,col,s*w/4,y+h/2,0,len+.055,.10,d+.12);m.rotation.z=-s*a;for(let i=0;i<6;i++){let z=-d/2+i*d/5;let m=box(g,col===C.roof?0xe59a73:col,s*w/4,y+h/2+.065,z,len,.025,.025);m.rotation.z=-s*a;}}box(g,col,0,y+h+.035,0,.13,.09,d+.17)}
function wall(g,col,kind){let z=.44;box(g,C.deep,0,.73,z,.98,1.46,.11);box(g,col,0,.73,z+.025,.92,1.4,.11);
if(kind==='wood')for(let i=0;i<6;i++)box(g,C.wood,0,.12+i*.23,z+.09,.9,.025,.018);
if(kind==='brick')for(let row=0;row<5;row++){for(let k=0;k<3;k++)box(g,k%2?col:0xe5b19b,-.3+k*.3+(row%2)*.04,.16+row*.27,z+.083,.26,.23,.022)}
if(kind==='stone')for(let i=0;i<6;i++){box(g,i%2?0xc0c7bb:col,(i%3-1)*.29,.34+Math.floor(i/3)*.65,z+.089,.27,.54,.024)}
for(const s of [-1,1])box(g,C.ivory,s*.45,.73,z+.065,.065,1.45,.09);box(g,C.wood,0,.065,z+.065,1,.10,.12);box(g,C.ivory,0,1.44,z+.065,1,.07,.12)}
function house(g,style,col){let w=2.1,d=1.7,y=1.4;box(g,C.stone,0,.075,0,w+.18,.15,d+.2);box(g,col,0,.77,0,w,1.35,d);
for(const s of [-1,1]){box(g,C.ivory,s*(w/2-.06),.77,d/2+.015,.10,1.35,.1);box(g,C.ivory,s*(w/2-.06),.77,-d/2-.015,.10,1.35,.1)}
box(g,C.wood,0,.22,d/2+.17,.78,.11,.39);doorFrame(g,0,.62,d/2+.03,style==='coast'?0x608faa:0x966b4c);windowFrame(g,-.68,.96,d/2+.035,.43,.48);windowFrame(g,.68,.96,d/2+.035,.43,.48);
for(let s of [-1,1]){const wg=group();windowFrame(wg,0,.95,0,.57,.53);wg.position.set(s*(w/2+.025),0,0);wg.rotation.y=s*Math.PI/2;g.add(wg)}
let roof=style==='coast'?0x6593ae:style==='barn'?0x9b5744:style==='alpine'?0x677d77:C.roof;gable(g,roof,w+.25,d+.25,y+.05,.78);
if(style==='alpine'){box(g,0xf5f2e7,-.58,1.96,0,.62,.045,2.12).rotation.z=.62;box(g,0xf5f2e7,.58,1.96,0,.62,.045,2.12).rotation.z=-.62}
box(g,style==='barn'?0xb89170:0xc49b7b,.65,1.96,-.45,.26,.83,.29);box(g,C.deep,.65,2.39,-.45,.35,.10,.36);for(const s of [-1,1]){box(g,C.oak,s*.67,.69,d/2+.15,.52,.13,.23);for(let i=0;i<3;i++)sphere(g,0xe8a3a6,s*.67+(i-1)*.14,.81,d/2+.16,.082)}
if(style==='barn'){box(g,C.ivory,0,1.6,d/2+.014,.42,.26,.04);box(g,C.deep,0,1.6,d/2+.045,.27,.15,.035)}
}
const PALETTE=[0xfff3df,0xa8cbdc,0xb9d4ad,0xe9b3aa,0xeed49c,0xbfb4d5,0x628b89];
const A=[];
function add(id,name,cat,icon,col,slot,make,desc='',paint=true){A.push({id,name,cat,icon,col,slot,make,desc,paint})}
add('woodwall','原木墙','build','wall',0xc7a176,'wall',(g,c)=>wall(g,c,'wood'),'可旋转拼接四面墙');
add('plaster','奶油墙','build','wall',C.ivory,'wall',(g,c)=>wall(g,c,'plain'),'柔和粉刷墙');
add('brick','红砖墙','build','brick',0xc78269,'wall',(g,c)=>wall(g,c,'brick'));
add('stonewall','石砌墙','build','brick',0xaebcaf,'wall',(g,c)=>wall(g,c,'stone'));
add('window','格栅窗墙','build','window',0xe8d8ae,'wall',(g,c)=>{wall(g,c,'plain');windowFrame(g,0,.95,.53,.58,.64)});
add('door','拱门墙','build','door',0xad8057,'wall',(g,c)=>{wall(g,C.ivory,'plain');doorFrame(g,0,.57,.53,c)});
add('floor','木地板','build','floor',0xcda879,'floor',(g,c)=>{box(g,C.deep,0,.035,0,1,.07,1);for(let i=0;i<4;i++)box(g,c,-.375+i*.25,.077,0,.24,.055,.985)});
add('stonefloor','石砖地板','build','floor',0xb7bbb0,'floor',(g,c)=>{for(let x of [-.25,.25])for(let z of [-.25,.25])box(g,c,x,.055,z,.48,.11,.48)});
add('roof','陶瓦屋顶','build','roof',C.roof,'roof',(g,c)=>gable(g,c,1.12,1.02,1.48,.46),'搭在本层墙顶');
add('flat','平屋顶','build','roof',0x92a69f,'roof',(g,c)=>{box(g,c,0,1.52,0,1.08,.14,1.08);for(let s of [-1,1])box(g,C.ivory,s*.46,1.63,0,.06,.12,1.02)});
add('pillar','木柱','build','pillar',0x9f7959,'decor',(g,c)=>{box(g,c,0,.75,0,.16,1.5,.16);box(g,C.stone,0,.07,0,.28,.14,.28);box(g,C.ivory,0,1.45,0,.25,.12,.25)});
add('stairs','门前台阶','build','stairs',0xb5b7a4,'decor',(g,c)=>{for(let i=0;i<4;i++)box(g,c,0,(i+1)*.075,-.34+i*.22,.92,(i+1)*.15,.22)});
add('cottage','田园小屋','build','house',0xf3dbb3,'house',(g,c)=>house(g,'meadow',c),'一键建造 2×2 小屋');
add('coastHouse','海滨白屋','build','house',0xeef2e6,'house',(g,c)=>house(g,'coast',c),'一键建造 2×2 小屋');
add('barn','暖红谷仓','build','house',0xbb7862,'house',(g,c)=>house(g,'barn',c),'一键建造 2×2 小屋');
add('chalet','山间木屋','build','house',0xc7a67d,'house',(g,c)=>house(g,'alpine',c),'一键建造 2×2 小屋');
add('fence','木栅栏','garden','fence',0xcaab7e,'wall',(g,c)=>{for(let x of [-.43,.43])box(g,c,x,.32,.43,.095,.64,.095);for(let y of [.23,.43])box(g,c,0,y,.43,.9,.065,.06)});
add('whitefence','白色围栏','garden','fence',0xf9f2d9,'wall',(g,c)=>{for(let i=0;i<5;i++){let x=-.4+i*.2;box(g,c,x,.31,.43,.08,.62,.08);cone(g,c,x,.65,.43,.055,.10)}for(let y of [.19,.4])box(g,C.ivory,0,y,.42,.96,.06,.06)});
add('path','石板小径','garden','path',0xc6cab9,'floor',(g,c)=>{for(let i=0;i<4;i++){const x=(i%2-.5)*.49,z=(Math.floor(i/2)-.5)*.49;ico(g,c,x,.035,z,.32,.058,.31)}});
add('woodpath','木板步道','garden','floor',0xd4b083,'floor',(g,c)=>{for(let i=0;i<5;i++)box(g,c,0,.04,-.4+i*.2,.87,.08,.165)});
add('flowers','雏菊花圃','garden','flower',0xffe9ad,'decor',(g,c)=>blossoms(g,c),'装点草坪');
add('rose','玫瑰灌木','garden','flower',0xea9ca2,'decor',(g,c)=>{shrub(g);for(let i=0;i<8;i++){const a=i*2.4;sphere(g,c,Math.cos(a)*.26,.38+(i%2)*.08,Math.sin(a)*.24,.075)}});
add('hedge','绿篱','garden','tree',0x78a46c,'decor',(g,c)=>{for(let x of [-.3,0,.3])ico(g,c,x,.28,0,.29,.29,.24)});
add('oak','大橡树','garden','tree',0x7fb070,'decor',(g,c)=>tree(g,'oak',c,1.25));
add('pine','松树','garden','pine',0x5c9579,'decor',(g,c)=>tree(g,'pine',c,1.32));
add('cherry','樱花树','garden','tree',0xecb3bd,'decor',(g,c)=>tree(g,'oak',c,1.18));
add('apple','果树','garden','tree',0x7ea965,'decor',(g,c)=>tree(g,'fruit',c,1.10));
add('palm','棕榈树','garden','pine',0x81b57c,'decor',(g,c)=>tree(g,'palm',c,1.27));
add('pond','小池塘','garden','pond',0x7bbec9,'floor',(g,c)=>{sphere(g,C.stone,0,.025,0,.48,.07,.46);sphere(g,c,0,.078,0,.40,.025,.37);for(let i=0;i<3;i++){let a=i*2.5;sphere(g,0x78a96c,Math.cos(a)*.24,.109,Math.sin(a)*.21,.09,.015,.07);sphere(g,0xf6c0ce,Math.cos(a)*.24,.13,Math.sin(a)*.21,.041,.03,.04)}});
add('rock','自然石','garden','stone',0xb7b9ad,'decor',(g,c)=>{ico(g,c,0,.19,0,.34,.23,.28);ico(g,0xcbd0be,.23,.1,.15,.19,.12,.21)});
add('lamp','庭院灯','decor','lamp',0x708378,'decor',(g,c)=>{box(g,C.stone,0,.065,0,.23,.13,.23);cyl(g,c,0,.5,0,.045,.9);box(g,0xffe6a1,0,1.04,0,.25,.24,.25);for(let x of [-.125,.125])for(let z of [-.125,.125])box(g,c,x,1.04,z,.028,.27,.028);cone(g,c,0,1.23,0,.22,.19)});
add('bench','长木椅','decor','bench',0xcda16e,'decor',(g,c)=>{for(let x of [-.32,.32]){box(g,C.deep,x,.17,0,.07,.34,.36);box(g,C.deep,x,.43,-.16,.06,.5,.06)}for(let z of [-.13,.0,.13])box(g,c,0,.33,z,.8,.065,.115);for(let y of [.48,.6])box(g,c,0,y,-.17,.8,.09,.06)});
add('table','庭院圆桌','decor','table',0xdabe8b,'decor',(g,c)=>{cyl(g,C.deep,0,.27,0,.055,.5);cyl(g,c,0,.54,0,.34,.08);for(let i=0;i<3;i++){let a=i*2.094;box(g,c,Math.cos(a)*.39,.24,Math.sin(a)*.39,.19,.07,.19);cyl(g,C.deep,Math.cos(a)*.39,.11,Math.sin(a)*.39,.035,.23)}});
add('umbrella','遮阳伞','decor','umbrella',0xe5b18a,'decor',(g,c)=>{cyl(g,C.deep,0,.55,0,.035,1.1);cone(g,c,0,1.12,0,.51,.28);cyl(g,C.stone,0,.055,0,.14,.11)});
add('pot','陶盆花','decor','flower',0xd68b70,'decor',(g,c)=>{cyl(g,c,0,.13,0,.18,.26);cyl(g,C.soil,0,.27,0,.16,.03);const p=group();blossoms(p,0xf1c5d2);p.position.y=.27;p.scale.setScalar(.6);g.add(p)});
add('well','石井','decor','well',0xaab3a4,'decor',(g,c)=>{cyl(g,c,0,.24,0,.33,.47);cyl(g,0x527f89,0,.485,0,.24,.025);mesh(g,geo.torus,c,0,.48,0,.31,.31,.31).rotation.x=Math.PI/2;for(let x of [-.34,.34])box(g,C.oak,x,.65,0,.08,1.3,.08);gable(g,C.roof,.88,.72,1.15,.3)});
add('mail','信箱','decor','mail',0xb67c68,'decor',(g,c)=>{box(g,C.oak,0,.27,0,.08,.54,.08);box(g,c,0,.65,0,.38,.26,.29);box(g,C.deep,0,.68,.151,.22,.035,.02);box(g,0xe8b870,.25,.73,0,.20,.045,.045)});
add('barrel','木桶','decor','barrel',0xc9a16d,'decor',(g,c)=>{cyl(g,c,0,.24,0,.235,.48);for(let y of [.11,.36])cyl(g,C.deep,0,y,0,.245,.045);cyl(g,C.deep,0,.495,0,.20,.025)});
add('crate','木箱','decor','crate',0xc5a171,'decor',(g,c)=>{box(g,c,0,.2,0,.55,.4,.55);for(let y of [.07,.34])for(let x of [-.27,.27])box(g,C.deep,x,y,0,.025,.05,.58);for(let y of [.07,.34])for(let z of [-.27,.27])box(g,C.deep,0,y,z,.58,.05,.025)});
add('birdhouse','小鸟屋','decor','house',0xf1d3a2,'decor',(g,c)=>{cyl(g,C.oak,0,.48,0,.052,.96);box(g,c,0,1.10,0,.39,.39,.35);gable(g,C.roof,.49,.48,1.29,.22);sphere(g,C.deep,0,1.13,.183,.09,.09,.02);box(g,C.wood,0,1.02,.21,.23,.04,.14)});
add('cat','田园小猫','decor','cat',0xf4d1a2,'decor',(g,c)=>{sphere(g,c,0,.19,0,.2,.17,.27);sphere(g,c,0,.28,.22,.16);for(let s of [-1,1]){cone(g,c,s*.105,.43,.22,.08,.15);sphere(g,C.deep,s*.06,.30,.356,.025)}limb(g,c,[0,.18,-.21],[.23,.39,-.31],.055);sphere(g,c,.23,.39,-.31,.055)});
add('chicken','小母鸡','decor','bird',0xfff2d6,'decor',(g,c)=>{sphere(g,c,0,.19,0,.22,.19,.28);sphere(g,c,0,.32,.22,.12);box(g,0xe5ad59,0,.31,.34,.11,.055,.1);sphere(g,0xd77b68,0,.44,.22,.045);for(let s of [-1,1]){sphere(g,C.deep,s*.07,.35,.30,.019);box(g,0xdca15e,s*.085,.035,0,.06,.07,.075)}});
const gardenArt=window.SunlitCropArt.create({THREE,mesh,box,sphere,ico,cyl,cone,limb,group,seed});
add('soil','松软菜地','farm','soil',0x9e6d47,'soil',(g,c)=>gardenArt.soil(g,c),'先铺地，再种菜');
const CROPS={carrot:[2,0xf6a35c],tomato:[3,0xe16e56],wheat:[2,0xe5bb55],cabbage:[2,0x8cb776],strawberry:[3,0xeb747b],pumpkin:[3,0xf0ad54],sunflower:[3,0xf0cb66],corn:[3,0xe6ce64]};
function cropModel(g,id,stage,wet=false){gardenArt.crop(g,id,stage,CROPS[id][0],wet)}
for(const [id,name] of [['carrot','胡萝卜'],['tomato','番茄'],['wheat','小麦'],['cabbage','卷心菜'],['strawberry','草莓'],['pumpkin','南瓜'],['sunflower','向日葵'],['corn','甜玉米']])add(id,name,'farm','crop',CROPS[id][1],'crop',(g,c,o)=>cropModel(g,id,o.stage||0,o.watered),'浇水后过 '+CROPS[id][0]+' 天成熟',false);
// New coastal neighbourhood assets: all surfaces, shelves, cars and signage are procedural.
const PASTEL=[0xeac48c,0x91c7bb,0x82a8cf,0xcb7c6c,0xb6b5d4,0xede4c8];
const glowMat=(c,p=.25)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:p,roughness:.55});
const glassMat=new THREE.MeshStandardMaterial({color:0xa3d9dc,transparent:true,opacity:.20,roughness:.1,metalness:.12,depthWrite:false});
const chromeMat=new THREE.MeshStandardMaterial({color:0x485b6c,roughness:.24,metalness:.45});
const roadMat=new THREE.MeshStandardMaterial({color:0x546b7d,roughness:.28,metalness:.22});
const waterMat=new THREE.MeshStandardMaterial({color:0x3bb8cd,roughness:.16,metalness:.17});
const textured=new Map();
function textPanel(g,text,sub,x,y,z,w,h,color=0x276c73,rot=0){const key=text+'|'+sub+'|'+color+'|'+w+'|'+h;let mat=textured.get(key);if(!mat){let c=document.createElement('canvas');c.width=256;c.height=128;let ct=c.getContext('2d');ct.fillStyle='#'+color.toString(16).padStart(6,'0');ct.fillRect(0,0,256,128);ct.fillStyle='#f6e9ce';ct.fillRect(7,7,242,114);ct.fillStyle='#'+color.toString(16).padStart(6,'0');ct.font='bold 43px sans-serif';ct.textAlign='center';ct.textBaseline='middle';ct.fillText(text,128,52,224);ct.font='bold 19px monospace';ct.fillText(sub,128,92,226);let tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.magFilter=THREE.LinearFilter;mat=new THREE.MeshStandardMaterial({map:tx,color:0xffffff,emissive:0xffe1a0,emissiveIntensity:.12,roughness:.6,side:THREE.DoubleSide});textured.set(key,mat);}
const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);p.position.set(x,y,z);p.rotation.y=rot;p.userData.ownGeometry=true;p.castShadow=false;g.add(p);return p;}
function plankFloor(g,c,w,d,y=0){box(g,0x9c8d77,0,y+.035,0,w,.07,d);for(let x=-w/2+.15;x<w/2;x+=.3)box(g,c,x,y+.075,0,.29,.025,d-.05)}
const bottleCols=[0xdb725b,0x77a99a,0xe7bd73,0x7a9cc8,0xb8b6a0,0xd997b2];
function shelf(g,c,w=1.1,d=.38,h=1.35){box(g,0x9d8264,0,h/2, -d/2+.045,w,h,.07);for(let x of [-w/2+.035,w/2-.035])box(g,c,x,h/2,0,.07,h,d);for(let row=0;row<4;row++){let y=.13+row*(h-.15)/4;box(g,c,0,y,0,w,.055,d);for(let i=0;i<Math.floor(w/.13);i++){let x=-w/2+.10+i*.13,cc=bottleCols[(i+row*2)%bottleCols.length];if(row%2===0){box(g,cc,x,y+.105,0,.105,.155,.11);box(g,0xf2e4c2,x,y+.135,.061,.08,.04,.012)}else{cyl(g,cc,x,y+.12,0,.043,.18);cyl(g,0xf0e4c8,x,y+.222,0,.03,.035)}}}}
function cooler(g,c,w=.72){box(g,c,0,.83,0,w,1.66,.51);box(g,glowMat(0xe8f3d9,.42),0,.87,.258,w-.12,1.39,.018);for(let y=.27;y<1.5;y+=.32){box(g,0xc8b99d,0,y,.29,w-.14,.035,.1);for(let i=0;i<4;i++){let x=-w*.32+i*w*.21,co=bottleCols[(i+Math.round(y*10))%6];cyl(g,co,x,y+.11,.30,.055,.18);cyl(g,0xfaf0dc,x,y+.208,.30,.035,.03);}}
for(let x of [-w/2+.035,w/2-.035])box(g,0x607f84,x,.84,.32,.045,1.5,.045);box(g,0x698a8d,0,1.58,.32,w,.065,.07);box(g,glassMat,0,.86,.38,w-.09,1.4,.018);box(g,0x309a99,0,1.63,.29,w,.12,.1);}
function cashier(g,c){box(g,c,0,.50,0,1.10,.95,.58);box(g,0xf3d9a7,0,1,0,1.17,.065,.64);box(g,0x547a79,-.29,1.12,0,.22,.2,.18);box(g,0x354e5e,-.29,1.23,.08,.23,.16,.04);box(g,glowMat(0x98d0a9,.25),-.29,1.23,.107,.19,.12,.01);for(let x of [.12,.26,.40])box(g,bottleCols[Math.round(x*10)%6],x,1.09,-.08,.10,.14,.10);}
function acUnit(g,c,w=.70){box(g,c,0,.31,0,w,.62,.34);box(g,0xa0acaa,0,.31,.175,w-.065,.55,.012);const fan=mesh(g,geo.torus,0x586875,-w*.18,.31,.19,.17,.17,.17);fan.rotation.x=0;for(let i=0;i<7;i++)box(g,0x61727e,w*.25,.12+i*.055,.193,w*.23,.026,.012);cyl(g,0x62737b,-w*.18,.31,.2,.055,.02).rotation.x=Math.PI/2;}
function pixelMaterial(c,style){const key='px-'+style+c;if(textured.has(key))return textured.get(key);let cv=document.createElement('canvas');cv.width=cv.height=64;let q=cv.getContext('2d'),r=seed(c+style.length),col=new THREE.Color(c);q.fillStyle='#'+c.toString(16).padStart(6,'0');q.fillRect(0,0,64,64);for(let i=0;i<230;i++){let x=Math.floor(r()*64),y=Math.floor(r()*64);const a=col.clone().multiplyScalar(.75+r()*.32).getHex();q.fillStyle='#'+a.toString(16).padStart(6,'0');q.fillRect(x,y,1+Math.floor(r()*3),1);}if(style==='wood'){for(let y=8;y<64;y+=8){q.fillStyle='#'+col.clone().multiplyScalar(.78).getHexString();q.fillRect(0,y,64,1)}}if(style==='brick'){for(let y=8;y<64;y+=8){q.fillStyle='#'+col.clone().multiplyScalar(.8).getHexString();q.fillRect(0,y,64,1);for(let x=y%16?4:0;x<64;x+=12)q.fillRect(x,y-7,1,7)}}let tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.magFilter=THREE.NearestFilter;tx.minFilter=THREE.NearestFilter;let mat=new THREE.MeshStandardMaterial({map:tx,roughness:.75,color:0xffffff});textured.set(key,mat);return mat;}
function storefront(g,tint,kind='mart'){
 const w=5.4,d=3.45,h=2.28,zf=d/2;
 const wall=0xf0d6ad,trim=kind==='book'?0xb27e64:0x2c827c,edge=0x4a6471;
 box(g,0xb3aea0,0,.055,0,w+.28,.11,d+.28);
 // All four sides and an open, furnished interior. Front glazing is translucent.
 let fg=group();plankFloor(fg,0xffdc9e,w-.18,d-.17,.1);fg.traverse(t=>{if(t.isMesh)t.userData.indoor=true});g.add(fg);
 box(g,pixelMaterial(wall,'plaster'),0,1.19,-d/2+.045,w,2.19,.13);
 for(let s of [-1,1]){box(g,pixelMaterial(wall,'wood'),s*(w/2-.06),1.19,0,.13,2.19,d);let frame=group();g.add(frame);frame.position.set(s*(w/2+.02),0,-.48);frame.rotation.y=s*Math.PI/2;windowFrame(frame,0,1.35,0,.78,.76,0xf7e5c7);for(let line=0;line<4;line++)box(g,0xcbb790,s*(w/2+.013),.25+line*.48,0,.015,.015,d-.2);}
 // glass wall on street, door framing, windows and display shelving
 const x0=-w/2+.08,x1=w/2-.08;for(let x of [x0,-1.7,-.57,.57,1.7,x1])box(g,edge,x,1.14,zf+.03,.055,2.05,.08);
 box(g,edge,0,.15,zf+.03,w,.075,.10);box(g,edge,0,2.12,zf+.03,w,.075,.10);
 for(let x of [-2.18,-1.12,1.12,2.18]){box(g,glassMat,x,1.16,zf+.05,.96,1.91,.022);box(g,0x9ab6b2,x,.77,zf+.065,.96,.025,.03);}
 box(g,glassMat,0,1.13,zf+.052,1.03,1.96,.02);box(g,0x5a827e,0,1.13,zf+.08,.038,1.96,.04);for(let x of [-.2,.2])box(g,0xefd6a0,x,1.13,zf+.10,.045,.15,.065);box(g,trim,0,.53,zf+.073,1.02,.07,.035);
 // Furniture and merchandise inside, warmly lit.
 for(let i=0;i<3;i++){let sg=group();sg.position.set(-1.85+i*1.13,.13,-d/2+.36);shelf(sg,0xf0d5ad,1.03,.47,1.58);sg.traverse(t=>{if(t.isMesh)t.userData.indoor=true});g.add(sg)}
 let cf=group();cf.position.set(1.76,.13,-d/2+.42);cooler(cf,0xb9d3cf,.85);cf.traverse(t=>{if(t.isMesh)t.userData.indoor=true});g.add(cf);
 let counter=group();counter.position.set(1.49,.13,.78);cashier(counter,tint);counter.traverse(t=>{if(t.isMesh)t.userData.indoor=true});g.add(counter);
 let island=group();island.position.set(-1.42,.13,.27);shelf(island,0xe3bb88,.94,.38,.86);island.traverse(t=>{if(t.isMesh)t.userData.indoor=true});g.add(island);let disp=group();disp.position.set(-.25,.13,.40);shelf(disp,0xedc994,.82,.36,.73);disp.traverse(t=>{if(t.isMesh)t.userData.indoor=true});g.add(disp);
 for(let x of [-1.6,0,1.6]){box(g,glowMat(0xffeed0,.9),x,2.16,0,.9,.045,.18);if(!soft){let light=new THREE.PointLight(0xffd69b,4.2,5,2);light.position.set(x,1.95,0);g.add(light)}}
 // Sign band wraps sides so the building reads as three dimensional.
 let roofg=group();roofg.userData.roofPart=true;g.add(roofg);box(roofg,0x647888,0,h+.08,0,w+.29,.22,d+.26);box(roofg,0xb4bcbb,0,h+.205,0,w+.14,.055,d+.12);for(let x=-w/2+.22;x<w/2;x+=.42)box(roofg,0x909da2,x,h+.243,0,.025,.018,d+.06);
 box(roofg,trim,0,2.23,zf+.065,w+.2,.41,.14);for(let y of [2.11,2.30])box(roofg,0xf0c97f,0,y,zf+.145,w+.19,.04,.03);box(roofg,0xffefce,0,2.21,zf+.155,w+.19,.028,.023);
 box(roofg,0xf4e2b9,0,2.31,zf+.20,2.75,.60,.14);textPanel(roofg,kind==='book'?'MORI BOOKS':'SUNHARBOR',kind==='book'?'BOOKS & TEA':'FOOD · COFFEE · 24H',0,2.31,zf+.285,2.62,.53,trim);
 for(let s of [-1,1]){box(roofg,trim,s*(w/2+.085),2.23,0,.14,.41,d+.18);for(let y of [2.11,2.30])box(roofg,0xf0c97f,s*(w/2+.17),y,0,.025,.04,d+.18);textPanel(roofg,kind==='book'?'READ':'MART','SUNHARBOR',s*(w/2+.18),2.23,-.18,1.1,.37,trim,s*Math.PI/2)}
 for(let x of [-1.55,-.73]){let ag=group();ag.position.set(x,2.46,-.65);acUnit(ag,0xb5c2c4,.64);roofg.add(ag)}
 for(let x of [1.4,1.95]){box(roofg,0x83949c,x,2.61,-.75,.28,.35,.31);cone(roofg,0x526976,x,2.83,-.75,.24,.15)}
}
add('mart','海风便利店','shop','house',0xdca77d,'store',(g,c)=>storefront(g,c),'完整室内 · 玻璃橱窗');
add('bookshop','森语书咖','shop','house',0x9cb9ae,'store',(g,c)=>storefront(g,c,'book'),'双面招牌 · 屋顶可隐藏');
add('shopwall','玻璃店面','shop','window',0x86a6a8,'wall',(g,c)=>{box(g,c,0,.77,.44,.98,1.54,.07);box(g,glassMat,0,.82,.49,.86,1.31,.025);for(let x of [-.43,0,.43])box(g,0xe1dbbc,x,.82,.52,.035,1.35,.045);box(g,0xe1dbbc,0,.24,.52,.9,.05,.04);},'玻璃和边框');
add('sign','立体门店招牌','shop','house',0x397b7b,'decor',(g,c)=>{box(g,c,0,1,.0,1.16,.40,.1);textPanel(g,'COFFEE','OPEN',0,1,.06,1.10,.35,c);});
add('storeShelf','商品陈列架','shop','crate',0xd9b78c,'decor',(g,c)=>shelf(g,c));
add('fridge','饮料冷柜','shop','window',0xb9d3cc,'decor',(g,c)=>cooler(g,c));
add('cashier','橙色收银台','shop','table',0xd89a75,'decor',(g,c)=>cashier(g,c));
add('acUnit','空调外机','shop','crate',0xb3c1c0,'decor',(g,c)=>acUnit(g,c));
add('vending','自动售卖机','shop','mail',0xcc7767,'decor',(g,c)=>{box(g,c,0,.76,0,.70,1.5,.48);box(g,glowMat(0xdfefce,.5),0,.88,.244,.56,.97,.015);for(let r=0;r<3;r++)for(let i=0;i<4;i++){let xx=-.205+i*.136,y=.68+r*.27;cyl(g,bottleCols[(r+i)%6],xx,y,.285,.048,.17)}box(g,0x364e62,0,.30,.25,.44,.18,.025);},'独立商品机');
add('traffic','交通信号灯','street','lamp',0x536875,'decor',(g,c)=>{cyl(g,c,-.17,1.27,0,.065,2.54);limb(g,c,[-.17,2.54,0],[.46,2.54,0],.05);box(g,0x3d4b59,.46,2.37,0,.36,.52,.21);for(let i=0;i<3;i++){const m=i===0?glowMat(0xf17659,.64):M(i===1?0x907850:0x4c7770);sphere(g,m,.46,2.55-i*.17,.126,.078,.078,.045);}for(let y of [.18,.36])cyl(g,0xe5c466,-.17,y,0,.068,.085)});
add('streetlight','暖光路灯','street','lamp',0x546e78,'decor',(g,c)=>{cyl(g,c,0,1.29,0,.055,2.58);limb(g,c,[0,2.58,0],[.36,2.58,0],.045);box(g,c,.38,2.57,0,.32,.12,.26);box(g,glowMat(0xffd9a0,.85),.38,2.50,0,.25,.035,.18);if(!soft){let l=new THREE.PointLight(0xffd099,3,4,2);l.position.set(.38,2.41,0);g.add(l)}});
add('utility','电线杆','street','pillar',0x695f63,'decor',(g,c)=>{cyl(g,c,0,1.57,0,.065,3.15);for(let y of [2.7,3.05]){box(g,c,0,y,0,.82,.07,.1);for(let x of [-.34,0,.34])cyl(g,0xa8b6b0,x,y+.09,0,.029,.13)}box(g,0x8fa4a7,.18,2.38,0,.27,.48,.32);for(let y of [.18,.35,.52])cyl(g,0xf0c46f,0,y,0,.07,.055)});
add('road','柏油路','street','floor',0x52687a,'floor',(g,c)=>{box(g,roadMat,0,.03,0,1,.06,1);for(let i=0;i<5;i++)box(g,0x879696,-.4+i*.2,.065,.18-.04*i,.15,.006,.012)});
add('parking','停车位','street','floor',0x879b9b,'floor',(g,c)=>{box(g,roadMat,0,.03,0,1,.06,1);box(g,c,-.42,.068,0,.025,.017,.91);box(g,c,.42,.068,0,.025,.017,.91);box(g,c,0,.068,-.44,.85,.017,.025)});
add('crosswalk','斑马线','street','floor',0xe6e3d2,'floor',(g,c)=>{box(g,roadMat,0,.03,0,1,.06,1);for(let i=0;i<5;i++)box(g,c,-.4+i*.2,.067,0,.105,.012,.85)});
add('guardrail','海滨护栏','street','fence',0xd9d8cd,'wall',(g,c)=>{for(let x of [-.44,.44]){box(g,0x6c8791,x,.045,.43,.19,.09,.17);box(g,c,x,.43,.43,.065,.86,.07);box(g,0xecc579,x,.72,.43,.071,.07,.073)}for(let y of [.42,.72])box(g,c,0,y,.43,.98,.055,.065)});
add('car','奶蓝面包车','street','crate',0x83adcb,'decor',(g,c)=>{box(g,0x3e4d60,0,.23,0,.88,.19,1.39);box(g,c,0,.49,0,.89,.49,1.48);box(g,c,0,.85,-.22,.83,.62,.96);box(g,0x354f69,0,.87,.275,.73,.36,.025);box(g,0x729bae,0,.89,-.706,.71,.35,.02);for(let s of [-1,1]){box(g,0x4d7188,s*.422,.84,-.18,.018,.34,.69);for(let z of [-.48,.48]){let t=cyl(g,0x283c49,s*.46,.22,z,.20,.13);t.rotation.z=Math.PI/2;let hub=cyl(g,0xbdc4c1,s*.535,.22,z,.104,.04);hub.rotation.z=Math.PI/2;}box(g,glowMat(0xffdfa1,.35),s*.29,.48,.75,.19,.12,.032);box(g,0xd88066,s*.28,.43,-.75,.14,.11,.03)}box(g,0x8d9fa6,0,.28,.76,.91,.12,.07);box(g,0xb8ccd0,0,1.19,-.21,.80,.08,.96);});
add('lighthouse','海岸灯塔','street','pillar',0xe3e0c8,'decor',(g,c)=>{cyl(g,0x999e96,0,.16,0,.43,.32);for(let i=0;i<5;i++){let m=mesh(g,new THREE.CylinderGeometry(.28-i*.018,.31-i*.018,.45,12),i%2?0xc16f5c:c,0,.52+i*.44,0);m.userData.ownGeometry=true;}cyl(g,0x4d6573,0,2.57,0,.33,.12);cyl(g,glowMat(0xffe6a5,.7),0,2.83,0,.24,.42);for(let i=0;i<10;i++){let a=i*Math.PI/5;cyl(g,0x536b74,Math.cos(a)*.271,2.82,Math.sin(a)*.271,.018,.50)}cone(g,0xb26b59,0,3.18,0,.34,.37);});
add('surf','彩色冲浪板','street','pillar',0xb7d0ce,'decor',(g,c)=>{const m=ico(g,c,0,.73,0,.20,.73,.045);m.rotation.z=-.17;const stripe=ico(g,0x397e84,0,.73,.045,.055,.66,.015);stripe.rotation.z=-.17;box(g,0xd58f72,0,.43,.063,.30,.07,.03).rotation.z=-.17;});
add('pavement','人行道砖','street','floor',0xc3c1b3,'floor',(g,c)=>{for(let x of [-.25,.25])for(let z of [-.25,.25])box(g,c,x,.052,z,.48,.104,.48)});
add('bollard','停车防撞柱','street','pillar',0x6a7f81,'decor',(g,c)=>{for(let x of [-.30,.30]){cyl(g,c,x,.30,0,.055,.60);cyl(g,0xeac77d,x,.47,0,.059,.08);cyl(g,0xb2b9b6,x,.05,0,.096,.10);}});
add('beachChair','海边躺椅','street','bench',0x9db9c0,'decor',(g,c)=>{for(let x of [-.25,.25]){limb(g,0xc3b199,[x,.03,.45],[x,.38,-.15],.04);limb(g,0xc3b199,[x,.03,-.37],[x,.38,.37],.045)}box(g,c,0,.28,.09,.53,.05,.65).rotation.x=.18;box(g,c,0,.46,-.29,.52,.045,.37).rotation.x=.94;});

add('shopPole','街角立式灯牌','shop','house',0x3b8581,'decor',(g,c)=>{cyl(g,0x586977,0,1.22,0,.045,2.45);box(g,c,0,2.04,0,.82,1.03,.13);box(g,0xffe8c5,0,2.19,.071,.71,.65,.018);let sun=sphere(g,glowMat(0xe9ba6d,.28),0,2.31,.088,.17,.17,.026);box(g,c,0,2.10,.088,.62,.095,.025);textPanel(g,'SUN','HARBOR',0,1.78,.092,.69,.34,c);});
// Reviewed Blender-authored mesh pack. The parts are 3D triangles with genuine UVs,
// exported from the same model which is rendered for the preview.
const fineGeo=new Map(),fineMats=new Map(),fineSource=window.FINE_ASSETS;
const landscapeTextures=new Map();
function landscapeMap(name){
 if(landscapeTextures.has(name))return landscapeTextures.get(name);
 const cv=document.createElement('canvas');cv.width=cv.height=128;const ctx=cv.getContext('2d'),r=seed(name==='grassDemo'?1021:773);
 const lawn=name!=='waterDemo',palette=name==='autumn'?['#dcc47d','#e4cf89','#cab46e','#eccd85','#d7b76c','#f0d79f']:name==='alpine'?['#a3cfc1','#b2dacd','#96c4b7','#c0ddce','#90bdac','#cae1d2']:lawn?['#8dcc84','#95d38c','#7fc47c','#a4d795','#73b978','#b5df99']:['#38acc7','#48bdd1','#34a1c0','#59c6d3','#77d5dd','#b2e9e5'];
 ctx.fillStyle=palette[0];ctx.fillRect(0,0,128,128);
 for(let i=0;i<(lawn?2700:680);i++){
  const x=Math.floor(r()*128),y=Math.floor(r()*128);ctx.fillStyle=palette[1+Math.floor(r()*(palette.length-1))];ctx.globalAlpha=lawn?.28:.19+r()*.25;
  ctx.fillRect(x,y,lawn?1+Math.floor(r()*4):2+Math.floor(r()*18),lawn?1+Math.floor(r()*3):1+Math.floor(r()*2));
 }
 ctx.globalAlpha=1;const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;landscapeTextures.set(name,tex);return tex;
}
function fineMaterial(name){if(fineMats.has(name))return fineMats.get(name);let q=fineSource.materials[name]||{color:'ddddcc',roughness:.7,metalness:0};let m=new THREE.MeshStandardMaterial({color:new THREE.Color('#'+q.color),roughness:q.roughness,metalness:q.metalness||0,emissive:q.emissive?new THREE.Color('#'+q.color):new THREE.Color(0),emissiveIntensity:q.emissive||0});
if(name==='grassDemo'||name==='waterDemo'){m.map=landscapeMap(name);m.color.setHex(0xffffff)}else if(q.map){let tex=new THREE.TextureLoader().load(q.map,()=>{dirty=true});tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;m.map=tex;m.color.setHex(0xffffff);}
fineMats.set(name,m);return m}
function fineModel(g,id){const entries=fineSource.assets[id];if(!entries)return;for(let [k,d] of Object.entries(entries)){const [part,name]=k.split('|');const cache=id+'|'+k;let geom=fineGeo.get(cache);if(!geom){geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(d.p,3));geom.setAttribute('uv',new THREE.Float32BufferAttribute(d.uv,2));geom.setIndex(d.i);geom.computeVertexNormals();geom.computeBoundingSphere();fineGeo.set(cache,geom)}
const m=new THREE.Mesh(geom,fineMaterial(name));m.castShadow=true;m.receiveShadow=true;m.userData.roofPart=part==='roof';g.add(m)}}
add('fineCafe','湖畔茶邮局','shop','house',0xd1a18d,'store',(g,c)=>fineModel(g,'cafe'),'Blender 精细模型 · 独立网格',false);
add('fineWall','精细砖墙','build','brick',0xd1a18d,'wall',(g,c)=>fineModel(g,'wall'),'不规则砖面与真实纹理',false);
add('fineWindow','精细百叶窗','build','window',0x71948e,'decor',(g,c)=>fineModel(g,'window'),'独立窗框、百叶及石窗台',false);
add('fineDoor','精细玻璃木门','build','door',0x947051,'decor',(g,c)=>fineModel(g,'door'),'立体门框和黄铜门把',false);
add('fineBalcony','精细铁艺阳台','shop','fence',0x829c8c,'decor',(g,c)=>fineModel(g,'balcony'),'真实栏杆与支架',false);
add('finePlanter','精细花盒','garden','flower',0xd69a8b,'decor',(g,c)=>fineModel(g,'planter'),'独立花朵、叶片与陶盆',false);
add('fineLamp','精细暖光壁灯','decor','lamp',0xe8c786,'decor',(g,c)=>fineModel(g,'lamp'),'暖色发光材质',false);
add('fineRoof','精细瓦屋顶','build','roof',0x577d81,'roof',(g,c)=>fineModel(g,'roof'),'真实像素瓦片纹理',false);
function fineTree(g,c,scale=1){let t=group();t.scale.setScalar(scale);g.add(t);let r=seed(87);limb(t,0x897358,[0,0,0],[.01,2.25,0],.09);
for(let j=0;j<7;j++){let a=j*2.399,x=Math.cos(a)*(.38+r()*.35),z=Math.sin(a)*(.38+r()*.34),y=1.65+r()*.52;limb(t,0x897358,[0,.9+j*.085,0],[x,y,z],.032);for(let i=0;i<8;i++){let xx=x+(r()-.5)*.49,yy=y+(r()-.5)*.52,zz=z+(r()-.5)*.50;ico(t,i%3===0?0xa2b77a:i%3===1?c:0x5b8b68,xx,yy,zz,.17+r()*.13,.14+r()*.10,.17+r()*.13);}}}
add('fineTree','精细湖畔树','garden','tree',0x7fa471,'decor',(g,c)=>fineTree(g,c,1.3),'多层枝杈和树冠');

const builder=window.SunlitBuilder({THREE,group,box,sphere,ico,cyl,cone,limb,mesh,seed,C,glowMat,glassMat,add,invalidate:()=>{dirty=true}});
const decorPack=window.SunlitDecorPack({THREE,group,box,sphere,ico,cyl,cone,limb,mesh,seed,C,glowMat,glassMat,add,builder});
for(const [id,kit] of Object.entries(decorPack.kits)){
 add(id,kit.name,'scenic','house',kit.col,'kit',(g)=>{for(const [part,x,z,q=0] of kit.entries){let a=items.get(part);if(!a)continue;let sub=group();a.make(sub,a.col,{stage:0,watered:false});sub.position.set(x,0,z);sub.rotation.y=q*Math.PI/2;g.add(sub)}},'一组独立物件 · 可整体撤销、逐件拆除',false);
 A[A.length-1].kit=kit.entries;
}
const pondKit=window.SunlitPond.kit(THREE);
add(window.SunlitPond.ID,'锦鲤养鱼池塘','nature','pond',0x69b7b0,'pond',(g)=>pondKit.makePond(g),'可容纳五种鱼类宠物 · 地面约 2×2 格 · 右侧鱼塘管理',false);
const legacyArchitecture=new Set(['woodwall','plaster','brick','stonewall','window','door','floor','stonefloor','roof','flat','pillar','stairs','fineWall','fineWindow','fineDoor','fineRoof','shopwall','fineBalcony','finePlanter','fineLamp']);
for(const a of A)if(['house','store'].includes(a.slot)||legacyArchitecture.has(a.id))a.legacyOnly=true;
const freshColors={bBrick:0xf2e8d7,bRedBrick:0xdca096,bPlaster:0xfff1dc,bBlue:0xa8cbdc,bPink:0xe9b3aa,bWood:0xf3e5cd,bStone:0xd8d8cc,bTimber:0xf3e2c7,bWindow:0xf2e8d7,bBlueWindow:0xa8cbdc,bCurtain:0xfff1dc,bShopGlass:0xd2e3d6,bWoodWindow:0xc5d8ba,bArchDoor:0xf2dfbc,bBlueDoor:0xd3e5eb,bWoodDoor:0xe6d6bb,dOchreWall:0xeed49c,dSageWall:0xb9d4ad,dWhiteWood:0xf8f1e3,dDarkWood:0xb19b83,dDeepBlueWindow:0xd6e6e6,dLargeBlueWindow:0xd6e6e6,dTinyBlueWindow:0xc5dbe1,dGreenDoor:0xe8e7ce,dArchWindow:0xf4dfc8,dFrenchDoor:0xcfe0df,dShopEntrance:0xd2e3d6,dMetalRoof:0x7c9fae,bAwning:0x91bbae,dPlainAwning:0xe9b3aa,bGableL:0xf4e7ce,bGableR:0xf4e7ce};
for(const a of A)if(freshColors[a.id]!==undefined)a.col=freshColors[a.id];
const flowerShop=window.SunlitFlowerShop;
flowerShop.register({THREE,group,box,sphere,ico,cyl,cone,limb,mesh,seed,glowMat,glassMat,add});
const {isBed}=window.SunlitAtrium;
const atrium=window.SunlitAtrium.register({THREE,group,mesh,box,sphere,cyl,limb,add,builder},flowerShop,CROPS);
const items=new Map(A.map(a=>[a.id,a]));
const biomes={
showcaseAtrium:{name:'样板 · 云上花房',desc:'沿着星纹砖找到湖边花房。上层种花、晴天赏蝶，点「仅本层」可逐件改造。',weather:'晴 · 湖风',grass:0x9aaf79,side:0xa8aa9b,tint:0xc9e5de,tree:0x779d69,style:'builder'},
showcaseHillside:{name:'样板 · 错层山居',desc:'参考图的错层青瓦房、抬高石台、长台阶、深蓝窗、绿门、密集藤蔓和招牌，全部独立搭建。',weather:'晴 · 湖风',grass:0x9aaf79,side:0xa8aa9b,tint:0xc9e5de,tree:0x779d69,style:'builder'},
showcaseCafe:{name:'样板 · 湖畔茶邮局',desc:'用四格宽青瓦顶、老虎窗、砖墙、窗和独立门店细节重新拼搭的湖畔茶邮局。',weather:'晴 · 湖风',grass:0x9aaf79,side:0xa8aa9b,tint:0xc9e5de,tree:0x779d69,style:'builder'},
showcaseStreet:{name:'样板 · 山湖老街',desc:'原创三层错落街区。墙窗楼板、招牌、阳台、生活小物均为独立可编辑零件。',weather:'晴 · 湖风',grass:0x9aaf79,side:0xa8aa9b,tint:0xc9e5de,tree:0x779d69,style:'builder'},
showcaseMarket:{name:'样板 · 海风鲜食店',desc:'由独立商品架、玻璃店面、车位、路牌和灯柱拼搭成的黄昏商街。',weather:'黄昏 · 海风',grass:0xbac6b7,side:0x8995a0,tint:0xe2b4b4,tree:0x5e9675,style:'mart'},
showcaseOrchard:{name:'样板 · 蔷薇花庭',desc:'带错层陶瓦茶屋、玻璃花店、垂藤露台、果树与水边花园的可编辑新作品。',weather:'晴 · 春风',grass:0x9aaf79,side:0xa8aa9b,tint:0xc9e5de,tree:0x779d69,style:'builder'},
showcaseGarden:{name:'样板 · 溪畔花园宅',desc:'可逐件拆改的小木宅、花架、喷泉、鱼池、农地和休憩角落。',weather:'晴 · 春风',grass:0x9aaf79,side:0xa8aa9b,tint:0xc9e5de,tree:0x779d69,style:'builder'},
builderLake:{name:'湖畔新地块',desc:'从一块空地开始，铺楼板、沿边砌墙、拼门窗和屋顶。自由搭建自己的小镇。',weather:'晴 · 湖风',grass:0x9aaf79,side:0xa8aa9b,tint:0xc9e5de,tree:0x779d69,style:'builder'},
fineLake:{name:'湖畔茶邮局',desc:'一栋细腻纹理的原创湖畔小屋。可旋转观察每一块砖、窗框、瓦片和栏杆。',weather:'晴 · 湖风',grass:0xa7b29d,side:0xa8aa9b,tint:0xd9e8d9,tree:0x7ca16d,style:'fineCafe'},
harbor:{name:'海风街角',desc:'便利店、海岸公路与傍晚的灯光，你可以慢慢建出自己的街区。',weather:'黄昏 · 海风',grass:0xbac6b7,side:0x8995a0,tint:0xe2b4b4,tree:0x5e9675,style:'mart'},
meadow:{name:'微风原野',desc:'风穿过草地，房子在这里慢慢长出来。',weather:'晴 · 春风',grass:0x9bd48f,side:0xbba181,tint:0xc5e8df,tree:0x67b278,style:'cottage'},
coast:{name:'蓝湾海岸',desc:'海浪轻轻拍岸，种一排面向海的花。',weather:'晴 · 海风',grass:0xb7d78b,side:0xe3cba4,tint:0xaadfea,tree:0x73bc95,style:'coastHouse'},
autumn:{name:'金色山谷',desc:'枫叶落下，暖色村庄像一封秋日来信。',weather:'晴 · 秋意',grass:0xd3ce8b,side:0xc69e72,tint:0xffe7c5,tree:0xe5aa5f,style:'barn'},
alpine:{name:'雪峰花径',desc:'远山与清新的晨雾，给木屋留下宁静。',weather:'晴 · 山雾',grass:0xb8d5bd,side:0xb0c1af,tint:0xcceaf3,tree:0x5aa68e,style:'chalet'}};
const bounds=7, size=15, floorHeight=1.55;
const themes=['builderLake','fineLake','harbor','meadow','coast','autumn','alpine'], isExample=k=>typeof k==='string'&&k.startsWith('showcase');
const themeTitle=k=>({builderLake:'湖畔山景',fineLake:'茶邮局湖岸',harbor:'海风街角',meadow:'微风原野',coast:'蓝湾海岸',autumn:'金色山谷',alpine:'雪峰花径'})[k]||'湖畔山景';
const validPlotKey=k=>typeof k==='string'&&(Object.prototype.hasOwnProperty.call(biomes,k)||/^plot_[a-z0-9]+$/.test(k));
const defaultBackground=k=>k==='showcaseMarket'?'harbor':isExample(k)?'builderLake':themes.includes(k)?k:'builderLake';
const activeBackdrop=k=>saved.worlds[k]?.background&&themes.includes(saved.worlds[k].background)?saved.worlds[k].background:defaultBackground(k);
const isLakeTheme=k=>k==='builderLake'||k==='fineLake',isLakeWorld=k=>isLakeTheme(activeBackdrop(k));
const defaultPlotTitle=k=>k==='builderLake'?'我的空地 1':isExample(k)?biomes[k].name:themes.includes(k)?'旧存档 · '+themeTitle(k):'我的空地';
const safeShore=w=>Math.min(8.2,Math.max(4.05,Number(w.shoreZ)||0,...w.objects.filter(o=>!['dBridge','dLilyPond','dReeds'].includes(o.id)).map(o=>o.z+.8)));

const root=group(),buildRoot=group();scene.add(root,buildRoot);
const grid=new THREE.GridHelper(size,size,0x90c3b3,0x90c3b3);grid.visible=false;$('grid').setAttribute('aria-pressed','false');$('grid').style.opacity='.55';grid.position.y=.04;grid.material.transparent=true;grid.material.opacity=.26;scene.add(grid);
const ghostRoot=group();ghostRoot.visible=false;scene.add(ghostRoot);let ghostKey='';const cursor=box(scene,0x90d6ab,0,.025,0,.94,.045,.94);cursor.material=new THREE.MeshBasicMaterial({color:0x9bdbb3,transparent:true,opacity:.48});cursor.castShadow=false;cursor.visible=false;
const skyRoot=group();scene.add(skyRoot);let decorAnim=[];
const environment=window.SunlitEnvironment({THREE,mesh,box,sphere,ico,cyl,limb,group,seed,material:builder.material,grass:()=>fineMaterial('grassDemo'),water:()=>fineMaterial('waterDemo'),landscapeMap,root,skyRoot,scene,camera,viewport,soft,buildRoot});
let current='builderLake',mode='view',category='floors',selected='bFoundation',paint=null,rotation=0,level=0,showGrid=false,night=false,weatherIndex=1,roofHidden=false,autoEdge=true;
// 3.5.1 starts a new save namespace. Never automatically read or erase old versions.
const SAVE_KEY='sunlit-garden-life-v35';
const SEASONS=['春季','夏季','秋季','冬季'], SEASON_DAYS=7;
const PETS=window.SunlitPets.SPEC,animalKit=window.SunlitPets.kit(THREE);
let nextPetId=Date.now();
const defaultPet=(kind='cat')=>({id:'p'+(++nextPetId),kind,name:PETS[kind].defaultName,hunger:80,joy:80,bond:0,finds:0,lastHunt:0,pin:'',x:null,z:null,angle:0});
function normalizePet(p){p=p&&Object.hasOwn(PETS,p.kind)?p:defaultPet();if(typeof p.id!=='string'||!p.id)p.id='p'+(++nextPetId);p.name=String(p.name||PETS[p.kind].defaultName).slice(0,16);for(const n of ['hunger','joy','bond'])p[n]=Math.max(0,Math.min(100,Number(p[n])||0));for(const n of ['x','z'])p[n]=Number.isFinite(p[n])?Math.max(-7,Math.min(7,p[n])):null;p.angle=Number.isFinite(p.angle)?p.angle:0;
 p.finds=Number.isSafeInteger(p.finds)&&p.finds>0?p.finds:0;
 p.lastHunt=Number.isSafeInteger(p.lastHunt)?p.lastHunt:0;
 if(!headwear.some(([v,_,n])=>v===p.pin&&n<=p.finds))p.pin='';
 return p}
const allPets=()=>[state.pet,...state.otherPets];
function seasonOf(day){return Math.floor((day-1)/SEASON_DAYS)%4}
function worldWeather(key,day){if(day===1)return key==='harbor'?1:0;let r=seed(day*397+Object.keys(biomes).indexOf(key)*827)(),s=seasonOf(day);return s===3?(r<.6?4:5):r<.27?3:r<.46?5:r<.63?1:0}
function normalizeWorld(w,key){w.background=themes.includes(w.background)?w.background:defaultBackground(key);w.title=String(w.title||defaultPlotTitle(key)).slice(0,24);if(!Number.isFinite(w.shoreZ))w.shoreZ=isExample(key)?4.05:w.objects.length?safeShore(w):7.8;w.day=Math.max(1,Math.floor(w.day||1));w.harvest=Math.max(0,Number(w.harvest)||0);w.inventory=w.inventory||{};flowerShop.normalize(w);w.pet=normalizePet(w.pet);const known=new Set([w.pet.id]);w.otherPets=Array.isArray(w.otherPets)?w.otherPets.filter(p=>p&&Object.hasOwn(PETS,p.kind)).map(normalizePet).filter(p=>{if(known.has(p.id))p.id='p'+(++nextPetId);known.add(p.id);return true}):[];if(!Number.isInteger(w.weather)||w.weather<0||w.weather>5)w.weather=worldWeather(w.background,w.day);return w}
function validArt(a){return !a||(typeof a.data==='string'&&a.data.length<=130000&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(a.data)&&[a.w,a.h,a.x,a.y].every(Number.isFinite)&&a.w>=.15&&a.w<=1.2&&a.h>=.15&&a.h<=1.4&&Math.abs(a.x)<=.6&&a.y>=.15&&a.y<=1.5)}
function validSave(v){if(!v||![1,2].includes(v.version)||!v.worlds||Array.isArray(v.worlds)||!Object.keys(v.worlds).length)return false;return Object.entries(v.worlds).every(([key,w])=>validPlotKey(key)&&w&&Array.isArray(w.objects)&&w.objects.length<=SunlitLevels.LIMIT&&w.objects.every(o=>o&&items.has(o.id)&&typeof o.uid==='string'&&[o.x,o.z,o.r,o.l,o.c].every(Number.isFinite)&&Math.abs(o.x)<=bounds&&Math.abs(o.z)<=bounds&&Number.isInteger(o.l)&&o.l>=0&&o.l<SunlitLevels.MAX&&validArt(o.art)))}
let saved={version:2,current,worlds:{}};try{const v=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(validSave(v))saved=v;}catch{}
saved.version=2;if(!saved.buildEdition){saved.current='builderLake';saved.buildEdition=true;}
let stacks={},models=new Map(),seq=Date.now(),state;
function obj(id,x,z,extra={}){return {uid:'o'+(++seq),id,x,z,r:0,l:0,c:items.get(id).col,stage:0,watered:false,...extra}}
function legacyStarter(key){if(key==='fineLake'){
let objects=[obj('fineCafe',0,-1),obj('fineTree',-3,-2,{c:0x779c72}),obj('fineTree',3,-3,{c:0x91a976}),obj('finePlanter',-3,1),obj('finePlanter',3,1),obj('bench',3,2),obj('streetlight',-4,2),obj('streetlight',4,2),obj('cat',1,2),obj('crate',-2,2),obj('pot',-3,1),obj('flowers',-4,3),obj('flowers',4,3),obj('rose',3,-1),obj('mail',-3,0)];
for(let x=-2;x<=2;x++)objects.push(obj('pavement',x,2));for(let x=-2;x<=2;x++)objects.push(obj('path',x,3));
for(let x=-5;x<=-4;x++)for(let z=-2;z<=-1;z++){objects.push(obj('soil',x,z));objects.push(obj(z===-1?'wheat':'tomato',x,z,{stage:1,watered:true}))}
return {day:1,harvest:0,objects};}if(key==='harbor'){
let objects=[obj('mart',-2,-2),obj('lighthouse',5,-5),obj('shopPole',-5,1),obj('car',-3,4),obj('utility',-6,-4),obj('utility',-6,2),obj('traffic',-5,3),obj('streetlight',4,4),obj('streetlight',5,0),obj('palm',-5,-5),obj('palm',2,-5),obj('palm',5,-2),obj('guardrail',5,2,{r:Math.PI/2}),obj('guardrail',5,3,{r:Math.PI/2}),obj('guardrail',5,4,{r:Math.PI/2}),obj('guardrail',5,5,{r:Math.PI/2}),obj('guardrail',5,6,{r:Math.PI/2}),obj('surf',1,0),obj('pot',2,0,{c:0xb78262}),obj('pot',4,1),obj('pot',4,3),obj('vending',-5,0),obj('mail',-5,1),obj('bench',3,-2,{r:Math.PI/2}),obj('flowers',-5,-2),obj('hedge',-6,-1),obj('hedge',-6,0),obj('hedge',-6,1),obj('beachChair',6,2,{r:-Math.PI/2}),obj('beachChair',6,3,{r:-Math.PI/2}),obj('cat',1,1),obj('crate',2,1),obj('apple',3,-4),obj('bollard',3,5),obj('bollard',4,5),obj('bollard',-4,5)];

for(let x=2;x<=4;x++)objects.push(obj('crosswalk',x,6));
for(let x=2;x<=3;x++)for(let z=-6;z<=-5;z++){objects.push(obj('soil',x,z));objects.push(obj(['wheat','tomato','carrot','sunflower'][(x-2)*2+z+6],x,z,{stage:z===-5?2:1,watered:true}))}
return {day:1,harvest:0,objects};}
const b=biomes[key];let objects=[obj(b.style,1,-1),obj('oak',-5,-3,{c:b.tree}),obj(key==='coast'?'palm':'cherry',5,-3,{c:key==='autumn'?0xdca675:items.get('cherry').col}),obj('bench',4,1),obj('lamp',3,2),obj('well',-1,-3),obj('pond',-5,3),obj('flowers',-2,-2),obj('flowers',4,3,{c:0xedb3c0}),obj('hedge',5,0),obj('cat',3,0),obj('chicken',-4,2),obj('crate',-2,-3),obj('mail',1,2),obj('barrel',3,-3),obj(key==='coast'?'cottage':key==='alpine'?'barn':'coastHouse',-3,-5,{r:Math.PI/2}),obj('table',4,-1),obj('umbrella',5,-1),obj('apple',-6,-1),obj('rose',2,3),obj('whitefence',3,4),obj('whitefence',4,4),obj('lamp',-1,4)];
for(let z=1;z<=5;z++)objects.push(obj('path',0,z));for(let x=-3;x<=0;x++)objects.push(obj('path',x,-3));for(let x=1;x<=4;x++)objects.push(obj('woodpath',x,1));for(let x=-3;x<=-2;x++)for(let z=1;z<=3;z++){objects.push(obj('soil',x,z));objects.push(obj(['carrot','tomato','wheat','cabbage','strawberry','pumpkin'][(x+3)*3+z-1],x,z,{stage:z===3?2:1,watered:z!==1}))}
for(let x=-3;x<=-2;x++)objects.push(obj('whitefence',x,4));for(let z=1;z<=3;z++)objects.push(obj('whitefence',-4,z,{r:Math.PI/2}));return {day:1,harvest:0,objects}}
function exampleWorld(key){
 const raw=window.SunlitTemplates(key),seen=new Set(),objects=[],raised=new Set(raw.objects.filter(o=>o.id==='dRetaining'&&o.l===0).map(o=>o.x+','+o.z));
 for(const v of raw.objects){const a=items.get(v.id);if(!a)throw Error('样板缺少组件 '+v.id);
   let canonical=isEdge(a)?a.slot+'|'+v.l+'|'+(raised.has(v.x+','+v.z)?'.6':'0')+'|'+JSON.stringify(edgePosition(v.x,v.z,v.r))+(a.slot==='facade'?'|'+a.id:''):[a.slot,v.x,v.z,v.l].join('|');
   if(seen.has(canonical))continue;seen.add(canonical);
   objects.push(obj(v.id,v.x,v.z,{l:v.l,r:v.r,stage:v.stage||0,...(v.c===undefined?{}:{c:v.c})}));
 }
 return {...raw,objects}
}
function starter(key){
 if(isExample(key))return exampleWorld(key);
 // All ordinary plots begin empty; legacy content is loaded from saved worlds only.
 return {day:1,harvest:0,objects:[],background:defaultBackground(key),title:defaultPlotTitle(key),shoreZ:7.8}
}
function modularDemo(key){
 const o=[],put=(id,x,z,l=0,r=0,c)=>o.push(obj(id,x,z,{l,r,...(c===undefined?{}:{c})})),q=Math.PI/2;
 const z0=-2;
 for(const [x0,floors,facade] of [[-2,2,'brick'],[0,1,'plaster']]){
  for(let l=0;l<floors;l++){
   for(let x=x0;x<=x0+1;x++)for(let z=z0;z<=z0+2;z++)put(l?'bFloorWood':'bFoundation',x,z,l);
   for(let x=x0;x<=x0+1;x++){
    put(l?(x===x0?'bWindow':'bCurtain'):(x===x0?(facade==='brick'?'bArchDoor':'bBlueDoor'):'bShopGlass'),x,z0+2,l,0);
    put(l?'bCurtain':facade==='brick'?'bBrick':'bPlaster',x,z0,l,2*q);
   }
   for(let z=z0;z<=z0+2;z++){
    if(x0===-2||l>0)put(z===z0+1?'bWindow':'bBrick',x0,z,l,3*q);
    if(x0===0||l>0)put(z===z0+1?'bBlueWindow':facade==='brick'?'bBrick':'bPlaster',x0+1,z,l,q);
   }
  }
  let top=floors-1;
  for(let z=z0;z<=z0+2;z++){put(facade==='brick'?'bSlateL':'bRoofL',x0,z,top);put(facade==='brick'?'bSlateR':'bRoofR',x0+1,z,top)}
  for(let x=x0;x<=x0+1;x++){put(x===x0?'bGableL':'bGableR',x,z0+2,top);put(x===x0?'bGableR':'bGableL',x,z0,top,2*q)}
  put('bChimney',x0,z0+1,top);put('bAwning',x0+1,z0+2,0,0,facade==='brick'?0xc4936d:0xc37355);put('bLantern',x0,z0+2,0);
  put('bFlowerbox',x0+1,z0+2,top);put('bGutter',x0+1,z0+2,top);
  put('bStairs',x0,z0+3,0,2*q);
 }
 put('bBalcony',-2,0,1);put('bIvy',-2,-1,0,3*q);put('bShopSign',1,0,0);put('bCornice',-2,0,0);put('bCornice',-1,0,0);
 for(let x=-3;x<=2;x++)put('bFloorStone',x,1);
 put('bench',3,1);put('pot',-3,0);put('fineTree',4,-3);put('fineTree',-4,-3);put('flowers',3,1);put('streetlight',3,2);
 for(let x=-5;x<=-4;x++)for(let z=-1;z<=0;z++){put('soil',x,z);put(z===0?'tomato':'wheat',x,z)}
 return {day:1,harvest:0,objects:o};
}
function getWorld(key){return normalizeWorld(saved.worlds[key]||(saved.worlds[key]=starter(key)),key)}
// Keep new large structural edits within the same import and object limits.
function saveFits(objects){
 if(objects.length>SunlitLevels.LIMIT)return false;
 const candidate={...saved,worlds:{...saved.worlds,[current]:{...state,objects}}};
 return new Blob([JSON.stringify(candidate)]).size<=5*1024*1024-1024
}
function persist(show=false){saved.current=current;saved.savedAt=new Date().toISOString();try{localStorage.setItem(SAVE_KEY,JSON.stringify(saved));$('save-status').textContent='已自动保存';if(show){handbook?.finish('save');notice('已保存所有场景、农场、宠物和季节。')}}catch(e){$('save-status').textContent='存档失败 · 请导出';if(show)notice('浏览器禁止本地保存，请导出存档。');}}
function exportSave(){persist();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(saved)],{type:'application/json'}));a.download='晴日小筑-存档-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);notice('已导出全部场景存档。')}
async function importSave(file){if(!file)return;try{if(file.size>5*1024*1024)throw Error('存档过大');const v=JSON.parse(await file.text());if(!validSave(v))throw Error('存档格式无效');if(!confirm('导入会替换当前所有场景进度，建议先导出备份。确定继续？'))return;saved=v;saved.version=2;stacks={};switchBiome(validPlotKey(v.current)?v.current:'builderLake');notice('已恢复备份存档。');}catch(e){notice('导入失败：'+e.message)}finally{$('import-file').value=''}}
function settleCare(action,pet){
 handbook?.finish('pet');
 // Reward only after the on-scene animal performs the action.
 if(action==='feed'){
  const food=Object.keys(state.inventory).find(id=>state.inventory[id]>0&&CROPS[id]&&!isBed(id));
  if(food)state.inventory[food]--;
  pet.hunger=Math.min(100,pet.hunger+30);pet.bond=Math.min(100,pet.bond+2);
  notice(pet.name+' 吃饱啦 · '+(food?'消耗一份'+items.get(food).name:'免费食物')+' · 亲密度 +2');
 }else{
  pet.joy=Math.min(100,pet.joy+24);pet.bond=Math.min(100,pet.bond+3);
  notice(pet.name+' 玩得很开心 · 亲密度 +3');
 }
 updateLifeUI();persist();
}
function updateLifeUI(){const p=state.pet,s=seasonOf(state.day);$('season').textContent=SEASONS[s]+' '+((state.day-1)%SEASON_DAYS+1)+'/'+SEASON_DAYS;$('pet-label').textContent=PETS[p.kind].name+' · '+p.name;$('pet-name').value=p.name;$('pet-kind').value=p.kind;$('pet-hunger').value=p.hunger;$('pet-joy').value=p.joy;$('pet-bond').textContent=p.bond;renderPetUI();$('harvest-bag').textContent=Object.entries(state.inventory).filter(([id,n])=>CROPS[id]&&n>0).map(([id,n])=>items.get(id).name+' × '+n).join(' · ')||'暂无收获';$('weather-select').value=String(state.weather);$('season-select').value=String(s);const thirsty=SunlitFarmBatch.waterable(state.objects,CROPS,state.weather===3).length,ripe=SunlitFarmBatch.ripe(state.objects,CROPS).length;$('farm-water-all').textContent='全部浇水（'+thirsty+'）';$('farm-water-all').disabled=!thirsty;$('farm-harvest-all').textContent='收获成熟作物（'+ripe+'）';$('farm-harvest-all').disabled=!ripe;window.GardenMusic?.sync(s,state.weather)}
const petRoot=group(),petPropRoot=group();scene.add(petRoot,petPropRoot);
const pondRuntime=pondKit.createRuntime({scene,getState:()=>state,record,persist,notice,selectAsset:id=>{category='nature';$('asset-search').value='';selectAsset(id);renderCatalog()},refresh,dirty:()=>{dirty=true},focus:row=>{setMode('view');center.set(row.x,.14,row.z);zoom=3;elevation=.66;resize()}});
const petActors=new Map();let petAction='move',petTask=null,petTick=0,petSerial=0,petTargeting=false,petSocial=null,nextPetSocial=0;
const headwear=[['','不佩戴',0],['bow','樱红蝴蝶结',0],['spring','雏菊发夹',1],['citrus','小橘子',2],['blue','蓝蝶发夹',3]];
function showOutfits(p){
 const found=p.finds||0,wear=$('pet-style');
 if(wear.dataset.key!==p.id+'-'+found){
  wear.replaceChildren(...headwear.map(([id,label,min])=>{
   const op=new Option(label+(min>found?' · 寻宝 '+min+' 次':''),id);op.disabled=min>found;return op
  }));
  wear.dataset.key=p.id+'-'+found
 }
 wear.value=p.pin||'';
 const busy=petTask?.action==='hunt'&&petTask.id===p.id,done=p.lastHunt===state.day;
 $('pet-hunt').textContent=busy?'寻找中…':done?'明日寻宝':'寻宝';
 $('pet-hunt').disabled=busy||done;
 $('hunt-count').textContent='已找到 '+found+' 次';
 $('pet-hunt').title='每只伙伴每天一次，找到后获得一束花和亲密度，前三次解锁头饰'
}
$('pet-style').onchange=e=>{
 const pet=state.pet,pin=e.target.value;
 if(!headwear.some(([v,_,n])=>pin===v&&n<=(pet.finds||0)))return;
 record();pet.pin=pin;const actor=petActors.get(pet.id);
 if(actor)animalKit.dress(actor.rig,pin);
 dirty=true;persist();notice(pet.name+(pin?' 已戴上新头饰 · 试试跟拍':' 已摘下头饰'))
};
function findTreasure(){
 const p=state.pet;
 if(p.lastHunt===state.day)return;
 const id=['aPoppy','aIris','aDaisy'][p.finds%3];
 p.finds++;p.lastHunt=state.day;
 p.joy=Math.min(100,p.joy+12);p.bond=Math.min(100,p.bond+3);
 state.inventory[id]=(Number(state.inventory[id])||0)+3;
 const unlock=headwear.find(h=>h[2]===p.finds);
 if(unlock){
  if(!p.pin){p.pin=unlock[0];animalKit.dress(petActors.get(p.id).rig,p.pin)}
 }
 handbook?.finish('hunt');updateLifeUI();persist();
 const msg='找到'+items.get(id).name.slice(3)+' × 3'+(unlock?' · 解锁'+unlock[1]:' · 亲密度 +3');
 notice(msg);if(petCamera)$('pet-film-name').textContent=p.name+' ✓';
}
$('pet-hunt').onclick=()=>{
 const pet=state.pet,actor=petActors.get(pet.id);
 if(!actor){notice('请先为伙伴腾出一点活动空间');return}
 if(pet.lastHunt===state.day||petTask?.action==='hunt')return;
 const p=actor.rig.root.position,angle=Math.random()*Math.PI*2;
 const x=p.x+Math.cos(angle)*3.2,z=p.z+Math.sin(angle)*3.2;
 if(!launchPetTask(x,z,'hunt'))return;
 setPetTargeting(false);showOutfits(pet);
 if(!petCamera)togglePetCamera();
 notice(pet.name+' 出发寻宝 · 走到花包旁再挖开它')
};
const petTools={move:['移动','点场景选择位置，伙伴会找附近能走到的地方'],feed:['喂食','点场景放置食物，伙伴自动走向附近合适位置'],wand:['逗猫棒','点场景挥动逗猫棒，小猫会追来扑抓'],ball:['滚球','点场景放置小球，伙伴会跑去玩'],brush:['抚摸梳毛','点场景放置梳子，伙伴走来享受梳毛'],scratch:['逗鸡','点场景摆下啄食玩具，小鸡会走来啄食'],social:['伙伴打闹','点另一只宠物，或从右边选择名字，一起玩耍']};
const petField=window.SunlitPets.field(THREE);
// A moving close-up with manual orbit and zoom. Restore the player's previous
// camera when they leave. This is purely a view, independent of walk/park state.
let petCamera=null;
function stopPetCamera(restore=true){
 if(!petCamera)return;
 if(restore){center.copy(petCamera.center);zoom=petCamera.zoom;elevation=petCamera.elevation;azimuth=petCamera.azimuth}
 petCamera=null;$('pet-focus').textContent='跟拍';$('pet-focus').setAttribute('aria-pressed','false');
 $('pet-film').hidden=true;$('viewport').classList.remove('tracking-pet');
 if(restore)resize()
}
function followPet(actor,dt,force=false){
 const p=actor.rig.root.position;
 const h=PETS[actor.pet.kind].height;
 const weight=force?1:1-Math.exp(-dt*12);
 const z=actor.rig.legs.length===2?.015:0;
 center.x+=(p.x-center.x)*weight;center.y+=(p.y+h*.48-center.y)*weight;center.z+=(p.z+z-center.z)*weight;
 cameraUpdate()
}
function togglePetCamera(){
 if(petCamera){stopPetCamera();return}
 const a=petActors.get(state.pet.id);if(!a){notice('先为这只伙伴腾出活动空间。');return}
 setPetTargeting(false);
 petCamera={center:center.clone(),azimuth,elevation,zoom};
 const h=PETS[a.pet.kind].height,span=isLakeWorld(current)?12.2:activeBackdrop(current)==='harbor'?19.5:22;
 zoom=span/(h*2.32+.59);azimuth=a.rig.root.rotation.y+.78;elevation=.285;
 $('pet-focus').textContent='退出';$('pet-focus').setAttribute('aria-pressed','true');
 $('viewport').classList.add('tracking-pet');$('pet-film').hidden=false;
 $('pet-film-name').textContent=a.pet.name;
 followPet(a,0,true);handbook?.finish('pet');resize();notice('跟拍中 · 拖动旋转，双指缩放，轻点伙伴摸摸头')
}
function strokePet(){
 const a=petActors.get(state.pet.id);if(!a||a.stroke)return;
 clearPetTask();clearPetSocial();record();a.path=[];handbook?.finish('pet');a.stroke=1.65;a.pauseUntil=performance.now()+3600;
 a.pet.joy=Math.min(100,a.pet.joy+5);a.pet.bond=Math.min(100,a.pet.bond+1);
 a.pet.x=a.rig.root.position.x;a.pet.z=a.rig.root.position.z;a.pet.angle=a.rig.root.rotation.y;
 updateLifeUI();persist();notice(a.pet.name+' 舒服地眯起了眼睛 · 亲密度 +1');dirty=true;
}
function petSpace(pet,feeding=false){
 const spec=PETS[pet.kind];
 return feeding||petTask?.id===pet.id&&['feed','hunt'].includes(petTask.action)&&petTask.phase==='interact'?spec.grazing:spec.clearance
}
function petCellAllowed(x,z,pet=state.pet,ignore=null,staticOnly=false,clearance=1,feeding=false){
 const radius=clearance<1?clearance:petSpace(pet,feeding);
 if(!petField.allows(x,z,radius,clearance<1?.39:PETS[pet.kind].height))return false;
 if(!staticOnly&&petTask&&petTask.id!==pet.id&&petTask.action!=='move'){
  const p=petTask.prop.root.position;
  if((x-p.x)**2+(z-p.z)**2<(radius+.29)**2)return false
 }
 if(!staticOnly)for(const actor of petActors.values()){
  if(actor.pet===pet||actor.pet===ignore)continue;
  const p=actor.rig.root.position,limit=radius+petSpace(actor.pet)+.025;
  if((x-p.x)**2+(z-p.z)**2<limit*limit)return false
 }
 return true
}
function petPlan(actor,target,action){
 const {pet}=actor,walk=(x,z)=>petCellAllowed(x,z,pet);
 const goal=(action==='feed'||action==='hunt')?(x,z)=>petCellAllowed(x,z,pet,null,false,1,true):walk;
 const propRadius=action==='wand'?.41:action==='ball'?.28:action==='brush'?.36:.30;
 return window.SunlitPets.planInteraction(actor.rig.root.position,target,pet.kind,action,walk,goal,(x,z)=>petCellAllowed(x,z,pet,null,false,propRadius));
}
// Sample both the ground and the raised walkable surfaces under each actual foot.
function posePet(actor,time,action='idle',phase=0,walking=false){
 const {rig,feet}=actor,p=rig.root.position,angle=rig.root.rotation.y,s=Math.sin(angle),c=Math.cos(angle);
 p.y=petField.height(p.x,p.z);
 const sample=(l,stride)=>{
  const z=l.z+stride+.016;
  return petField.height(p.x+c*l.x+s*z,p.z-s*l.x+c*z,Math.min(.075,l.sole*1.35))-p.y;
 };
 feet.mean=0;
 for(let i=0;i<rig.legs.length;i++){
  const l=rig.legs[i],h=sample(l,walking?l.step||0:0);
  feet[i]=h;feet.mean+=h/rig.legs.length
 }
 animalKit.animate(rig,time,action,phase,walking,actor.travel,feet);
 let diff=false;
 for(let i=0;i<rig.legs.length;i++){
  const l=rig.legs[i],h=sample(l,l.step);
  if(h!==feet[i]){feet.mean+=(h-feet[i])/rig.legs.length;feet[i]=h;diff=true}
 }
 if(diff)animalKit.animate(rig,time,action,phase,walking,actor.travel,feet)
}
function movePetStep(actor,dt,task,socialActor,t){
 const {rig,pet}=actor,pos=rig.root.position,tar=actor.path[0];
 const dx=tar.x-pos.x,dz=tar.z-pos.z,d=Math.hypot(dx,dz);
 const speed=PETS[pet.kind].speed*(socialActor||task&&['ball','wand','hunt'].includes(task.action)?1.18:1);
 const heading=Math.atan2(dx,dz),diff=heading-rig.root.rotation.y;
 const turn=Math.atan2(Math.sin(diff),Math.cos(diff)),limit=dt*7.5;
 if(d>.001)rig.root.rotation.y+=THREE.MathUtils.clamp(turn,-limit,limit);
 if(d>.001&&Math.abs(turn)>limit+.24)return false;
 const step=Math.min(d,dt*speed),to=step>=d?tar:{x:pos.x+dx/d*step,z:pos.z+dz/d*step};
 const ok=window.SunlitPets.segment(pos,to,actor.walkable);
 if(ok){
  actor.wait=0;pos.x=to.x;pos.z=to.z;actor.travel+=step;
  if(step>=d){
   actor.path.shift();
   if(!actor.path.length){pet.x=pos.x;pet.z=pos.z;pet.angle=rig.root.rotation.y}
  }
  return step>.0001
 }
 // Wait briefly for passing animals, then plan again from the actual position.
 actor.wait+=dt;
 if(actor.wait<.38)return false;
 actor.wait=0;actor.path=[];
 if(task){
  const plan=task.retries++<3&&petPlan(actor,task.request,task.action);
  if(plan){actor.path=plan.path;task.goal=plan.goal;task.prop.root.position.set(plan.prop.x,petField.height(plan.prop.x,plan.prop.z),plan.prop.z)}
  else{clearPetTask();notice('前面暂时走不通，试试另一块空地。')}
 }else if(socialActor){
  const partner=petActors.get(petSocial.b);
  const target=partner?.rig.root.position;
  if(actor!==partner&&target&&petSocial.retries++<2)actor.path=window.SunlitPets.route(pos,petSocial.goal,actor.walkable)||[];
  if(!actor.path.length)clearPetSocial()
 }else actor.pauseUntil=t+1100+Math.random()*800;
 return false
}
function nearestPetCell(px,pz,pet){let best=null,dist=Infinity;for(let ix=-14;ix<=14;ix++)for(let iz=-14;iz<=14;iz++){
 const x=ix/2,z=iz/2,d=(x-px)**2+(z-pz)**2;if(d<dist&&petCellAllowed(x,z,pet)){dist=d;best={x,z}}}return best}
function randomPetCell(pet){for(let i=0;i<32;i++){let x=Math.round((Math.random()*14-7)*2)/2,z=Math.round((Math.random()*14-7)*2)/2;if(petCellAllowed(x,z,pet))return {x,z}}return null}
function disposePetUnique(root){root.traverse(m=>{if(m.userData.uniqueGeo)m.geometry?.dispose()})}
function clearPetSocial(){
 if(!petSocial)return;
 for(const id of [petSocial.a,petSocial.b]){const actor=petActors.get(id);if(actor){actor.path=[];actor.pauseUntil=performance.now()+3500;actor.pet.x=actor.rig.root.position.x;actor.pet.z=actor.rig.root.position.z;actor.pet.angle=actor.rig.root.rotation.y;}}
 petSocial=null;nextPetSocial=performance.now()+7500;dirty=true;
}
function clearPetTask(){
 if(petTask){const actor=petActors.get(petTask.id);if(actor){actor.path=[];actor.wait=0;actor.pauseUntil=performance.now()+1800;const p=actor.rig.root.position;actor.pet.x=p.x;actor.pet.z=p.z;actor.pet.angle=actor.rig.root.rotation.y;}petPropRoot.remove(petTask.prop.root);disposePetUnique(petTask.prop.root);const hunting=petTask.action==='hunt';petTask=null;if(hunting)showOutfits(state.pet);}
 dirty=true;
}
function addPetActor(pet,i=0){
 const savedPosition=pet.x!==null&&pet.z!==null;
 const target=savedPosition&&petCellAllowed(pet.x,pet.z,pet)?{x:pet.x,z:pet.z}:
  nearestPetCell(savedPosition?pet.x:i%2?2.6:-2.8,savedPosition?pet.z:Math.min(5,2+Math.floor(i/2)*.75),pet);
 if(!target)return false;
 const rig=animalKit.make(pet.kind);pet.x=target.x;pet.z=target.z;rig.root.position.set(target.x,.015,target.z);rig.root.rotation.y=pet.angle;
 rig.root.userData.petId=pet.id;rig.offset=i*.721;animalKit.dress(rig,pet.pin);rig.root.traverse(m=>{m.userData.petId=pet.id});petRoot.add(rig.root);
 const actor={pet,rig,path:[],travel:0,feet:[],wait:0,walkable:(x,z)=>petCellAllowed(x,z,pet),
  pauseUntil:performance.now()+2000+i*760,stay:!!pet.parked};
 petActors.set(pet.id,actor);posePet(actor,0);return true;
}
function refreshPet(){
 stopPetCamera();
 clearPetTask();clearPetSocial();
 for(const actor of petActors.values()){petRoot.remove(actor.rig.root);disposePetUnique(actor.rig.root)}petActors.clear();
 allPets().forEach((pet,i)=>addPetActor(pet,i));
 petTick=0;renderPetUI();dirty=true;
}
function adoptPet(kind){
 stopPetCamera();
 if(!Object.hasOwn(PETS,kind))return;
 clearPetTask();clearPetSocial();record();const pet=defaultPet(kind),base=pet.name,used=new Set(allPets().map(p=>p.name));let n=2;
 while(used.has(pet.name))pet.name=base+' '+n++;
 state.otherPets.push(state.pet);state.pet=pet;
 // Add only the new pet; existing animals stay in their current locations.
 const visible=addPetActor(pet,allPets().length-1);updateLifeUI();persist();dirty=true;
 handbook?.finish('pet');notice(visible?'欢迎新伙伴 '+pet.name+' · 共 '+allPets().length+' 只':'已领养 '+pet.name+'，当前地块太拥挤；腾出空地后即可出现');
}
function selectPet(id){
 if(state.pet.id===id)return;stopPetCamera();
 const ix=state.otherPets.findIndex(p=>p.id===id);if(ix<0)return;
 clearPetTask();clearPetSocial();record();const next=state.otherPets[ix];state.otherPets[ix]=state.pet;state.pet=next;
 if(petAction==='wand'&&next.kind!=='cat'||petAction==='scratch'&&next.kind!=='chicken'||petAction==='ball'&&!['cat','dog','rabbit','panda'].includes(next.kind))petAction=PETS[next.kind].toy;
 updateLifeUI();persist();notice('正在照顾 '+state.pet.name);dirty=true;
}
function renderPetUI(){
 const p=state.pet;if(!p)return;showOutfits(p);if(petAction==='wand'&&p.kind!=='cat'||petAction==='scratch'&&p.kind!=='chicken'||petAction==='ball'&&!['cat','dog','rabbit','panda'].includes(p.kind))petAction=PETS[p.kind].toy;
 for(const id of ['pet-active','pet-scene-select']){
  const el=$(id);if(!el)continue;const opts=allPets().map(p=>[p.id,PETS[p.kind].name+' · '+p.name]);const key=JSON.stringify(opts);
  if(el.dataset.opts!==key){el.replaceChildren(...opts.map(([id,n])=>new Option(n,id)));el.dataset.opts=key;}el.value=p.id;
 }
 const total=allPets().length,visible=petActors.size;$('pet-count').textContent=total+' 只';$('pet-scene-count').textContent=total+' 只'+(visible<total?' · '+visible+' 在场':'');
 if(mode==='pet'){$('selected-name').textContent='宠物 · '+p.name;$('selected-desc').textContent=petTools[petAction][1]}
 const socialSelect=$('pet-social-target');if(socialSelect){socialSelect.hidden=petAction!=='social'||total<2;const opts=allPets().filter(q=>q.id!==p.id).map(q=>[q.id,PETS[q.kind].name+' · '+q.name]);const key=JSON.stringify(opts);if(socialSelect.dataset.opts!==key){socialSelect.replaceChildren(new Option('选择玩伴',''),...opts.map(([id,n])=>new Option(n,id)));socialSelect.dataset.opts=key;}}
 $('pet-action-status').textContent=petTools[petAction][1];$('pet-compact-label').textContent=petTools[petAction][0];$('pet-compact-prompt').textContent=petTools[petAction][1];$('pet-scene-name').textContent=p.name+' · 饱腹 '+Math.round(p.hunger)+' · 快乐 '+Math.round(p.joy);
 $('pet-remove').disabled=allPets().length<2;
 document.querySelectorAll('[data-pet-action]').forEach(b=>{let a=b.dataset.petAction;b.classList.toggle('active',a===petAction);b.setAttribute('aria-pressed',String(a===petAction));b.hidden=a==='wand'&&p.kind!=='cat'||a==='scratch'&&p.kind!=='chicken'||a==='ball'&&!['cat','dog','rabbit','panda'].includes(p.kind)||a==='social'&&total<2});
}
function setPetAction(action,enter=true){
 stopPetCamera();
 if(action==='wand'&&state.pet.kind!=='cat')action=PETS[state.pet.kind].toy;
 if(action==='ball'&&!['cat','dog','rabbit','panda'].includes(state.pet.kind))action=PETS[state.pet.kind].toy;
 if(action==='scratch'&&state.pet.kind!=='chicken')action=PETS[state.pet.kind].toy;
 if(action==='social'&&allPets().length<2){notice('先领养第二只伙伴，就能一起玩耍。');return}
 if(enter&&mode!=='pet')setMode('pet');petAction=action;setPetTargeting(true);renderPetUI();notice(petTools[action][1]);dirty=true;
}
function setPetTargeting(active){
 petTargeting=active;const bar=$('pet-toolbar'),compact=$('pet-compact');bar.classList.toggle('targeting',active);compact.hidden=!active;bar.setAttribute('aria-label',active?'宠物工具放置模式':'场景宠物互动');
}
function launchPetTask(x,z,action=petAction){
 const pet=state.pet;let actor=petActors.get(pet.id);
 if(!actor){addPetActor(pet);actor=petActors.get(pet.id);}
 if(!actor){notice('这位伙伴暂时找不到能站立的位置，请移动少量家具。');return}
 if(action==='social'){notice('请直接点击另一只宠物，让它们一起玩耍。');return}
 const plan=petPlan(actor,{x,z},action);
 if(!plan){notice('伙伴暂时被建筑围住，请打开通道或先搬开邻近物品。');return}
 clearPetTask();clearPetSocial();record();
 // Precise reachable ground target even if the click landed on furniture, wall or water.
 const prop=animalKit.prop(action,PETS[pet.kind].food);prop.root.position.set(plan.prop.x,petField.height(plan.prop.x,plan.prop.z),plan.prop.z);petPropRoot.add(prop.root);
 actor.stroke=0;actor.path=plan.path;actor.pauseUntil=Infinity;actor.stay=action==='move'||action==='hunt'&&!!pet.parked;pet.parked=actor.stay;
 petTask={request:{x,z},serial:++petSerial,id:pet.id,prop,action,phase:'walk',elapsed:0,duration:action==='move'?.45:action==='feed'?2.3:2.7,goal:plan.goal,retries:0};
 persist();notice(pet.name+(action==='move'?' 正在走向选定位置':action==='feed'?' 往食物走来':' 对玩具感兴趣，正在走来')+(plan.adjusted?' · 已自动调整到附近可达空地':''));dirty=true;return true;
}
function petHit(e){
 const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);ray.setFromCamera(pointer,camera);
 const hit=ray.intersectObjects(petRoot.children,true).find(v=>v.object.visible);
 if(hit){const id=hit.object.userData.petId;if(id){
  if(petTargeting&&petAction==='social'){if(id===state.pet.id){notice('请选择另一只宠物。');return true}startPetSocial(state.pet.id,id,true);return true;}
  if(!petTargeting){if(id===state.pet.id)strokePet();else selectPet(id);return true}
 }}
 return false;
}
function startPetSocial(aId,bId,manual=false){
 const a=petActors.get(aId),b=petActors.get(bId);if(!a||!b||a===b)return false;
 const A=a.rig.root.position,B=b.rig.root.position,gap=petSpace(a.pet)+petSpace(b.pet)+.045;
 const d=Math.hypot(A.x-B.x,A.z-B.z)||.01;
 if(!manual&&(!(!a.stay&&!b.stay&&!a.path.length&&!b.path.length)||d>2.65||d<.3||petTask||petSocial))return false;
 const walkable=a.walkable,near=(x,z)=>walkable(x,z)&&Math.hypot(x-B.x,z-B.z)>=gap-.015&&
  window.SunlitPets.segment({x,z},B,(x,z)=>petField.allows(x,z,.13,.62));
 const plan=window.SunlitPets.planInteraction(A,{x:B.x,z:B.z,distance:gap},a.pet.kind,'social',walkable,near);
 if(!plan||Math.hypot(plan.goal.x-B.x,plan.goal.z-B.z)<gap*.65){if(manual)notice('两位伙伴之间有障碍，请先移动其中一位到附近。');return false}
 if(manual){clearPetTask();clearPetSocial();record();}
 a.stroke=b.stroke=0;a.path=plan.path;b.path=[];a.pauseUntil=b.pauseUntil=Infinity;petSocial={a:aId,b:bId,phase:'approach',time:0,manual,goal:plan.goal,retries:0};dirty=true;
 if(manual)notice(a.pet.name+' 正去找 '+b.pet.name+' 一起玩');return true;
}
function maybePetSocial(t){
 if(t<nextPetSocial||petTask||petSocial)return;
 nextPetSocial=t+7000+Math.random()*5500;const actors=[...petActors.values()].filter(a=>!a.stay&&!a.path.length&&!a.stroke&&a.pauseUntil<t);
 // Idle pairs are chosen by proximity; there is never teleporting through a wall.
 actors.sort(()=>Math.random()-.5);
 for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++)if(startPetSocial(actors[i].pet.id,actors[j].pet.id,false))return;
}
function syncPetActors(){
 if(petTask){
  const q=petTask.prop.root.position;
  if(!petField.allows(q.x,q.z,petTask.action==='move'?.06:.30,.35))clearPetTask();
  else q.y=petField.height(q.x,q.z)
 }
 if(petSocial){
  const a=petActors.get(petSocial.a),b=petActors.get(petSocial.b);
  if(!a||!b||!window.SunlitPets.segment(petSocial.goal,b.rig.root.position,(x,z)=>petField.allows(x,z,.13,.62)))clearPetSocial()
 }
 for(const actor of petActors.values()){
  const p=actor.rig.root.position;
  if(!petCellAllowed(p.x,p.z,actor.pet,null,true)){
   const target=nearestPetCell(p.x,p.z,actor.pet);if(target){p.set(target.x,.015,target.z);actor.pet.x=target.x;actor.pet.z=target.z;actor.path=[];if(petTask?.id===actor.pet.id)clearPetTask();if(petSocial&&(petSocial.a===actor.pet.id||petSocial.b===actor.pet.id))clearPetSocial();}else{if(petTask?.id===actor.pet.id)clearPetTask();if(petSocial&&(petSocial.a===actor.pet.id||petSocial.b===actor.pet.id))clearPetSocial();petRoot.remove(actor.rig.root);disposePetUnique(actor.rig.root);petActors.delete(actor.pet.id);}
  }
 }
 allPets().forEach((pet,i)=>{if(!petActors.has(pet.id))addPetActor(pet,i)});
}
function animatePet(t){
 if(!petActors.size){stopPetCamera();return}
 const dt=petTick?Math.min(.24,Math.max(0,(t-petTick)/1000||0)):0;petTick=t;maybePetSocial(t);
 const social=petSocial,socA=social&&petActors.get(social.a),socB=social&&petActors.get(social.b);
 if(social&&(!socA||!socB))clearPetSocial();
 for(const actor of petActors.values()){
  if(actor.path.length>1&&actor.checkedPath!==actor.path){
   actor.checkedPath=actor.path;
   window.SunlitPets.smoothPath(actor.rig.root.position,actor.path,actor.walkable)
  }
  const {pet,rig}=actor,task=petTask?.id===pet.id?petTask:null,socialActor=petSocial&&(petSocial.a===pet.id||petSocial.b===pet.id);
  let action=task?task.action:socialActor&&petSocial.phase==='play'?'social':'idle',walking=false;
  if(actor.path.length)walking=movePetStep(actor,dt,task,socialActor,t);
  if(task&&petTask===task){
   if(!actor.path.length&&!walking&&task.phase==='walk'){
    const p=rig.root.position,q=task.prop.root.position;
    if((action==='feed'||action==='hunt')&&!petCellAllowed(p.x,p.z,pet,null,false,1,true)||
       action!=='move'&&!petCellAllowed(q.x,q.z,pet,null,false,.28)){
     const plan=task.retries++<3&&petPlan(actor,task.request,action);
     if(!plan){clearPetTask();notice('这边太挤了，换个地方互动吧。');continue}
     actor.path=plan.path;task.goal=plan.goal;task.prop.root.position.set(plan.prop.x,petField.height(plan.prop.x,plan.prop.z),plan.prop.z);continue
    }
    task.phase='interact';task.elapsed=0;
    const dx=task.prop.root.position.x-rig.root.position.x,dz=task.prop.root.position.z-rig.root.position.z;
    if(Math.hypot(dx,dz)>.03)rig.root.rotation.y=Math.atan2(dx,dz);
   }
   if(task.phase==='interact'){
    task.elapsed+=dt;
    if(task.elapsed>=task.duration){
     const pos=rig.root.position;pet.x=pos.x;pet.z=pos.z;pet.angle=rig.root.rotation.y;
     if(action==='hunt')findTreasure();else if(action==='move'){notice(pet.name+' 已经到达新位置 · 已保存');persist();}
     else settleCare(action,pet);
     clearPetTask();actor.pauseUntil=t+5000;
    }
   }
   if(petTask===task)animalKit.animateProp(task.prop,t*.001,Math.min(1,task.elapsed/task.duration),task.phase==='walk',rig);
  }else if(!socialActor&&!actor.path.length&&!actor.stay&&t>actor.pauseUntil){
   const tar=randomPetCell(pet);if(tar)actor.path=window.SunlitPets.route(rig.root.position,tar,actor.walkable)||[];
   actor.pauseUntil=t+4500+Math.random()*3000;
  }
  if(actor.stroke>0){
   actor.stroke=Math.max(0,actor.stroke-dt);
   posePet(actor,t*.001,'brush',1-actor.stroke/1.65,false)
  }else posePet(actor,t*.001+(socialActor&&socB===actor?.37:0),task&&petTask===task&&task.phase==='interact'?action:socialActor&&petSocial?.phase==='play'?'social':'idle',task?.phase==='interact'?task.elapsed/task.duration:socialActor&&petSocial?.phase==='play'?Math.min(1,petSocial.time/4):0,walking);
 }
 if(petCamera){
  const actor=petActors.get(state.pet.id);if(actor)followPet(actor,dt);else stopPetCamera()
 }
 if(social&&social===petSocial&&socA&&socB){
  if(social.phase==='approach'&&!socA.path.length&&!socB.path.length){const a=socA.rig.root.position,b=socB.rig.root.position;const d=Math.hypot(a.x-b.x,a.z-b.z),limit=petSpace(socA.pet)+petSpace(socB.pet)+.74;
   if(d>limit){clearPetSocial();if(social.manual)notice('伙伴距离太远，请把它们移动到附近。');}
   else{socA.rig.root.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);socB.rig.root.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);social.phase='play';social.time=0;if(social.manual)notice(socA.pet.name+' 和 '+socB.pet.name+' 正在开心打闹！');}
  }
  if(social===petSocial&&social.phase==='play'){social.time+=dt;
   if(social.time>=4){if(social.manual){for(const a of [socA,socB])a.pet.joy=Math.min(100,a.pet.joy+12);notice(socA.pet.name+' 与 '+socB.pet.name+' 玩得很开心 · 快乐 +12');updateLifeUI();persist();}clearPetSocial();}
  }
 }
 dirty=true;
}
function seasonalVisual(){const s=seasonOf(state.day);environment.setSeason?.(s);const target=[0x93d68d,0x75bc73,0xd9aa61,0xe9f0e9][s];const changes=new Map(),cropUids=new Set(state.objects.filter(o=>items.get(o.id)?.slot==='crop').map(o=>o.uid)),archUids=new Set(state.objects.filter(o=>['build','doors','roof','floors','details','shop','street','interior','small','decor'].includes(items.get(o.id).cat)).map(o=>o.uid));for(let container of [root,buildRoot])container.traverse(m=>{if(!m.isMesh||!m.material?.color||m.userData.environmentOwned)return;if(m.userData.snowCap){m.visible=s===3;return}if(container===buildRoot&&(cropUids.has(m.userData.uid)||archUids.has(m.userData.uid)))return;let base=m.userData.seasonBase||m.material;const col=base.color;let green=col.g>col.r*1.03&&col.g>col.b*1.06,grass=base===fineMaterial('grassDemo')||m.userData.biomeGrass;if(!green&&!grass)return;if(!m.userData.seasonBase)m.userData.seasonBase=base;let key=base.uuid+'-'+s;if(!changes.has(key)){let clone=seasonMaterials.get(key);if(!clone){clone=base.clone();clone.color.lerp(new THREE.Color(target),s===0?.12:s===3?.88:.6);if(grass&&s!==0){let cv=document.createElement('canvas');cv.width=cv.height=64;let ctx=cv.getContext('2d'),rnd=seed(s*1381),pal=s===3?['#dce6e2','#f1f5ef','#e4ede8','#c7d4cb','#d0dfd6']:s===2?['#bcb17a','#c8bc85','#d0bc7f','#aca573','#a6a878']:['#71ba71','#87cb7a','#62af68','#a6d481','#82be71'];ctx.fillStyle=pal[0];ctx.fillRect(0,0,64,64);for(let n=0;n<200;n++){ctx.fillStyle=pal[Math.floor(rnd()*pal.length)];ctx.fillRect(Math.floor(rnd()*32)*2,Math.floor(rnd()*32)*2,2+Math.floor(rnd()*4),2)}let tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;clone.map=tex;clone.color.setHex(0xffffff)}seasonMaterials.set(key,clone)}changes.set(key,clone)}m.material=changes.get(key)});viewport.classList.toggle('winter',s===3);dirty=true}
const seasonMaterials=new Map();
function snap(){return JSON.stringify(state)}
function record(){let s=stacks[current]||(stacks[current]={undo:[],redo:[]});s.undo.push(snap());if(s.undo.length>60)s.undo.shift();s.redo=[];$('undo').disabled=false;$('redo').disabled=true}
function restore(v){resetRect();cancelRelocation();let old=activeBackdrop(current);saved.worlds[current]=state=normalizeWorld(JSON.parse(v),current);if(old!==activeBackdrop(current)){terrain(current)}applyWeather(state.weather,false);refresh();refreshPet();renderPlotList();updatePlotUI();persist()}
function undo(){let s=stacks[current];if(!s?.undo.length)return;s.redo.push(snap());restore(s.undo.pop());if(mode==='relocate')renderSelected();notice('已撤销上一步')}
function redo(){let s=stacks[current];if(!s?.redo.length)return;s.undo.push(snap());restore(s.redo.pop());if(mode==='relocate')renderSelected();notice('已恢复上一步')}
function clear(g){while(g.children.length){const o=g.children[g.children.length-1];o.traverse(m=>{if(m.geometry&&(m.geometry.type==='ExtrudeGeometry'||m.userData.ownGeometry))m.geometry.dispose()});g.remove(o)}}
function terrain(plotKey){renderer.invalidateShadows?.();waterReflection?.invalidate();clear(root);clear(skyRoot);environment.reset();decorAnim=[];const key=activeBackdrop(plotKey);let b=biomes[key],rand=seed(themes.indexOf(key)*937+51);if(!isLakeTheme(key))environment.distant(key);
if(isLakeTheme(key)){environment.scenery(state.shoreZ||4.05,key==='fineLake'?'tea':'lake');$('scene-title').textContent=state.title;$('scene-desc').textContent='背景：'+themeTitle(key)+' · 独立可编辑地块';return}
if(key==='fineLake'){
const lay=(m,n)=>{m.userData.drawLayer=n;return m};
lay(box(root,0xa3a99b,0,-.46,0,15.4,.75,15.4),-4);
lay(box(root,fineMaterial('grassDemo'),0,-.09,-2.8,15.2,.18,9.6),-3);
lay(box(root,fineMaterial('paving'),0,-.02,1.7,11.3,.09,3.8),-2);
lay(box(root,fineMaterial('waterDemo'),0,-.075,5.25,15.5,.105,4.6),-3);
for(let x=-7.2;x<7.5;x+=.5){lay(box(root,0xcac7b2,x,.06,3.22,.47,.12,.32),-1);if(Math.abs(x)>2.7){let q=group();q.position.set(x,0,3.04);fineTree(q,0x8ea977,.31);root.add(q)}}
for(let i=0;i<68;i++){let x=-7.4+rand()*14.8,z=3.35+rand()*4.1;const m=box(root,i%5===0?0xcde3d5:i%3===0?0xa2c8c1:0x749eaa,x,-.011,z,.05+rand()*.36,.005,.045+rand()*.45);m.castShadow=false;lay(m,-2);decorAnim.push({m,x,phase:rand()*8,z})}
for(let i=0;i<5;i++){let q=group();q.position.set(-6.5+i*3.1,-.03,-6.9);fineTree(q,i%2?0x71946e:0x8fa772,.70+rand()*.30);root.add(q)}
// Pixel-textured reeds along the foreground, constructed from actual meshes.
for(let i=0;i<55;i++){let x=(i%2?-1:1)*(4.7+rand()*2.2),z=3.0+rand()*.2,h=.11+rand()*.46;limb(root,i%3?0x899f73:0xc2b584,[x,0,z],[x+(rand()-.5)*.12,h,z],.007)}
$('scene-title').textContent=b.name;$('scene-desc').textContent=b.desc;$('weather').textContent=b.weather;applyWeather(0,false);return;
}if(key==='harbor'||key==='showcaseMarket'){
const layer=(m,n)=>{m.userData.drawLayer=n;return m};
layer(box(root,0x657989,0,-.57,0,15.6,1.0,15.6),-5);
layer(box(root,0xc0d1c9,0,-.10,0,15.3,.21,15.3),-4);
layer(box(root,0xd6ded1,-.75,.012,-3.10,12.7,.10,8.5),-3);
layer(box(root,roadMat,-.75,.015,4.15,12.65,.10,5.95),-3);
// Broad asphalt frontage with pale curbs, parking guides, and sidewalk paving.
for(let i=0;i<13;i++){layer(box(root,0xc5c8bd,-6.7+i,.083,1.02,.96,.08,.32),-2);layer(box(root,0xc5c8bd,-6.7+i,.083,6.8,.96,.08,.32),-2);layer(box(root,0xbac3b9,-6.7+i,.069,.46,.98,.08,.79),-2)}
for(let x=-6;x<=4;x++)layer(box(root,0xe8debd,x,.077,6.05,.30,.016,.025),-1.8);
for(let i=0;i<7;i++){const x=-5.9+i*1.7;layer(box(root,0xded9bf,x,.079,3.85,.035,.01,2.6),-1.9);layer(box(root,0xded9bf,x+.82,.079,5.16,1.60,.01,.035),-1.9)}
// Wet-road light streaks, reflections of warm windows and skylight.
for(let i=0;i<38;i++){const x=-6.7+rand()*12.8,z=1.4+rand()*5.1,c=i%4===0?0xd3b4a1:i%4===1?0x8ca5b1:0x677f93;let m=box(root,new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:.19,roughness:.13,metalness:.2}),x,.071,z,.09+rand()*.6,.007,.14+rand()*.85);m.castShadow=false;layer(m,-1.7)}
for(let x of [-3.8,-2.5,-1.1,.0]){let m=box(root,new THREE.MeshStandardMaterial({color:0xf5c9a0,transparent:true,opacity:.13,emissive:0xe8b376,emissiveIntensity:.12,roughness:.2}),x,.075,2.55,.25,.005,2.55);layer(m,-1.6)}
// Sandy shore and animated water are separate real 3D surfaces.
layer(box(root,0xf1d7a7,6.25,.035,0,2.65,.10,15.2),-2);
const harborWater=layer(box(root,waterMat.clone(),9.6,-.03,0,4.3,.09,15.2),-3);harborWater.userData.waterSurface=true;harborWater.material.userData.waterSurface=true;harborWater.castShadow=false;harborWater.receiveShadow=false;
for(let i=0;i<90;i++){const x=7.25+rand()*4.6,z=-7.3+rand()*14.6,m=box(root,i%4===0?0xb9e5da:i%3===0?0x77d6d5:0x4eb1c2,x,.028,z,.05+rand()*.18,.006,.18+rand()*.65);m.castShadow=false;layer(m,-2);decorAnim.push({m,x,phase:rand()*8,z})}
for(let i=0;i<20;i++)layer(box(root,0xd6e7d5,7.45,.031,-7+i*.72,.06,.012,.5),-2);
for(let z=-7;z<=7;z++){layer(box(root,0xbcc1b6,5.40,.08,z,.27,.16,.97),-1.8);}
for(let i=0;i<12;i++){let x=5.8+rand()*.7,z=-7+rand()*14;if(z>1&&z<4)continue;let a=ico(root,0x9aa8a5,x,.16,z,.16+rand()*.12,.15,.19);}
for(let i=0;i<16;i++){let x=-6.9,z=-6.8+i*.86;const q=group();q.position.set(x,.05,z);shrub(q,i%2?0x649b79:0x77ac81);q.scale.setScalar(.83);root.add(q);}
// Electric cables span the real poles.
for(let h of [2.76,3.05])for(let a of [-.27,.27]){const p=[new THREE.Vector3(-6+a,h,-4),new THREE.Vector3(-6+a,h-.42,-1),new THREE.Vector3(-6+a,h,2)];let curve=new THREE.CatmullRomCurve3(p),geom=new THREE.TubeGeometry(curve,24,.012,5,false);let wire=new THREE.Mesh(geom,M(0x596573));wire.userData.ownGeometry=true;root.add(wire)}
// distant low coastal hills at rear, deliberately small so construction stays in focus
// The coastal diorama floats against the sunset sky; no oversized mountains behind the shop.
$('scene-title').textContent=b.name;$('scene-desc').textContent=b.desc;$('weather').textContent=b.weather;applyWeather(1,false);return;
}

environment.landscape(key);
$('scene-title').textContent=state.title;$('scene-desc').textContent='背景：'+themeTitle(key)+' · 独立可编辑地块';}

const terraces=new Set();
function liftAt(o){
 if(o.l===0&&items.get(o.id)?.slot==='floor')return 0;
 return terraces.has(Math.round(o.x)+","+Math.round(o.z))?.60:0;
}
const decalTextures=new Map();
function attachDecal(g,o){if(!o.art||!validArt(o.art))return;let tex=decalTextures.get(o.art.data);if(!tex){tex=new THREE.TextureLoader().load(o.art.data,()=>{dirty=true});tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;decalTextures.set(o.art.data,tex);if(decalTextures.size>40){let oldest=decalTextures.keys().next().value;decalTextures.delete(oldest)}}
 let ge=new THREE.PlaneGeometry(o.art.w,o.art.h),mat=new THREE.MeshBasicMaterial({map:tex,color:0xffffff,side:THREE.DoubleSide,transparent:true,opacity:.998,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 let m=new THREE.Mesh(ge,mat);m.position.set(o.art.x,o.art.y,.608);m.userData.ownGeometry=true;m.castShadow=false;m.renderOrder=3;g.add(m);
}
function attachModel(o){const item=items.get(o.id);if(!item)return;let g=group();item.make(g,o.c,o);attachDecal(g,o);window.SunlitRender4.mergeStatic(g,THREE);g.position.set(o.x,o.l*floorHeight+liftAt(o),o.z);g.rotation.y=o.r;g.userData.uid=o.uid;g.traverse(m=>{m.userData.uid=o.uid;if(m.userData.roofPart)m.visible=!roofHidden});if(['roof','roofEdge','roofDecor'].includes(item.slot))g.visible=!roofHidden;buildRoot.add(g);models.set(o.uid,g)}
// The placement ray, visual guide and destination preview all use the same
// elevated work plane. The layer selector is an editing view, not a save change.
// One undo step per rectangle or new storey. Batch work never replaces existing cells.
let rectMode=false,firstCorner=null,isolate=false;
const rangeMarker=box(scene,0xffdda1,0,0,0,1,1,1);
rangeMarker.material=new THREE.MeshBasicMaterial({color:0xffd283,transparent:true,opacity:.48,depthWrite:false});
rangeMarker.visible=rangeMarker.castShadow=rangeMarker.receiveShadow=false;
const editorModes=new Set(['build','relocate','delete','paint','art','water','harvest']);
function sliced(){return isolate&&editorModes.has(mode)}
function resetRect(){
 firstCorner=null;rectMode=false;rangeMarker.visible=false;
 $('area-build').setAttribute('aria-pressed','false');
 $('area-build').textContent='框铺'
}
function levelBar(){
 const building=mode==='build',canEdit=editorModes.has(mode);
 $('level-tools').hidden=!canEdit;
 $('area-build').hidden=!building||!SunlitLevels.isFloor(items.get(selected));
 $('add-storey').hidden=!building;
 $('add-storey').disabled=level===SunlitLevels.MAX-1;
 $('slice-level').setAttribute('aria-pressed',String(sliced()));
 $('slice-level').textContent=sliced()?'仅本层 ✓':'仅本层';
 $('floor-guide').hidden=!canEdit;
 $('floor-guide').textContent=(building?'施工 ':'查看 ')+(level+1)+' 层';
 viewport.classList.toggle('layer-tools',canEdit);
}
function drawRange(b){
 const a=firstCorner;
 if(!a)return;
 rangeMarker.visible=true;
 rangeMarker.position.set((a.x+b.x)*.5,buildLayerY()+.035,(a.z+b.z)*.5);
 rangeMarker.scale.set(Math.abs(b.x-a.x)+.975,.024,Math.abs(b.z-a.z)+.975);
 rangeMarker.material.color.setHex(0xffcc71);dirty=true;
}
function areaClick(t){
 if(Math.abs(t.x)>bounds||Math.abs(t.z)>bounds){notice('请点网格内的格子');return}
 if(!firstCorner){
  firstCorner=t;drawRange(t);notice('再点对角，已有楼板和障碍会保留');return
 }
 const a=items.get(selected),cells=SunlitLevels.rectangle(firstCorner,t);
 const planned=cells.filter(({x,z})=>!state.objects.some(o=>sameCell(o,x,z,level)&&items.get(o.id).slot==='floor')&&!canPlace(a,x,z,rotation));
 resetRect();dirty=true;
 if(!planned.length){notice('范围内没有可铺设的空格');return}
 if(state.objects.length+planned.length>SunlitLevels.LIMIT){notice('超出地块存档容量，请缩小范围');return}
 const additions=planned.map(({x,z})=>obj(a.id,x,z,{c:paint??a.col,r:rotation,l:level}));
 if(!saveFits(state.objects.concat(additions))){notice('存档空间不足，未修改作品');return}
 record();state.objects.push(...additions);
 handbook?.finish(level?'upper':'base');handbook?.finish('area');
 refresh();persist();notice('已铺 '+planned.length+' 格 · 跳过 '+(cells.length-planned.length)+' 格 · 可整批撤销')
}
$('area-build').onclick=()=>{
 if(rectMode){resetRect();notice('已恢复单格铺设')}
 else{
  rectMode=true;$('area-build').setAttribute('aria-pressed','true');$('area-build').textContent='取消框铺';
  notice('先点起点，再点对角，填满矩形中的空格')
 }
 ghostRoot.visible=false;dirty=true
};
$('slice-level').onclick=()=>{
 isolate=!isolate;cancelRelocation();resetRect();updateBuildLayer();renderSelected();
 if(isolate){center.y=level*floorHeight+.58;elevation=Math.max(elevation,.62);cameraUpdate()}
 notice(isolate?'仅显示第 '+(level+1)+' 层 · 可换层编辑':'已退出单层查看')
};
function storeySummary(){
 const lift=$('move-roof').checked;
 const plan=SunlitLevels.planStorey(state.objects,items,level,$('copy-walls').checked,lift);
 $('storey-apply').disabled=!!plan.error;
 $('storey-summary').textContent=plan.error||('新增 '+plan.floors+' 块楼板、'+plan.walls+' 段墙窗'+(lift?'，上移 '+plan.roof.size+' 件屋顶部件。':'，保留原屋顶。'));
 return plan
}
$('add-storey').onclick=()=>{
 resetRect();
 $('storey-title').textContent='第 '+(level+1)+' 层 → 第 '+(level+2)+' 层';
 $('copy-walls').checked=true;$('move-roof').checked=true;
 storeySummary();$('storey-dialog').showModal()
};
$('copy-walls').onchange=$('move-roof').onchange=storeySummary;
$('storey-cancel').onclick=()=>$('storey-dialog').close();
$('storey-apply').onclick=()=>{
 const p=storeySummary();if(p.error)return;
 const next=state.objects.map(o=>p.roof.has(o.uid)?{...o,l:p.next}:o);
 for(const row of p.copies)next.push(obj(row.id,row.x,row.z,row));
 if(!saveFits(next)){notice('存档空间不足，未修改作品');$('storey-summary').textContent='空间不足。可先导出存档或减少涂鸦。';return}
 record();state.objects=next;$('storey-dialog').close();
 setLevel(p.next);refresh();persist();handbook?.finish('upper');
 notice('已加盖第 '+(level+1)+' 层 · 观景看全貌 · 可整层撤销')
};

function groundOnly(a){return a?.slot==='soil'||a?.slot==='pond'||a?.slot==='crop'&&!isBed(a.id)}
const pondActors=scene.getObjectByName('pond-fish-dynamic');
const ROOF_SLOTS=new Set(['roof','roofEdge','roofDecor']);
function buildLayerY(){return (mode==='build'&&!groundOnly(items.get(selected))?level*floorHeight:0)+.125}
function updateBuildLayer(){
 const editing=mode==='build',solo=sliced(),placingRoof=ROOF_SLOTS.has(items.get(selected)?.slot);
 const y=editing?buildLayerY():.04;
 grid.position.y=y;grid.material.opacity=editing&&level>0?.55:.35;
 grid.visible=showGrid&&editing;
 $('floor').value=String(level);$('floor').title='施工楼层 · '+(level+1)+' / '+SunlitLevels.MAX+' 层';
 levelBar();
 petRoot.visible=petPropRoot.visible=!solo||level===0;
 if(pondActors)pondActors.visible=petRoot.visible;
 for(const o of state?.objects||[]){
  const g=models.get(o.uid);if(!g)continue;
  const roof=ROOF_SLOTS.has(items.get(o.id)?.slot);
  const allowRoof=!roofHidden&&(solo?placingRoof&&editing:!editing||placingRoof&&o.l===level);
  const visible=(solo?o.l===level:!editing||o.l<=level)&&(!roof||allowRoof);
  g.visible=visible;
  g.traverse(n=>{if(n.userData.roofPart)n.visible=allowRoof});
 }
 renderer.invalidateShadows?.();dirty=true;
}
function ensureBuildCamera(){if(mode==='build'&&elevation<(level>0?.54:.34)){elevation=level>0?.60:.38;cameraUpdate()}}
function refresh(){dirty=true;renderer.invalidateShadows?.();state=normalizeWorld(state,current);
for(const o of window.SunlitPond.list(state.objects))window.SunlitPond.normalize(o);
// A high plinth raises every level above it. Cache once per edit, also for hover.
terraces.clear();
for(const o of state.objects)if(o.id==='dRetaining'&&o.l===0)terraces.add(o.x+','+o.z);
const previous=new Map(models), active=new Set();
for(const o of state.objects){
 active.add(o.uid);const m=previous.get(o.uid), sig=JSON.stringify(o.id===window.SunlitPond.ID?{...o,fish:undefined}:o)+'|'+liftAt(o);
 if(m&&m.userData.signature===sig)continue;
 if(m){buildRoot.remove(m);m.traverse(n=>{if(n.geometry?.type==='ExtrudeGeometry'||n.userData.ownGeometry)n.geometry.dispose()});models.delete(o.uid)}
 attachModel(o);const newM=models.get(o.uid);if(newM)newM.userData.signature=sig;
}
for(const [uid,m] of previous)if(!active.has(uid)){buildRoot.remove(m);m.traverse(n=>{if(n.geometry?.type==='ExtrudeGeometry'||n.userData.ownGeometry)n.geometry.dispose()});models.delete(uid)}
petField.rebuild(state.objects,models,items,isLakeWorld(current)?state.shoreZ:null,activeBackdrop(current)==='harbor',root);
atrium.sync(state,scene,models);updateBuildLayer();pondRuntime.sync(state.objects,models,current);seasonalVisual();environment.setWeather(state.weather);atmosphereLamps(state.weather);if([...petActors.values()].every(a=>allPets().includes(a.pet)))syncPetActors();updateLifeUI();$('build-count').textContent=state.objects.filter(o=>!['crop','soil'].includes(items.get(o.id)?.slot)).length;$('crop-count').textContent=state.objects.filter(o=>items.get(o.id)?.slot==='crop').length;$('harvest-count').textContent=state.harvest;$('day').textContent='第 '+state.day+' 天';let s=stacks[current];$('undo').disabled=!s?.undo.length;$('redo').disabled=!s?.redo.length}
function updatePlotUI(){
 renderCatalog();
 $('scene-title').textContent=state.title;
 $('scene-desc').textContent=(isExample(current)?(biomes[current].desc+' · '):'你的独立作品 · ')+'背景：'+themeTitle(state.background);
 $('background-select').value=state.background;$('plot-title').value=state.title;for(const btn of $('background-dialog').querySelectorAll('[data-background]'))btn.setAttribute('aria-pressed',String(btn.dataset.background===state.background));$('recolor-template').hidden=!isExample(current);
}
function renderPlotList(){
 const el=$('biome');el.replaceChildren();const own=document.createElement('optgroup');own.label='我的地块';
 const keys=['builderLake',...Object.keys(saved.worlds).filter(k=>k!=='builderLake'&&!isExample(k))];for(let k of [...new Set(keys)]){let o=document.createElement('option');o.value=k;o.textContent=saved.worlds[k]?.title||defaultPlotTitle(k);own.append(o)}el.append(own);
 const examples=document.createElement('optgroup');examples.label='原创可编辑样板';for(let k of Object.keys(biomes).filter(isExample)){let o=document.createElement('option');o.value=k;o.textContent=saved.worlds[k]?.title||biomes[k].name;examples.append(o)}el.append(examples);el.value=current;
}
function switchBiome(key){resetRect();isolate=false;level=0;handbook?.leave();cancelRelocation();if(!validPlotKey(key))key='builderLake';ghostRoot.visible=false;current=key;state=getWorld(key);renderPlotList();terrain(key);applyWeather(state.weather,false);refresh();refreshPet();updatePlotUI();persist();resetCamera()}
function changeBackground(key){
 cancelRelocation();if(!themes.includes(key)||state.background===key)return;
 record();state.background=key;
 if(isLakeTheme(key))state.shoreZ=Math.max(safeShore(state),state.objects.length?4.05:7.8);
 terrain(current);applyWeather(state.weather,false);refresh();refreshPet();updatePlotUI();persist();notice('已切换 '+themeTitle(key)+' · 建筑、作物和日期不变');
}
function recolorExample(){
 if(!isExample(current))return;
 const lookup=new Map(window.SunlitTemplates(current).objects.filter(o=>o.c!==undefined).map(o=>[[o.id,o.x,o.z,o.l,o.r].join('|'),o.c]));
 const changes=state.objects.filter(o=>lookup.has([o.id,o.x,o.z,o.l,o.r].join('|'))&&lookup.get([o.id,o.x,o.z,o.l,o.r].join('|'))!==o.c);
 if(!changes.length){notice('样板已采用新配色');$('plot-dialog').close();return}
 record();for(const o of changes)o.c=lookup.get([o.id,o.x,o.z,o.l,o.r].join('|'));
 refresh();persist();$('plot-dialog').close();notice('已给 '+changes.length+' 个样板部件换色 · 建筑布局、涂鸦不变 · 可撤销');
}
function newPlot(){
 const name=$('new-plot-name').value.trim().slice(0,24)||'我的空地 '+(Object.keys(saved.worlds).filter(k=>k.startsWith('plot_')).length+2);
 let key='plot_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const bg=$('new-background-select').value;
 saved.worlds[key]=normalizeWorld({day:1,harvest:0,objects:[],title:name,background:themes.includes(bg)?bg:'builderLake',shoreZ:7.8},key);
 switchBiome(key);$('plot-dialog').close();$('new-plot-name').value='';notice('新空地已建立 · 原地块独立保留');
}

function notice(msg){$('context').textContent=msg}
function icon(a){const c='#'+a.col.toString(16).padStart(6,'0');let art='';
switch(a.icon){case 'wall':art='<path d="M12 9 44 5 54 12 23 17Z" fill="#efe9d2"/><path d="M12 9 23 17 23 44 12 35Z" fill="#977d61"/><path d="M23 17 54 12V39L23 44Z" fill="'+c+'"/><path d="M24 24 53 19M24 31 53 26M24 38 53 33" stroke="#fff4d8" stroke-opacity=".55"/>';break;
case 'brick':art='<rect x="11" y="10" width="48" height="32" rx="3" fill="'+c+'"/><path d="M11 20H59M11 31H59M27 10V20M45 10V20M20 20V31M37 20V31M53 20V31M27 31V42M45 31V42" stroke="#fff1d2" stroke-width="2"/>';break;
case 'window':art='<rect x="16" y="7" width="38" height="38" rx="3" fill="'+c+'"/><rect x="22" y="12" width="26" height="27" fill="#84b4c3"/><path d="M35 12V39M22 25.5H48" stroke="#fff7df" stroke-width="3"/><path d="m22 13 10 0 -10 14" fill="#c7e4e4"/>';break;
case 'door':art='<path d="M15 46V22Q15 4 35 4T55 22V46Z" fill="#eee2be"/><path d="M22 46V22Q22 11 35 11T48 22V46Z" fill="'+c+'"/><circle cx="41" cy="31" r="2" fill="#f3cb73"/>';break;
case 'house':art='<path d="M14 24 36 11 58 24V43H14Z" fill="'+c+'"/><path d="m7 25 29-20 29 20-5 5L36 14 12 30Z" fill="#b97159"/><rect x="30" y="30" width="11" height="13" rx="1" fill="#956d53"/><rect x="19" y="29" width="8" height="8" fill="#77aab9"/><rect x="45" y="29" width="8" height="8" fill="#77aab9"/>';break;
case 'roof':art='<path d="m5 39 30-28 30 28-8 5-22-21-22 21Z" fill="'+c+'"/><path d="m9 37 26-24 26 24" fill="none" stroke="#f6c6a9" stroke-width="2"/>';break;
case 'floor':case 'path':case 'soil':art='<path d="m6 22 29-14 29 14-29 17Z" fill="'+c+'"/><path d="M6 22v7l29 17 29-17v-7L35 39Z" fill="#9a8f72"/><path d="m15 18 29 17m-20-21 29 16m-16-18 25 13" stroke="#fff7da" stroke-opacity=".55" stroke-width="2"/>';break;
case 'tree':case 'pine':art='<rect x="31" y="25" width="7" height="20" rx="2" fill="#96754d"/>'+(a.icon==='pine'?'<path d="M35 3 17 24H24L12 36H58L46 24H53Z" fill="'+c+'"/>':'<circle cx="35" cy="18" r="16" fill="'+c+'"/><circle cx="19" cy="23" r="12" fill="'+c+'"/><circle cx="50" cy="23" r="12" fill="'+c+'"/><circle cx="30" cy="13" r="9" fill="#ffffff" opacity=".14"/>');break;
case 'flower':case 'crop':art='<path d="M35 42V19m0 16q-12-19-20-10 5 10 20 10m0-4q12-19 20-10-5 10-20 10" fill="#7fa96f" stroke="#7fa96f" stroke-width="3"/><circle cx="35" cy="16" r="11" fill="'+c+'"/><circle cx="35" cy="16" r="5" fill="#e1b866"/>';break;
case 'fence':art='<path d="M10 18H60M10 34H60" stroke="'+c+'" stroke-width="5"/>'+[15,28,42,55].map(x=>'<path d="M'+(x-4)+' 12l4-6 4 6v31h-8Z" fill="'+c+'"/>').join('');break;
case 'pond':art='<ellipse cx="35" cy="30" rx="29" ry="15" fill="#adb9a6"/><ellipse cx="35" cy="29" rx="24" ry="11" fill="'+c+'"/><ellipse cx="46" cy="27" rx="8" ry="4" fill="#70a56d"/><path d="M13 30q12 4 24 0" stroke="#d7eff3" stroke-width="2" fill="none"/>';break;
case 'lamp':art='<path d="M35 17V44M26 44H44" stroke="'+c+'" stroke-width="5"/><rect x="25" y="11" width="20" height="15" rx="2" fill="#ffe5a0"/><path d="m22 12 13-9 13 9Z" fill="'+c+'"/>';break;
case 'bench':case 'table':art='<path d="M13 26H57V33H13Z" fill="'+c+'"/><path d="M19 33v12m32-12v12" stroke="#9e7e5d" stroke-width="5"/>'+(a.icon==='bench'?'<path d="M13 9H57V20H13Z" fill="'+c+'"/><path d="M17 20v6m36-6v6" stroke="#9e7e5d" stroke-width="4"/>':'');break;
case 'umbrella':art='<path d="M35 13V46" stroke="#967455" stroke-width="4"/><path d="M5 24Q35-7 65 24Z" fill="'+c+'"/>';break;
case 'cat':art='<path d="m16 18 3-13 12 10 17-2 9-9 3 17Q67 44 36 45T16 18" fill="'+c+'"/><circle cx="26" cy="28" r="3" fill="#735848"/><circle cx="45" cy="28" r="3" fill="#735848"/><path d="m34 34 3 2 3-2" stroke="#9e7764" fill="none"/>';break;
case 'bird':art='<ellipse cx="30" cy="32" rx="21" ry="12" fill="'+c+'"/><circle cx="48" cy="20" r="11" fill="'+c+'"/><path d="m56 21 9 4-9 4" fill="#dca35d"/><circle cx="50" cy="18" r="2" fill="#674f40"/><path d="M48 9q0-9 8-4" stroke="#d37a69" stroke-width="5"/>';break;
default:art='<path d="M13 17 35 6 57 17V38L35 48 13 38Z" fill="'+c+'"/><path d="M13 17 35 29 57 17M35 29V48" fill="none" stroke="#fff6d8" stroke-width="3"/>';
}return '<svg viewBox="0 0 70 50" aria-hidden="true"><ellipse cx="35" cy="45" rx="27" ry="3" fill="#a5baa04b"/>'+art+'</svg>'}
const labels={floors:'楼板',atrium:'花房',build:'墙体',doors:'门窗',roof:'屋顶',details:'外墙',shop:'店铺',street:'街道',interior:'室内',decor:'庭院',small:'小物',garden:'绿植',nature:'自然',scenic:'造景',farm:'农场',boutique:'花店藏品'};
const glyphs={floors:'基',atrium:'蝶',build:'墙',doors:'窗',roof:'瓦',details:'饰',shop:'店',street:'路',interior:'室',decor:'物',small:'小',garden:'花',nature:'景',scenic:'组',farm:'田',boutique:'花'};
function inCategory(a,id){return !a.legacyOnly&&a.cat===id}
let thumbCache=new Map(),thumbObserver=null,thumbRenderer=null,thumbCanvas=null,thumbScene=null,thumbCamera=null;
function makeThumb(a){
 if(thumbCache.has(a.id))return thumbCache.get(a.id);
 if(!thumbRenderer){thumbCanvas=document.createElement('canvas');thumbRenderer=canvasRenderer(thumbCanvas);thumbRenderer.setSize(110,75);thumbScene=new THREE.Scene();thumbCamera=new THREE.OrthographicCamera(-1,1,.68,-.68,.1,50)}
 const g=group();a.make(g,a.col,{stage:Math.max(0,CROPS[a.id]?.[0]||0),watered:false});thumbScene.add(g);g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(g);let center=bb.getCenter(new THREE.Vector3()),size=bb.getSize(new THREE.Vector3()),h=Math.max(size.y,size.x*.8,size.z*.8,.22)*.72;thumbCamera.left=-h*110/75;thumbCamera.right=h*110/75;thumbCamera.top=h;thumbCamera.bottom=-h;thumbCamera.position.copy(center).add(new THREE.Vector3(3,2,4).normalize().multiplyScalar(10));thumbCamera.lookAt(center);thumbCamera.updateProjectionMatrix();thumbRenderer.render(thumbScene,thumbCamera);let uri=thumbCanvas.toDataURL('image/png');thumbScene.remove(g);g.traverse(m=>{if(m.geometry&&(m.geometry.type==='ExtrudeGeometry'||m.userData.ownGeometry))m.geometry.dispose()});thumbCache.set(a.id,uri);return uri
}
function renderCatalog(){
 if(!flowerShop.unlocked(state,selected)){selected='bFoundation';paint=null;ghostRoot.visible=false;}
 const q=$('asset-search').value.trim().toLowerCase();
 const tabs=$('tabs');tabs.innerHTML='';for(const [id,title] of Object.entries(labels)){let b=document.createElement('button');b.innerHTML='<strong>'+glyphs[id]+'</strong><small>'+title+'</small>';b.setAttribute('aria-label',title);b.setAttribute('role','tab');b.setAttribute('aria-selected',!q&&category===id);b.classList.toggle('active',!q&&category===id);b.addEventListener('click',()=>{category=id;$('asset-search').value='';renderCatalog()});tabs.append(b)}
 const cat=$('catalog');cat.innerHTML='';if(thumbObserver)thumbObserver.disconnect();
 const list=A.filter(x=>!x.legacyOnly&&(q?(x.name+' '+x.id+' '+labels[x.cat]).toLowerCase().includes(q):inCategory(x,category)));
 for(const a of list){let b=document.createElement('button');const locked=!flowerShop.unlocked(state,a.id);b.className='asset'+(selected===a.id&&!locked?' active':'')+(locked?' locked-shop':'');b.dataset.asset=a.id;b.setAttribute('aria-label',a.name+(locked?'（未兑换）':''));b.title=locked?'打开花店兑换 · '+a.name:a.desc||a.name;b.innerHTML=(locked?'<span class="shop-lock" aria-hidden="true">🔒</span>':'')+'<span class="ico">'+icon(a)+'</span><span>'+a.name+'</span>';b.addEventListener('click',()=>selectAsset(a.id));cat.append(b)}
 $('catalog-count').textContent=A.filter(x=>!x.legacyOnly&&!flowerShop.byId.has(x.id)).length+' 基础素材 · '+state.shopUnlocks.length+'/'+flowerShop.recipes.length+' 花店藏品';
 $('catalog-title').textContent=(q?'搜索结果':labels[category])+' · '+list.length;
 // Render small model thumbnails lazily as cards scroll into view (no extra WebGL contexts).
 if(window.IntersectionObserver){thumbObserver=new IntersectionObserver(entries=>{for(let entry of entries)if(entry.isIntersecting){let el=entry.target,a=items.get(el.dataset.asset);thumbObserver.unobserve(el);setTimeout(()=>{if(!el.isConnected)return;try{const img=new Image();img.alt='';img.src=makeThumb(a);const icon=el.querySelector('.ico');icon.replaceChildren(img)}catch(e){console.warn('thumbnail',a.id,e.message)}},0)}},{root:cat,rootMargin:'80px'});for(let b of cat.children)thumbObserver.observe(b)}
 renderSelected();
}
function selectAsset(id){if(!flowerShop.unlocked(state,id)){openFlowerShop(id);return}selected=id;paint=null;const a=items.get(id);autoEdge=true;updateEdgeButton();if(groundOnly(a))setLevel(0);setMode('build');$('catalog').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.asset===selected));renderSelected();notice('已选择 '+a.name+(a.slot==='kit'?' · 一次布置可拆组合':a.slot==='micro'?' · 半格精细摆放':' · 点 '+(level+1)+' 层网格放置'))}
let shopFilter='全部',shopThumbObserver=null;
const cropName=k=>items.get(k)?.name||k;
function shopCostText(cost){return Object.entries(cost).map(([k,n])=>cropName(k)+' × '+n).join(' · ')}
function renderFlowerShop(focusId){
 if(shopThumbObserver)shopThumbObserver.disconnect();
 const inventory=$('flower-shop-inventory');inventory.replaceChildren();
 for(const k of Object.keys(CROPS)){let chip=document.createElement('span');chip.className='shop-crop-chip';chip.textContent=cropName(k)+' '+flowerShop.qty(state,k);inventory.append(chip)}
 $('flower-shop-context').textContent=state.title+' · 已拥有 '+state.shopUnlocks.length+' / '+flowerShop.recipes.length+' 种藏品';
 $('flower-shop-filters').replaceChildren();for(const kind of ['全部','花艺','花卉','墙饰','微缩建筑','已拥有']){let b=document.createElement('button');b.type='button';b.className='button';b.textContent=kind;b.setAttribute('aria-pressed',String(shopFilter===kind));b.onclick=()=>{shopFilter=kind;renderFlowerShop()};$('flower-shop-filters').append(b)}
 const grid=$('flower-shop-grid');grid.replaceChildren();
 const list=flowerShop.recipes.filter(r=>shopFilter==='全部'||r.kind===shopFilter||shopFilter==='已拥有'&&flowerShop.unlocked(state,r.id));
 if(!list.length){const empty=document.createElement('p');empty.className='shop-empty';empty.textContent='暂未拥有藏品。种地收获后可兑换喜欢的摆件。';grid.append(empty)}
 for(const r of list){
  const q=flowerShop.quote(state,r.id),item=items.get(r.id),card=document.createElement('article');card.className='flower-shop-card'+(focusId===r.id?' highlighted':'');card.dataset.shopId=r.id;
  const pic=document.createElement('div');pic.className='shop-model';pic.innerHTML=icon(item);pic.setAttribute('aria-hidden','true');
  const body=document.createElement('div');body.className='shop-card-info';
  const name=document.createElement('h3');name.textContent=r.name;
  const desc=document.createElement('p');desc.textContent=r.desc;
  const price=document.createElement('div');price.className='shop-price';price.textContent=shopCostText(r.cost);
  const info=document.createElement('small');info.className='shop-stock';info.textContent=q.owned?'已拥有 · 可重复摆放':q.ok?'收获充足 · 可以兑换':'还缺 '+shopCostText(q.missing);
  const action=document.createElement('button');action.className='button '+(q.ok||q.owned?'gold':'');action.type='button';action.disabled=!q.ok&&!q.owned;action.textContent=q.owned?'去摆放':q.ok?'兑换解锁':'收获不足';action.setAttribute('aria-label',action.textContent+' '+r.name);action.onclick=()=>{
   if(!flowerShop.unlocked(state,r.id)){const check=flowerShop.quote(state,r.id);if(!check.ok){$('flower-shop-status').textContent='收获不足，请先种植和收获。';renderFlowerShop();return}record();if(!flowerShop.exchange(state,r.id))return;handbook?.finish('shop');persist();updateLifeUI();$('flower-shop-status').textContent='兑换成功！已解锁 '+r.name+'，可不限次数摆放，可撤销本次兑换。';renderCatalog();renderFlowerShop(r.id);return}
   handbook?.finish('shop');$('flower-shop-dialog').close();category='boutique';$('asset-search').value='';selectAsset(r.id);renderCatalog();
  };
  body.append(name,desc,price,info,action);card.append(pic,body);grid.append(card);
 }
 if(window.IntersectionObserver){shopThumbObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const card=entry.target;shopThumbObserver.unobserve(card);setTimeout(()=>{if(!card.isConnected)return;try{const img=new Image();img.alt='';img.src=makeThumb(items.get(card.dataset.shopId));card.querySelector('.shop-model').replaceChildren(img)}catch(e){console.warn('shop thumbnail',e.message)}},0)}},{root:$('flower-shop-grid'),rootMargin:'90px'});for(const card of grid.querySelectorAll('.flower-shop-card'))shopThumbObserver.observe(card)}
 if(focusId)requestAnimationFrame(()=>{const card=Array.from(grid.children).find(c=>c.dataset.shopId===focusId);card?.scrollIntoView?.({block:'nearest',behavior:'smooth'})})
}
function openFlowerShop(id){
 shopFilter=id?flowerShop.byId.get(id)?.kind||'全部':'全部';$('flower-shop-status').textContent='兑换只消耗本地游戏作物，不使用真实货币。';
 if(!$('flower-shop-dialog').open)$('flower-shop-dialog').showModal();renderFlowerShop(id);
}
$('flower-shop').onclick=()=>openFlowerShop();
$('close-flower-shop').onclick=()=>$('flower-shop-dialog').close();
$('flower-shop-dialog').addEventListener('close',()=>{if(shopThumbObserver)shopThumbObserver.disconnect();renderCatalog()});

let movingUid=null;
const moveOutline=new THREE.BoxHelper(new THREE.Object3D(),0xffd68c);moveOutline.visible=false;scene.add(moveOutline);
function cancelRelocation(){movingUid=null;moveOutline.visible=false;cursor.visible=false;dirty=true}
function moveSelection(){return movingUid&&state.objects.find(o=>o.uid===movingUid)}
function relocationPlan(x,z){const src=moveSelection();if(src){const pondError=window.SunlitPond.placementError(state.objects,{...src,x,z},items,{bounds,isLake:isLakeWorld(current),shore:state.shoreZ,ignoreUid:src.uid});if(pondError)return {error:pondError}}return window.SunlitRelocate.plan(state.objects,movingUid,x,z,items,{bounds,isLake:isLakeWorld(current),shore:state.shoreZ})}
function relocateObject(t){
 const row=moveSelection();
 if(!row){
   const o=state.objects.find(o=>o.uid===t.hit);if(!o){notice('先点击要搬移的物品、墙、门窗或屋顶');return}
   movingUid=o.uid;const m=models.get(o.uid);if(m){moveOutline.setFromObject(m);moveOutline.visible=true}
   notice('已选中 '+items.get(o.id).name+' · 点击新位置，保留颜色、楼层、朝向和贴画');renderSelected();dirty=true;return
 }
 const result=relocationPlan(t.x,t.z);if(result.error){notice(result.error+' · 可继续选择其他位置');return}
 record();const newRows=new Map(result.moved.map(o=>[o.uid,o]));state.objects=state.objects.map(o=>newRows.get(o.uid)||o);
 const name=items.get(row.id).name;cancelRelocation();refresh();persist();renderSelected();
 handbook?.finish('move');notice('已搬移 '+name+(result.moved.length>1?'（含作物）':'')+' · 保留原颜色与贴画 · 可撤销');
}
let sprayColor=0xb9d4ad;
function sprayObject(hit){const o=state.objects.find(o=>o.uid===hit);if(!o){notice('请点选已有建筑或摆设。');return}const a=items.get(o.id);if(!a.paint){notice(a.name+' 使用固定材质，不支持喷漆。');return}
 if(o.c===sprayColor){notice('已经是这个颜色');return}record();o.c=sprayColor;handbook?.finish('paint');refresh();persist();notice('已喷漆 '+a.name+' · 可撤销')}
const wallArt=window.SunlitArtEditor((uid,art)=>{const o=state.objects.find(o=>o.uid===uid);if(!o)return;record();o.art=art;handbook?.finish('art');refresh();persist();notice('墙面涂鸦已保存 · 可撤销或再次编辑')},(uid)=>{const o=state.objects.find(o=>o.uid===uid);if(!o||!o.art)return;record();delete o.art;refresh();persist();notice('已移除墙面涂鸦')});
function editWallArt(hit){const o=state.objects.find(o=>o.uid===hit);if(!o||items.get(o.id)?.slot!=='wall'){notice('请选择一段可绘制的墙面（含门窗墙）');return}wallArt.open(o)}
function renderSelected(){const a=items.get(selected);
if(mode==='paint'){const sw=$('swatches');sw.replaceChildren();$('selected-name').textContent='喷漆颜色';$('selected-desc').textContent='选择颜色后点击已有部件';for(let c of PALETTE){let b=document.createElement('button');b.className='swatch'+(sprayColor===c?' active':'');b.style.background='#'+c.toString(16).padStart(6,'0');b.setAttribute('aria-label','喷漆 #'+c.toString(16).padStart(6,'0'));b.onclick=()=>{sprayColor=c;renderSelected()};sw.append(b)}
 let input=document.createElement('input');input.type='color';input.id='spray-color';input.setAttribute('aria-label','自定义喷漆颜色');input.value='#'+sprayColor.toString(16).padStart(6,'0');input.oninput=()=>{sprayColor=parseInt(input.value.slice(1),16);sw.querySelectorAll('.swatch').forEach(b=>b.classList.remove('active'))};sw.append(input);return}
if(mode==='relocate'){const row=moveSelection();$('selected-name').textContent=row?'已选 · '+items.get(row.id).name:'搬移物品';$('selected-desc').textContent=row?'点击新的位置（原楼层 '+(row.l+1)+'）':'点击场景中要搬移的组件';$('swatches').textContent=row?'原色 / 贴画不变 · Esc 取消':'不覆盖已有组件';return}
if(mode==='pet'){$('selected-name').textContent='宠物 · '+state.pet.name;$('selected-desc').textContent=petTools[petAction][1];$('swatches').textContent='场景互动';return}
if(mode==='art'){$('selected-name').textContent='墙面涂鸦';$('selected-desc').textContent='点选墙面绘画或贴图';$('swatches').textContent='手绘 / 本机图片';return}
$('selected-name').textContent=a.name;$('selected-desc').textContent=a.desc||'点击地面放置';const sw=$('swatches');sw.innerHTML='';if(a.paint){const colors=[a.col,...PALETTE.filter(c=>c!==a.col)];for(const c of colors){let b=document.createElement('button');b.className='swatch'+((paint??a.col)===c?' active':'');b.style.background='#'+c.toString(16).padStart(6,'0');b.setAttribute('aria-label','配色 #'+c.toString(16));b.onclick=()=>{paint=c;renderSelected()};sw.append(b)}}else sw.textContent=['crop','soil'].includes(a.slot)?'自然作物色':'固定精细材质';$('angle').textContent=Math.round(rotation*180/Math.PI)%360+'°';$('floor').value=String(level)}
function setMode(m){
 resetRect();
 const returnToView=mode!=='view'&&m==='view'&&(level>1||tallPlot());
 if(!editorModes.has(m))isolate=false;
 if(m!=='pet')stopPetCamera();dirty=true;ghostRoot.visible=false;cancelRelocation();if(m==='pet')setPetTargeting(false);else if(mode==='pet'){setPetTargeting(false);}mode=m;if(m==='relocate'){if(elevation<.26){elevation=.34;cameraUpdate()}notice('搬移模式 · 点击物品，再点新位置 · 不覆盖已有组件')}$('pet-toolbar').hidden=m!=='pet';if(m==='pet'){if(elevation<.26){elevation=.34;cameraUpdate()}renderPetUI();notice(petTools[petAction][1])}document.querySelectorAll('#modes button').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));if(m==='build'){ensureBuildCamera();if(!showGrid){showGrid=true;grid.visible=true;$('grid').setAttribute('aria-pressed','true');$('grid').style.opacity='1'}notice('施工 '+(level+1)+' 层 · 点网格铺楼板、点格边放墙窗门 · 拖动旋转')};if(m==='water')notice('浇水模式 · 点作物浇水');if(m==='harvest')notice('收获模式 · 点击成熟作物');if(m==='delete')notice('拆除模式 · 点击物件或对应网格');if(m==='view'){notice('观景模式 · 自由拖动与缩放');}if(m==='paint')notice('选择喷漆颜色，再点击已摆放的零件');if(m==='art')notice('点击任意墙段，打开手绘和图片画板');cursor.visible=false;updateBuildLayer();renderSelected();
 if(returnToView)resetCamera();
 if(m==='build'&&level>0){center.y=level*floorHeight+.68;cameraUpdate()}
 if(m==='pet'||(m==='water'||m==='harvest')&&!sliced()&&center.y>4){center.y=1.02;elevation=Math.max(.46,elevation);cameraUpdate()}
 atmosphereLamps(weatherIndex)
}
function updateEdgeButton(){$('edge-snap').textContent=autoEdge?'自动贴边':'锁定朝向';$('edge-snap').setAttribute('aria-pressed',String(autoEdge))}
function rotate(){rotation=(rotation+Math.PI/2)%(Math.PI*2);autoEdge=false;updateEdgeButton();renderSelected();notice('已锁定朝向 '+$('angle').textContent+'；点自动贴边恢复') }
function setLevel(l){
 resetRect();cancelRelocation();
 level=Math.max(0,Math.min(SunlitLevels.MAX-1,Math.round(Number(l)||0)));
 if(level>0&&groundOnly(items.get(selected))){
   selected='bFloorWood';paint=null;category='floors';renderCatalog();
 }
 if(mode!=='build'&&!sliced())setMode('build');
 // Recenter vertically, rather than leaving the second-floor plane high and
 // behind the old first-floor view. Preserve pan, yaw and zoom.
 center.y=level*floorHeight+(level>0?.68:isLakeWorld(current)?1.05:.35);
 ensureBuildCamera();cameraUpdate();ghostRoot.visible=false;cursor.visible=false;
 updateBuildLayer();atmosphereLamps(weatherIndex);renderSelected();notice('当前施工 '+(level+1)+' 层 · 点击高亮网格铺楼板或格边装墙/门窗');
}
function sameCell(o,x,z,l){return o.x===x&&o.z===z&&o.l===l}
function houseNearby(x,z,l){return state.objects.some(o=>['house','store'].includes(items.get(o.id)?.slot)&&o.l===l&&Math.abs(o.x-x)<=(items.get(o.id).slot==='store'?2:1)&&Math.abs(o.z-z)<=(items.get(o.id).slot==='store'?1:1))}
function isEdge(a){return ['wall','roofEdge','facade'].includes(a.slot)}
function edgePosition(x,z,r){const q=((Math.round(r/(Math.PI/2))%4)+4)%4;return {x2:2*x+[0,1,0,-1][q],z2:2*z+[1,0,-1,0][q]}}
function edgeEqual(o,x,z,l,r){if(o.l!==l)return false;const a=edgePosition(o.x,o.z,o.r),b=edgePosition(x,z,r);return a.x2===b.x2&&a.z2===b.z2}
function edgeOccupant(a,x,z,r){if(!isEdge(a))return null;return state.objects.find(o=>items.get(o.id)?.slot===a.slot&&edgeEqual(o,x,z,level,r)&&(a.slot!=='facade'||o.id===a.id))||null}
function rotated(dx,dz,r){const q=((Math.round(r/(Math.PI/2))%4)+4)%4;return q===0?[dx,dz]:q===1?[dz,-dx]:q===2?[-dx,-dz]:[-dz,dx]}
function kitPlan(a,x,z,r){
 const original=state.objects,planned=[];state.objects=original.slice();
 try{
  for(const [id,dx,dz,q=0] of a.kit){const part=items.get(id);if(!part)return {error:'组合组件缺失'};
   const [px,pz]=rotated(dx,dz,r),xx=x+px,zz=z+pz,rr=(r+q*Math.PI/2)%(2*Math.PI),ll=groundOnly(part)?0:level;
   const bad=canPlace(part,xx,zz,rr);
   if(bad)return {error:'组合需要空位：'+part.name+'，'+bad};
   const occupied=state.objects.some(o=>o.l===ll&&items.get(o.id)?.slot===part.slot&&(isEdge(part)?edgeEqual(o,xx,zz,ll,rr):sameCell(o,xx,zz,ll)));
   if(occupied)return {error:'组合不会覆盖已有素材，请移动到空地'};
   const row={id,x:xx,z:zz,r:rr,l:ll,c:part.col,stage:0,watered:false};
   planned.push(row);state.objects.push({...row,uid:'kit-plan-'+planned.length});
  }
  return {planned}
 }finally{state.objects=original}
}
function canPlace(a,x,z,r=rotation){
 if(!flowerShop.unlocked(state,a.id))return '请先在花店用收获兑换此藏品';
 if(a.legacyOnly)return '整屋预制件已停用，请逐块建造。';
 if(a.slot==='kit')return kitPlan(a,x,z,r).error||'';
 if(Math.abs(x)>bounds||Math.abs(z)>bounds)return '请选择建造范围内的网格';
 if(isLakeWorld(current)&&z>=state.shoreZ-.25&&!['woodpath','dBridge','dLilyPond','dReeds'].includes(a.id))return '这里是湖水，请在岸上建造';
 const l=groundOnly(a)?0:level;
 const pondError=window.SunlitPond.placementError(state.objects,{id:a.id,x,z,l,r},items,{bounds,isLake:isLakeWorld(current),shore:state.shoreZ});if(pondError)return pondError;
 const list=state.objects.filter(o=>sameCell(o,x,z,l));
 if(isBed(a.id)){
  if(list.some(o=>['soil','crop','decor'].includes(items.get(o.id).slot)))return '花槽自带土，请放到空格或楼板上。';
  return ''
 }
 if(a.slot==='crop'){
  if(!list.some(o=>items.get(o.id).slot==='soil'))return '先铺松软菜地，再播种。';
  if(list.some(o=>items.get(o.id).slot==='crop'))return '这里已经种了作物。';
  return '';
 }
 if(houseNearby(x,z,l)&&!(roofHidden&&a.slot==='decor'))return '这里保留了旧版预制建筑，可拆除后逐块建造。';
 // Wall windows/doors replace the same physical edge, regardless of which neighboring tile was clicked.
 if(isEdge(a)){
  const existing=edgeOccupant(a,x,z,r);
  if(existing&&existing.id===a.id&&existing.c===(paint??a.col))return '这一边已有相同部件，选择不同部件即可替换。';
  return '';
 }
 if(a.slot==='floor'){if(list.some(o=>items.get(o.id).slot==='soil'))return '这里已有菜地。';return ''}
 if(a.slot==='roof'||a.slot==='roofDecor'){return ''}
 if(list.some(o=>items.get(o.id).slot===a.slot))return '这个位置已有同类素材。';
 if(a.slot==='micro'){if(state.objects.some(o=>o.l===l&&items.get(o.id).slot==='micro'&&Math.hypot(o.x-x,o.z-z)<.36))return '两个小物距离太近';return ''}
 if(a.slot==='soil'&&list.some(o=>['floor','decor','crop'].includes(items.get(o.id).slot)))return '这里已有地板或摆设。';
 if(a.slot==='decor'&&list.some(o=>items.get(o.id).slot==='crop'))return '这里有作物。';
 return '';
}
function place(x,z,r=rotation){
 const a=items.get(selected),error=canPlace(a,x,z,r);if(error){notice(error);return false}
 if(a.slot==='kit'){const plan=kitPlan(a,x,z,r);if(plan.error){notice(plan.error);return false}if(state.objects.length+plan.planned.length>SunlitLevels.LIMIT){notice('本地块已达存档上限');return false}record();for(const v of plan.planned)state.objects.push(obj(v.id,v.x,v.z,{...v}));refresh();persist();notice('已布置 '+a.name+' · '+plan.planned.length+' 件独立物品');return true}
 const l=groundOnly(a)?0:level;
 const prior=isEdge(a)?edgeOccupant(a,x,z,r):['floor','roof','roofDecor'].includes(a.slot)?state.objects.find(o=>sameCell(o,x,z,l)&&items.get(o.id).slot===a.slot):null;
 if(!prior&&state.objects.length>=SunlitLevels.LIMIT){notice('本地块已达存档上限');return false}
 record();if(prior)state.objects=state.objects.filter(o=>o!==prior);
 state.objects.push(obj(a.id,x,z,{c:paint??a.col,r,l}));
 if(a.slot==='floor')handbook?.finish(l?'upper':'base');
 if(a.slot==='wall')handbook?.finish('wall');
 if(a.slot==='roof')handbook?.finish('roof');
 if(a.slot==='pond')handbook?.finish('pond');
 if(isBed(a.id))handbook?.finish('bloom');else if(a.slot==='crop')handbook?.finish('farm');
 if(a.slot==='soil'&&handbook?.active()==='farm')handbook.hint('选「小麦」点刚铺好的菜地，再浇水。');
 refresh();persist();notice(isBed(a.id)?'花槽已种好 · 浇水后点下一天 · 同格玻璃顶加速生长':a.slot==='pond'?'池塘已放置！点击右侧「鱼」领养并管理鱼类伙伴':(prior?'已替换 ':'已放置 ')+a.name+' · '+(l+1)+' 层');return true
}
function cropAt(x,z,hit){
 const o=state.objects.find(o=>o.uid===hit);
 if(o&&items.get(o.id).slot==='crop')return o;
 const l=o?.l??(sliced()?level:0);
 return state.objects.find(row=>sameCell(row,x,z,l)&&items.get(row.id).slot==='crop')
}
function water(x,z,hit){let o=cropAt(x,z,hit);if(!o){notice('这里没有作物。');return}if(o.stage>=CROPS[o.id][0]){notice(items.get(o.id).name+' 已成熟，可直接收获！');return}if(o.watered||state.weather===3){notice('今天已经有足够水分。');return}record();o.watered=true;refresh();persist();notice('已浇水 · 明天会继续生长。')}
function harvest(x,z,hit){let o=cropAt(x,z,hit);if(!o){notice('这里没有作物。');return}if(o.stage<CROPS[o.id][0]){notice('还没成熟：'+o.stage+' / '+CROPS[o.id][0]+' 天。');return}record();SunlitFarmBatch.harvest(state,CROPS,new Set([o]));
 refresh();persist();notice('收获了 3 份'+items.get(o.id).name+(isBed(o.id)?' · 花槽留根，可浇水再开花':'，菜地可以重新播种。'))}
function remove(x,z,hit){let o=state.objects.find(o=>o.uid===hit),list=state.objects.filter(o=>sameCell(o,x,z,level));o=o||list[list.length-1];if(!o){notice('这里没有可拆除的素材。');return}record();let isSoil=items.get(o.id).slot==='soil';state.objects=state.objects.filter(t=>t!==o&&!(isSoil&&sameCell(t,o.x,o.z,o.l)&&items.get(t.id).slot==='crop'));refresh();persist();handbook?.finish('delete');notice('已拆除 '+items.get(o.id).name+'，可以撤销。')}

// 便捷批量田园操作仍使用和逐株种植完全一致的状态及撤销机制。
function farmWaterAll(){
 const rows=SunlitFarmBatch.waterable(state.objects,CROPS,state.weather===3);
 if(!rows.length){notice(state.weather===3?'雨天会自动浇水。':'今天没有需要浇水的作物。');return}
 record();const n=SunlitFarmBatch.waterAll(state,CROPS);refresh();persist();
 notice('已为 '+n+' 株作物浇水 · 明天继续成长');
}
function farmHarvestAll(){
 const rows=SunlitFarmBatch.ripe(state.objects,CROPS);
 if(!rows.length){notice('目前还没有成熟作物。');return}
 record();const result=SunlitFarmBatch.harvestAll(state,CROPS);refresh();persist();
 notice('收获 '+result.plants+' 株，共 '+result.units+' 份作物 · 可到花店兑换');
}
$('farm-water-all').onclick=farmWaterAll;$('farm-harvest-all').onclick=farmHarvestAll;
function nextDay(){record();const flowers=SunlitAtrium.advance(state);let n=flowers.growing,ripe=flowers.ripe;const oldSeason=seasonOf(state.day),rain=state.weather===3;for(let o of state.objects){if(items.get(o.id).slot==='crop'&&!isBed(o.id)){if((o.watered||rain)&&o.stage<CROPS[o.id][0]){const bonus=oldSeason===1&&['tomato','corn','sunflower'].includes(o.id)?2:1;o.stage=Math.min(CROPS[o.id][0],o.stage+bonus);n++;if(o.stage===CROPS[o.id][0])ripe++}o.watered=false}}state.day++;window.SunlitPond.nextDay(state.objects);for(const pet of allPets()){pet.hunger=Math.max(0,pet.hunger-12);pet.joy=Math.max(0,pet.joy-8)}state.weather=worldWeather(activeBackdrop(current),state.day);applyWeather(state.weather,false);refresh();persist();notice('新一天 · '+SEASONS[seasonOf(state.day)]+' · '+n+' 株生长'+(ripe?'，'+ripe+' 株成熟':'')+(state.weather===3?' · 雨天自动浇水':' · 记得浇水和喂宠物'))}
let azimuth=.74,elevation=.63,zoom=1,center=new THREE.Vector3(0,.35,0),dirty=true;
function resize(){const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight),aspect=w/h;renderer.setSize(w,h,false);let span=isLakeWorld(current)?12.2:activeBackdrop(current)==='harbor'?19.5:22; if(aspect<1)span=span/aspect;const hh=span/2/zoom;camera.left=-hh*aspect;camera.right=hh*aspect;camera.top=hh;camera.bottom=-hh;camera.updateProjectionMatrix();cameraUpdate();environment.resize()}
function cameraUpdate(){const radius=36;camera.position.set(center.x+Math.sin(azimuth)*Math.cos(elevation)*radius,center.y+Math.sin(elevation)*radius,center.z+Math.cos(azimuth)*Math.cos(elevation)*radius);camera.lookAt(center);camera.updateMatrixWorld();dirty=true}
function tallPlot(){return state.objects.some(o=>o.l>=3)}
function frameTower(){
 const blocks=state.objects.filter(o=>['floor','wall','roof','roofEdge','roofDecor'].includes(items.get(o.id)?.slot));
 if(!blocks.length)return;
 // Fit plan width and projected height at the viewing angle, including stepped foundations.
 const box=new THREE.Box3();
 for(const o of blocks){
  const g=models.get(o.uid);if(g)box.expandByObject(g)
 }
 if(box.isEmpty())return;
 const dims=box.getSize(new THREE.Vector3());box.getCenter(center);
 elevation=.21;azimuth=.34;
 const w=dims.x*Math.cos(azimuth)+dims.z*Math.sin(azimuth);
 const h=dims.y*Math.cos(elevation)+(dims.z*Math.cos(azimuth)+dims.x*Math.sin(azimuth))*Math.sin(elevation);
 const aspect=viewport.clientWidth/Math.max(1,viewport.clientHeight);
 const span=isLakeWorld(current)?12.2:activeBackdrop(current)==='harbor'?19.5:22;
 zoom=Math.min(2.4,span/Math.min(1,aspect)/Math.max(6,h*1.25,w*1.31/aspect))
}
function resetCamera(){stopPetCamera(false);azimuth=current==='showcaseStreet'?.075:current==='showcaseMarket'?.55:isLakeWorld(current)?.18:activeBackdrop(current)==='harbor'?.57:.76;elevation=current==='showcaseMarket'?.49:isLakeWorld(current)?.115:activeBackdrop(current)==='harbor'?.48:.66;zoom=current==='showcaseHillside'?1.31:current==='showcaseStreet'?1.43:current==='showcaseCafe'?1.40:current==='showcaseOrchard'?1.34:current==='showcaseMarket'?1.32:isLakeWorld(current)?1.25:activeBackdrop(current)==='harbor'?1.24:1;center.set(activeBackdrop(current)==='harbor'?-.7:0,current==='showcaseHillside'?2.85:current==='showcaseStreet'?2.55:current==='showcaseCafe'?2.20:current==='showcaseOrchard'?1.97:current==='showcaseMarket'?.8:isLakeWorld(current)?2.0:activeBackdrop(current)==='harbor'?.75:.35,0);if(current==='showcaseAtrium'){azimuth=.41;elevation=.315;center.set(0,2.54,-.6);zoom=1.19}
 if(mode==='build'||sliced()){center.y=level*floorHeight+.68;ensureBuildCamera()}
 else if(tallPlot())frameTower();
 resize()}
function changeZoom(f){zoom=Math.max(.65,Math.min(petCamera?12:3.0,zoom*f));resize()}
function turn(a){azimuth+=a;cameraUpdate()}
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),pos=new THREE.Vector3(),raisedPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),raisedPos=new THREE.Vector3();
function pointAt(e,forBuild=false){const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);ray.setFromCamera(pointer,camera);const moving=mode==='relocate'?moveSelection():null;plane.constant=-(moving?moving.l*floorHeight:forBuild?buildLayerY():sliced()?level*floorHeight:0);
if(!ray.ray.intersectPlane(plane,pos))return null;
if(forBuild&&state.objects.some(o=>o.id==='dRetaining'&&o.l===0)&&!groundOnly(items.get(selected))){
 raisedPlane.constant=-(buildLayerY()+.6);
 if(ray.ray.intersectPlane(raisedPlane,raisedPos)&&liftAt({id:selected,l:level,x:raisedPos.x,z:raisedPos.z})>.01)pos.copy(raisedPos);
}
let x=mode==='pet'?Math.round(pos.x*2)/2:Math.round(pos.x),z=mode==='pet'?Math.round(pos.z*2)/2:Math.round(pos.z),r=rotation;if(forBuild&&items.get(selected).slot==='micro'){x=Math.round(pos.x*2)/2;z=Math.round(pos.z*2)/2}let hit=null;if(forBuild&&autoEdge&&isEdge(items.get(selected))){const dx=pos.x-x,dz=pos.z-z;r=Math.abs(dx)>Math.abs(dz)?(dx>0?Math.PI/2:3*Math.PI/2):(dz>=0?0:Math.PI)}if(moving){const half=items.get(moving.id).slot==='micro'||moving.x%1!==0||moving.z%1!==0;x=Math.round(pos.x*(half?2:1))/(half?2:1);z=Math.round(pos.z*(half?2:1))/(half?2:1);return {x,z,hit:null,r:moving.r}}if(!forBuild&&mode!=='pet'){const found=ray.intersectObjects(buildRoot.children.filter(o=>o.visible),true).find(v=>v.object.visible);if(found){hit=found.object.userData.uid;const o=state.objects.find(o=>o.uid===hit);if(o){x=o.x;z=o.z;}}}
return {x,z,hit,r}}
function hover(e){dirty=true;ghostRoot.visible=false;if(mode==='relocate'){
  const moving=moveSelection();if(!moving){cursor.visible=false;return}const p=pointAt(e,false);
  if(!p||Math.abs(p.x)>bounds||Math.abs(p.z)>bounds){cursor.visible=false;return}
  const a=items.get(moving.id),error=relocationPlan(p.x,p.z).error,half=a.slot==='micro'||moving.x%1!==0||moving.z%1!==0;
  cursor.visible=true;cursor.position.set(p.x,moving.l*floorHeight+liftAt({...moving,x:p.x,z:p.z})+.035,p.z);cursor.rotation.y=0;
  if(isEdge(a)){cursor.position.x+=Math.sin(moving.r)*.5;cursor.position.z+=Math.cos(moving.r)*.5;cursor.rotation.y=moving.r;cursor.scale.set(.92,.045,.12)}else cursor.scale.set(half?.44:.94,.045,half?.44:.94);
  cursor.material.color.setHex(error?0xe98e83:0x9bdbb3);return;
 }if(mode==='view'){cursor.visible=false;ghostRoot.visible=false;return}const p=pointAt(e,mode==='build');if(!p||Math.abs(p.x)>bounds||Math.abs(p.z)>bounds){cursor.visible=false;return}cursor.visible=true;cursor.position.set(p.x,mode==='build'?buildLayerY()+liftAt({id:selected,x:p.x,z:p.z,l:level})+.015:.025,p.z);const bad=mode==='build'&&canPlace(items.get(selected),p.x,p.z,p.r)||mode==='pet'&&!petCellAllowed(p.x,p.z,state.pet,null,false,petAction==='move'?1:.30);if(mode==='build'&&isEdge(items.get(selected))){cursor.position.x+=Math.sin(p.r)*.5;cursor.position.z+=Math.cos(p.r)*.5;cursor.rotation.y=p.r;cursor.scale.set(.92,.045,.12)}else{cursor.rotation.y=0;cursor.scale.set(mode==='pet'?.44:mode==='build'&&items.get(selected).slot==='micro'?.44:.94,.045,mode==='pet'?.44:mode==='build'&&items.get(selected).slot==='micro'?.44:.94)}cursor.material.color.setHex(mode==='delete'||bad?0xe98e83:mode==='water'?0x76c7ec:mode==='harvest'?0xf2cc79:0x9bdbb3);
if(mode==='build'&&rectMode){drawRange(p);return}
if(mode==='build'&&!bad){const a=items.get(selected),key=selected+'-'+(paint??a.col);if(key!==ghostKey){
 ghostRoot.traverse(m=>{if(m.isMesh)m.material.dispose()});clear(ghostRoot);const preview=group();a.make(preview,paint??a.col,{stage:0,watered:false});window.SunlitRender4.mergeStatic(preview,THREE);preview.traverse(m=>{if(m.isLight)m.visible=false;if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.45;m.material.depthWrite=false;m.castShadow=false;m.receiveShadow=false;}});ghostRoot.add(preview);ghostKey=key;}ghostRoot.position.set(p.x,(groundOnly(a)?0:level*floorHeight)+liftAt({id:a.id,x:p.x,z:p.z,l:level})+.025,p.z);ghostRoot.rotation.y=p.r;ghostRoot.visible=true;}
}
const pointers=new Map();let moved=false,hadMulti=false,pinch=0;
function panView(dx,dy){
 if(petCamera)return;
 const units=(camera.top-camera.bottom)/Math.max(1,viewport.clientHeight);
 const lateral=-dx*units,forward=-dy*units/Math.max(.4,Math.sin(elevation));
 const cs=Math.cos(azimuth),sn=Math.sin(azimuth);
 center.x=THREE.MathUtils.clamp(center.x+lateral*cs+forward*sn,-8,8);
 center.z=THREE.MathUtils.clamp(center.z-lateral*sn+forward*cs,-8,8);
}
function pinchDistance(){
 const [a,b]=pointers.values();
 return Math.hypot(a.lastX-b.lastX,a.lastY-b.lastY)
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 canvas.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,shift:e.shiftKey,button:e.button});
 if(pointers.size===1){moved=false;hadMulti=false;pinch=0}
 else{
  hadMulti=true;pinch=pinchDistance();cursor.visible=ghostRoot.visible=false;dirty=true;
 }
});
canvas.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p){hover(e);return}
 const dx=e.clientX-p.lastX,dy=e.clientY-p.lastY;p.lastX=e.clientX;p.lastY=e.clientY;
 if(pointers.size>=2){
  const d=pinchDistance();
  if(pointers.size===2){
   panView(dx/2,dy/2);
   if(pinch>5&&d>5)changeZoom(d/pinch);else cameraUpdate();
  }
  pinch=d;return;
 }
 // Lifting either finger must not turn the last few pixels of a pinch into a rotation.
 if(hadMulti)return;
 if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>7)moved=true;
 if(moved){
  cursor.visible=false;ghostRoot.visible=false;
  if(p.shift||p.button===2)panView(dx,dy);
  else{azimuth-=dx*.009;elevation=THREE.MathUtils.clamp(elevation+dy*.004,mode==='build'?(level>0?.44:.34):.24,1.30)}
  cameraUpdate()
 }else if(e.pointerType==='mouse')hover(e)
});
function finishPointer(e,cancel=false){let p=pointers.get(e.pointerId);if(!p)return;pointers.delete(e.pointerId);if(pointers.size===2)pinch=pinchDistance();if(cancel||hadMulti||moved||p.button!==0||mode==='view')return;const t=pointAt(e,mode==='build');if(!t)return;if(mode==='relocate')relocateObject(t);else if(mode==='pet'){if(!petHit(e)&&!petCamera){if(petTargeting)launchPetTask(t.x,t.z);else {setPetTargeting(true);launchPetTask(t.x,t.z)}}}else if(mode==='build'){if(rectMode)areaClick(t);else place(t.x,t.z,t.r)}else if(mode==='water')water(t.x,t.z,t.hit);else if(mode==='harvest')harvest(t.x,t.z,t.hit);else if(mode==='delete')remove(t.x,t.z,t.hit);else if(mode==='paint')sprayObject(t.hit);else if(mode==='art')editWallArt(t.hit);hover(e)}
canvas.addEventListener('pointerup',e=>finishPointer(e));canvas.addEventListener('pointercancel',e=>finishPointer(e,true));canvas.addEventListener('pointerleave',()=>{if(!pointers.size){cursor.visible=false;ghostRoot.visible=false;dirty=true}});canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.0012))},{passive:false});
const weatherNames=['晴天','黄昏','夜晚','雨天','雪天','阴天'];const weatherIcons=['☀','◐','☾','☂','❄','☁'];const skyColors=['radial-gradient(ellipse at 45% 19%,#f9f9d9,#a1deec 58%,#68b7d9)','radial-gradient(ellipse at 78% 58%,#ffe8af 0%,#ffc29e 24%,#da94aa 47%,#6277b1 100%)','linear-gradient(0deg,#273e59,#284265 63%,#15304f)','linear-gradient(0deg,#4e6d82,#83a8b8 70%,#7292a8)','linear-gradient(0deg,#b0c5d2,#e3edf2 60%,#c2d5e1)','linear-gradient(0deg,#92aab0,#cbd9dc 65%,#a7bac5)'];
const windowBaselines=new WeakMap(),localNightLights=new THREE.Group();localNightLights.name='ambient-local-lamps';scene.add(localNightLights);
function atmosphereLamps(weather){
 const dusk=weather===1,night=weather===2,lit=dusk||night,sources=[];
 buildRoot.updateMatrixWorld(true);
 buildRoot.traverseVisible(o=>{
  if(!o.isMesh||!o.material||Array.isArray(o.material))return;const m=o.material;
  if((m.userData?.windowLight||o.userData?.windowLight)&&m.emissive){
   let orig=windowBaselines.get(m);if(!orig){orig={em:m.emissive.clone(),intensity:m.emissiveIntensity,color:m.color?.clone(),opacity:m.opacity};windowBaselines.set(m,orig)}
   m.emissive.copy(orig.em);m.emissiveIntensity=orig.intensity;m.opacity=orig.opacity;if(orig.color&&m.color)m.color.copy(orig.color);
   if(lit){m.emissive.setHex(0xffbf76);m.emissiveIntensity=night?.82:.34;if(m.transparent)m.opacity=night?.87:.77;if(orig.color&&m.color)m.color.lerp(new THREE.Color(0xf6cc93),night?.38:.19)}
  }
  if(!lit||soft||!m.emissive||m.emissiveIntensity<.45||o.userData?.noGlowPool)return;
  const c=m.emissive.getHex(),r=c>>16&255,g=c>>8&255,b=c&255;if(r<b*1.18||g<b*1.07)return;
  const pos=o.getWorldPosition(new THREE.Vector3());sources.push({pos,d:pos.x*pos.x+pos.z*pos.z});
 });
 while(localNightLights.children.length)localNightLights.remove(localNightLights.children[0]);
 if(lit&&!soft){sources.sort((a,b)=>a.d-b.d);for(const entry of sources.slice(0,10)){const l=new THREE.PointLight(0xffcb87,night?2.2:.8,3.2,2);l.position.copy(entry.pos);localNightLights.add(l)}}
}
function applyWeather(i,show=true){dirty=true;weatherIndex=i;night=i===2;ambient.intensity=[1.45,1.0,.50,1.15,1.35,1.3][i];sun.intensity=[2.6,2.8,.40,.65,1.05,.95][i];const sunPositions=[[-7,13,8],[-12,6,8],[-8,11,-9],[-6,15,7],[-5,13,8],[-7,16,8]];sun.position.set(...sunPositions[i]);renderer.weatherMode=i;renderer.invalidateShadows?.();sun.color.setHex([0xfff3e4,0xffc8a7,0xb6c9ff,0xb6d9e0,0xe4f0ff,0xdbe6e7][i]);fill.intensity=[.75,.80,.80,.65,.85,.70][i];renderer.toneMappingExposure=[1.10,1.08,.89,1.04,1.12,1.05][i];roadMat.roughness=i===3?.11:.29;viewport.style.background=isLakeWorld(current)&&i===0?'linear-gradient(180deg,#469ed7 0%,#91d3eb 52%,#e4f6e8 100%)':skyColors[i];$('sun-icon').textContent=weatherIcons[i];$('light').textContent=weatherIcons[i];$('weather').textContent=weatherNames[i];viewport.classList.toggle('raining',i===3);viewport.classList.toggle('snowing',i===4);environment.setWeather(i);atmosphereLamps(i);if(show){record();state.weather=i;updateLifeUI();persist();notice('当前天气：'+weatherNames[i]+(i===3?' · 作物自动浇水':''))}}
function toggleLight(){applyWeather((weatherIndex+1)%6)}
$('biome').onchange=e=>{switchBiome(e.target.value);notice('已来到 '+state.title+' · 独立地块存档。')};
$('roof-toggle').onclick=()=>{roofHidden=!roofHidden;updateBuildLayer();atmosphereLamps(state.weather);$('roof-toggle').textContent=roofHidden?'▣':'▤';notice(roofHidden?'已隐藏屋顶，可俯视室内摆设。':'屋顶已显示。')};
$('next-day').onclick=nextDay;$('rotate').onclick=rotate;$('floor').onchange=e=>setLevel(Number(e.target.value));$('grid').onclick=()=>{dirty=true;showGrid=!showGrid;grid.visible=showGrid&&mode==='build';$('grid').setAttribute('aria-pressed',String(showGrid));$('grid').style.opacity=showGrid?'1':'.55'};
$('edge-snap').onclick=()=>{autoEdge=!autoEdge;updateEdgeButton();notice(autoEdge?'墙窗自动贴近点击的格边':'已锁定朝向，可使用旋转按钮')};$('front-camera').onclick=()=>{azimuth=0;elevation=mode==='build'?(level>0?.60:.38):.15;cameraUpdate();notice(mode==='build'?'施工视角 · 保留可点选的楼层网格':'正面街景 · 拖动可继续旋转')};$('orbit-left').onclick=()=>turn(-Math.PI/8);$('orbit-right').onclick=()=>turn(Math.PI/8);$('zoom-in').onclick=()=>changeZoom(1.2);$('zoom-out').onclick=()=>changeZoom(1/1.2);$('home-camera').onclick=resetCamera;$('light').onclick=toggleLight;
document.querySelectorAll('#modes button').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));$('undo').onclick=undo;$('redo').onclick=redo;$('save').onclick=()=>persist(true);
$('reset').onclick=()=>$('reset-dialog').showModal();$('cancel-reset').onclick=()=>$('reset-dialog').close();function resetWorld(demo){resetRect();cancelRelocation();record();saved.worlds[current]=state=normalizeWorld({... (demo?(isExample(current)?exampleWorld(current):modularDemo(current)):{day:1,harvest:0,objects:[]}),shopUnlocks:state.shopUnlocks.slice(),title:state.title,background:state.background,shoreZ:state.shoreZ},current);applyWeather(state.weather,false);refresh();refreshPet();persist();$('reset-dialog').close();notice(demo?'已放入逐块拼搭示例 · 每块都可单独拆除。':'空白场景准备就绪，可撤销。')}$('reset-empty').onclick=()=>resetWorld(false);$('reset-demo').onclick=()=>resetWorld(true);
window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;const k=e.key.toLowerCase();if(k==='r'){rotate();e.preventDefault()}else if(k==='z'&&e.shiftKey||k==='y'){redo();e.preventDefault()}else if(k==='z'){undo();e.preventDefault()}else if(/^[1-6]$/.test(k)){setLevel(Number(k)-1)}else if(k==='escape')setMode('view');else if(k==='q')turn(-Math.PI/8);else if(k==='e')turn(Math.PI/8)});
window.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(viewport);
switchBiome(validPlotKey(saved.current)?saved.current:'builderLake');renderCatalog();updateEdgeButton();setMode('view');
let last=0;function animate(t){requestAnimationFrame(animate);environment.animate(t);if(soft){if(t-last<(mode==='pet'||petTask||petSocial?85:220))return;if(!dirty&&!petTask&&!petSocial&&mode!=='pet'&&t-last<(pondRuntime.hasActive()?(state.objects.length>=140?850:450):state.objects.length>=140?1800:650))return}else if(t-last<33)return;last=t;dirty=false;pondRuntime.animate(t);atrium.animate(t,weatherIndex);animatePet(t);if(!soft)for(let a of decorAnim){a.m.position.x=a.x+Math.sin(t*.00045+a.phase)*.45;}if(!soft)waterReflection?.update(scene,camera,weatherIndex,t);renderer.render(scene,camera);if(soft)dirty=false}requestAnimationFrame(animate);
$('plot-settings').onclick=()=>{updatePlotUI();$('new-background-select').value=state.background;$('plot-dialog').showModal()};
$('quick-background').onclick=()=>{updatePlotUI();$('background-dialog').showModal()};
$('close-background').onclick=()=>$('background-dialog').close();
document.querySelectorAll('#background-dialog [data-background]').forEach(b=>b.onclick=()=>{changeBackground(b.dataset.background);$('background-dialog').close()});
$('close-plot-dialog').onclick=()=>$('plot-dialog').close();$('background-select').onchange=e=>changeBackground(e.target.value);
$('rename-plot').onclick=()=>{let name=$('plot-title').value.trim().slice(0,24);if(!name)return;record();state.title=name;renderPlotList();updatePlotUI();persist();notice('地块已重命名')};
$('create-plot').onclick=newPlot;$('recolor-template').onclick=recolorExample;
$('asset-search').addEventListener('input',renderCatalog);$('life').onclick=()=>$('life-dialog').showModal();$('close-life').onclick=()=>$('life-dialog').close();
$('feed-pet').onclick=()=>{$('life-dialog').close();setPetAction('feed')};
$('play-pet').onclick=()=>{$('life-dialog').close();setPetAction(PETS[state.pet.kind].toy)};
$('move-pet').onclick=()=>{$('life-dialog').close();setPetAction('move')};
$('pet-active').onchange=e=>selectPet(e.target.value);$('pet-scene-select').onchange=e=>selectPet(e.target.value);
document.querySelectorAll('[data-pet-action]').forEach(b=>b.onclick=()=>setPetAction(b.dataset.petAction));
$('pet-social-target').onchange=e=>{if(e.target.value)startPetSocial(state.pet.id,e.target.value,true);e.target.value=''};
$('pet-open-tools').onclick=()=>{setPetTargeting(false);renderPetUI();notice('请选择伙伴或互动工具')};$('pet-cancel-tool').onclick=()=>{clearPetTask();clearPetSocial();setMode('view');notice('已取消宠物操作')};
$('pet-kind').onchange=e=>{record();const old=state.pet,kind=e.target.value;state.pet={...defaultPet(kind),id:old.id,pin:old.pin,finds:old.finds,lastHunt:old.lastHunt,x:old.x,z:old.z,angle:old.angle,parked:old.parked};refreshPet();updateLifeUI();persist();notice('新的家庭伙伴来到小筑。')};
$('pet-adopt').onclick=()=>adoptPet($('pet-adopt-kind').value);$('pet-quick-adopt').onclick=()=>adoptPet($('pet-quick-kind').value);
$('pet-remove').onclick=()=>{if(state.otherPets.length<1)return;record();const name=state.pet.name;state.pet=state.otherPets.shift();refreshPet();updateLifeUI();persist();notice(name+' 回到农场了 · 可撤销')};
$('pet-name').onchange=e=>{record();state.pet.name=e.target.value.trim().slice(0,16)||PETS[state.pet.kind].defaultName;updateLifeUI();persist()};
$('pet-focus').onclick=togglePetCamera;
$('pet-film-exit').onclick=()=>stopPetCamera();
$('pet-film-stroke').onclick=strokePet;
$('pet-stroke').onclick=strokePet;
$('pet-film-roam').onclick=()=>$('pet-roam').click();
$('pet-roam').onclick=()=>{const actor=petActors.get(state.pet.id);if(!actor)return;clearPetTask();clearPetSocial();record();actor.stay=false;actor.path=[];actor.pauseUntil=0;state.pet.parked=false;updateLifeUI();persist();notice(actor.pet.name+' 恢复自由散步');dirty=true};
$('weather-select').onchange=e=>applyWeather(Number(e.target.value));
$('season-select').onchange=e=>{record();const year=Math.floor((state.day-1)/28);state.day=year*28+Number(e.target.value)*7+((state.day-1)%7)+1;state.weather=worldWeather(activeBackdrop(current),state.day);applyWeather(state.weather,false);refresh();persist();notice('已切换'+SEASONS[seasonOf(state.day)])};
$('export-save').onclick=exportSave;$('import-save').onclick=()=>$('import-file').click();$('import-file').onchange=e=>importSave(e.target.files[0]);
window.addEventListener('pagehide',()=>persist());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')persist()});
$('pond-adopt').addEventListener('click',()=>{if($('pond-fish-select').value)handbook?.finish('pond')});
handbook=window.SunlitLessons.create({
 thumb:id=>makeThumb(items.get(id)),
 activate:lesson=>{
  stopPetCamera();
  if(lesson.tool){
   const item=items.get(lesson.tool);
   category=item.cat;$('asset-search').value='';
   if(lesson.level!=null)setLevel(lesson.level);
   if(lesson.id==='roof'){
    const floors=state.objects.filter(o=>['floor','wall'].includes(items.get(o.id)?.slot));
    if(floors.length)setLevel(Math.max(...floors.map(o=>o.l)))
   }
   if(lesson.id==='roof'&&roofHidden){roofHidden=false;$('roof-toggle').textContent='▤';refresh()}
   selectAsset(lesson.tool);renderCatalog();if(lesson.id==='area')$('area-build').click();
   $('catalog').querySelector('[data-asset="'+lesson.tool+'"]')?.scrollIntoView?.({block:'nearest',inline:'nearest'})
  }else if(lesson.mode)setMode(lesson.mode);
  else if(lesson.open){setMode('view');$(lesson.open).click()}
 }
});
window.SunlitGarden={assets:A.filter(a=>!a.legacyOnly).length,getSnapshot:()=>JSON.parse(snap()),getBiome:()=>current,version:'4.3-cloud-atrium',getPetState:()=>({active:state.pet.id,animals:[...petActors.values()].map(a=>({id:a.pet.id,kind:a.pet.kind,x:a.rig.root.position.x,z:a.rig.root.position.z})),task:petTask?{action:petTask.action,phase:petTask.phase,elapsed:petTask.elapsed}:null,social:petSocial?{...petSocial}:null,targeting:petTargeting}),getPondState:()=>pondRuntime.state(),renderer:soft?'software-3d':'WebGL',get controls(){return {mode,selected,level,rotation,zoom}}};
})();
