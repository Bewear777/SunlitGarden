/* Original articulated animals for Sunny Garden. Local +Z is forward; all geometry
   is real 3D mesh, not sprites or imported animal models. */
(function(root){
'use strict';
const SPEC={
 cat:{stride:.39,name:'橘猫',defaultName:'小橘',speed:1.35,radius:.27,food:'pet',toy:'wand'},
 dog:{stride:.43,name:'柴犬',defaultName:'小柴',speed:1.55,radius:.32,food:'pet',toy:'ball'},
 rabbit:{stride:.285,name:'白兔',defaultName:'奶团',speed:1.25,radius:.28,food:'veg',toy:'ball'},
 chicken:{stride:.245,name:'小母鸡',defaultName:'米粒',speed:.85,radius:.24,food:'grain',toy:'scratch'},
 sheep:{stride:.56,name:'绵羊',defaultName:'棉云',speed:.95,radius:.44,food:'hay',toy:'brush'},
 cow:{stride:.71,name:'花奶牛',defaultName:'奶糖',speed:.85,radius:.55,food:'hay',toy:'brush'},
 horse:{stride:.84,name:'栗色马',defaultName:'栗子',speed:1.35,radius:.51,food:'hay',toy:'brush'},
 deer:{stride:.73,name:'梅花鹿',defaultName:'花生',speed:1.35,radius:.42,food:'veg',toy:'brush'},
 panda:{stride:.50,name:'大熊猫',defaultName:'团团',speed:.90,radius:.46,food:'bamboo',toy:'ball'},
 capybara:{stride:.46,name:'卡皮巴拉',defaultName:'小水豚',speed:1.05,radius:.39,food:'veg',toy:'brush'}
};
// Sweep limits include the head, hindquarters and tail as the animal turns.
// A grazing stag needs more room for its antlers than a walking stag.
const BODY={
 cat:[.69,1.00,.69,.49],dog:[.68,.98,.68,.51],rabbit:[.56,1.04,.68,.485],
 chicken:[.59,.94,.59,.46],sheep:[.78,1.19,.86,.54],cow:[.94,1.63,1.08,.72],
 horse:[1.09,1.97,1.34,.97],deer:[.94,1.96,1.39,.79],panda:[.735,1.09,.77,.62],capybara:[.82,.97,.84,.68]
};
for(const [kind,[clearance,height,grazing,dish]] of Object.entries(BODY))Object.assign(SPEC[kind],{clearance,height,grazing,dish});
function field(THREE){
 const bounds=new WeakMap(),bins=new Map(),tile=(x,z)=>Math.floor(x)*64+Math.floor(z);
 let shore=null,coast=false;
 function add(left,right,back,front,bottom,top,floor=false){
  const b={left,right,back,front,bottom,top,floor};
  const padding=floor?.18:1.55;
  for(let x=Math.max(-9,Math.floor(left-padding));x<=Math.min(8,right+padding);x++)
   for(let z=Math.max(-9,Math.floor(back-padding));z<=Math.min(8,front+padding);z++){
    const k=tile(x,z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(b)
   }
 }
 function rebuild(objects,models,items,shoreline=null,harbor=false,land=null){
  bins.clear();shore=shoreline;coast=harbor;
  if(coast&&land){
   // Harbor paving, curbs, rocks, shrubs and beach are part of the background.
   for(const g of land.children){
    if(g.userData.waterSurface||g.userData.drawLayer>-1.9)continue;
    const {min:m,max:M}=new THREE.Box3().setFromObject(g);
    if(M.y>.004&&m.y<1.9&&M.x>=-8&&m.x<=8)add(m.x,M.x,m.z,M.z,m.y,M.y,M.y<.17)
   }
  }
  for(const row of objects){
   if(row.l>1)continue;
   const g=models.get(row.uid),slot=items.get(row.id)?.slot;if(!g||!slot)continue;
   let box=bounds.get(g);
   if(!box){box=new THREE.Box3().setFromObject(g);bounds.set(g,box)}
   if(box.isEmpty()||box.min.y>2.2)continue;
   const {min:m,max:M}=box;
   if(row.l===0&&slot==='floor'&&M.y<=.17&&!['pond','dLilyPond'].includes(row.id)){
    add(row.x-.50,row.x+.50,row.z-.50,row.z+.50,m.y,M.y,true);
   }else if(row.id==='bOpenDoor'){
    const a=Math.sin(row.r),b=Math.cos(row.r),x=row.x+a*.5,z=row.z+b*.5;
    for(const s of [-1,1]){
     const px=x+s*b*.385,pz=z-s*a*.385;
     add(px-.119,px+.119,pz-.119,pz+.119,m.y,M.y)
    }
    add(m.x,M.x,m.z,M.z,1.226,M.y)
   }else add(m.x,M.x,m.z,M.z,m.y,M.y);
  }
 }
 function height(x,z,pad=0){
  let y=shore!=null&&z>shore-.62?.004:-.014;
  const list=bins.get(tile(x,z));if(!list)return y;
  for(const b of list)if(b.floor&&x>=b.left-pad&&x<=b.right+pad&&z>=b.back-pad&&z<=b.front+pad)y=Math.max(y,b.top);
  return y
 }
 function allows(x,z,radius,h){
  if(Math.abs(x)>7||Math.abs(z)>7)return false;
  if(shore!=null&&z+radius>shore+Math.sin(x*.25)*.23+Math.sin(x*.73)*.065-.085)return false;
  if(coast&&x+radius>7.38)return false;
  const list=bins.get(tile(x,z));if(!list)return true;
  const ceiling=h+height(x,z,.12)+.045;
  for(const b of list){
   if(b.floor||b.bottom>ceiling||b.top<-.02)continue;
   const dx=Math.max(0,b.left-x,x-b.right),dz=Math.max(0,b.back-z,z-b.front);
   if(dx*dx+dz*dz<radius*radius)return false;
  }
  return true
 }
 return {rebuild,allows,height}
}
function segment(from,to,allowed){
 const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.075));
 for(let k=1;k<=n;k++)if(!allowed(from.x+(to.x-from.x)*k/n,from.z+(to.z-from.z)*k/n))return false;
 return true
}
function kit(THREE){
 const geometries={sphere:new THREE.SphereGeometry(1,12,8),cone:new THREE.ConeGeometry(1,1,9),box:new THREE.BoxGeometry(1,1,1),cylinder:new THREE.CylinderGeometry(1,1,1,9),ring:new THREE.TorusGeometry(1,.035,5,24)};
 const materials=new Map(), meshes=new Map(), coats=new Map(), TAU=2*Math.PI;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
 function cache(key,fn){if(!meshes.has(key))meshes.set(key,fn());return meshes.get(key)}
 function mk(g,geo,c,x,y,z,sx=1,sy=sx,sz=sx){
  if(!materials.has(c)&&typeof c!=='object')materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.86}));
  const m=new THREE.Mesh(typeof geo==='string'?geometries[geo]:geo,typeof c==='object'?c:materials.get(c));
  if(m.geometry.type==='BufferGeometry')m.material.userData.smoothLighting=true;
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
 // Join duplicated UV seam normals, leaving the two texture coordinates intact.
 function smoothSeam(g,radial){
  const n=g.attributes.normal,v=new THREE.Vector3(),w=new THREE.Vector3();
  for(let i=0;i<n.count;i+=radial+1){
   v.fromBufferAttribute(n,i).add(w.fromBufferAttribute(n,i+radial)).normalize();
   n.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i+radial,v.x,v.y,v.z)
  }
  return g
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
   const v=new THREE.BufferGeometry();v.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));v.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));v.setIndex(idx);v.computeVertexNormals();return smoothSeam(v,radial)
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
   }const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(idx);G.computeVertexNormals();return smoothSeam(G,s)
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
     if(key==='dogFace'){
      // Shiba cream cheek mask and eyebrow spots, mirrored about the muzzle.
      const edge=Math.abs(u-.5);
      const eyebrow=Math.hypot((edge-.334)/.057,(v-.53)/.053);
      if(eyebrow<1)sh+=48*(1-eyebrow**3);
      if(v>.43&&edge<.20+.18*(v-.43))sh+=26;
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
 // Each pin lies inside both adjoining tapered sections. Local -Y is down.
 // Cache the small articulated parts across all adoptions of the same breed.
 function spindle(g,c,len,w,profile){
  const key='limb'+JSON.stringify([len,w,profile]);
  const geo=cache(key,()=>{
   const p=[],uv=[],ix=[],N=10;
   for(let i=0;i<profile.length;i++){
    const [y,rx,rz,shift=0]=profile[i];
    for(let k=0;k<N;k++){
     const a=k*TAU/N;p.push(Math.sin(a)*rx*w,-y*len,(Math.cos(a)*rz+shift)*w);uv.push(k/N,i/(profile.length-1));
     if(i){const a=(i-1)*N+k,b=(i-1)*N+(k+1)%N;ix.push(a,a+N,b,b,a+N,b+N)}
    }
   }
   const v=new THREE.BufferGeometry();v.setAttribute('position',new THREE.Float32BufferAttribute(p,3));v.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));v.setIndex(ix);v.computeVertexNormals();return v
  });
  return mk(g,geo,c,0,0,0)
 }
 function footMesh(g,c,parts){
  const geo=cache('paws'+JSON.stringify(parts),()=>{
   const p=[],ix=[],v=new THREE.Vector3(),ball=cache('pad',()=>new THREE.SphereGeometry(1,8,6));
   for(const [x,y,z,rx,ry,rz] of parts){
    const base=p.length/3;
    for(let i=0;i<ball.attributes.position.count;i++){
     v.fromBufferAttribute(ball.attributes.position,i);
     // A flat sole, rounded toe and slightly wider base.
     p.push(x+rx*v.x*(1-v.y*.10),Math.max(0,y+ry*v.y),z+rz*v.z)
    }
    for(const j of ball.index.array)ix.push(base+j)
   }
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();return geo
  });
  mk(g,geo,c,0,0,0)
 }
 function leg(rig,x,y,z,w,c,foot,hoof=false,bird=false){
  const kind=rig.kind,front=z>0&&!bird,hare=kind==='rabbit',bear=kind==='panda',horse=kind==='horse';
  const sole=bird?.014:hoof?w*.68:w*.54,span=y-sole;
  const F=span*(bird?.35:front?(hoof?.29:.21):hare?.28:hoof?.31:bear?.21:.28);
  const reach=(span-F)*(bird?1.18:hoof?(front?1.045:1.088):front?1.092:1.14);
  const U=reach*(front?.47:.53),L=reach-U;
  const node=joint(rig.body,x,y,z),knee=joint(node,0,-U,0),hock=joint(knee,0,-L,0),ankle=joint(hock,0,-F,0);
  const thick=bird?.76:hoof?.57:bear?.81:.72,slim=bird?.48:hoof?.43:bear?.69:.56;
  const upper=spindle(node,c,U,w,[
    [-.42,.01,.01],[-.26,.78,.85],[.03,1.08,front?1.14:1.34],[.32,1,front?1.04:1.23],
    [.76,thick*1.14,thick*1.25],[1,thick,thick],[1.11,thick*.68,thick*.68],[1.16,.01,.01]]);
  const lower=spindle(knee,c,L,w,[
    [-.15,.01,.01],[-.07,thick*.8,thick*.86],[.055,thick,thick*1.06],[.30,thick*.98,thick*1.1],
    [.78,slim,slim*1.03],[1,slim*1.12,slim*1.16],[1.11,.02,.02]]);
  const sock=horse&&((x>0)!==front)?0xf4deba:kind==='deer'?0x865939:kind==='cat'||kind==='dog'?foot:c;
  spindle(hock,sock,F,w,[[-.2,.01,.01],[-.06,slim*.92,slim],[.08,slim*1.11,slim*1.16],[.58,slim*.91,slim],[.89,slim*1.07,slim*1.12],[1.04,slim*.77,slim*.85],[1.1,.01,.01]]);
  if(!bird){
   const cap=cache('jointCap',()=>new THREE.SphereGeometry(1,8,6));
   mk(knee,cap,c,0,0,0,w*thick,w*thick,w*thick*1.04);
   mk(hock,cap,sock,0,0,0,w*slim*1.13,w*slim*1.15,w*slim*1.16)
  }
  if(bird){
   for(const i of [-1,0,1])rod(ankle,c,[0,0,0],[i*.047,-.007,.086-Math.abs(i)*.016],w*.51,w*.24);
   rod(ankle,c,[0,0,0],[0,-.007,-.048],w*.45,w*.25)
  }else{
   const base=joint(ankle,0,-sole,0);
   if(hoof){
    if(horse)footMesh(base,foot,[[0,w*.39,w*.19,w*.76,w*.56,w*1.03]]);
    else footMesh(base,foot,[-1,1].map(s=>[s*w*.335,w*.355,w*.24,w*.39,w*.51,w*.94]));
   }else{
    const long=hare&&!front?1.49:1,parts=[[0,w*.39,w*.2,w*.81,w*.50,w*.94*long]];
    for(const s of [-1,0,1])parts.push([s*w*.416,w*.292,w*(.91-.112*Math.abs(s))*long,w*.347,w*.345,w*.47*long]);
    footMesh(base,foot,parts)
   }
  }
  rig.legs.push({node,knee,hock,ankle,upper,lower,U,L,F,x,y,z,front,sign:front?-1:1,offset:(x>0?1:-1)*(front?1:-1),sole,
   slant:bird?.32:front?-.065:hare?.365:hoof?.14:bear?.18:.36});
 }
 function make(kind){
  if(!SPEC[kind])kind='cat';const root=new THREE.Group(),body=joint(root,0,0,0),rig={root,body,head:null,tail:null,jaw:null,ears:[],eyes:[],legs:[],kind};const side=[-1,1];
  const cat=kind==='cat',dog=kind==='dog',rabbit=kind==='rabbit',bird=kind==='chicken',sheep=kind==='sheep',cow=kind==='cow',horse=kind==='horse',deer=kind==='deer';
  const fur=coat(kind),plain=palettes[kind][0],cream=palettes[kind][1],dark=palettes[kind][2];
  if(cat||dog||rabbit){
   const Y=rabbit?.338:dog?.394:.36,W=rabbit?.22:dog?.20:.155,D=rabbit?.36:dog?.43:.39;
   loft(body,fur,[[-D,.006,.015,Y+.02],[-D*.86,W*.76,W*.91,Y],[-D*.52,W,W*1.18,Y],[-D*.04,W*.89,W*.87,Y-.019],[D*.43,W*.97,W*1.17,Y+.015],[D*.85,W*.62,W*.80,Y+.07],[D,.015,.019,Y+.08]],0,0,0,18);
   for(const a of side)for(const f of [-1,1]){
    let y=rabbit?.253:dog?.337:.326,w=rabbit?(f<0?.081:.051):dog?.069:.054,z=f*(dog?.255:rabbit?.18:.225);
    if(f<0&&rabbit)e(body,plain,a*.132,.26,z,.11,.165,.161);
    leg(rig,a*(rabbit?.124:dog?.128:.107),y,z,w,plain,cream)
   }
   let H=rig.head=joint(body,0,rabbit?.475:dog?.52:.50,dog?.25:.25),face=rabbit?fur:coat(cat?'catFace':'dogFace'),hw=rabbit?.159:dog?.181:.154;
   loft(H,face,[[-.10,.005,.006,.05],[-.065,hw*.76,.126,.07],[.01,hw,.151,.09],[.10,hw*.90,.132,.065],[.164,hw*.66,.092,.023],[.207,hw*.36,.057,-.012],[.232,.003,.003,-.008]],0,0,0,18);
   for(let a of side){
    ear(rig,H,a,a*(dog?.109:rabbit?.082:.095),rabbit?.148:.143,-.012,plain,rabbit?0xe8b5b0:0xc28c76,rabbit?.054:dog?.079:.079,rabbit?.34:dog?.16:.145,rabbit?.14:dog?.22:.24);
    eye(rig,H,a*(rabbit?.121:dog?.114:.101),.104,.13,rabbit?.034:dog?.033:.037,cat?0x9cac67:rabbit?0x734d46:0x775132,a*.57);
    e(H,cream,a*(dog?.073:.052),-.014,.18,dog?.084:.061,dog?.07:.049,dog?.079:.045);
    if(cat)for(let i=0;i<3;i++)rod(H,0xf9ebcf,[a*.088,-.018-i*.016,.206],[a*(.207+i*.009),-.01-i*.04,.235-i*.02],.0035,.0017)
   }
   if(cat||dog){
    for(const s of side){
     const brow=e(H,dog?cream:dark,s*(dog?.097:.086),.162,.112,dog?.034:.029,.011,.011);
     brow.rotation.z=s*.30;brow.rotation.y=s*.51;
     if(cat){
      for(let i=0;i<3;i++)e(H,0xa77954,s*(.063+i*.012),-.011-(i%2)*.014,.221-i*.003,.0045);
     }
    }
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
    let z=f*D*.58,yy=panda?.541:.439,w=panda?.112:.082;
    if(panda&&f>0)e(body,black,a*W*.55,yy+.047,z-.036,w*1.09,.164,.144);
    leg(rig,a*W*.61,yy,z,w,panda?black:plain,paws);
   }
   const head=rig.head=joint(body,0,panda?.71:.65,panda?.38:.38),face=panda?coat('pandaFace'):fur,hw=panda?.25:.198;
   loft(head,face,panda?[[-.19,.007,.008,.035],[-.13,.185,.179,.051],[-.025,hw,.213,.049],[.112,.226,.183,.022],[.195,.172,.12,-.008],[.235,.055,.068,-.037],[.256,.005,.006,-.039]]:[[-.13,.004,.005,.04],[-.075,.143,.143,.045],[.07,hw,.177,.045],[.19,.177,.15,.016],[.298,.15,.102,-.03],[.355,.11,.081,-.035],[.373,.008,.008,-.033]],0,0,0,18);
   for(let a of side){
    const earNode=joint(head,a*(panda?.17:.119),panda?.145:.139,panda?-.041:.045);earNode.rotation.z=-a*.16;earNode.userData.rest=earNode.rotation.z;rig.ears.push(earNode);
    e(earNode,panda?black:dark,0,panda?.06:.036,-.018,panda?.083:.048,panda?.082:.057,panda?.049:.030);
    e(earNode,panda?0x50534d:0x8c6a51,0,panda?.064:.041,.018,panda?.047:.027,panda?.049:.036,.012);
    if(panda){const patch=e(head,black,a*.137,.081,.166,.079,.095,.035);patch.rotation.z=-a*.22;patch.rotation.y=a*.45;}
    eye(rig,head,a*(panda?.139:.155),panda?.092:.085,panda?.190:.204,panda?.033:.024,panda?0x95816b:0x664a36,a*(panda?.36:.98));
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
    for(let i=0;i<3;i++){let m=e(body,i%2?0xc99360:0xe4b881,a*(.224-i*.009),.33-i*.037,-.11-i*.041,.032,.039,.096);m.rotation.x=.24}
    leg(rig,a*.085,.204,.025,.024,0xd6a258,0xe3b76a,false,true)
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
    if(f===-1&&!sheep)e(body,plain,a*W*.56,yy+.088,z,.126*W/.28,.19,.155*D/.65);
    leg(rig,a*W*.63,yy,z,ww,sheep?0xaf9b86:plain,hoof,true)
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
    ear(rig,HP,a,a*hw*.65,hy+.117,hz-.04,plain,0xb88871,horse?.045:deer?.057:.063,horse?.19:deer?.20:.17,horse?.24:deer?.65:1.05);
    if(cow)tube(HP,0xdac59d,[[a*.10,hy+.153,hz-.04],[a*.21,hy+.258,hz-.055],[a*.23,hy+.32,hz-.03]],.040,.003,12);
    if(deer){tube(HP,0x8b6a4b,[[a*.076,hy+.13,hz-.035],[a*.13,hy+.33,hz-.08],[a*.17,hy+.52,hz-.13]],.023,.004,14);
     tube(HP,0x9f7e5c,[[a*.12,hy+.28,hz-.065],[a*.22,hy+.36,hz+.035],[a*.23,hy+.43,hz+.052]],.018,.003,10);
     tube(HP,0x9f7e5c,[[a*.153,hy+.43,hz-.095],[a*.235,hy+.48,hz-.18],[a*.25,hy+.53,hz-.19]],.015,.002,10)}
   }
   rig.jaw=joint(HP,0,hy-.13,hz+.07);e(rig.jaw,muzzle,0,0,front*.60,hw*.71,.054,front*.64);
   if(horse){
    const mane=0x65402f;
    // A continuous crest following the nape, rooted behind the ears.
    tube(HP,mane,[[0,.054,-.032],[0,.205,.03],[0,.415,.114],[0,.54,.161],[0,.59,.22]],.080,.044,16);
    for(let i=0;i<5;i++){
     const y=.164+i*.082,z=.011+i*.034;
     let lock=e(HP,i%2?mane:0x734731,.026,y,z,.058,.098,.043);
     lock.rotation.x=.39;
    }
    let fore=e(HP,0xe4cbb0,0,hy+.095,hz+.139,.027,.083,.019);fore.rotation.x=.45;
   }
   if(sheep){for(let i=-1;i<=1;i++)loft(HP,fur,[[-.065,.009,.010,.02],[-.026,.07,.075,.03],[.059,.068,.074,.01],[.12,.005,.006,0]],i*.072,hy+.145,hz-.018,12,true)}
   rig.tail=joint(body,0,Y+.11,-D*.89);
   if(horse){tube(rig.tail,0x62402f,[[0,0,0],[0,-.15,-.15],[.03,-.38,-.20],[.07,-.63,-.24]],.069,.008,16);
    tube(rig.tail,0x83563a,[[.024,-.06,-.06],[.06,-.29,-.16],[.12,-.49,-.20],[.10,-.64,-.24]],.033,.003,15)}
   else if(cow){tube(rig.tail,plain,[[0,0,0],[0,-.14,-.14],[.04,-.37,-.21],[.07,-.55,-.19]],.035,.022,16);e(rig.tail,0x55463d,.072,-.56,-.19,.048,.10,.045)}
   else e(rig.tail,cream,0,-.018,-.073,.072,.072,.13)
  }
  // Flexible throat joins the skull to the breast during pecking and grazing.
  if(bird||horse||cow||deer||sheep){
   const radius=bird?.087:horse?.146:deer?.111:cow?.185:.139;
   const neck=rig.throat=e(body,fur,0,0,0,radius,1,radius);
   neck.userData.base=[rig.head.position.y-(bird?.117:.057),rig.head.position.z-(bird?.047:.065)];
   neck.userData.tip=[bird?.055:horse?.48:deer?.38:cow?.19:.16,bird?.035:horse?.22:.18];
   neck.userData.rad=radius;
  }
  rig.root.userData.kind=kind;rig.head.userData.baseY=rig.head.position.y;rig.head.userData.baseZ=rig.head.position.z;
  animate(rig,0);return rig;
 }
 // Solve in the vertical plane relative to the moving shoulder. Keep the sole
 // horizontal even when the spine pitches and the carpus / hock swings.
 function solve(l,pitch,bodyY,goalZ,lift){
  const hx=Math.cos(pitch)*l.z+Math.sin(pitch)*l.y,hy=bodyY+Math.cos(pitch)*l.y-Math.sin(pitch)*l.z;
  const toe=clamp(l.slant+(goalZ-hx)*.58/l.y+lift*.8,-.52,.98);
  const dy=hy-l.sole-lift-Math.cos(toe)*l.F,dz=goalZ-hx-Math.sin(toe)*l.F;
  const d=Math.hypot(dy,dz),stretch=Math.max(1,d/(l.U+l.L)*1.002);
  const u=l.U*stretch,v=l.L*stretch;
  const beta=l.sign*Math.acos(clamp((d*d-u*u-v*v)/(2*u*v),-1,1));
  const alpha=Math.atan2(-dz,dy)-Math.atan2(v*Math.sin(beta),u+v*Math.cos(beta));
  l.upper.scale.y=l.lower.scale.y=stretch;l.knee.position.y=-u;l.hock.position.y=-v;
  l.node.rotation.x=alpha-pitch;l.knee.rotation.x=beta;l.hock.rotation.x=-toe-alpha-beta;l.ankle.rotation.x=toe;
 }
 function animate(rig,time,action='idle',phase=0,walk=false,travel=null,feet=null){
  const {body,head,tail,jaw,legs,ears,eyes,kind}=rig,large=['horse','cow','sheep','deer','panda','capybara'].includes(kind),bird=kind==='chicken',rabbit=kind==='rabbit',cat=kind==='cat',dog=kind==='dog';
  const envelope=walk?0:Math.sin(clamp(phase,0,1)*Math.PI);
  const strideLength=SPEC[kind].stride,duty=bird?.60:rabbit?.54:large?.65:.59;
  const w=(travel==null?time*SPEC[kind].speed:travel)/strideLength,wave=Math.sin(w*TAU);
  const digging=action==='hunt'&&!walk;
  const feeding=(action==='feed'||action==='scratch'||digging)&&!walk,playing=(action==='ball'||action==='wand'||action==='social')&&!walk,brush=action==='brush'&&!walk;
  const crouch=feeding?(large?-.055:bird?-.023:rabbit?-.027:-.042)*envelope:playing?-.016*envelope:0;
  const bob=walk?(rabbit?.020*(.5+.5*wave):(large?.009:.006)*Math.sin(2*w*TAU)):
    playing?.014*Math.sin(time*10)*envelope:.0035*Math.sin(time*2.7);
  body.position.x=walk?(bird?.019:large?.012:.006)*wave:0;
  body.position.y=crouch+bob+(feet?.mean||0);
  body.rotation.x=walk?wave*(rabbit?.041:.013):feeding?.018*envelope:playing?Math.sin(time*9)*.021*envelope:0;
  for(let i=0;i<legs.length;i++){
    const l=legs[i];let stride=0,lift=0;
    if(walk){
     const offset=bird?i*.5:rabbit?(l.front?0:.18):large?((l.front?0:.21)+(l.x>0?.5:0)):(l.offset>0?0:.5);
     const p=(w+offset)%1,S=strideLength*duty;
     if(p<duty)stride=S*.5-strideLength*p;
     else {
      const t=(p-duty)/(1-duty);
      stride=S*(t*t*(3-2*t)-.5);
      lift=Math.sin(t*Math.PI)**2*(large?.083:bird?.058:rabbit?.052:.055)
     }
    }else if(digging&&(l.front||bird)){
     const u=Math.max(0,Math.sin(15*time)*Math.sign(l.x))*envelope;
     lift=(bird?.035:large?.071:.047)*u;stride=.084*u
    }else if(playing&&(cat||action==='social'||kind==='panda')&&l.front&&l.x>0){
     const p=Math.max(0,Math.sin(time*10))*envelope;lift=(rabbit?.05:.081)*p;stride=.078*p
    }
    l.step=stride;
    solve(l,body.rotation.x,body.position.y,l.z+stride,lift+(feet?.[i]||0));
  }
  let pitch=walk?wave*.029:Math.sin(time*1.8)*.027,yaw=walk?0:Math.sin(time*.9)*.055,drop=0;
  if(feeding){pitch=(kind==='panda'||kind==='capybara'?.87:large?1.41:bird?1.10:.87)*envelope+Math.sin(time*12)*.06*envelope;drop=(large?(kind==='sheep'?.021:kind==='cow'?.258:kind==='deer'?.225:kind==='panda'?.198:kind==='capybara'?.096:.254):bird?.19:rabbit?.094:.115)*envelope;yaw=0}
  else if(playing){pitch=(-.12+Math.sin(time*9)*.11)*envelope;yaw=Math.sin(time*6)*.23*envelope}
  else if(brush){pitch=Math.sin(time*3)*.13*envelope;yaw=Math.sin(time*2.4)*.23*envelope}
  if(digging){pitch*=.65+.09*Math.sin(time*15);drop*=.59;yaw=.081*Math.sin(time*7)*envelope}
  // Roll the neck forward around its base as the muzzle descends.
  head.position.z=head.userData.baseZ+(feeding?envelope*(bird?.059:large?.069:.056):0);
  head.position.y=head.userData.baseY-drop;head.rotation.x=pitch;head.rotation.y=yaw;head.rotation.z=brush?Math.sin(time*2)*.09*envelope:action==='social'&&!walk?Math.sin(time*5)*.11*envelope:0;
  if(rig.throat){
   const m=rig.throat,{base,tip,rad}=m.userData;
   const dy=head.position.y+Math.cos(pitch)*tip[0]-Math.sin(pitch)*tip[1]-base[0];
   const dz=head.position.z+Math.sin(pitch)*tip[0]+Math.cos(pitch)*tip[1]-base[1];
   m.position.set(0,base[0]+dy*.5,base[1]+dz*.5);
   m.rotation.x=Math.atan2(dz,dy);m.scale.y=.5*Math.hypot(dy,dz)+rad*.72;
  }
  if(jaw)jaw.rotation.x=feeding?Math.max(0,Math.sin(time*(bird?18:9)))*.18*envelope:playing&&dog?.07*envelope:0;
  if(tail){tail.rotation.y=Math.sin(time*(playing?10:dog?5:walk?5:2.8))*(dog?.43:large?.21:playing?.42:.19);tail.rotation.x=Math.sin(time*3.4)*.055}
  ears.forEach((j,i)=>{j.rotation.z=j.userData.rest+Math.sin(time*(playing?8:2.5)+i*2)*(.025+.055*envelope);j.rotation.x=feeding&&rabbit?-.20*envelope:Math.sin(time*1.3+i)*.035});
  // A short deterministic blink every few seconds; no timers or allocations per frame.
  const blink=(time+kind.length*.37+(rig.offset||0))%4.4,open=(1-(brush?.74*envelope:0))*(1-.91*Math.max(0,1-Math.abs(blink-2.7)/.115));eyes.forEach(j=>{j.scale.y=open})
 }
  // Local attachment points follow each skull throughout feeding and play.
 const pins={
  cat:[.114,.178,.082,.94],dog:[.126,.179,.087,1],rabbit:[.109,.18,.073,.93],
  chicken:[.082,.174,.091,.76],sheep:[.133,.264,.262,1.04],cow:[.154,.325,.297,1.14],
  horse:[.094,.62,.334,1.04],deer:[.086,.51,.339,.94],
  panda:[.159,.184,.06,1.24],capybara:[.137,.17,.103,1.08]
 };
 function dress(rig,id){
  if(rig.pin)rig.head.remove(rig.pin);
  rig.pin=null;
  if(!['bow','spring','citrus','blue'].includes(id))return;
  const [x,y,z,s]=pins[rig.kind],pin=rig.pin=joint(rig.head,x,y,z);
  pin.scale.setScalar(s);pin.rotation.order='YXZ';pin.rotation.y=.48;pin.rotation.x=-.39;pin.rotation.z=-.28;
  const cream=0xffe7a0,leaf=0x6aa35e;
  const soft=cache('clip',()=>new THREE.SphereGeometry(1,8,5));
  const puff=(c,x,y,z,a,b=a,d=a)=>mk(pin,soft,c,x,y,z,a,b,d);
  rod(pin,0xbd8644,[0,0,-.056],[0,0,.014],.013);
  if(id==='bow'){
   for(const k of [-1,1]){
    const band=puff(0xe95966,k*.045,.008,0,.047,.046,.024);band.rotation.z=k*.32;
    puff(0xa93451,k*.042,.005,.016,.029,.012,.008).rotation.z=k*.27;
    b(pin,0xc33c51,k*.029,-.043,-.003,.033,.084,.015).rotation.z=k*.41;
   }
   puff(cream,0,0,.014,.026,.029,.02)
  }else if(id==='spring'){
   for(let i=0;i<7;i++){
    const a=i*TAU/7;
    puff(i%2?0xffeddd:0xffc6bf,Math.cos(a)*.041,Math.sin(a)*.041,.005,.034,.022,.014).rotation.z=a
   }
   puff(0xeea127,0,0,.021,.029,.029,.016);
   puff(leaf,-.059,.046,-.01,.042,.019,.011).rotation.z=-.58
  }else if(id==='citrus'){
   puff(0xf59127,0,.015,.016,.068,.059,.061);
   puff(0xffc359,-.02,.027,.072,.015,.01,.007);
   rod(pin,leaf,[0,.063,.012],[.01,.089,.011],.008);
   puff(leaf,.04,.086,.012,.038,.014,.016).rotation.z=.39
  }else{
   for(const k of [-1,1]){
    puff(0x2f5975,k*.041,.027,.009,.054,.039,.014).rotation.z=k*.65;
    puff(0x66d7ec,k*.041,.027,.016,.044,.03,.013).rotation.z=k*.65;
    puff(0x628ed5,k*.038,-.024,.011,.036,.026,.014).rotation.z=-k*.55;
    puff(cream,k*.069,.049,.025,.01)
   }
   puff(0x264961,0,0,.025,.012,.046,.014)
  }
  pin.traverse(m=>{m.userData.petId=rig.root.userData.petId})
 }
 function prop(kind,food='pet'){
  const root=new THREE.Group(),pivot=joint(root,0,0,0),extras={};
  // Low shadow-like placement ring, not screen-space UI.
  const ring=mk(root,'ring',0xf3dba6,0,.025,0,.39,.39,.39);ring.rotation.x=Math.PI/2;ring.castShadow=false;ring.receiveShadow=false;
  if(kind==='move'){const marker=cone(root,0x73b8a0,0,.12,0,.13,.20);marker.rotation.x=Math.PI;extras.marker=marker;}
  if(kind==='feed'){
   // Keep the near rim clear of the front paws and the muzzle above the food.
   if(food==='pet'||food==='grain'||food==='veg')root.scale.set(.69,.80,.69);
   else if(food==='hay')root.scale.set(.87,1.16,.87);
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
  if(kind==='hunt'){
   extras.mound=joint(pivot,0,0,0);
   for(let i=0;i<6;i++){
    const a=i*2.4;
    e(extras.mound,i%2?0x9b6548:0xb78055,Math.sin(a)*.105,.036,Math.cos(a)*.116,.101,.061,.083)
   }
   extras.parcel=joint(root,0,0,0);
   b(extras.parcel,0x519682,0,.096,0,.223,.167,.195);
   b(extras.parcel,0xffefbe,0,.099,0,.042,.176,.204);
   b(extras.parcel,0xf6ba60,0,.180,0,.239,.034,.207);
   for(const s of [-1,1])e(extras.parcel,0xe55559,s*.048,.214,0,.049,.027,.03).rotation.z=s*.38;
   extras.parcel.visible=false;
   extras.spark=joint(root,0,.25,0);
   for(let j=0;j<4;j++)b(extras.spark,j%2?0xffcb4c:0xfff2c0,0,0,0,.034,.212,.034).rotation.z=j*Math.PI/4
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
  if(kind==='hunt'){
   extras.spark.rotation.y=time*3;extras.spark.position.y=.32+.041*Math.sin(time*4);
   extras.spark.visible=walk||phase<.39;
   const progress=clamp((phase-.46)*2.65,0,1);
   extras.parcel.visible=progress>0;extras.parcel.scale.setScalar(progress);
   extras.parcel.position.y=.38*progress+.096*Math.sin(progress*Math.PI);
   extras.parcel.rotation.y=progress*TAU;extras.mound.scale.y=1-.76*progress
  }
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
     const yaw=rig.root.rotation.y,[h,side]={
      cat:[.61,.21],dog:[.70,.23],rabbit:[.66,.25],chicken:[.69,.28],horse:[1.34,.31],
      cow:[1.32,.36],sheep:[.95,.32],deer:[1.19,.25],panda:[.97,.34],capybara:[.83,.285]
     }[rig.kind];
     const off=new THREE.Vector3(side,.01,sweep-.04).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
     j.position.x=(rig.root.position.x-p.root.position.x+off.x)*ease;j.position.z=(rig.root.position.z-p.root.position.z+off.z)*ease;
     j.position.y=(h+rig.root.position.y-p.root.position.y)*Math.min(1,ease*1.65);
     j.rotation.order='YXZ';j.rotation.y=yaw;j.rotation.z=(Math.PI*.76+Math.sin(time*6)*.075)*Math.min(1,ease*1.65);
    }else{j.position.y=.1*ease;j.rotation.x=Math.sin(time*6)*.25*ease;j.rotation.z=Math.sin(time*4)*.2*ease}
   }
  }
 }
 return {make,animate,prop,animateProp,dress};
}
// A single deterministic flood fill serves both exact routing and forgiving tool targets.
// Choose a reachable grid point near the click rather than rejecting a decorated tile.
const STEP=.5,LIMIT=7,N=LIMIT*4+1,xy=i=>[(i%N-LIMIT*2)*STEP,(Math.floor(i/N)-LIMIT*2)*STEP],
 idx=(x,z)=>(Math.round(z/STEP)+LIMIT*2)*N+Math.round(x/STEP)+LIMIT*2,
 inside=(x,z)=>Math.abs(x)<=LIMIT&&Math.abs(z)<=LIMIT,grid=v=>Math.round(v/STEP)*STEP;
