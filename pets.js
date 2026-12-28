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
 deer:{name:'梅花鹿',defaultName:'花生',speed:1.35,radius:.42,food:'veg',toy:'brush'},
 panda:{name:'大熊猫',defaultName:'团团',speed:.90,radius:.46,food:'bamboo',toy:'ball'},
 capybara:{name:'卡皮巴拉',defaultName:'小水豚',speed:1.05,radius:.39,food:'veg',toy:'brush'}
};
function kit(THREE){
 const geometries={sphere:new THREE.SphereGeometry(1,12,8),cone:new THREE.ConeGeometry(1,1,9),box:new THREE.BoxGeometry(1,1,1),cylinder:new THREE.CylinderGeometry(1,1,1,9),ring:new THREE.TorusGeometry(1,.035,5,24)};
 const materials=new Map(), meshes=new Map(), coats=new Map(), TAU=2*Math.PI;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
 function cache(key,fn){if(!meshes.has(key))meshes.set(key,fn());return meshes.get(key)}
 function mk(g,geo,c,x,y,z,sx=1,sy=sx,sz=sx){
  if(!materials.has(c)&&typeof c!=='object')materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.86}));
  const m=new THREE.Mesh(typeof geo==='string'?geometries[geo]:geo,typeof c==='object'?c:materials.get(c));
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m
 }
 const e=(g,c,x,y,z,w,h=w,d=w)=>mk(g,'sphere',c,x,y,z,w,h,d);
 const b=(g,c,x,y,z,w,h,d)=>mk(g,'box',c,x,y,z,w,h,d);
 const cone=(g,c,x,y,z,r,h)=>mk(g,'cone',c,x,y,z,r,h,r);
 function joint(g,x,y,z){const j=new THREE.Group();j.position.set(x,y,z);g.add(j);return j}
 function rod(g,c,a,b,r1,r2=r1){
  let A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);
  let geo=Math.abs(r1-r2)<1e-4?geometries.cylinder:cache('rod'+r1+','+r2,()=>new THREE.CylinderGeometry(r2,r1,1,9));
  let sc=r1===r2?r1:1,m=mk(g,geo,c,0,0,0,sc,v.length(),sc);
  m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return m
 }
 // Axial sculpted meshes: smoothly interpolate the silhouette rings; contiguous skin
 // rather than separate lumps. Start/end rings taper to small poles for a closed shape.
 function loft(g,c,profile,x=0,y=0,z=0,radial=16,wool=false){
  const geo=cache('loft'+JSON.stringify([profile,radial,wool]),()=>{
   let pos=[],uv=[],idx=[],n=(profile.length-1)*3;
   for(let i=0;i<=n;i++){
    let k=Math.min(profile.length-2,Math.floor(i/3)),t=(i-k*3)/3,A=profile[k],B=profile[k+1],C=profile[Math.max(0,k-1)],D=profile[Math.min(profile.length-1,k+2)];
    let val=j=>j===0?mix(A[j],B[j],t):.5*((2*A[j])+(-C[j]+B[j])*t+(2*C[j]-5*A[j]+4*B[j]-D[j])*t*t+(-C[j]+3*A[j]-3*B[j]+D[j])*t*t*t);
    let zz=val(0),rx=Math.max(.001,val(1)),ry=Math.max(.001,val(2)),cy=val(3);
    for(let j=0;j<=radial;j++){let a=j/radial*TAU,sc=wool?1+.050*Math.sin(a*7+zz*28)+.031*Math.cos(a*11-zz*19):1;
     pos.push(Math.sin(a)*rx*sc,cy+Math.cos(a)*ry*sc,zz);uv.push(j/radial,i/n);
     if(i<n&&j<radial){let a=i*(radial+1)+j,b=a+1,c=a+radial+1,d=c+1;idx.push(a,c,b,b,c,d)}
    }
   }
   const v=new THREE.BufferGeometry();v.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));v.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));v.setIndex(idx);v.computeVertexNormals();return v
  });return mk(g,geo,c,x,y,z)
 }
 // Tapered swept tail / horn; radial UVs permit integrated stripes and fine hair.
 function tube(g,c,points,r=.026,end=r,steps=14){
  const geo=cache('tube'+JSON.stringify([points,r,end,steps]),()=>{
   const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),frames=curve.computeFrenetFrames(steps,false),pos=[],uv=[],idx=[],s=9;
   for(let i=0;i<=steps;i++){
    const P=curve.getPointAt(i/steps),rr=mix(r,end,i/steps);
    for(let j=0;j<=s;j++){
     const a=j/s*TAU,V=P.clone().addScaledVector(frames.normals[i],-Math.cos(a)*rr).addScaledVector(frames.binormals[i],Math.sin(a)*rr);
     pos.push(V.x,V.y,V.z);uv.push(j/s,i/steps);
     if(i<steps&&j<s){let a=i*(s+1)+j,b=a+1,c=a+s+1,d=c+1;idx.push(a,c,b,b,c,d)}
    }
   }const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(idx);G.computeVertexNormals();return G
  });return mk(g,geo,c,0,0,0)
 }
 const rgb=c=>[(c>>16)&255,(c>>8)&255,c&255];
 // Pixel-scale painted original coats; no image downloads. The same texture is shared
 // by every animal with this coat. Color-only fallback also works without a DOM (tests).
 const palettes={
  cat:[0xd58a4d,0xf8e0b8,0xa4562f],catTail:[0xd58a4d,0xd58a4d,0x9e542e],catFace:[0xe4a05e,0xfce8c5,0xb16b38],
  dog:[0xbf7d42,0xffe9cb,0x8b532d],dogFace:[0xc88c50,0xffe9d4,0x995b34],
  rabbit:[0xf4e8d9,0xfff5e7,0xd5c1b8],chicken:[0xe0b584,0xf8e3c4,0xc28c5b],wing:[0xcf9c64,0xe9c594,0xb78054],
  sheep:[0xede0c8,0xfff4e1,0xbcaa93],cow:[0xf3e9d5,0xfff4e4,0x403e3a],cowFace:[0xf2e6d2,0xffeadc,0x534943],
  horse:[0xa2603c,0xc5865e,0x76482f],deer:[0xbd8f61,0xf3dfb4,0x936745],deerFace:[0xc69868,0xf1dfba,0xaf8156],
  panda:[0xe8e7dd,0xf6f1e4,0x353a38],pandaFace:[0xf0eee4,0xfffaeb,0xced1ca],capybara:[0xa58560,0xc0a17b,0x765741]
 };
 function coat(key){
  if(coats.has(key))return coats.get(key);const p=palettes[key],top=rgb(p[0]),belly=rgb(p[1]),accent=rgb(p[2]);let tex=null;
  if(typeof document!=='undefined'){
   const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');if(ctx){
    const im=ctx.createImageData(128,128);
    for(let y=0;y<128;y++)for(let x=0;x<128;x++){
     const u=x/128,v=1-y/128,a=u*TAU,back=Math.cos(a),f=clamp((-back-.10)*2.1,0,1),hash=(Math.sin((x+1)*91.7+(y+3)*17.3)*43758.5453)%1,noise=(hash-Math.floor(hash)-.5);
     let stripe=0,spot=0,sh=noise*11+Math.sin(x*1.9+y*.51)*2.4;
     if(key==='cat'||key==='catTail'||key==='catFace'){
      const rings=Math.sin(v*(key==='catFace'?6.5:key==='catTail'?13:10)*Math.PI+Math.sin(a*2)*1.3+Math.sin(a*5+v*7)*.38);
      stripe=clamp((rings-.36)*2.2,0,1)*(key==='catTail'?1:clamp((back+.78)*1.2,0,.85));
      if(key==='catFace')stripe*=clamp((v-.28)*4,0,1);
     }
     if(key==='cow'||key==='cowFace'){
      const spots=key==='cow'?[[.13,.22,.15,.22],[.78,.64,.13,.24],[.27,.77,.13,.13],[.96,.12,.10,.15],[.58,.49,.16,.15]]:[[.12,.62,.19,.34],[.86,.62,.12,.26]];
      for(const [X,Y,R,H] of spots){const dx=Math.min(Math.abs(u-X),1-Math.abs(u-X))/R,dy=(v-Y)/H;spot=Math.max(spot,clamp((1-Math.sqrt(dx*dx+dy*dy)+Math.sin(x*.13+y*.09)*.12+Math.sin(y*.18-x*.11)*.11)*9,0,1))}
     }
     if(key==='deer'){
      for(let j=0;j<2;j++)for(let k=0;k<6;k++)for(const X of [.16+j*.095,.84-j*.095]){
       const Y=.14+k*.145+(j%2)*.035;
       spot=Math.max(spot,clamp((1-Math.hypot((u-X)/.027,(v-Y)/.032))*3,0,1));
      }
     }
     if(key==='panda'){spot=clamp((1-Math.abs(v-.72)*5.8+Math.sin(a*3+v*12)*.08)*8,0,1);sh*=.65}
     if(key==='capybara'){sh+=Math.sin(x*.65+y*2.7)*3+Math.sin(y*5.7+x*.25)*2;stripe=clamp((Math.sin(v*18+a*4)-.5)*.11,0,.07)}
     if(key==='sheep'){let px=x/9,py=y/9,dx=(px+.4*Math.sin(Math.floor(py)*3))%1-.5,dy=py%1-.5;
      sh+=Math.cos(Math.atan2(dy,dx)*1.2+Math.hypot(dx,dy)*16)*11;stripe=clamp((Math.hypot(dx,dy)-.44)*1.5,0,.22)}
     if(key==='chicken'||key==='wing'){let s=(x/11+(Math.floor(y/9)%2)/2)%1-.5,q=y/9%1;sh+=Math.sin((q+Math.abs(s)*.6)*Math.PI)*9;stripe=clamp((q+Math.abs(s)*.5-.91)*1.8,0,.42)}
     for(let j=0;j<3;j++){let col=mix(top[j],belly[j],f);col=mix(col,accent[j],stripe);col=mix(col,key==='deer'?belly[j]:accent[j],spot);im.data[(y*128+x)*4+j]=clamp(Math.round(col+sh),0,255)}im.data[(y*128+x)*4+3]=255;
    }
    ctx.putImageData(im,0,0);tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;tex.anisotropy=2;
   }
  }
  const m=new THREE.MeshStandardMaterial({color:tex?0xffffff:p[0],map:tex,roughness:.92});coats.set(key,m);return m
 }
 const glaze=new THREE.MeshStandardMaterial({color:0x88b9b6,roughness:.35});
 const glossy=new THREE.MeshStandardMaterial({color:0x27221e,roughness:.22});
 function eye(rig,g,x,y,z,size,iris=0x775337,yaw=0){
  let j=joint(g,x,y,z);j.rotation.y=yaw;rig.eyes.push(j);
  e(j,0x6e4b3b,0,0,-size*.11,size*1.09,size*.92,size*.38);
  e(j,iris,0,0,size*.11,size*.91,size*.77,size*.35);
  e(j,glossy,0,0,size*.33,size*.57,size*.68,size*.20);
  e(j,0xfff8e7,-size*.22,size*.29,size*.49,size*.20,size*.18,size*.080)
 }
 function ear(rig,g,a,x,y,z,c,inner,w,h,flop=.20){
  let j=joint(g,x,y,z);j.rotation.z=-a*flop;
  const pointed=rig.kind==='cat'||rig.kind==='dog';
  let m=loft(j,c,pointed?[[0,w,w*.57,0],[h*.32,w*.85,w*.44,0],[h*.74,w*.30,w*.22,0],[h,.001,.001,0]]:[[0,w*.48,w*.49,0],[h*.32,w,w*.43,0],[h*.74,w*.70,w*.31,0],[h,.001,.001,0]],0,0,0,12);m.rotation.x=-Math.PI/2;
  let n=loft(j,inner,pointed?[[0,w*.69,w*.10,0],[h*.28,w*.47,w*.12,0],[h*.64,w*.14,w*.08,0],[h*.83,.001,.001,0]]:[[0,w*.25,w*.105,0],[h*.28,w*.62,w*.12,0],[h*.68,w*.39,w*.08,0],[h*.85,.001,.001,0]],0,h*.08,w*.37,10);n.rotation.x=-Math.PI/2;
  j.userData.rest=j.rotation.z;rig.ears.push(j);return j
 }
 function leg(rig,x,y,z,len,w,c,foot,hoof=false,bird=false){
  const U=len*.54,L=len*.46,node=joint(rig.body,x,y,z),knee=joint(node,0,-U,0),ankle=joint(knee,0,-L,0);
  if(bird){
   rod(node,c,[0,0,0],[0,-U,0],w*.75,w*.62);rod(knee,c,[0,0,0],[0,-L,0],w*.63,w*.57);
   for(const i of [-1,0,1])rod(ankle,c,[0,0,0],[i*.042,-.007,.085],w*.52,w*.25);rod(ankle,c,[0,0,0],[0,-.007,-.040],w*.47,w*.24)
  }else{
   let m=loft(node,c,[[0,w*.85,w,0],[U*.34,w,w*1.05,0],[U*.78,w*.66,w*.70,0],[U,w*.58,w*.59,0]],0,0,0,12);m.rotation.x=Math.PI/2;
   e(knee,c,0,0,0,w*.59,w*.61,w*.61);rod(knee,c,[0,0,0],[0,-L,0],w*.59,w*.44);
   if(hoof){e(ankle,foot,0,.023,.028,w*.69,.045,w*.91);e(ankle,foot,0,.018,.052,w*.65,.035,w*.75)}
   else e(ankle,foot,0,.026,.028,w*.82,.045,w*1.16)
  }
  rig.legs.push({node,knee,ankle,U,L,x,y,z,front:z>0,sign:z>0?1:-1,offset:(x>0?1:-1)*(z>0?1:-1),sole:bird?.015:hoof?.023:.019})
 }
 function make(kind){
  if(!SPEC[kind])kind='cat';const root=new THREE.Group(),body=joint(root,0,0,0),rig={root,body,head:null,tail:null,jaw:null,ears:[],eyes:[],legs:[],kind};const side=[-1,1];
  const cat=kind==='cat',dog=kind==='dog',rabbit=kind==='rabbit',bird=kind==='chicken',sheep=kind==='sheep',cow=kind==='cow',horse=kind==='horse',deer=kind==='deer';
  const fur=coat(kind),plain=palettes[kind][0],cream=palettes[kind][1],dark=palettes[kind][2];
  if(cat||dog||rabbit){
   const Y=rabbit?.30:dog?.37:.36,W=rabbit?.22:dog?.20:.155,D=rabbit?.36:dog?.43:.39;
   loft(body,fur,[[-D,.006,.015,Y+.02],[-D*.86,W*.76,W*.91,Y],[-D*.52,W,W*1.18,Y],[-D*.04,W*.89,W*.87,Y-.019],[D*.43,W*.97,W*1.17,Y+.015],[D*.85,W*.62,W*.80,Y+.07],[D,.015,.019,Y+.08]],0,0,0,18);
   for(const a of side)for(const f of [-1,1]){
    let y=rabbit?.18:dog?.29:.29,w=rabbit?(f<0?.081:.051):dog?.062:.049,z=f*(dog?.255:rabbit?.18:.225);
    if(f<0&&rabbit)e(body,plain,a*.145,.22,z,.11,.16,.18);
    leg(rig,a*(rabbit?.124:dog?.128:.107),y,z,(y-.019)*1.088+.012,w,plain,cream)
   }
   let H=rig.head=joint(body,0,rabbit?.46:dog?.52:.50,dog?.25:.25),face=rabbit?fur:coat(cat?'catFace':'dogFace'),hw=rabbit?.159:dog?.181:.154;
   loft(H,face,[[-.10,.005,.006,.05],[-.065,hw*.76,.126,.07],[.01,hw,.151,.09],[.10,hw*.90,.132,.065],[.164,hw*.66,.092,.023],[.207,hw*.36,.057,-.012],[.232,.003,.003,-.008]],0,0,0,18);
   for(let a of side){
    ear(rig,H,a,a*(dog?.124:rabbit?.095:.105),rabbit?.18:.175,-.012,plain,rabbit?0xe8b5b0:0xc28c76,rabbit?.054:dog?.079:.079,rabbit?.34:dog?.16:.145,rabbit?.14:dog?.22:.24);
    eye(rig,H,a*(rabbit?.121:dog?.114:.101),.104,.13,rabbit?.034:dog?.033:.037,cat?0x9cac67:rabbit?0x734d46:0x775132,a*.57);
    e(H,cream,a*(dog?.073:.052),-.014,.18,dog?.084:.061,dog?.07:.049,dog?.079:.045);
    if(cat)for(let i=0;i<3;i++)rod(H,0xf9ebcf,[a*.088,-.018-i*.016,.206],[a*(.207+i*.009),-.01-i*.04,.235-i*.02],.0035,.0017)
   }
   const muzzle=dog?.253:.217;e(H,dog?glossy:rabbit?0xc58d8d:0xb67869,0,.018,muzzle,dog?.034:.023,.022,.019);
   rig.jaw=joint(H,0,-.031,.13);e(rig.jaw,cream,0,-.012,.048,dog?.071:.047,.041,.068);
   tube(H,0x855743,[[0,-.008,muzzle+.015],[0,-.029,muzzle+.01],[.037,-.043,muzzle-.008]],.004,.003,7);
   tube(H,0x855743,[[0,-.029,muzzle+.01],[-.037,-.043,muzzle-.008]],.004,.003,6);
   rig.tail=joint(body,0,Y+.09,-D*.92);
   if(rabbit)e(rig.tail,cream,0,.02,-.064,.096,.10,.11);
   else if(dog)tube(rig.tail,fur,[[0,0,0],[-.055,.13,-.15],[-.03,.30,-.17],[.12,.34,-.08],[.21,.26,.035],[.16,.15,.06],[.055,.145,-.02]],.079,.026,20);
   else tube(rig.tail,coat('catTail'),[[0,0,0],[0,.09,-.14],[.02,.25,-.24],[.04,.40,-.18],[.045,.45,-.075]],.046,.018,20)
  }else if(kind==='panda'||kind==='capybara'){
   const panda=kind==='panda',Y=panda?.62:.51,W=panda?.315:.255,H=panda?.286:.257,D=panda?.52:.55,black=0x343936,paws=panda?0x292f2c:0x614831;
   loft(body,fur,[[-D,.004,.006,Y+.025],[-D*.91,W*.68,H*.85,Y],[-D*.48,W,H,Y],[-D*.03,W,H*.96,Y-.012],[D*.51,W*.85,H*.91,Y+.028],[D*.82,W*.59,H*.68,Y+.08],[D,.006,.008,Y+.09]],0,0,0,18);
   for(let a of side)for(let f of [-1,1]){
    let z=f*D*.58,yy=panda?.36:.29,w=panda?.107:.072;
    if(f<0)e(body,panda?black:plain,a*W*.60,yy+.10,z,w*1.2,.19,.16);
    leg(rig,a*W*.61,yy,z,(yy-.019)*1.088+.012,w,panda?black:plain,paws);
   }
   const head=rig.head=joint(body,0,panda?.71:.65,panda?.38:.38),face=panda?coat('pandaFace'):fur,hw=panda?.25:.198;
   loft(head,face,panda?[[-.19,.007,.008,.035],[-.13,.185,.179,.051],[-.025,hw,.213,.049],[.112,.226,.183,.022],[.195,.172,.12,-.008],[.235,.055,.068,-.037],[.256,.005,.006,-.039]]:[[-.13,.004,.005,.04],[-.075,.143,.143,.045],[.07,hw,.177,.045],[.19,.177,.15,.016],[.298,.15,.102,-.03],[.355,.11,.081,-.035],[.373,.008,.008,-.033]],0,0,0,18);
   for(let a of side){
    const earNode=joint(head,a*(panda?.185:.130),panda?.215:.18,panda?-.055:.022);earNode.rotation.z=-a*.16;earNode.userData.rest=earNode.rotation.z;rig.ears.push(earNode);
    e(earNode,panda?black:dark,0,panda?.06:.036,-.018,panda?.083:.048,panda?.082:.057,panda?.049:.030);
    e(earNode,panda?0x50534d:0x8c6a51,0,panda?.064:.041,.018,panda?.047:.027,panda?.049:.036,.012);
    if(panda){const patch=e(head,black,a*.137,.081,.166,.079,.095,.035);patch.rotation.z=-a*.22;patch.rotation.y=a*.45;}
    eye(rig,head,a*(panda?.139:.158),panda?.092:.088,panda?.190:.218,panda?.033:.024,panda?0x95816b:0x664a36,a*(panda?.36:.98));
    e(head,panda?0xf9f3e5:0xbda381,a*(panda?.068:.082),-.054,panda?.22:.295,panda?.073:.091,.049,panda?.054:.065);
    if(!panda){e(head,0x614b37,a*.057,-.005,.353,.019,.012,.011);for(let i=0;i<2;i++)rod(head,0x66503d,[a*.09,-.056-i*.016,.338],[a*(.17+i*.01),-.051-i*.029,.353],.0025,.0013)}
   }
   const nose=panda?.260:.365;e(head,panda?0x30332e:0x6a513e,0,-.013,nose,panda?.052:.096,panda?.030:.034,.028);
   rig.jaw=joint(head,0,-.083,panda?.152:.236);e(rig.jaw,panda?0xf7f1e4:0xbca07b,0,-.012,panda?.058:.052,panda?.081:.116,.041,.070);
   tube(head,panda?0x69665c:0x634f3d,[[0,-.043,nose+.008],[0,-.074,nose-.006],[.046,-.085,nose-.026]],.004,.003,6);
   tube(head,panda?0x69665c:0x634f3d,[[0,-.074,nose-.006],[-.046,-.085,nose-.026]],.004,.003,6);
   rig.tail=joint(body,0,Y-.08,-D*.94);e(rig.tail,panda?0xe8e6d9:dark,0,0,-.026,panda?.065:.025,panda?.052:.025,panda?.075:.03);
  }else if(bird){
   loft(body,fur,[[-.34,.006,.012,.42],[-.25,.172,.18,.37],[-.07,.227,.235,.36],[.12,.19,.22,.40],[.24,.10,.17,.47],[.29,.004,.005,.55]],0,0,0,18);
   for(let a of side){
    let wing=loft(body,coat('wing'),[[-.30,.006,.005,.06],[-.22,.069,.121,.02],[-.06,.087,.167,0],[.09,.07,.109,.025],[.17,.002,.004,.06]],a*.17,.37,0,14);wing.rotation.z=-a*.22;
    for(let i=0;i<3;i++){let m=e(body,i%2?0xc99360:0xe4b881,a*.222,.33-i*.048,-.11-i*.055,.022,.038,.11);m.rotation.x=.24}
    leg(rig,a*.085,.19,.025,.199,.024,0xd6a258,0xe3b76a,false,true)
   }
   let H=rig.head=joint(body,0,.58,.19);
   loft(H,fur,[[-.07,.003,.003,.025],[-.006,.085,.16,.06],[.09,.103,.13,.095],[.17,.069,.08,.08],[.21,.004,.006,.045]],0,0,0,16);
   for(let a of side){eye(rig,H,a*.081,.141,.146,.025,0x9b6b39,a*.85);e(H,0xbd5642,a*.026,.002,.174,.032,.055,.030)}
   let bill=loft(H,0xda9d46,[[.183,.045,.027,.076],[.222,.032,.022,.07],[.27,.002,.003,.064]],0,0,0,10);
   rig.jaw=joint(H,0,.052,.184);let jaw=loft(rig.jaw,0xd18f3e,[[0,.04,.017,0],[.043,.024,.014,0],[.084,.002,.002,.008]],0,0,0,10);
   for(let i=0;i<4;i++)e(H,0xc65b4b,0,.212+(i===1?.023:0),-.012+i*.047,.028,.058-i*.007,.039);
   rig.tail=joint(body,0,.43,-.27);
   for(let i=0;i<5;i++){let m=loft(rig.tail,i%2?0xc99a6f:0xf1d3ac,[[0,.036,.028,0],[.10,.062,.036,.10],[.20,.057,.027,.16],[.28,.003,.005,.19]],(i-2)*.046,0,0,10);m.rotation.y=Math.PI+(i-2)*.18}
  }else{
   const Y=horse?1.0:cow?.94:sheep?.61:.88,W=horse?.27:cow?.34:sheep?.31:.22,H=horse?.29:cow?.32:sheep?.28:.26,D=horse?.68:cow?.65:sheep?.47:.55,hoof=horse?0x524337:cow?0x4f4944:sheep?0x78685b:0x66513e;
   loft(body,fur,[[-D,.008,.009,Y+.015],[-D*.86,W*.72,H*.84,Y+.015],[-D*.57,W*.96,H,Y],[-D*.06,W,H*.94,Y-.025],[D*.42,W*.83,H*.99,Y+.02],[D*.82,W*.58,H*.79,Y+.035],[D,.008,.009,Y+.05]],0,0,0,20,sheep);
   for(let a of side)for(let f of [-1,1]){
    let yy=Y-H*.44,ww=sheep?.078:cow?.09:horse?.088:.068,z=f*D*.60;
    // Hair-colored muscular upper thigh meets the torso and tapers into the real joint.
    if(f===-1&&!sheep)e(body,plain,a*W*.58,yy+.082,z,.13*W/.28,.17,.15*D/.65);
    leg(rig,a*W*.63,yy,z,(yy-.023)*1.028+.012,ww,sheep?0xaf9b86:plain,hoof,true)
   }
   if(cow){e(body,0xe2b3a5,0,Y-H*.83,-D*.42,.135,.085,.14);for(let a of side)for(let f of [-1,1])rod(body,0xd4a495,[a*.047,Y-H*.92,-D*.42+f*.055],[a*.049,Y-H*1.15,-D*.42+f*.055],.026,.019)}
   const HP=rig.head=joint(body,0,Y+.045,D*.56),hy=horse?.48:deer?.38:cow?.19:.16,hz=horse?.25:deer?.24:cow?.24:.23,hw=horse?.141:deer?.113:cow?.20:.141;
   // Inclined tapered neck; articulation starts at the shoulders, not at the floating face.
   let neck=loft(HP,fur,[[-.12,.003,.004,0],[-.07,W*.64,W*.78,.04],[.10,W*.57,W*.70,.13],[hz*.72,hw*.80,.23,hy*.78],[hz+.015,.006,.006,hy]],0,0,0,16);
   const face=sheep?0xb9a48f:cow?coat('cowFace'):horse?plain:coat('deerFace'),muzzle=horse?0x79543c:deer?0xe4c8a3:cow?0xe7b3ae:0xd1b9a3,front=horse?.25:deer?.19:cow?.16:.135;
   loft(HP,face,[[hz-.145,.004,.004,hy+.045],[hz-.077,hw*.84,.149,hy+.04],[hz+.03,hw,.16,hy+.022],[hz+.135,hw*.77,.116,hy-.028],[hz+front,hw*.53,.074,hy-.098],[hz+front+.033,.004,.005,hy-.112]],0,0,0,18);
   let sn=e(HP,muzzle,0,hy-.108,hz+front,hw*.80,.072,horse?.095:.082);sn.rotation.x=.18;
   for(let a of side){
    eye(rig,HP,a*hw*.85,hy+.07,hz+.07,horse?.036:deer?.034:cow?.039:.034,0x775742,a*.98);
    e(HP,0x574039,a*hw*.43,hy-.083,hz+front+.055,.022,.017,.010);
    ear(rig,HP,a,a*hw*.76,hy+.153,hz-.04,plain,0xb88871,horse?.045:deer?.057:.063,horse?.19:deer?.20:.17,horse?.24:deer?.65:1.05);
    if(cow)tube(HP,0xdac59d,[[a*.10,hy+.153,hz-.04],[a*.21,hy+.258,hz-.055],[a*.23,hy+.32,hz-.03]],.040,.003,12);
    if(deer){tube(HP,0x8b6a4b,[[a*.076,hy+.13,hz-.035],[a*.13,hy+.33,hz-.08],[a*.17,hy+.52,hz-.13]],.023,.004,14);
     tube(HP,0x9f7e5c,[[a*.12,hy+.28,hz-.065],[a*.22,hy+.36,hz+.035],[a*.23,hy+.43,hz+.052]],.018,.003,10);
     tube(HP,0x9f7e5c,[[a*.153,hy+.43,hz-.095],[a*.235,hy+.48,hz-.18],[a*.25,hy+.53,hz-.19]],.015,.002,10)}
   }
   rig.jaw=joint(HP,0,hy-.13,hz+.07);e(rig.jaw,muzzle,0,0,front*.60,hw*.71,.054,front*.64);
   if(horse){
    const mane=0x65402f;
    for(let i=0;i<6;i++){let q=i/5;let m=loft(HP,mane,[[0,.026,.042,0],[.06,.075,.044,-.02],[.13,.059,.030,-.052],[.20,.001,.002,-.07]],0,.13+q*.39,-.09+q*.14,10);m.rotation.x=1.2}
    let fore=e(HP,0xe4cbb0,0,hy+.095,hz+.139,.027,.083,.019);fore.rotation.x=.45;
   }
   if(sheep){for(let i=-1;i<=1;i++)loft(HP,fur,[[-.065,.009,.010,.02],[-.026,.07,.075,.03],[.059,.068,.074,.01],[.12,.005,.006,0]],i*.072,hy+.145,hz-.018,12,true)}
   rig.tail=joint(body,0,Y+.11,-D*.89);
   if(horse){tube(rig.tail,0x62402f,[[0,0,0],[0,-.15,-.15],[.03,-.38,-.20],[.07,-.63,-.24]],.069,.008,16);
    tube(rig.tail,0x83563a,[[.024,-.06,-.06],[.06,-.29,-.16],[.12,-.49,-.20],[.10,-.64,-.24]],.033,.003,15)}
   else if(cow){tube(rig.tail,plain,[[0,0,0],[0,-.14,-.14],[.04,-.37,-.21],[.07,-.55,-.19]],.035,.022,16);e(rig.tail,0x55463d,.072,-.56,-.19,.048,.10,.045)}
   else e(rig.tail,cream,0,-.018,-.073,.072,.072,.13)
  }
  rig.root.userData.kind=kind;rig.head.userData.baseY=rig.head.position.y;rig.head.userData.baseZ=rig.head.position.z;
  animate(rig,0);return rig;
 }
 // Solve a 2-bone sagittal leg to a local ground point, independent of the body bob.
 function solve(l,pitch,bodyY,goalZ,lift){
  let y=l.sole+lift-bodyY,z=goalZ,cy=Math.cos(pitch),sy=Math.sin(pitch);
  const ly=cy*y+sy*z,lz=-sy*y+cy*z,down=l.y-ly,dz=lz-l.z;
  const D=clamp(Math.hypot(down,dz),Math.abs(l.U-l.L)+.0001,l.U+l.L-.0001),beta=l.sign*Math.acos(clamp((D*D-l.U*l.U-l.L*l.L)/(2*l.U*l.L),-1,1));
  const alpha=Math.atan2(-dz,down)-Math.atan2(l.L*Math.sin(beta),l.U+l.L*Math.cos(beta));
  l.node.rotation.x=alpha;l.knee.rotation.x=beta;l.ankle.rotation.x=-pitch-alpha-beta;
 }
 function animate(rig,time,action='idle',phase=0,walk=false){
  const {body,head,tail,jaw,legs,ears,eyes,kind}=rig,large=['horse','cow','sheep','deer','panda','capybara'].includes(kind),bird=kind==='chicken',rabbit=kind==='rabbit',cat=kind==='cat',dog=kind==='dog';
  const running=walk||action==='ball'||action==='wand'||action==='social',envelope=walk?0:Math.sin(clamp(phase,0,1)*Math.PI),w=time*(large?1.6:bird?2.5:2.25),wave=Math.sin(w*TAU);
  const feeding=(action==='feed'||action==='scratch')&&!walk,playing=(action==='ball'||action==='wand'||action==='social')&&!walk,brush=action==='brush'&&!walk;
  let crouch=feeding?(large?-.07:bird?-.035:-.055)*envelope:playing?-.025*envelope:0;
  const bob=walk?(rabbit?.025:large?.017:.013)*Math.abs(wave):playing?(action==='social'?.041:rabbit||dog?.045:.012)*Math.max(0,Math.sin(time*12))*envelope:0;
  body.position.x=action==='social'&&!walk?Math.sin(time*8)*.026*envelope:0;body.position.y=crouch+bob;body.rotation.x=walk?wave*.014:feeding?.018*envelope:playing?Math.sin(time*9)*.025*envelope:0;
  legs.forEach((l,i)=>{
    let stride=0,lift=0;if(walk){
     let offset=bird?i*.5:rabbit?(l.front?0:.42):large?((l.front?0:.25)+(l.x>0?.5:0)):(l.offset>0?0:.5),p=((w+offset)%1+1)%1,S=large?.29:bird?.15:rabbit?.18:.18;
     if(p<.62)stride=mix(S*.5,-S*.5,p/.62);
     else {let s=(p-.62)/.38;stride=mix(-S*.5,S*.5,s);lift=Math.sin(s*Math.PI)*(large?.095:bird?.065:.060)}
    }else if(playing&&(cat||action==='social'||kind==='panda')&&l.front&&l.x>0){let p=Math.max(0,Math.sin(time*10));lift=.085*p*envelope;stride=.095*p*envelope}
    solve(l,body.rotation.x,body.position.y,l.z+stride,lift);
  });
  let pitch=walk?wave*.029:Math.sin(time*1.8)*.027,yaw=walk?0:Math.sin(time*.9)*.055,drop=0;
  if(feeding){pitch=(kind==='panda'||kind==='capybara'?.77:large?1.38:bird?1.10:.87)*envelope+Math.sin(time*12)*.06*envelope;drop=(large?(kind==='sheep'?.10:kind==='cow'?.29:kind==='deer'?.32:kind==='panda'?.07:kind==='capybara'?.04:.37):bird?.19:.14)*envelope;yaw=0}
  else if(playing){pitch=(-.12+Math.sin(time*9)*.11)*envelope;yaw=Math.sin(time*6)*.23*envelope}
  else if(brush){pitch=Math.sin(time*3)*.13*envelope;yaw=Math.sin(time*2.4)*.23*envelope}
  head.position.y=head.userData.baseY-drop;head.rotation.x=pitch;head.rotation.y=yaw;head.rotation.z=brush?Math.sin(time*2)*.09*envelope:action==='social'&&!walk?Math.sin(time*5)*.11*envelope:0;
  if(jaw)jaw.rotation.x=feeding?Math.max(0,Math.sin(time*(bird?18:9)))*.18*envelope:playing&&dog?.07*envelope:0;
  if(tail){tail.rotation.y=Math.sin(time*(playing?10:dog?5:walk?5:2.8))*(dog?.43:large?.21:playing?.42:.19);tail.rotation.x=Math.sin(time*3.4)*.055}
  ears.forEach((j,i)=>{j.rotation.z=j.userData.rest+Math.sin(time*(playing?8:2.5)+i*2)*(.025+.055*envelope);j.rotation.x=feeding&&rabbit?-.20*envelope:Math.sin(time*1.3+i)*.035});
  // A short deterministic blink every few seconds; no timers or allocations per frame.
  const blink=(time+kind.length*.37)%4.4,open=1-.91*Math.max(0,1-Math.abs(blink-2.7)/.115);eyes.forEach(j=>{j.scale.y=open})
 }
 function prop(kind,food='pet'){
  const root=new THREE.Group(),pivot=joint(root,0,0,0),extras={};
  // Low shadow-like placement ring, not screen-space UI.
  const ring=mk(root,'ring',0xf3dba6,0,.025,0,.39,.39,.39);ring.rotation.x=Math.PI/2;ring.castShadow=false;ring.receiveShadow=false;
  if(kind==='move'){const marker=cone(root,0x73b8a0,0,.12,0,.13,.20);marker.rotation.x=Math.PI;extras.marker=marker;}
  if(kind==='feed'){
   extras.food=pivot;extras.pieces=[];
   if(food==='bamboo'){
    for(let i=0;i<6;i++){let a=i*1.7,x=Math.sin(a)*.11,z=Math.cos(a)*.12,y=.025+(i%3)*.028;let end=[x+.21*Math.cos(a),y+.025,z+.21*Math.sin(a)];
     extras.pieces.push(rod(pivot,[0x65894b,0x91ac59,0x5e854d][i%3],[x,y,z],end,.019,.013));
     for(let j=0;j<3;j++){let l=e(pivot,[0x5f924d,0x8db65e][j%2],end[0]+Math.cos(a+j)*.045,y+.055,end[2]+Math.sin(a+j)*.045,.025,.014,.086);l.rotation.y=a+j;extras.pieces.push(l)}
    }
   }else if(food==='hay'){
    e(pivot,0xc7a46c,0,.082,0,.26,.075,.22);
    for(let i=0;i<22;i++){let x=Math.sin(i*4.21)*.21,z=Math.cos(i*7.12)*.18,y=.076+(i%5)*.018;
     extras.pieces.push(rod(pivot,[0xd0ad65,0xe9cb83,0xf4dfa0,0xbaa065][i%4],[x,y,z],[x+.12*Math.sin(i),y+.033,z+.14*Math.cos(i*2)],.009,.004))}
   }else{
    // A recessed glazed bowl, with a real opening and pale ceramic lip.
    const bowl=cache('bowl',()=>new THREE.LatheGeometry([[.002,.02],[.19,.02],[.25,.035],[.283,.085],[.29,.124],[.275,.134],[.247,.122],[.226,.076],[.202,.062],[0,.062]].map(p=>new THREE.Vector2(...p)),24));
    mk(root,bowl,glaze,0,0,0);
    const lip=mk(root,'ring',0xdfede4,0,.126,0,.277,.277,.277);lip.rotation.x=Math.PI/2;
    const base=e(pivot,food==='veg'?0x7d994f:food==='grain'?0xd8b46d:0xa17b54,0,.083,0,.217,.031,.217);
    extras.pieces.push(base);
    for(let i=0;i<16;i++){
     let angle=i*2.399,rad=.035+(i%4)*.045,c=food==='veg'?[0xe59a4b,0x82a55b,0xcbd58b][i%3]:food==='grain'?[0xe9c785,0xd2ae7a,0xf5d9a0][i%3]:[0x8b6149,0xb38558,0xc29b6a][i%3];
     let item=e(pivot,c,Math.cos(angle)*rad,.112+(i%3)*.009,Math.sin(angle)*rad,.031+(i%2)*.009,food==='grain'?.010:.018,.022);item.rotation.y=angle;
     extras.pieces.push(item)
    }
   }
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
  if(kind==='brush'){
   extras.brush=pivot;
   e(pivot,0xb48761,0,.09,0,.13,.041,.175);
   e(pivot,0xe7cc9e,0,.124,0,.12,.021,.157);
   for(let i=0;i<5;i++)for(let j=0;j<4;j++)rod(pivot,0xe7d3b2,[(i-2)*.04,.13,(j-1.5)*.068],[(i-2)*.04,.183,(j-1.5)*.068],.008,.005);
   rod(pivot,0x9a7459,[0,.093,-.13],[0,.13,-.34],.029,.038);
  }
  if(kind==='scratch'){
   extras.pieces=[];
   e(pivot,0xc3ab80,0,.025,0,.24,.024,.22);
   for(let i=0;i<15;i++){
    let a=i*2.399,r=.06+(i%5)*.035,item=e(pivot,[0xe0bf75,0xf1d7a3,0xc29658][i%3],Math.cos(a)*r,.054,Math.sin(a)*r,.016,.012,.027);
    item.rotation.y=a;extras.pieces.push(item)
   }
   // Seed scoop and straw fragments invite the hen to peck.
   e(pivot,0xcdad7e,.19,.04,-.14,.09,.035,.115);
   rod(pivot,0xa57a53,[.19,.045,-.21],[.27,.07,-.31],.018,.016)
  }
  return {root,kind,extras};
 }
 function animateProp(p,time,progress,walk,rig){
  const {kind,extras}=p,interact=!walk,phase=clamp(progress,0,1);
  if(kind==='wand'){extras.thread.rotation.z=Math.sin(time*7)*.46;extras.thread.rotation.x=Math.cos(time*4.5)*.37;}
  if(kind==='ball'){extras.ball.position.x=Math.sin(time*6)*.13;extras.ball.position.y=.13+Math.abs(Math.sin(time*8))*.055;extras.ball.rotation.z=time*4;}
  if(kind==='move')extras.marker.position.y=.15+Math.sin(time*5)*.045;
  if(extras.pieces){
   extras.pieces.forEach((m,i)=>{m.visible=!interact||phase<1-i/extras.pieces.length*.87;});
  }
  if(extras.brush){
   const j=extras.brush;j.position.set(0,0,0);j.rotation.set(0,0,0);
   if(interact){
    // On large animals a brush actually rises to the flank and sweeps over the
    // coat. Older callers without a rig still display a moving ground prop.
    const ease=Math.sin(Math.PI*phase),sweep=.16*Math.sin(time*7);
    if(rig){
     const yaw=rig.root.rotation.y,h=rig.kind==='horse'?1.24:rig.kind==='cow'?1.19:rig.kind==='deer'?1.08:rig.kind==='capybara'?.66:rig.kind==='panda'?.83:.83,
      side=rig.kind==='cow'?.28:rig.kind==='sheep'?.26:rig.kind==='panda'?.29:.19;
     const off=new THREE.Vector3(side,.01,sweep-.04).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
     j.position.x=(rig.root.position.x-p.root.position.x+off.x)*ease;j.position.z=(rig.root.position.z-p.root.position.z+off.z)*ease;
     j.position.y=h*ease;j.rotation.y=yaw;j.rotation.z=(Math.PI*.74+Math.sin(time*6)*.10)*ease;
    }else{j.position.y=.1*ease;j.rotation.x=Math.sin(time*6)*.25*ease;j.rotation.z=Math.sin(time*4)*.2*ease}
   }
  }
 }
 return {make,animate,prop,animateProp};
}
// A single deterministic flood fill serves both exact routing and forgiving tool targets.
// Choose a reachable grid point near the click rather than rejecting a decorated tile.
const STEP=.5,LIMIT=7,N=LIMIT*4+1,xy=i=>[(i%N-LIMIT*2)*STEP,(Math.floor(i/N)-LIMIT*2)*STEP],
 idx=(x,z)=>(Math.round(z/STEP)+LIMIT*2)*N+Math.round(x/STEP)+LIMIT*2,
 inside=(x,z)=>Math.abs(x)<=LIMIT&&Math.abs(z)<=LIMIT,grid=v=>Math.round(v/STEP)*STEP;
