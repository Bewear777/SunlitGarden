/* 云上花房. Units, crop geometry and visitors share the same local flower
 * centres. Window walls sit on the +Z edge. Vault modules repeat along Z. */
(function(root){
'use strict';
const beds={
 aPoppy:{name:'花槽·虞美人',days:2,c:0xe55d59,alt:0xffb283,wing:0xf6a53a},
 aIris:{name:'花槽·鸢尾',days:3,c:0x7965be,alt:0xbbb4ff,wing:0x59c4e0},
 aDaisy:{name:'花槽·白菊',days:2,c:0xfff6e6,alt:0xffdae0,wing:0xffa2bb}
};
const recipes=[
 {id:'aTiffany',name:'蝶影彩玻灯',kind:'花艺',cost:{aIris:3},desc:'八瓣渐变玻璃灯罩与黄铜底座，入夜亮灯'},
 {id:'aGarland',name:'月牙花环',kind:'花艺',cost:{aPoppy:3,aDaisy:3},desc:'手绕藤圈、虞美人与白菊，挂在墙外'},
 {id:'aCart',name:'花街手推车',kind:'花艺',cost:{aPoppy:3,aDaisy:3,aIris:3},desc:'木条车斗、辐条轮、条纹篷和三色切花'}
];
const isBed=id=>Object.hasOwn(beds,id);
const cell=o=>o.l+':'+o.x+':'+o.z;
const glass=id=>id==='aVault'||id==='dGlassRoof';
function advance(world){
 const covers=new Set(world.objects.filter(o=>glass(o.id)).map(cell));
 let growing=0,ripe=0;
 for(const o of world.objects)if(isBed(o.id)){
  const max=beds[o.id].days;
  if(o.stage<max&&(o.watered||world.weather===3)){
   o.stage=Math.min(max,o.stage+(covers.has(cell(o))?2:1));
   growing++;if(o.stage===max)ripe++;
  }
  o.watered=false;
 }
 return {growing,ripe}
}
function register(H,shop,crops){
 const {THREE:T,group,mesh,box,sphere,cyl,limb,add,builder}=H;
 const tau=Math.PI*2,brass=0xe1ae5a,ink=0x345d57,cream=0xffefd0,wood=0x955436,
  leaf=0x448559,bud=0x87b955,soil=0x623f31;
 const node=(g,x,y,z)=>{const q=group();q.position.set(x,y,z);g.add(q);return q};
 const ringGeo=new T.TorusGeometry(1,.054,5,24),bead=new T.SphereGeometry(1,6,4);
 const dot=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,bead,c,x,y,z,w,h,d);
 const hoop=(g,c,x,y,z,r)=>mesh(g,ringGeo,c,x,y,z,r,r,r);
 const pane=new T.MeshStandardMaterial({color:0x86d5d2,transparent:true,opacity:.36,roughness:.17,metalness:.09,depthWrite:false});
 pane.userData.windowLight=true;
 const skylight=pane.clone();skylight.userData.windowLight=false;skylight.opacity=.27;
 const enamel=new T.MeshStandardMaterial({color:0xffdea1,emissive:0xffc27a,emissiveIntensity:.12,roughness:.3});enamel.userData.windowLight=true;
 const glaze=(g,m,x,y,z,w,h,d)=>{const a=box(g,m,x,y,z,w,h,d);a.castShadow=false;return a};
 // Curved stained-glass strips baked in local space and reused across tiles.
 const curves=new Map();
 function arch(g,m,r0,r1,y,depth,z,segments=20){
  const key=[r0,r1,y,depth,z,segments].join('/');
  if(!curves.has(key)){
   const p=[],idx=[];
   for(let i=0;i<=segments;i++){
    const a=i*Math.PI/segments;
    for(const [r,d] of [[r0,-1],[r1,-1],[r1,1],[r0,1]])
     p.push(r*Math.cos(a),y+r*Math.sin(a),z+d*depth*.5);
    if(i)for(let j=0;j<4;j++){
     const u=(i-1)*4+j,v=(i-1)*4+(j+1)%4;
     idx.push(u,v+4,v,u,u+4,v+4)
    }
   }
   idx.push(0,1,2,0,2,3);
   const k=4*segments;idx.push(k,k+2,k+1,k,k+3,k+2);
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setIndex(idx);geo.computeVertexNormals();curves.set(key,geo)
  }
  const a=mesh(g,curves.get(key),m,0,0,0);a.castShadow=!m.transparent;
 }
 function rosette(g,x,y,z,r,c){
  const q=node(g,x,y,z);hoop(q,brass,0,0,0,r);
  for(let i=0;i<6;i++){
   const b=node(q,0,0,0);b.rotation.z=i*tau/6;
   dot(b,i%2?c:cream,0,r*.49,0,r*.16,r*.42,.008)
  }
  dot(q,brass,0,0,.01,r*.21,r*.21,.017)
 }
 function salon(g,c,door){
  const Z=.5;
  for(const s of [-1,1]){
   const x=s*.462;
   box(g,c,x,.83,Z,.071,1.46,.1);
   for(const y of [.156,.394,1.105,1.475])box(g,brass,x,y,Z,.083,.035,.119)
  }
  for(const y of [.114,1.504])box(g,c,0,y,Z,1,.092,.119);
  box(g,cream,0,1.553,Z,1,.024,.13);
  box(g,c,0,1.103,Z,.876,.045,.078);
  // Fanlight with radial spokes and three-leaf medallion.
  glaze(g,pane,0,1.288,Z,.857,.333,.018);
  arch(g,c,.327,.353,1.105,.055,Z);
  for(let i=1;i<6;i++){
   const a=i*Math.PI/6;
   limb(g,ink,[0,1.11,.521],[.34*Math.cos(a),1.11+.34*Math.sin(a),.521],.011)
  }
  for(const s of [-1,1]){
   const x=.214*s;
   box(g,c,x,.27,Z,.423,.259,.061);
   box(g,ink,x,.271,.536,.36,.177,.022);
   box(g,c,x,.271,.55,.308,.128,.013);
   glaze(g,pane,x,.747,Z,.411,.696,.016);
   if(door){
    for(const dx of [-.191,.191])box(g,c,x+dx,.624,Z,.031,.937,.072);
    for(const y of [.409,.65,.868,1.067])box(g,c,x,y,Z,.403,.023,.044);
    box(g,c,x,.748,Z,.022,.676,.042);
    box(g,brass,s*.059,.555,.541,.034,.134,.025);
    dot(g,brass,s*.059,.548,.569,.029)
   }else{
    for(const dx of [-.104,.104])box(g,c,x+dx,.748,Z,.017,.68,.033);
    for(const y of [.446,.89])box(g,c,x,y,Z,.433,.021,.041);
    const b=box(g,s===1?0xefad70:0x75bcbc,x,.899,.53,.109,.109,.021);b.rotation.z=Math.PI/4;
    box(g,c,x,.398,Z,.429,.043,.084);
   }
  }
  box(g,c,0,.642,Z,.037,.951,.064);
  rosette(g,0,1.16,.548,.085,0xf5ae75);
  if(!door)box(g,cream,0,.4,.556,1,.048,.155)
 }
 const parts=(id,name,icon,col,slot,fn,desc)=>add(id,name,'atrium',icon,col,slot,fn,desc);
 parts('aWindow','花房扇形窗','window',0x558d84,'wall',(g,c)=>salon(g,c,false),'黄铜扇窗 · 暮色亮灯');
 parts('aDoor','花房双开门','door',0x376e67,'wall',(g,c)=>salon(g,c,true),'铜把手、压花门板与扇形气窗');
 parts('aArcade','花房拱廊','wall',0xffe9c9,'wall',(g,c)=>{
  for(const x of [-.44,.44]){
   cyl(g,c,x,.6,.5,.051,1.04);
   for(const [y,r,h] of [[.145,.085,.13],[.241,.066,.05],[1.02,.067,.044],[1.077,.084,.065]])cyl(g,y===1.02?brass:c,x,y,.5,r,h)
  }
  arch(g,c,.391,.477,1.078,.103,.5);
  arch(g,brass,.412,.424,1.078,.114,.5);
  box(g,c,0,1.521,.5,1,.069,.127);
  for(const s of [-1,1]){
   box(g,c,.476*s,1.316,.5,.04,.42,.087);
   rosette(g,.383*s,1.393,.502,.084,ink)
  }
 },'开放式连拱，适合露台与廊道');
 parts('aVault','花房玻璃拱顶','roof',0x43776f,'roof',(g,c)=>{
  arch(g,skylight,.478,.486,1.55,.99,0);
  for(const z of [-.485,0,.485])arch(g,c,.466,.5,1.55,.031,z);
  for(let i=0;i<=6;i++){
   const a=i*Math.PI/6;
   box(g,c,.49*Math.cos(a),1.55+.49*Math.sin(a),0,.028,.032,1).rotation.z=a
  }
  for(const s of [-1,1])box(g,c,.479*s,1.56,0,.05,.061,1);
  box(g,brass,0,2.054,0,.043,.024,1)
 },'同格花槽浇水后生长两天 · 沿纵向续接');
 parts('aFan','花房半圆山墙','roof',0x528881,'roofEdge',(g,c)=>{
  arch(g,pane,.004,.456,1.55,.014,.487);
  arch(g,c,.438,.48,1.55,.047,.49);
  for(let i=1;i<8;i++){
   let a=Math.PI*i/8;
   limb(g,c,[0,1.552,.505],[.46*Math.cos(a),1.552+.46*Math.sin(a),.505],.012)
  }
  box(g,c,0,1.557,.5,.97,.05,.055);rosette(g,0,1.613,.529,.108,0xf4ba71)
 },'放在玻璃拱顶前后两端');
 parts('aTile','花房星纹砖','floor',0x4e898b,'floor',(g,c)=>{
  builder.texturedBox(g,'stone',cream,0,.046,0,1,.092,1);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=(i-1.5)/4,z=(j-1.5)/4;
   box(g,(i+j)%2?cream:0xe4d8c1,x,.095,z,.247,.012,.247);
   for(const a of [0,Math.PI/4])box(g,c,x,.101+a*.002,z,.144,.007,.144,a);
   box(g,brass,x,.105,z,.068,.007,.068,Math.PI/4)
  }
 },'釉面星纹地砖 · 可框选铺设');
 // A folded leaf with a central vein, or a concave ruffled petal.
 function blade(petal){
  const p=[],i=[];
  for(let v=0;v<=6;v++)for(let u=-1;u<=1;u++){
   const t=v/6,w=petal?Math.sin(t*2.38+.05):Math.sin(t*Math.PI);
   p.push(w*u,(u*u*.13+Math.sin(t*Math.PI)*.37)*(petal?-1:1)+(petal?t*t*.73:0),t);
   if(v<6&&u<1){const a=v*3+u+1;i.push(a,a+3,a+1,a+1,a+3,a+4)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setIndex(i);geo.computeVertexNormals();return geo
 }
 const petalGeo=blade(true),foliage=blade(false),silk=new Map();
 function fabric(c){
  if(!silk.has(c))silk.set(c,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.69}));
  return silk.get(c)
 }
 function bloom(g,id,x,y,z,s,angle){
  const f=node(g,x,y,z),b=beds[id],iris=id==='aIris',daisy=id==='aDaisy',N=iris?6:daisy?14:8;
  f.rotation.z=.26*Math.sin(angle*3);f.rotation.y=angle;f.rotation.x=.45;
  f.scale.setScalar(s);
  for(let j=0;j<N;j++){
   const inner=j%2,p=node(f,0,0,0);p.rotation.y=j*tau/N;
   p.rotation.x=iris?(inner?-1.08:.52):daisy?(inner?-.08:.13):inner?-.51:-.14;
   const color=inner?b.alt:b.c;
   const m=mesh(p,petalGeo,fabric(color),0,0,0,daisy?.027:iris?.056:.063,daisy?.024:.063,daisy?.116:.123);
   m.rotation.z=Math.sin(j*5.8)*.18;
   if(iris&&!inner)dot(p,0xffd352,0,.002,.054,.009,.008,.038)
  }
  dot(f,id==='aPoppy'?0x643250:0xe2993a,0,.014,0,.04,.028,.04);
  for(let i=0;i<6;i++)dot(f,0xffd267,Math.sin(i*1.047)*.026,.036,Math.cos(i*1.047)*.026,.01)
  return f
 }
 function bed(g,id,o){
  const spec=beds[id],stage=Math.max(0,Math.min(spec.days,Number(o.stage)||0)),f=stage/spec.days;
  const tint=[0xc66d52,0x587f97,0x7c9e78][Object.keys(beds).indexOf(id)];
  // Skirt and feet reach ground even on a bare plot, rim clears finished tiles.
  for(const x of [-.33,.33])for(const z of [-.211,.211])box(g,wood,x,.083,z,.076,.166,.082);
  box(g,wood,0,.16,0,.83,.06,.59);
  for(const a of [0,1,2,3]){
   const q=node(g,0,0,0);q.rotation.y=a*Math.PI/2;
   const w=a%2?.59:.86,d=a%2?.41:.28;
   box(q,tint,0,.238,d,w,.162,.042);
   box(q,cream,0,.325,d,w+.028,.032,.068);
   for(const s of [-1,1])box(q,brass,s*(w/2-.065),.236,d+.023,.026,.165,.009);
   rosette(q,0,.241,d+.027,.059,cream)
  }
  box(g,o.watered?0x453431:soil,0,.289,0,.794,.033,.521);
  if(o.watered)for(let i=0;i<5;i++)dot(g,0x76bfcb,(i-2)*.14,.313,.145+.035*(i%2),.024,.008,.015);
  for(let i=0;i<5;i++){
   const x=(i-2)*.145,z=i%2?.112:-.103,h=(.32+.049*(i%3))*(.235+.765*f),a=i*2.395;
   const top=[x+Math.cos(a)*.038,.305+h,z+Math.sin(a)*.039];
   limb(g,leaf,[x,.3,z],top,.011);
   for(let j=0;j<4;j++){
    const q=node(g,x,.312+h*(.11+j*.16),z);q.rotation.y=a+j*2.37;
    q.rotation.x=-.46-j*.16;
    mesh(q,foliage,fabric(j%2?leaf:bud),0,0,0,.032+.029*f,.04,.084+.074*f)
   }
   if(stage===spec.days)bloom(g,id,...top,.83+.08*(i%3),a);
   else if(stage)dot(g,stage===spec.days-1?spec.c:bud,...top,.033,.064,.034)
  }
 }
 for(const [id,s] of Object.entries(beds)){
  crops[id]=[s.days,s.c];
  add(id,s.name,'atrium','flower',s.c,'crop',(g,c,o)=>bed(g,id,o||{}),'自带土 · 任意楼层 · 浇水 '+s.days+' 天开花，收获后留根',false)
 }
 parts('aRail','花房露台栏杆','fence',0x416564,'facade',(g,c)=>{
  for(let i=0;i<9;i++)cyl(g,c,(i-4)*.117,.397,.5,i%4?.011:.022,.60);
  for(let i=0;i<4;i++)hoop(g,brass,(i-1.5)*.234,.484,.5,.105);
  for(const y of [.18,.347,.619,.697])box(g,y>.68?wood:c,0,y,.5,1,.034,.063);
  for(const x of [-.468,.468])dot(g,brass,x,.741,.5,.033,.047,.033)
 },'沿楼板边缘连续放置，保留视野');
 parts('aLamp','花房垂吊灯','lamp',0x466760,'facade',(g,c)=>{
  box(g,c,0,1.289,.57,.069,.24,.06);limb(g,c,[0,1.22,.57],[0,1.431,.863],.017);
  box(g,c,0,1.42,.731,.05,.036,.34);cyl(g,brass,0,1.346,.85,.013,.156);
  cyl(g,c,0,1.243,.85,.107,.032);
  sphere(g,enamel,0,1.131,.85,.112,.132,.112);
  for(let i=0;i<6;i++){const a=i*tau/6;
   limb(g,c,[0,1.25,.85],[Math.sin(a)*.118,1.14,.85+Math.cos(a)*.118],.008);
   limb(g,c,[0,.99,.85],[Math.sin(a)*.118,1.14,.85+Math.cos(a)*.118],.008)
  }
  dot(g,brass,0,.991,.85,.039)
 },'格边吊灯 · 入夜自动点亮');
 // Optional patterns are earned permanently for this plot using cut flowers.
 function pattern(i,c,slot,make){
  const r=recipes[i];shop.recipes.push(r);shop.byId.set(r.id,r);
  add(r.id,r.name,'boutique',i?'flower':'lamp',c,slot,make,r.desc,true)
 }
 pattern(0,0x487973,'decor',(g,c)=>{
  cyl(g,brass,0,.126,0,.207,.082);cyl(g,c,0,.195,0,.152,.061);
  cyl(g,brass,0,.532,0,.035,.67);dot(g,c,0,.315,0,.077,.13,.077);sphere(g,enamel,0,.852,0,.16);
  for(let i=0;i<8;i++){
   const p=node(g,0,.914,0);p.rotation.y=i*tau/8;
   const panel=node(p,0,0,.197);panel.rotation.x=.69;
   const m=dot(panel,i%2?0x85c4bd:0x9891c5,0,0,0,.113,.212,.041);
   m.rotation.x=-.02;dot(panel,0xffd992,0,-.099,.038,.047,.05,.017);
   limb(g,brass,[0,1.085,0],[Math.sin(i*tau/8+.3927)*.327,.75,Math.cos(i*tau/8+.3927)*.327],.012)
  }
  cyl(g,c,0,1.083,0,.121,.045);dot(g,brass,0,1.136,0,.049)
 });
 pattern(1,0x67aa79,'facade',(g,c)=>{
  for(let j=0;j<3;j++)hoop(g,j===1?wood:c,0,.913,.625+j*.016,.305+j*.014);
  for(let i=0;i<10;i++){
   let a=i*.382+1.07,x=.31*Math.cos(a),y=.915+.31*Math.sin(a);
   bloom(g,i%2?'aPoppy':'aDaisy',x,y,.714,.57,a).rotation.x=1.28;
   dot(g,c,x*1.18,y+(y-.915)*.18,.682,.045,.094,.031).rotation.z=a
  }
  for(const s of [-1,1])limb(g,brass,[0,1.412,.6],[s*.206,1.152,.65],.009)
 });
 pattern(2,0x619f8d,'decor',(g,c)=>{
  for(const s of [-1,1]){
   const z=.32*s;
   hoop(g,wood,0,.257,z,.244);cyl(g,brass,0,.257,z,.036,.09).rotation.x=Math.PI/2;
   for(let j=0;j<6;j++)box(g,brass,0,.257,z,.46,.021,.017).rotation.z=j*Math.PI/6;
   box(g,c,0,.417,z*.866,.797,.185,.041);
   for(const x of [-.354,.354])box(g,wood,x,.803,z*.74,.031,.89,.031)
  }
  box(g,wood,0,.314,0,.79,.054,.543);
  for(let i=0;i<3;i++){
   const x=(i-1)*.23;cyl(g,cream,x,.518,0,.107,.268);
   for(let j=0;j<3;j++){
    const top=[x+(j-1)*.066,.79+.045*(j%2),j%2?.089:-.062];
    limb(g,leaf,[x,.59,0],top,.009);bloom(g,Object.keys(beds)[i],...top,.67,j*2.4)
   }
  }
  for(let i=0;i<9;i++){
   const x=(i-4)*.098,col=i%2?cream:c;
   for(let a of [-1,1])box(g,col,x,1.259,a*.176,.098,.038,.4).rotation.x=a*.34;
   dot(g,col,x,1.18,.361,.05,.062,.021)
  }
 });
 // Each insect is an articulated 3D body with paired wings. Pool at most
 // eight so a whole greenhouse costs the same to animate as a small one.
 const flock=[],border=0x483444;
 function visitor(scene){
  const root=node(scene,0,0,0),left=node(root,0,0,0),right=node(root,0,0,0),wingPanels=[];
  dot(root,border,0,0,0,.013,.016,.085);
  for(const s of [-1,1]){
   const pivot=s<0?left:right;
   limb(root,border,[0,.01,.055],[s*.033,.061,.112],.004);
   for(const j of [0,1]){
    const p=node(pivot,s*(j?.08:.096),0,j?-.043:.037);
    p.rotation.y=s*(j?.41:-.5);
    const w=j?.074:.098,h=j?.059:.072;
    dot(p,border,0,0,0,w,.012,h);
    const panel=dot(p,cream,0,0,0,w*.84,.017,h*.82);
    wingPanels.push(panel);
    dot(p,cream,s*w*.78,0,0,.011,.015,.012)
   }
  }
  root.traverse(m=>{m.castShadow=false;m.receiveShadow=false});
  root.name='flower-visitor';return {root,left,right,wingPanels}
 }
 const wingMats=new Map();
 function sync(world,scene,models){
  let n=0;
  for(const o of world.objects){
   if(!isBed(o.id)||o.stage<beds[o.id].days)continue;
   const anchor=models.get(o.uid);if(!anchor)continue;
   const v=flock[n]||(flock[n]=visitor(scene));
   v.anchor=anchor;v.root.visible=false;
   const col=beds[o.id].wing;
   if(!wingMats.has(col))wingMats.set(col,new T.MeshStandardMaterial({color:col,roughness:.65}));
   for(const panel of v.wingPanels)panel.material=wingMats.get(col);
   if(++n===8)break
  }
  for(;n<flock.length;n++){flock[n].root.visible=false;flock[n].anchor=null}
 }
 function animate(t,weather){
  for(let i=0;i<flock.length;i++){
   const v=flock[i],a=v.anchor;
   v.root.visible=!!a?.visible&&[0,1,5].includes(weather);
   if(!v.root.visible)continue;
   const u=t*.001+i*4.23,phase=u*1.39;
   const fly=Math.min(1,Math.max(0,.66+Math.sin(u*.93)));
   const x=Math.cos(phase)*.237*fly,z=Math.sin(phase)*.19*fly-.103*(1-fly);
   v.root.position.set(x,.801+fly*(.24+.088*Math.sin(u*3.4)),z).applyQuaternion(a.quaternion).add(a.position);
   v.root.rotation.y=a.rotation.y-phase;
   v.root.rotation.x=.14*Math.sin(phase*2);
   v.left.rotation.z=-(v.right.rotation.z=.66+.59*Math.sin(44*u)*fly);
  }
 }
 return {sync,animate}
}
root.SunlitAtrium={beds,isBed,register,advance};
})(typeof window==='undefined'?globalThis:window);