function explore(from,allowed){
 let sx=Math.max(-LIMIT,Math.min(LIMIT,grid(from.x))),sz=Math.max(-LIMIT,Math.min(LIMIT,grid(from.z)));
 if(!segment(from,{x:sx,z:sz},allowed)){
   let closest=null;for(let i=0;i<N*N;i++){const [x,z]=xy(i),d=Math.hypot(x-from.x,z-from.z);if(d<=.82&&(!closest||d<closest.d)&&segment(from,{x,z},allowed))closest={x,z,d};}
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
 const m=explore(from,staticCheck);
 if(!m&&(action==='move'||action==='social'))return null;
 const click={x:Math.max(-LIMIT,Math.min(LIMIT,grid(target.x))),z:Math.max(-LIMIT,Math.min(LIMIT,grid(target.z)))},radius=SPEC[kind].radius,ideal=action==='feed'?SPEC[kind].dish:action==='hunt'?SPEC[kind].dish+.13:radius+.34;
 let best=null;
 // The animal can be safely standing between grid points. Test this exact
 // stance too so a nearby animal cannot strand it on a blocked rounding cell.
 const candidates=m?m.queue.slice():[];
 if(action!=='move'&&action!=='social'&&staticCheck(from.x,from.z))candidates.push(-1);
 for(const i of candidates){
  const [x,z]=i<0?[from.x,from.z]:xy(i),goal={x,z},cost=i<0?0:m.dist[i]*.026;
  if(action==='move'||action==='social'){
   let d=Math.hypot(x-click.x,z-click.z),score=d*8+cost;
   if(action==='social'){const d0=Math.hypot(x-target.x,z-target.z),gap=target.distance||radius+.54;if(d0<gap-.08||d0>gap+.65)continue;score=Math.abs(d0-gap)*8+cost}
   const item={goal,prop:goal,score,i};if(openCheck(x,z)&&(!best||score<best.score))best=item;continue;
 }
 // A pet can approach beside the toy; a small prop doesn't require an animal-sized tile.
 if(!openCheck(x,z))continue;
 for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
  if(!dx&&!dz)continue;
  const len=Math.hypot(dx,dz),d=action==='feed'||action==='hunt'?ideal:len*STEP,px=x+dx/len*d,pz=z+dz/len*d;
  if(!inside(px,pz)||d<radius+.09||d>ideal+.31)continue;
  const score=Math.hypot(px-click.x,pz-click.z)*8+Math.abs(d-ideal)*1.5+cost;
  if(best&&score>=best.score||!propCheck(px,pz)||!propCheck((x+px)*.5,(z+pz)*.5))continue;
  best={goal,prop:{x:px,z:pz},score,i};
 }
 }
 const found=best;if(!found)return null;return {...found,path:found.i<0?[]:m.pathTo(found.i),adjusted:Math.hypot(found.prop.x-target.x,found.prop.z-target.z)>.36};
}
// String-pull a bounded number of waypoints. Keep every shortcut inside
// the same swept footprint, including furniture corners and other pets.
function smoothPath(start,path,allowed){
 let from=start,write=0;
 for(let i=0;i<path.length;){
  let end=Math.min(i+10,path.length-1);
  while(end>i&&!segment(from,path[end],allowed))end--;
  from=path[end];path[write++]=from;i=end+1;
 }
 path.length=write;return path
}
root.SunlitPets={SPEC,kit,route,planInteraction,field,segment,smoothPath};
})(typeof window==='object'?window:globalThis);