function explore(from,allowed){
 let sx=Math.max(-LIMIT,Math.min(LIMIT,grid(from.x))),sz=Math.max(-LIMIT,Math.min(LIMIT,grid(from.z)));
 if(!allowed(sx,sz)){
   let closest=null;for(let i=0;i<N*N;i++){const [x,z]=xy(i),d=Math.hypot(x-from.x,z-from.z);if(d<=.82&&allowed(x,z)&&allowed((from.x+x)/2,(from.z+z)/2)&&(!closest||d<closest.d))closest={x,z,d};}
   if(!closest)return null;({x:sx,z:sz}=closest);
 }
 const start=idx(sx,sz),queue=[start],prior=new Int16Array(N*N),dist=new Int16Array(N*N);prior.fill(-2);prior[start]=-1;
 for(let i=0;i<queue.length;i++){const at=queue[i],[x,z]=xy(at);
  for(const [dx,dz] of [[-.5,0],[.5,0],[0,-.5],[0,.5]]){const nx=x+dx,nz=z+dz;if(!inside(nx,nz))continue;const n=idx(nx,nz);if(prior[n]!==-2||!allowed(nx,nz)||!allowed((x+nx)/2,(z+nz)/2))continue;prior[n]=at;dist[n]=dist[at]+1;queue.push(n);}
 }
 function pathTo(goal){let path=[];for(let i=goal;i!==start;i=prior[i]){const [x,z]=xy(i);path.push({x,z})}
 path.reverse();if(Math.hypot(from.x-sx,from.z-sz)>.035)path.unshift({x:sx,z:sz});if(!path.length)path.push({x:sx,z:sz});return path}
 return {queue,prior,dist,pathTo};
}
function route(from,to,allowed){
 const gx=grid(to.x),gz=grid(to.z);
 if(!inside(gx,gz)||!allowed(gx,gz))return null;
 const n=idx(gx,gz),m=explore(from,allowed);return m&&m.prior[n]!==-2?m.pathTo(n):null;
}
function planInteraction(from,target,kind,action,allowed,open=allowed,propAllowed=allowed){
 const memo=fn=>{const cache=new Map();return (x,z)=>{const k=x+','+z;if(!cache.has(k))cache.set(k,fn(x,z));return cache.get(k)}};
 const staticCheck=memo(allowed),openCheck=memo(open),propCheck=memo(propAllowed);
 const m=explore(from,staticCheck);if(!m)return null;
 const click={x:Math.max(-LIMIT,Math.min(LIMIT,grid(target.x))),z:Math.max(-LIMIT,Math.min(LIMIT,grid(target.z)))},radius=SPEC[kind].radius,ideal=radius+.34;
 let best=null,any=null;
 for(const i of m.queue){const [x,z]=xy(i),goal={x,z};if(action==='move'||action==='social'){
   let d=Math.hypot(x-click.x,z-click.z),score=d*8+m.dist[i]*.026;
   if(action==='social'){const d0=Math.hypot(x-target.x,z-target.z),gap=target.distance||radius+.54;if(d0<gap-.08||d0>gap+.65)continue;score=Math.abs(d0-gap)*8+m.dist[i]*.026}
   const item={goal,prop:goal,score,i};if(openCheck(x,z)&&(!best||score<best.score))best=item;if(!any||score<any.score)any=item;continue;
 }
 // A pet can approach beside the toy; a small prop doesn't require an animal-sized tile.
 for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const px=x+dx*STEP,pz=z+dz*STEP,d=Math.hypot(dx*STEP,dz*STEP);
  if(!inside(px,pz)||d<radius+.09||d>ideal+.31||!propCheck(px,pz))continue;
  const score=Math.hypot(px-click.x,pz-click.z)*8+Math.abs(d-ideal)*1.5+m.dist[i]*.026;
  const item={goal,prop:{x:px,z:pz},score,i};if(openCheck(x,z)&&(!best||score<best.score))best=item;if(!any||score<any.score)any=item;
 }
 }
 const found=best||any;if(!found)return null;return {...found,path:m.pathTo(found.i),adjusted:Math.hypot(found.prop.x-target.x,found.prop.z-target.z)>.36};
}
root.SunlitPets={SPEC,kit,route,planInteraction};
})(typeof window==='object'?window:globalThis);
