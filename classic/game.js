/* 晴日小筑 · original procedural low-poly models, grid sandbox and local save */
(() => {
'use strict';
const $=id=>document.getElementById(id);
let canvas=$('world');const viewport=$('viewport');
let renderer,soft=false;
try {renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});} catch(e){const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh;renderer=canvasRenderer(canvas);soft=true;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6)); renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-12,12,10,-10,.1,120);
const ambient=new THREE.HemisphereLight(0xfff6dc,0x8fad8f,2.4); scene.add(ambient);
const sun=new THREE.DirectionalLight(0xffe6bd,3.3);sun.position.set(-7,17,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.5,far:45});sun.shadow.normalBias=.035;sun.shadow.bias=-.0002;scene.add(sun);
const fill=new THREE.DirectionalLight(0xb2d9e7,.75);fill.position.set(6,5,-12);scene.add(fill);
// Software 3D rendering for devices whose browsers disable WebGL. It uses the same
// THREE scene graph, geometry, camera and hit testing; only rasterization changes.
function canvasRenderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:true});let ratio=1,w=1,h=1;
 const api={shadowMap:{},toneMappingExposure:1.2,setPixelRatio(r){ratio=Math.min(r,1.25)},setSize(x,y){w=x;h=y;canvas.width=Math.round(x*ratio);canvas.height=Math.round(y*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)},render(scene,camera){
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 ctx.clearRect(0,0,w,h);const faces=[],viewProj=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),mvp=new THREE.Matrix4(),v=new THREE.Vector3(),worldA=new THREE.Vector3(),worldB=new THREE.Vector3(),worldC=new THREE.Vector3(),n=new THREE.Vector3(),edge=new THREE.Vector3(),light=new THREE.Vector3(-.4,.85,.45).normalize();
 // Solid triangles are sorted back-to-front in camera depth. Back-face culling
 // and flat lighting produce a clean paper-diorama look in the fallback.
 scene.traverseVisible(mesh=>{
  if(!mesh.geometry||(!mesh.isMesh&&!mesh.isLineSegments))return;
  const g=mesh.geometry,attr=g.attributes.position,idx=g.index,mat=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;if(!attr||!mat)return;
  mvp.multiplyMatrices(viewProj,mesh.matrixWorld);
  const pts=[];for(let i=0;i<attr.count;i++){v.fromBufferAttribute(attr,i).applyMatrix4(mvp);pts.push([(v.x+1)*w/2,(1-v.y)*h/2,v.z]);}
  const layer=mesh.userData.drawLayer??(mesh.isLineSegments?-1:0);const color=mat.color?.getHex()??0x789b77,red=(color>>16)&255,green=(color>>8)&255,blue=color&255;
  if(mesh.isLineSegments){for(let i=0;i<pts.length;i+=2){const a=pts[i],b=pts[i+1];faces.push({p:[a,b],d:(a[2]+b[2])/2-.001,c:'rgba(80,115,85,.28)',line:true,layer});}return}
  const count=idx?idx.count:attr.count;const factor=api.toneMappingExposure<1?.61:1;
  for(let i=0;i<count;i+=3){let ia=idx?idx.getX(i):i,ib=idx?idx.getX(i+1):i+1,ic=idx?idx.getX(i+2):i+2,a=pts[ia],b=pts[ib],c=pts[ic];if(!a||!b||!c)continue;
   const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(cross>=0)continue;
   if(Math.max(a[0],b[0],c[0])<0||Math.min(a[0],b[0],c[0])>w||Math.max(a[1],b[1],c[1])<0||Math.min(a[1],b[1],c[1])>h)continue;
   worldA.fromBufferAttribute(attr,ia).applyMatrix4(mesh.matrixWorld);worldB.fromBufferAttribute(attr,ib).applyMatrix4(mesh.matrixWorld);worldC.fromBufferAttribute(attr,ic).applyMatrix4(mesh.matrixWorld);n.subVectors(worldB,worldA).cross(edge.subVectors(worldC,worldA)).normalize();let shade=(.73+.27*Math.max(0,n.dot(light)))*factor;
   const clr='rgb('+Math.round(Math.min(255,red*shade+12))+','+Math.round(Math.min(255,green*shade+12))+','+Math.round(Math.min(255,blue*shade+12))+')';
   faces.push({p:[a,b,c],d:(a[2]+b[2]+c[2])/3,c:clr,alpha:mat.transparent?mat.opacity:1,layer});
  }
 });
 faces.sort((a,b)=>a.layer-b.layer||b.d-a.d);for(let f of faces){ctx.globalAlpha=f.alpha??1;ctx.beginPath();ctx.moveTo(f.p[0][0],f.p[0][1]);ctx.lineTo(f.p[1][0],f.p[1][1]);if(f.line){ctx.strokeStyle=f.c;ctx.lineWidth=.55;ctx.stroke();continue}ctx.lineTo(f.p[2][0],f.p[2][1]);ctx.closePath();ctx.fillStyle=f.c;ctx.fill();ctx.strokeStyle=f.c;ctx.lineWidth=.45;ctx.stroke()}ctx.globalAlpha=1;
 }};return api;
}
const geo={box:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(1,9,7),ico:new THREE.IcosahedronGeometry(1,0),cyl:new THREE.CylinderGeometry(1,1,1,12),cone:new THREE.ConeGeometry(1,1,10),torus:new THREE.TorusGeometry(1,.15,6,16)};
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
const PALETTE=[0xf1dfb5,0xc88969,0x89b6a4,0x7d9bb5,0xe6b4bc,0xd1c4ab,0x92745c];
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
add('soil','松软菜地','farm','soil',0x9e6d47,'soil',(g,c)=>{box(g,0xb89768,0,.04,0,1,.08,1);for(let i=0;i<4;i++)box(g,c,-.36+i*.24,.095,0,.205,.12,.91)},'先铺地，再种菜');
const CROPS={carrot:[2,0xf6a35c],tomato:[3,0xe16e56],wheat:[2,0xe5bb55],cabbage:[2,0x8cb776],strawberry:[3,0xeb747b],pumpkin:[3,0xf0ad54],sunflower:[3,0xf0cb66],corn:[3,0xe6ce64]};
function cropModel(g,id,stage,wet=false){const max=CROPS[id][0],growth=Math.min(1,stage/max),h=.14+growth*.43;const ripe=stage>=max,col=CROPS[id][1];if(wet)box(g,0x795b48,0,.099,0,.88,.025,.84);for(let i=0;i<3;i++){let x=(i-1)*.25,z=i===1?.12:-.12;
if(id==='cabbage'){ico(g,0x81ab6d,x,.18+growth*.13,z,.10+growth*.10,.11+growth*.08,.1+growth*.10);if(ripe)sphere(g,0xb0cc83,x,.33,z,.12);continue}
limb(g,C.darkleaf,[x,.14,z],[x,.14+h,z],id==='corn'?.023:.015);for(let j=0;j<2;j++){let s=j%2?1:-1;let l=ico(g,0x80b46d,x+s*(.05+growth*.04),.19+h*(.25+j*.22),z,.09+growth*.05,.035,.08);l.rotation.z=s*.45}
if(ripe){if(id==='carrot'){cone(g,col,x,.22,z,.07,.18).rotation.z=Math.PI;}else if(id==='pumpkin'){sphere(g,col,x,.24,z,.135,.11,.13);cyl(g,C.deep,x,.37,z,.028,.06)}else if(id==='wheat'||id==='corn'){for(let n=0;n<3;n++)sphere(g,col,x,.14+h-n*.055,z,.036+n*.008,.055,.035)}else if(id==='sunflower'){for(let n=0;n<9;n++){let a=n*2*Math.PI/9;sphere(g,col,x+Math.cos(a)*.09,.14+h+Math.sin(a)*.09,z,.047,.048,.025)}sphere(g,0x805b43,x,.14+h,z+.024,.07,.07,.035)}else{for(let j=0;j<2;j++)sphere(g,col,x+(j-.5)*.11,.14+h-(j*.11),z+.025,.06+.015*growth,.07,.06)}}}}
for(const [id,name] of [['carrot','胡萝卜'],['tomato','番茄'],['wheat','小麦'],['cabbage','卷心菜'],['strawberry','草莓'],['pumpkin','南瓜'],['sunflower','向日葵'],['corn','甜玉米']])add(id,name,'farm','crop',CROPS[id][1],'crop',(g,c,o)=>cropModel(g,id,o.stage||0,o.watered),'浇水后过 '+CROPS[id][0]+' 天成熟',false);
const items=new Map(A.map(a=>[a.id,a]));
const biomes={
meadow:{name:'微风原野',desc:'风穿过草地，房子在这里慢慢长出来。',weather:'晴 · 春风',grass:0xa9cb8b,side:0xb79a79,tint:0xd9eddf,tree:0x83a96e,style:'cottage'},
coast:{name:'蓝湾海岸',desc:'海浪轻轻拍岸，种一排面向海的花。',weather:'晴 · 海风',grass:0xc6cf98,side:0xd2c29e,tint:0xc9e9ec,tree:0x87b18c,style:'coastHouse'},
autumn:{name:'金色山谷',desc:'枫叶落下，暖色村庄像一封秋日来信。',weather:'晴 · 秋意',grass:0xc5c188,side:0xb99572,tint:0xf5e7cc,tree:0xd8a067,style:'barn'},
alpine:{name:'雪峰花径',desc:'远山与清新的晨雾，给木屋留下宁静。',weather:'晴 · 山雾',grass:0xa5bcaa,side:0xa6a99a,tint:0xd8e8ec,tree:0x6f9c84,style:'chalet'}};
const bounds=7, size=15, floorHeight=1.55;
const root=group(),buildRoot=group();scene.add(root,buildRoot);
const grid=new THREE.GridHelper(size,size,0x779b78,0x7da487);grid.position.y=.012;grid.material.transparent=true;grid.material.opacity=.26;scene.add(grid);
const cursor=box(scene,0x90d6ab,0,.025,0,.94,.045,.94);cursor.material=new THREE.MeshBasicMaterial({color:0x9bdbb3,transparent:true,opacity:.48});cursor.castShadow=false;cursor.visible=false;
const skyRoot=group();scene.add(skyRoot);let decorAnim=[];
let current='meadow',mode='build',category='build',selected='woodwall',paint=null,rotation=0,level=0,showGrid=true,night=false;
let saved={version:1,current,worlds:{}};try{const v=JSON.parse(localStorage.getItem('sunlit-garden-v1')||'null');if(v&&v.version===1&&v.worlds)saved=v;}catch{}
let stacks={},models=new Map(),seq=Date.now(),state;
function obj(id,x,z,extra={}){return {uid:'o'+(++seq),id,x,z,r:0,l:0,c:items.get(id).col,stage:0,watered:false,...extra}}
function starter(key){const b=biomes[key];let objects=[obj(b.style,1,-1),obj('oak',-5,-3,{c:b.tree}),obj(key==='coast'?'palm':'cherry',5,-3,{c:key==='autumn'?0xdca675:items.get('cherry').col}),obj('bench',4,1),obj('lamp',3,2),obj('well',-1,-3),obj('pond',-5,3),obj('flowers',-2,-2),obj('flowers',4,3,{c:0xedb3c0}),obj('hedge',5,0),obj('cat',3,0),obj('chicken',-4,2),obj('crate',-2,-3),obj('mail',1,2),obj('barrel',3,-3),obj(key==='coast'?'cottage':key==='alpine'?'barn':'coastHouse',-3,-5,{r:Math.PI/2}),obj('table',4,-1),obj('umbrella',5,-1),obj('apple',-6,-1),obj('rose',2,3),obj('whitefence',3,4),obj('whitefence',4,4),obj('lamp',-1,4)];
for(let z=1;z<=5;z++)objects.push(obj('path',0,z));for(let x=-3;x<=0;x++)objects.push(obj('path',x,-3));for(let x=1;x<=4;x++)objects.push(obj('woodpath',x,1));for(let x=-3;x<=-2;x++)for(let z=1;z<=3;z++){objects.push(obj('soil',x,z));objects.push(obj(['carrot','tomato','wheat','cabbage','strawberry','pumpkin'][(x+3)*3+z-1],x,z,{stage:z===3?2:1,watered:z!==1}))}
for(let x=-3;x<=-2;x++)objects.push(obj('whitefence',x,4));for(let z=1;z<=3;z++)objects.push(obj('whitefence',-4,z,{r:Math.PI/2}));return {day:1,harvest:0,objects}}
function getWorld(key){return saved.worlds[key]||(saved.worlds[key]=starter(key))}
function persist(show=false){saved.current=current;try{localStorage.setItem('sunlit-garden-v1',JSON.stringify(saved));if(show)notice('已保存当前场景与其他世界。')}catch(e){if(show)notice('浏览器禁止本地保存，请勿关闭页面。');}}
function snap(){return JSON.stringify(state)}
function record(){let s=stacks[current]||(stacks[current]={undo:[],redo:[]});s.undo.push(snap());if(s.undo.length>60)s.undo.shift();s.redo=[]}
function restore(v){saved.worlds[current]=state=JSON.parse(v);refresh();persist()}
function undo(){let s=stacks[current];if(!s?.undo.length)return;s.redo.push(snap());restore(s.undo.pop());notice('已撤销上一步')}
function redo(){let s=stacks[current];if(!s?.redo.length)return;s.undo.push(snap());restore(s.redo.pop());notice('已恢复上一步')}
function clear(g){while(g.children.length){const o=g.children[g.children.length-1];o.traverse(m=>{if(m.geometry&&m.geometry.type==='ExtrudeGeometry')m.geometry.dispose()});g.remove(o)}}
function terrain(key){clear(root);clear(skyRoot);decorAnim=[];let b=biomes[key],rand=seed(Object.keys(biomes).indexOf(key)*937+51);
box(root,0x9ca99b,0,-.96,0,15.7,.28,15.7).userData.drawLayer=-4;box(root,b.side,0,-.61,0,15.35,.70,15.35).userData.drawLayer=-3;box(root,b.grass,0,-.17,0,15.2,.34,15.2).userData.drawLayer=-2;
if(key==='coast'){let water=box(root,0x8fcbd2,0,-.78,0,26,.17,24);water.receiveShadow=true;water.userData.drawLayer=-5;for(let i=0;i<30;i++){const x=-12+rand()*24,z=-11+rand()*22;if(Math.abs(x)<8&&Math.abs(z)<8)continue;let w=box(root,0xc4e4e6,x,-.671,z, .4+rand()*.8,.012,.075);w.userData.drawLayer=-4.5;decorAnim.push({m:w,x,phase:rand()*8})}}
else{let base=box(root,key==='alpine'?0xdce9e6:key==='autumn'?0xded7b8:0xc4ddbd,0,-1.16,0,27,.12,24);base.castShadow=false;base.userData.drawLayer=-5;}
for(let i=0;i<40;i++){let x=(rand()-.5)*14.4,z=(rand()-.5)*14.4;let c=i%2?b.grass:key==='autumn'?0xd2c991:0xb5d09c;let tuft=ico(root,c,x,.012,z,.16+rand()*.15,.022,.13+rand()*.1);tuft.castShadow=false}
for(let i=0;i<20;i++){let side=i%4,x,z;if(side===0){x=-8.5-rand()*2;z=-11+rand()*22}else if(side===1){x=8.5+rand()*2;z=-11+rand()*22}else if(side===2){z=-8.5-rand()*2;x=-8+rand()*16}else{z=8.5+rand()*2;x=-8+rand()*16}if(key==='coast'&&side===1)continue;if(key==='coast'){cyl(root,0xe7d5ad,x,-.63,z,.73,.11).userData.drawLayer=-4;ico(root,0xe9dab9,x,-.57,z,.69,.07,.63).userData.drawLayer=-3.9;}let t=group();t.position.set(x,key==='coast'?-.57:-.97,z);root.add(t);if(key==='coast')tree(t,'palm',b.tree,.8+rand()*.45);else if(key==='alpine')tree(t,'pine',b.tree,.85+rand()*.65);else tree(t,'oak',b.tree,.65+rand()*.55)}
if(key==='alpine'||key==='autumn'){for(let i=0;i<5;i++){let x=(i-2)*4.7,z=-12.3,h=2.8+rand()*3;cone(root,key==='alpine'?0x9faeae:0xc09f7c,x,h/2-1.1,z,3.2,h);if(key==='alpine')cone(root,0xf2f6ec,x,h*.84-1.1,z,.9,h*.31)}}
for(let i=0;i<8;i++){const x= -11+rand()*22,z=-10+rand()*20;if(Math.abs(x)<8&&Math.abs(z)<8)continue;ico(root,key==='coast'?0xe2d6b8:0xa5b6a0,x,-.95,z,.46,.22,.34)}
for(let i=0;i<4;i++){let cloud=group();for(let j=0;j<4;j++)sphere(cloud,0xfbfff4,(j-1.5)*.6,Math.sin(j)*.12,0,.67,.24+.07*(j%2),.36);cloud.position.set(-9+i*6,7+rand()*1.5,-11+rand()*6);skyRoot.add(cloud);decorAnim.push({m:cloud,x:cloud.position.x,phase:i*2})}
viewport.style.background='radial-gradient(ellipse at 42% 22%,#fff9df 0%,#'+b.tint.toString(16)+' 57%,#c6ded2 100%)';
$('scene-title').textContent=b.name;$('scene-desc').textContent=b.desc;$('weather').textContent=b.weather}
function attachModel(o){const item=items.get(o.id);if(!item)return;let g=group();item.make(g,o.c,o);g.position.set(o.x,o.l*floorHeight,o.z);g.rotation.y=o.r;g.userData.uid=o.uid;g.traverse(m=>{m.userData.uid=o.uid});buildRoot.add(g);models.set(o.uid,g)}
function refresh(){dirty=true;clear(buildRoot);models.clear();state.objects.forEach(attachModel);$('build-count').textContent=state.objects.filter(o=>!['crop','soil'].includes(items.get(o.id)?.slot)).length;$('crop-count').textContent=state.objects.filter(o=>items.get(o.id)?.slot==='crop').length;$('harvest-count').textContent=state.harvest;$('day').textContent='第 '+state.day+' 天';let s=stacks[current];$('undo').disabled=!s?.undo.length;$('redo').disabled=!s?.redo.length}
function switchBiome(key){current=key;state=getWorld(key);$('biome').value=key;terrain(key);refresh();persist();resetCamera()}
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
const labels={build:'房屋',garden:'花园',decor:'摆设',farm:'农场'};
function renderCatalog(){const tabs=$('tabs');tabs.innerHTML='';for(const [id,title] of Object.entries(labels)){let b=document.createElement('button');b.textContent=title;b.setAttribute('role','tab');b.setAttribute('aria-selected',category===id);b.classList.toggle('active',category===id);b.addEventListener('click',()=>{category=id;renderCatalog()});tabs.append(b)}
const cat=$('catalog');cat.innerHTML='';for(const a of A.filter(x=>x.cat===category)){let b=document.createElement('button');b.className='asset'+(selected===a.id?' active':'');b.dataset.asset=a.id;b.setAttribute('aria-label',a.name);b.innerHTML='<span class="ico">'+icon(a)+'</span><span>'+a.name+'</span>';b.addEventListener('click',()=>selectAsset(a.id));cat.append(b)}$('catalog-count').textContent=A.length+' 种素材 · 随心搭建';renderSelected()}
function selectAsset(id){selected=id;paint=null;const a=items.get(id);if(a.slot==='crop'||a.slot==='soil')level=0;setMode('build');$('catalog').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.asset===selected));renderSelected();notice('已选择 '+a.name+' · 点地面放置')}
function renderSelected(){const a=items.get(selected);$('selected-name').textContent=a.name;$('selected-desc').textContent=a.desc||'点击地面放置';const sw=$('swatches');sw.innerHTML='';if(a.paint){const colors=[a.col,...PALETTE.filter(c=>c!==a.col)];for(const c of colors){let b=document.createElement('button');b.className='swatch'+((paint??a.col)===c?' active':'');b.style.background='#'+c.toString(16).padStart(6,'0');b.setAttribute('aria-label','配色 #'+c.toString(16));b.onclick=()=>{paint=c;renderSelected()};sw.append(b)}}else sw.textContent='自然作物色';$('angle').textContent=Math.round(rotation*180/Math.PI)%360+'°';$('level').textContent=level+1}
function setMode(m){dirty=true;mode=m;document.querySelectorAll('#modes button').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));if(m==='build')notice('点地面放置 · 拖动旋转场景');if(m==='water')notice('浇水模式 · 点作物浇水');if(m==='harvest')notice('收获模式 · 点击成熟作物');if(m==='delete')notice('拆除模式 · 点击物件或对应网格');if(m==='view')notice('观景模式 · 自由拖动与缩放');cursor.visible=false}
function rotate(){rotation=(rotation+Math.PI/2)%(Math.PI*2);renderSelected();notice('素材已旋转 '+$('angle').textContent)}
function setLevel(l){level=l;renderSelected();notice('当前楼层：'+(level+1)+' 层')}
function sameCell(o,x,z,l){return o.x===x&&o.z===z&&o.l===l}
function houseNearby(x,z,l){return state.objects.some(o=>items.get(o.id)?.slot==='house'&&o.l===l&&Math.abs(o.x-x)<=1&&Math.abs(o.z-z)<=1)}
function canPlace(a,x,z){if(Math.abs(x)>bounds||Math.abs(z)>bounds)return '请选择土地内的网格';
const l=a.slot==='crop'||a.slot==='soil'?0:level;
const list=state.objects.filter(o=>sameCell(o,x,z,l));
if(a.slot==='crop'){
 if(!list.some(o=>items.get(o.id).slot==='soil'))return '先选择「松软菜地」铺在这里，再播种。';
 if(list.some(o=>items.get(o.id).slot==='crop'))return '这里已经种了作物。';
 return '';
}
if(a.slot==='house'){
 if(Math.abs(x)>=bounds||Math.abs(z)>=bounds)return '整座小屋需要靠内侧预留空间。';
 if(state.objects.some(o=>o.l===l&&Math.abs(o.x-x)<=1&&Math.abs(o.z-z)<=1))return '小屋需要周围 3×3 格空位。';
}
if(houseNearby(x,z,l))return '这里有一幢小屋，请换个位置。';
if(a.slot==='wall'){if(list.some(o=>items.get(o.id).slot==='wall'&&Math.abs(o.r-rotation)<.01))return '这一侧已有墙或围栏。';}
else if(list.some(o=>items.get(o.id).slot===a.slot))return '这个位置已有同类素材。';
if((a.slot==='soil'||a.slot==='floor')&&list.some(o=>['soil','floor'].includes(items.get(o.id).slot)))return '这里已有地板或菜地。';
if(a.slot==='decor'&&list.some(o=>items.get(o.id).slot==='crop'))return '这里有作物。';
if(a.slot==='soil'&&list.some(o=>items.get(o.id).slot==='decor'))return '这里有摆设。';
return ''}
function place(x,z){const a=items.get(selected),error=canPlace(a,x,z);if(error){notice(error);return}record();state.objects.push(obj(a.id,x,z,{c:paint??a.col,r:rotation,l:['crop','soil'].includes(a.slot)?0:level}));refresh();persist();notice('已放置 '+a.name)}
function cropAt(x,z,hit){let o=state.objects.find(o=>o.uid===hit&&items.get(o.id).slot==='crop');return o||state.objects.find(o=>sameCell(o,x,z,0)&&items.get(o.id).slot==='crop')}
function water(x,z,hit){let o=cropAt(x,z,hit);if(!o){notice('这里没有作物。');return}if(o.stage>=CROPS[o.id][0]){notice(items.get(o.id).name+' 已成熟，可直接收获！');return}if(o.watered){notice('今天已经浇过水。');return}record();o.watered=true;refresh();persist();notice('已浇水 · 明天会继续生长。')}
function harvest(x,z,hit){let o=cropAt(x,z,hit);if(!o){notice('这里没有作物。');return}if(o.stage<CROPS[o.id][0]){notice('还没成熟：'+o.stage+' / '+CROPS[o.id][0]+' 天。');return}record();state.objects=state.objects.filter(t=>t!==o);state.harvest+=3;refresh();persist();notice('收获了 3 份'+items.get(o.id).name+'，菜地可以重新播种。')}
function remove(x,z,hit){let o=state.objects.find(o=>o.uid===hit),list=state.objects.filter(o=>sameCell(o,x,z,level));o=o||list[list.length-1];if(!o){notice('这里没有可拆除的素材。');return}record();let isSoil=items.get(o.id).slot==='soil';state.objects=state.objects.filter(t=>t!==o&&!(isSoil&&sameCell(t,o.x,o.z,o.l)&&items.get(t.id).slot==='crop'));refresh();persist();notice('已拆除 '+items.get(o.id).name+'，可以撤销。')}
function nextDay(){record();state.day++;let n=0,ripe=0;for(let o of state.objects){if(items.get(o.id).slot==='crop'){if(o.watered&&o.stage<CROPS[o.id][0]){o.stage++;n++;if(o.stage===CROPS[o.id][0])ripe++}o.watered=false}}refresh();persist();notice('新的一天 · '+n+' 株生长'+(ripe?'，'+ripe+' 株成熟':'')+'。记得浇水！')}
let azimuth=.74,elevation=.63,zoom=1,center=new THREE.Vector3(0,.35,0),dirty=true;
function resize(){const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight),aspect=w/h;renderer.setSize(w,h,false);let span=22; if(aspect<1)span=22/aspect;const hh=span/2/zoom;camera.left=-hh*aspect;camera.right=hh*aspect;camera.top=hh;camera.bottom=-hh;camera.updateProjectionMatrix();cameraUpdate()}
function cameraUpdate(){const radius=36;camera.position.set(center.x+Math.sin(azimuth)*Math.cos(elevation)*radius,center.y+Math.sin(elevation)*radius,center.z+Math.cos(azimuth)*Math.cos(elevation)*radius);camera.lookAt(center);camera.updateMatrixWorld();dirty=true}
function resetCamera(){azimuth=.76;elevation=.66;zoom=1;center.set(0,.35,0);resize()}
function changeZoom(f){zoom=Math.max(.65,Math.min(3.0,zoom*f));resize()}
function turn(a){azimuth+=a;cameraUpdate()}
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),pos=new THREE.Vector3();
function pointAt(e,forBuild=false){const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);ray.setFromCamera(pointer,camera);plane.constant=-(forBuild&& !['soil','crop'].includes(items.get(selected).slot)?level*floorHeight:0);
if(!ray.ray.intersectPlane(plane,pos))return null;
let x=Math.round(pos.x),z=Math.round(pos.z);let hit=null;if(!forBuild){const found=ray.intersectObjects(buildRoot.children,true)[0];if(found){hit=found.object.userData.uid;const o=state.objects.find(o=>o.uid===hit);if(o){x=o.x;z=o.z;}}}
return {x,z,hit}}
function hover(e){dirty=true;if(mode==='view'){cursor.visible=false;return}const p=pointAt(e,mode==='build');if(!p||Math.abs(p.x)>bounds||Math.abs(p.z)>bounds){cursor.visible=false;return}cursor.visible=true;cursor.position.set(p.x,(mode==='build'&&!['soil','crop'].includes(items.get(selected).slot)?level*floorHeight:0)+.025,p.z);const bad=mode==='build'&&canPlace(items.get(selected),p.x,p.z);cursor.material.color.setHex(mode==='delete'||bad?0xe98e83:mode==='water'?0x76c7ec:mode==='harvest'?0xf2cc79:0x9bdbb3)}
const pointers=new Map();let moved=false,hadMulti=false,pinch=0;
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,shift:e.shiftKey,button:e.button});if(pointers.size===1){moved=false;hadMulti=false;pinch=0;}else{hadMulti=true;cursor.visible=false}});
canvas.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p){hover(e);return}const dx=e.clientX-p.lastX,dy=e.clientY-p.lastY;p.lastX=e.clientX;p.lastY=e.clientY;if(pointers.size>=2){hadMulti=true;const a=[...pointers.values()];let d=Math.hypot(a[0].lastX-a[1].lastX,a[0].lastY-a[1].lastY);if(pinch>0&&d>0)changeZoom(d/pinch);pinch=d;cursor.visible=false;return}
if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>7)moved=true;if(moved){cursor.visible=false;if(p.shift||p.button===2){let units=(camera.top-camera.bottom)/Math.max(1,viewport.clientHeight);let right=new THREE.Vector3(Math.cos(azimuth),0,-Math.sin(azimuth));let front=new THREE.Vector3(Math.sin(azimuth),0,Math.cos(azimuth));center.addScaledVector(right,-dx*units).addScaledVector(front,-dy*units/Math.max(.4,Math.sin(elevation)));center.x=THREE.MathUtils.clamp(center.x,-8,8);center.z=THREE.MathUtils.clamp(center.z,-8,8);}else{azimuth-=dx*.009;elevation=THREE.MathUtils.clamp(elevation+dy*.004,.24,1.30)}cameraUpdate()}else if(e.pointerType==='mouse')hover(e)});
function finishPointer(e,cancel=false){let p=pointers.get(e.pointerId);if(!p)return;pointers.delete(e.pointerId);if(cancel||hadMulti||moved||p.button!==0||mode==='view')return;const t=pointAt(e,mode==='build');if(!t)return;if(mode==='build')place(t.x,t.z);else if(mode==='water')water(t.x,t.z,t.hit);else if(mode==='harvest')harvest(t.x,t.z,t.hit);else if(mode==='delete')remove(t.x,t.z,t.hit);hover(e)}
canvas.addEventListener('pointerup',e=>finishPointer(e));canvas.addEventListener('pointercancel',e=>finishPointer(e,true));canvas.addEventListener('pointerleave',()=>{if(!pointers.size){cursor.visible=false;dirty=true}});canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.0012))},{passive:false});
function toggleLight(){dirty=true;night=!night;ambient.intensity=night?1.1:2.4;sun.intensity=night?.55:3.3;sun.color.setHex(night?0xbbd8ff:0xffe6bd);fill.intensity=night?1.3:.75;renderer.toneMappingExposure=night?.85:1.2;$('sun-icon').textContent=night?'☾':'☀';$('light').textContent=night?'☀':'☾';$ ('light').setAttribute('aria-pressed',String(night));viewport.style.background=night?'radial-gradient(ellipse at 42% 20%,#657e9a,#253b58 75%,#1d334a)':'radial-gradient(ellipse at 42% 22%,#fff9df 0%,#'+biomes[current].tint.toString(16)+' 57%,#c6ded2 100%)';notice(night?'安静的夜晚 · 慢慢欣赏你的作品。':'阳光回来了。')}
$('biome').onchange=e=>{switchBiome(e.target.value);if(night){night=false;ambient.intensity=2.4;sun.intensity=3.3;sun.color.setHex(0xffe6bd);fill.intensity=.75;renderer.toneMappingExposure=1.2;$('sun-icon').textContent='☀';$('light').textContent='☾'}notice('已来到 '+biomes[current].name+' · 此处拥有独立存档。')};
$('next-day').onclick=nextDay;$('rotate').onclick=rotate;$('floor').onclick=()=>setLevel((level+1)%3);$('grid').onclick=()=>{dirty=true;showGrid=!showGrid;grid.visible=showGrid;$('grid').setAttribute('aria-pressed',showGrid);$('grid').style.opacity=showGrid?'1':'.55'};
$('orbit-left').onclick=()=>turn(-Math.PI/8);$('orbit-right').onclick=()=>turn(Math.PI/8);$('zoom-in').onclick=()=>changeZoom(1.2);$('zoom-out').onclick=()=>changeZoom(1/1.2);$('home-camera').onclick=resetCamera;$('light').onclick=toggleLight;
document.querySelectorAll('#modes button').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));$('undo').onclick=undo;$('redo').onclick=redo;$('save').onclick=()=>persist(true);$('help').onclick=()=>$('guide').showModal();$('close-guide').onclick=()=>$('guide').close();
$('reset').onclick=()=>$('reset-dialog').showModal();$('cancel-reset').onclick=()=>$('reset-dialog').close();function resetWorld(demo){record();saved.worlds[current]=state=demo?starter(current):{day:1,harvest:0,objects:[]};refresh();persist();$('reset-dialog').close();notice(demo?'恢复初始小镇，可撤销。':'空白场景准备就绪，可撤销。')}$('reset-empty').onclick=()=>resetWorld(false);$('reset-demo').onclick=()=>resetWorld(true);
window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;const k=e.key.toLowerCase();if(k==='r'){rotate();e.preventDefault()}else if(k==='z'&&e.shiftKey||k==='y'){redo();e.preventDefault()}else if(k==='z'){undo();e.preventDefault()}else if(['1','2','3'].includes(k)){setLevel(Number(k)-1)}else if(k==='escape')setMode('view');else if(k==='q')turn(-Math.PI/8);else if(k==='e')turn(Math.PI/8)});
window.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(viewport);
switchBiome(biomes[saved.current]?saved.current:'meadow');renderCatalog();setMode('build');
let last=0;function animate(t){requestAnimationFrame(animate);if(soft&&!dirty)return;if(t-last<(soft?75:33))return;last=t;dirty=false;if(!soft)for(let a of decorAnim){a.m.position.x=a.x+Math.sin(t*.00045+a.phase)*.45;}renderer.render(scene,camera)}requestAnimationFrame(animate);
window.SunlitGarden={assets:A.length,getSnapshot:()=>JSON.parse(snap()),getBiome:()=>current,version:'1.0',renderer:soft?'software-3d':'WebGL',get controls(){return {mode,selected,level,rotation,zoom}}};
})();
