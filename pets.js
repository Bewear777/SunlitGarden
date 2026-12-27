/* Original articulated animals for Sunny Garden. Local +Z is forward; all geometry
   is real 3D mesh, not sprites or imported animal models. */
(function(root){
'use strict';
const SPEC={
 cat:{name:'橘猫',defaultName:'小橘',speed:1.35,radius:.27,food:'pet',toy:'wand'},
 dog:{name:'柴犬',defaultName:'小柴',speed:1.55,radius:.32,food:'pet',toy:'ball'},
 rabbit:{name:'白兔',defaultName:'奶团',speed:1.25,radius:.28,food:'veg',toy:'ball'},
 chicken:{name:'小母鸡',defaultName:'米粒',speed:.85,radius:.24,food:'grain',toy:'scratch'},
 sheep:{name:'绵羊',defaultName:'棉云',speed:.95,radius:.44,food:'hay',toy:'brush'},
 cow:{name:'花奶牛',defaultName:'奶糖',speed:.85,radius:.55,food:'hay',toy:'brush'},
 horse:{name:'栗色马',defaultName:'栗子',speed:1.35,radius:.51,food:'hay',toy:'brush'},
 deer:{name:'梅花鹿',defaultName:'花生',speed:1.35,radius:.42,food:'veg',toy:'brush'}
};
function kit(THREE){
 const geometries={sphere:new THREE.SphereGeometry(1,14,10),cone:new THREE.ConeGeometry(1,1,9),box:new THREE.BoxGeometry(1,1,1),cylinder:new THREE.CylinderGeometry(1,1,1,10),ring:new THREE.TorusGeometry(1,.035,6,32)};
 const materials=new Map();
 function mk(g,geo,c,x,y,z,sx=1,sy=sx,sz=sx){
 const m=new THREE.Mesh(typeof geo==='string'?geometries[geo]:geo,(typeof c==='object'?c:materials.get(c)||function(){const t=new THREE.MeshStandardMaterial({color:c,roughness:.78});materials.set(c,t);return t}()));m.position.set(x,y,z);m.scale.set(sx,sy,sz);if(typeof geo!=='string')m.userData.uniqueGeo=true;m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
 const e=(g,c,x,y,z,w,h=w,d=w)=>mk(g,'sphere',c,x,y,z,w,h,d);
 const b=(g,c,x,y,z,w,h,d)=>mk(g,'box',c,x,y,z,w,h,d);
 const cone=(g,c,x,y,z,r,h)=>mk(g,'cone',c,x,y,z,r,h,r);
 function joint(g,x,y,z){const j=new THREE.Group();j.position.set(x,y,z);g.add(j);return j}
 function rod(g,c,a,b,r1,r2=r1){let A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);let geo=Math.abs(r1-r2)<1e-4?geometries.cylinder:new THREE.CylinderGeometry(r2,r1,1,9),m=mk(g,geo,c,0,0,0,Math.abs(r1-r2)<1e-4?r1:1,v.length(),Math.abs(r1-r2)<1e-4?r1:1);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return m}
 function tube(g,c,points,r=.026){const geom=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),14,r,7,false);return mk(g,geom,c,0,0,0)}
 function eye(g,x,y,z,size,iris=0x352b25){e(g,0x47362d,x,y,z,size*1.2,size*1.08,size*.60);e(g,iris,x,y,z+size*.36,size*.86,size*.91,size*.38);e(g,0x171f20,x,y,z+size*.61,size*.38,size*.68,size*.20);e(g,0xfff8e8,x-size*.22,y+size*.23,z+size*.74,size*.23,size*.21,size*.09)}
 function pointedEar(g,side,x,y,z,c,inner,r=.095,h=.16){
  let ear=joint(g,x,y,z);ear.rotation.z=-side*.19;
  let outer=cone(ear,c,0,h*.46,0,r,h);outer.scale.z*=.65;
  let inn=cone(ear,inner,0,h*.40,r*.38,r*.61,h*.63);inn.scale.z*=.38;
  return ear;
 }
 function leg(rig,x,y,z,length,thick,color,foot,hoof=false){
  const j=joint(rig.body,x,y,z);
  const a=length*.43,second=length*.45;
  if(hoof){
   e(j,color,0,-a*.46,0,thick,a*.7,thick*1.18);
   rod(j,color,[0,-a*.69,0],[0,-a-.022,-.025],thick*.76,thick*.59);
   rod(j,color,[0,-a,-.025],[0,-a-second,.03],thick*.54,thick*.43);
   e(j,foot,0,-length+.025,.04,thick*.76,.062,thick*.83);
  }else{
   e(j,color,0,-length*.36,0,thick, length*.53, thick*1.12);
   e(j,foot,0,-length*.89,.027,thick*1.12,length*.2,thick*1.27);
  }
  rig.legs.push({node:j,offset:(x>0?1:-1)*(z>0?1:-1)});
 }
 function make(kind){
  if(!SPEC[kind])kind='cat';
  const root=new THREE.Group(),body=joint(root,0,0,0),rig={root,body,head:null,tail:null,ears:[],legs:[],kind,headRest:0,tailRest:0};
  const side=[-1,1],legColor=0x9e5c37;
  if(kind==='cat'||kind==='dog'||kind==='rabbit'){
   const cat=kind==='cat',dog=kind==='dog',rabbit=kind==='rabbit';
   const fur=cat?0xe8a05f:dog?0xc8894d:0xf3e7d9,shadow=cat?0xb96e37:dog?0x9f5c33:0xd4c2ba,cream=cat?0xffe5bd:dog?0xffedd8:0xfff4ea;
   // Distinct silhouettes: slender cat, barrel-chested dog, hunched rabbit.
   if(rabbit){
    e(body,fur,0,.29,-.075,.24,.26,.35);
    for(const a of side)e(body,fur,a*.16,.19,-.20,.13,.19,.20);
    e(body,cream,0,.29,.15,.16,.22,.17);
   }else{
    e(body,fur,0,.36,-.065,dog?.22:.17,dog?.23:.19,dog?.40:.34);
    e(body,fur,0,.41,.19,dog?.205:.16,.23,.19);
    e(body,cream,0,.36,.24,.115,.195,.145);
    if(cat)for(let i=0;i<5;i++)for(const a of side){let patch=e(body,shadow,a*.141,.39,-.26+i*.09,.035,.135,.026);patch.rotation.x=(i%2?-1:1)*.28}
   }
   for(const a of side)for(const f of [-1,1])leg(rig,a*(dog?.133:rabbit?.12:.102),rabbit?.19:dog?.29:.27,f*(dog?.23:rabbit?.19:.20),rabbit?.16:dog?.265:.24,dog?.067:rabbit?.073:.049,fur,cream);
   const head=rig.head=joint(body,0,rabbit?.55:dog?.66:.59,dog?.27:.27);
   e(head,fur,0,.01,0,dog?.217:rabbit?.185:.176,dog?.198:rabbit?.17:.171,dog?.171:rabbit?.15:.152);
   if(rabbit){
    for(const a of side){
      let ear=joint(head,a*.108,.115,-.03);ear.rotation.z=-a*.16;
      e(ear,fur,0,.175,0,.077,.212,.059);e(ear,0xe9b6b8,0,.183,.046,.044,.152,.018);
      rig.ears.push(ear);e(head,0xf8ddd7,a*.101,-.065,.117,.069,.066,.054);
      eye(head,a*.108,.025,.122,.035,0x593a36);
    }
    e(head,cream,0,-.067,.145,.092,.08,.066);e(head,0xbc858c,0,-.051,.207,.027,.023,.018);
    const tail=rig.tail=joint(body,0,.32,-.36);e(tail,cream,0,0,-.045,.106,.105,.118);
   }else{
    for(const a of side){
      rig.ears.push(pointedEar(head,a,a*(dog?.152:.118),.113,-.013,fur,shadow,dog?.105:.082,dog?.171:.146));
      eye(head,a*(dog?.112:.102),.035,.137,cat?.037:.034,cat?0x7d9b48:0x6c452f);
      e(head,cream,a*.075,-.06,.15,dog?.10:.066,dog?.084:.06,dog?.095:.066);
      if(cat)for(let j=0;j<3;j++)rod(head,0xf7e6cb,[a*.09,-.051-j*.021,.18],[a*(.222+j*.016),-.029-j*.036,.217-j*.014],.0045);
      if(dog)e(head,cream,a*.145,-.067,.075,.084,.085,.085);
    }
    e(head,cat?0xa56a67:0x3d2c26,0,-.041,dog?.236:.208,dog?.044:.027,.025,.022);
    tube(head,0x734a36,[[0,-.067,.214],[0,-.092,.214],[.043,-.102,.204]],.006);
    tube(head,0x734a36,[[0,-.092,.214],[-.043,-.102,.204]],.006);
    if(cat){
      for(let i=-1;i<=1;i++)e(head,shadow,i*.045,.131,.095,.013,.022,.063).rotation.z=-i*.25;
      for(let a of side)for(let j=0;j<2;j++)e(head,shadow,a*.151,-.01+j*.065,.05,.022,.017,.069).rotation.y=a*.23;
    }else{
      // Shiba's pale bib, nose bridge and brown facial mask.
      e(head,cream,0,-.12,.073,.121,.074,.103);e(head,shadow,0,.079,.136,.071,.044,.016);
    }
    const tail=rig.tail=joint(body,0,.42,-(dog?.40:.35));
    const points=dog?[[0,0,0],[0,.13,-.10],[.045,.27,-.12],[.1,.35,-.03],[.12,.29,.09]]:[[0,0,0],[0,.1,-.19],[.025,.31,-.26],[.04,.46,-.18],[.035,.52,-.09]];
    tube(tail,fur,points,dog?.067:.039);
    if(cat){e(tail,shadow,.035,.50,-.107,.045,.052,.042);for(let i=1;i<4;i++){const p=points[i];let m=e(tail,shadow,p[0],p[1],p[2],.044,.026,.042);m.rotation.x=.4}}
   }
  }else if(kind==='chicken'){
   const feather=0xf1d4b4,wing=0xe5b787,comb=0xc55c4d,gold=0xdba452;
   e(body,feather,0,.37,-.05,.23,.26,.29);e(body,0xf6e2c6,0,.46,.14,.16,.23,.18);
   for(const a of side){
    let w=e(body,wing,a*.175,.36,-.096,.069,.17,.224);w.rotation.x=-.28;
    for(let j=0;j<3;j++)e(body,0xf3d4a4,a*.217,.37-j*.058,-.1-j*.036,.025,.048,.127);
    let j=joint(body,a*.088,.20,0);rod(j,gold,[0,0,0],[0,-.17,0],.025);
    for(const i of [-1,0,1])rod(j,gold,[0,-.17,0],[i*.045,-.18,.075],.012);rig.legs.push({node:j,offset:a});
   }
   const head=rig.head=joint(body,0,.71,.22);e(head,feather,0,0,0,.128,.153,.126);
   for(const a of side){eye(head,a*.094,.018,.089,.023,0x5e452d);e(head,comb,a*.03,-.098,.109,.035,.067,.029)}
   const beak=cone(head,gold,0,-.028,.168,.058,.135);beak.rotation.x=Math.PI/2;
   for(let i=0;i<3;i++)e(head,comb,0,.13+i*.016,-.07+i*.062,.035,.063+(i%2)*.028,.055);
   rig.tail=joint(body,0,.48,-.29);
   for(let i=0;i<5;i++){let m=e(rig.tail,i%2?0xcb9a74:0xf8e1bd,(i-2)*.061,.12,-.08,.062,.19,.055);m.rotation.x=-.68+(i%2)*.09;m.rotation.z=(i-2)*.12;}
  }else{
   const horse=kind==='horse',cow=kind==='cow',sheep=kind==='sheep',deer=kind==='deer';
   const fur=horse?0xaf704d:cow?0xf4e8d7:sheep?0xe8dccd:0xbf9568,patch=horse?0x684334:cow?0x7b635e:sheep?0xf7eee1:0xf2dfbe,
   hoof=horse?0x59433c:cow?0x6f5a50:sheep?0x827470:0x6e4b37;
   const bodyY=horse?1.00:cow?.93:sheep?.60:.89,w=horse?.29:cow?.36:sheep?.32:.23,h=horse?.30:cow?.34:sheep?.30:.29,d=horse?.62:cow?.58:sheep?.43:.51;
   e(body,fur,0,bodyY,-.05,w,h,d);e(body,fur,0,bodyY,.35,w*.85,h*1.06,.27);e(body,fur,0,bodyY,-.43,w*.91,h*.95,.25);
   if(cow){
    // Curved irregular patches on the flanks, and a distinct cream/pink muzzle.
    for(const a of side)for(let i=0;i<4;i++){let m=e(body,patch,a*(w-.023),bodyY+(i%2?.115:-.104),-.31+i*.19,.049,.105+(i%2)*.04,.12);m.rotation.x=(i%2?1:-1)*.32}
    e(body,patch,0,bodyY+h*.88,-.25,.19,.045,.23);
    e(body,0xe0a8a1,0,bodyY-h*.67,-.30,.11,.09,.15);
    for(const a of side)e(body,0xe0a8a1,a*.04,bodyY-h*.86,-.26,.03,.065,.03);
   }
   if(sheep){
    for(let i=0;i<35;i++){let angle=i*2.39996,z=(i%7-3)*.12,rr=Math.sqrt(Math.max(.22,1-(z/.60)**2));let cx=Math.cos(angle)*w*rr,cy=bodyY+Math.sin(angle)*h*rr;
      e(body,i%5?0xf5ebda:0xdccabd,cx,cy,z,.124,.128,.143);
    }
   }
   if(deer)for(const a of side)for(let i=0;i<7;i++)e(body,patch,a*(w-.018),bodyY+.09+(i%2)*.09,-.33+i*.10,.028,.031,.045);
   for(const a of side)for(const f of [-1,1])leg(rig,a*w*.63,bodyY-h*.54,f*d*.63,sheep?.40:bodyY-h*.54-.025,sheep?.079:cow?.111:horse?.09:.070,sheep?0xc0ad9e:fur,hoof,true);
   // neck on pivot; a lowered head is a genuine articulation rather than scale changes
   const head=rig.head=joint(body,0,bodyY+(.05),d*.56);
   if(horse||deer){let neck=e(head,fur,0,.25,.055,w*.57, horse?.40:.335,.20);neck.rotation.x=.36;
    if(horse)for(let j=0;j<9;j++){let m=e(head,patch,0,.055+j*.058,-.11+j*.012,.085,.086,.10);m.rotation.x=.25;}
   }else e(head,fur,0,.08,.06,w*.67,.23,.25);
   const hy=horse?.53:deer?.43:cow?.21:.18,hz=horse?.23:deer?.22:.25;
   const hw=horse?.15:cow?.215:sheep?.15:.105,hh=horse?.19:cow?.20:sheep?.17:.165,hd=horse?.22:cow?.19:sheep?.17:.155;
   const faceColor=sheep?0xc6b3a5:fur;
   e(head,faceColor,0,hy,hz,hw,hh,hd);
   if(horse||deer){
    let muzzle=e(head,horse?0x805d48:0xe0c4a2,0,hy-.115,hz+.19,hw*.81,.112,.19);muzzle.rotation.x=-.37;
    for(const a of side){e(head,hoof,a*.076,hy-.12,hz+.32,.029,.025,.023);eye(head,a*hw*.83,hy+.048,hz+.096,.033,0x5c3528)}
    let blaze=e(head,horse?0xf7e1c5:patch,0,hy+.045,hz+.192,.042,.125,.026);blaze.rotation.x=.20;
   }else{
    e(head,cow?0xe3b2a8:0xd8c4b3,0,hy-.085,hz+.158,hw*.91,.10,.10);
    for(const a of side){e(head,cow?0x855a5b:0x77665f,a*hw*.39,hy-.081,hz+.242,.026,.022,.016);eye(head,a*hw*.72,hy+.043,hz+.135,.035,0x5f4939)}
   }
   for(const a of side){
    const ear=rig.ears[rig.ears.length]=joint(head,a*hw*.77,hy+hh*.59,hz-.04);
    if(horse||deer){ear.rotation.z=-a*.30;e(ear,fur,0,.09,0,.055,.13,.043);e(ear,0xba8d76,0,.10,.035,.031,.084,.012)}
    else{ear.rotation.z=-a*1.08;e(ear,sheep?0xb8a697:fur,0,.100,0,.064,.15,.048);e(ear,0xd7aaa1,0,.11,.04,.041,.095,.015)}
    if(cow)tube(head,0xe1ca9e,[[a*.12,hy+.12,hz-.04],[a*.19,hy+.23,hz-.05],[a*.23,hy+.29,hz-.03]],.041);
    if(deer){tube(head,0x8c6d53,[[a*.063,hy+.13,hz-.04],[a*.14,hy+.36,hz-.07],[a*.19,hy+.48,hz-.15]],.021);tube(head,0x8c6d53,[[a*.125,hy+.29,hz-.07],[a*.22,hy+.35,hz+.04],[a*.25,hy+.42,hz+.08]],.015)}
   }
   if(sheep)for(let i=0;i<5;i++)e(head,0xf7ecdc,(i-2)*.059,hy+.17,hz-.015,.073,.082,.09);
   rig.tail=joint(body,0,bodyY+.07,-d*.95);
   if(horse){tube(rig.tail,patch,[[0,0,0],[0,-.09,-.12],[.065,-.34,-.16],[.09,-.58,-.20]],.071);e(rig.tail,patch,.08,-.39,-.17,.073,.25,.095)}
   else if(cow){tube(rig.tail,fur,[[0,0,0],[0,-.10,-.10],[.07,-.38,-.16],[.08,-.50,-.16]],.035);e(rig.tail,patch,.08,-.49,-.16,.061,.11,.052)}
   else e(rig.tail,sheep?0xf3e9d8:creamFallback(),0,-.015,-.08,.085,.075,.14);
  }
  rig.root.userData.kind=kind;
  for(let ear of rig.ears)ear.userData.rest=ear.rotation.z;
  rig.legs.forEach(l=>l.node.userData.rest=0);
  rig.body.userData.baseY=rig.body.position.y;if(rig.head)rig.head.userData.baseY=rig.head.position.y;
  return rig;
 }
 function creamFallback(){return 0xf2debb}
 function animate(rig,time,action='idle',phase=0,walk=false){
   const {body,head,tail,legs,ears,kind}=rig,fast=action==='wand'||action==='ball',isLarge=['horse','cow','sheep','deer'].includes(kind),isBird=kind==='chicken',isRabbit=kind==='rabbit';
   const wave=Math.sin(time*(fast?15:walk?10:3)),jump=(action==='wand'&&!walk)||((isRabbit||kind==='dog')&&action==='ball'&&!walk);
   body.position.y=jump?Math.max(0,Math.sin(phase*Math.PI*4))*.16:walk?(isRabbit?Math.abs(wave)*.055:Math.abs(wave)*(isLarge?.028:.018)):0;
   body.rotation.x=jump?Math.sin(phase*Math.PI*4)*.07:0;
   legs.forEach(({node,offset},i)=>{node.rotation.x=(walk?wave*offset*(isLarge?.32:.46):jump?Math.sin(phase*Math.PI*4+i)*.15:0)});
   if(head){
    head.position.y=head.userData.baseY-(action==='feed'&&!walk&&isLarge?.24:0);
    if(action==='feed'&&!walk){head.rotation.x=(isLarge?1.28:isBird?.60:.53)+Math.sin(time*12)*.07;head.rotation.y=0;}
    else if(action==='wand'&&!walk){head.rotation.x=-.29+Math.sin(phase*Math.PI*5)*.15;head.rotation.y=Math.sin(time*8)*.20;}
    else if(action==='brush'&&!walk){head.rotation.x=.04+Math.sin(time*3)*.10;head.rotation.y=Math.sin(time*2)*.21;}
    else {head.rotation.x=walk?wave*.035:Math.sin(time*1.7)*.025;head.rotation.y=walk?0:Math.sin(time*.9)*.065}
   }
   if(tail){tail.rotation.y=Math.sin(time*(fast?12:walk?6:3))*(isLarge?.25:fast?.6:.28);tail.rotation.x=fast?Math.sin(time*10)*.11:0}
   ears.forEach((ear,i)=>{ear.rotation.z=ear.userData.rest+(fast?Math.sin(time*8+i)*.10:Math.sin(time*2.5+i)*.025)});
 }
 function prop(kind,food='pet'){
  const root=new THREE.Group(),pivot=joint(root,0,0,0),extras={};
  // Low shadow-like placement ring, not screen-space UI.
  const ring=mk(root,'ring',0xf3dba6,0,.025,0,.39,.39,.39);ring.rotation.x=Math.PI/2;ring.castShadow=false;ring.receiveShadow=false;
  if(kind==='move'){const marker=cone(root,0x73b8a0,0,.12,0,.13,.20);marker.rotation.x=Math.PI;extras.marker=marker;}
  if(kind==='feed'){
   if(food==='hay'){e(pivot,0xdab77b,0,.10,0,.28,.095,.24);for(let i=0;i<30;i++){let x=Math.sin(i*4.21)*.22,z=Math.cos(i*7.12)*.20,y=.085+(i%4)*.027;rod(pivot,i%3?0xd7bc72:0xf1d9a0,[x,y,z],[x+.13*Math.sin(i),y+.018,z+.12*Math.cos(i*2)],.013)}}
   else{const bowl=mk(root,'cylinder',0x85b2ae,0,.055,0,.29,.10,.29);mk(root,'cylinder',0xcbded0,0,.114,0,.275,.028,.275);mk(pivot,'cylinder',food==='veg'?0x6d8c4b:0xa67a55,0,.128,0,.23,.028,.23);
    for(let i=0;i<12;i++){let angle=i*2.399,rad=.05+(i%3)*.06,c=food==='veg'?[0xe99c60,0x9eb767,0xc6d68b][i%3]:food==='grain'?[0xe2c080,0xd2ae7a][i%2]:0xa87c54; e(pivot,c,Math.cos(angle)*rad,.15,Math.sin(angle)*rad,.032+(i%2)*.008,.018,.028)}
   }
   extras.food=pivot;
  }
  if(kind==='wand'){
   rod(root,0x9f735f,[-.32,.07,-.04],[.23,.63,-.06],.026,.017);
   const handle=e(root,0xe8a6b2,-.29,.11,-.04,.055,.12,.047);handle.rotation.z=-.68;
   const thread=extras.thread=joint(root,.23,.63,-.06);
   tube(thread,0xe5dfd7,[[0,0,0],[.05,-.17,.06],[.10,-.29,.12]],.008);
   const feather=extras.toy=joint(thread,.10,-.29,.12);
   for(let i=0;i<5;i++){let m=e(feather,[0xe9a5b5,0xf2c487,0xaebfda,0xe5a8a2,0x9fcbbb][i],(i-2)*.034,-.042,0,.036,.12,.022);m.rotation.z=(i-2)*.32;}
   e(feather,0xffe8c7,0,.043,0,.045,.038,.041);
  }
  if(kind==='ball'){
   extras.ball=joint(root,0,.13,0);e(extras.ball,0xe9aa8b,0,0,0,.14);let seam=mk(extras.ball,'ring',0xf5e9c7,0,0,0,.128,.128,.128);seam.rotation.x=Math.PI/2;seam=mk(extras.ball,'ring',0x719fbb,0,0,0,.126,.126,.126);seam.rotation.y=Math.PI/2;
  }
  if(kind==='brush'||kind==='scratch'){
   b(root,0xb48761,0,.06,0,.22,.09,.32);for(let i=0;i<5;i++)for(let j=0;j<4;j++)rod(root,0xe7d3b2,[(i-2)*.04,.10,(j-1.5)*.068],[(i-2)*.04,.19,(j-1.5)*.068],.009);
   rod(root,0x9a7459,[0,.095,-.13],[0,.13,-.35],.03,.037);
  }
  return {root,kind,extras};
 }
 function animateProp(p,time,progress,walk){
  const {kind,extras}=p;
  if(kind==='wand'){extras.thread.rotation.z=Math.sin(time*7)*.41;extras.thread.rotation.x=Math.cos(time*4.5)*.37;}
  if(kind==='ball'){extras.ball.position.x=Math.sin(time*6)*.13;extras.ball.position.y=.13+Math.abs(Math.sin(time*8))*.055;extras.ball.rotation.z=time*4;}
  if(kind==='move')extras.marker.position.y=.15+Math.sin(time*5)*.045;
  if(kind==='feed'&&!walk)extras.food.scale.setScalar(Math.max(.08,1-progress*.9));
 }
 return {make,animate,prop,animateProp};
}
function route(from,to,allowed){
 const step=.5,N=25,xy=i=>[(i%N-12)*step,(Math.floor(i/N)-12)*step],
 idx=(x,z)=>(Math.round(z/step)+12)*N+Math.round(x/step)+12,inPlot=(x,z)=>x>=-6&&x<=6&&z>=-6&&z<=6;
 const gx=Math.round(to.x/step)*step,gz=Math.round(to.z/step)*step;
 if(!inPlot(gx,gz)||!allowed(gx,gz))return null;
 const sx=Math.max(-6,Math.min(6,Math.round(from.x/step)*step)),sz=Math.max(-6,Math.min(6,Math.round(from.z/step)*step));
 const start=idx(sx,sz),goal=idx(gx,gz),queue=[start],prior=new Int16Array(N*N);prior.fill(-2);prior[start]=-1;
 for(let i=0;i<queue.length;i++){const at=queue[i];if(at===goal)break;const [x,z]=xy(at);
  for(const [dx,dz] of [[-.5,0],[.5,0],[0,-.5],[0,.5]]){const nx=x+dx,nz=z+dz;if(!inPlot(nx,nz)||!allowed(nx,nz)||!allowed((x+nx)/2,(z+nz)/2))continue;const n=idx(nx,nz);if(prior[n]!==-2)continue;prior[n]=at;queue.push(n);}
 }
 if(prior[goal]===-2)return null;
 let path=[];for(let i=goal;i!==start;i=prior[i]){const [x,z]=xy(i);path.push({x,z});}
 path.reverse();if(!path.length)path.push({x:gx,z:gz});return path;
}
root.SunlitPets={SPEC,kit,route};
})(typeof window==='object'?window:globalThis);
