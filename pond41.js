/* 晴日小筑 · 可编辑锦鲤池塘与水生宠物。
 * 独立原创几何、逐池对象内存档；鱼和水波共享模型资源。 */
(function(root){
'use strict';
const ID='fishPond',RADIUS=.98,INNER=.73,MAX_FISH=12;
const SPEC={
 koi:{name:'锦鲤',nick:'锦锦',color:0xf5ebca,accent:0xe75d45,size:1.04,style:'koi'},
 goldfish:{name:'金鱼',nick:'金金',color:0xe9a33f,accent:0xffe6a2,size:.94,style:'gold'},
 medaka:{name:'蓝青鳉',nick:'小蓝',color:0x9edce4,accent:0x5c95cb,size:.73,style:'blue'},
 moor:{name:'墨蝶尾',nick:'墨墨',color:0x344653,accent:0x71899a,size:.91,style:'moor'},
 calico:{name:'五色朱文锦',nick:'花花',color:0xf0dfbb,accent:0xc57949,size:1.0,style:'calico'}
};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),fishKind=k=>Object.prototype.hasOwnProperty.call(SPEC,k);
const hash=s=>{let v=2166136261;for(const c of String(s)){v^=c.charCodeAt(0);v=Math.imul(v,16777619)}return v>>>0};
let seq=0;
function normalize(row){
 const ids=new Set();
 row.fish=Array.isArray(row.fish)?row.fish.filter(f=>f&&fishKind(f.kind)).slice(0,MAX_FISH).map((f,i)=>{
  let uid=typeof f.uid==='string'&&f.uid.length<=100&&f.uid?f.uid:'f'+hash(row.uid+'-'+i);
  while(ids.has(uid))uid='f'+hash(row.uid+'-'+i+'-'+uid);
  ids.add(uid);
  return {uid,kind:f.kind,name:String(f.name||SPEC[f.kind].nick).slice(0,14),hunger:clamp(Number.isFinite(f.hunger)?f.hunger:80,0,100),bond:clamp(Number.isFinite(f.bond)?f.bond:0,0,100)};
 }):[];
 return row.fish;
}
function adopt(row,kind){const f=normalize(row);if(!fishKind(kind)||f.length>=MAX_FISH)return null;const count=f.filter(x=>x.kind===kind).length;let fish={uid:'f'+Date.now().toString(36)+'-'+(++seq).toString(36),kind,name:SPEC[kind].nick+(count?' '+(count+1):''),hunger:80,bond:0};f.push(fish);return fish}
function feed(row,uid){let f=normalize(row).find(x=>x.uid===uid);if(!f)return null;f.hunger=Math.min(100,f.hunger+30);f.bond=Math.min(100,f.bond+2);return f}
function release(row,uid){const f=normalize(row),i=f.findIndex(x=>x.uid===uid);return i<0?null:f.splice(i,1)[0]}
function nextDay(objects){for(const o of objects)if(o.id===ID)for(const f of normalize(o)){f.hunger=Math.max(0,f.hunger-10)}}
function list(objects){return objects.filter(o=>o.id===ID)}
function overlaps(pond,row,items){
 if(row.l!==0||row.uid===pond.uid&&pond.uid)return false;
 const a=items.get(row.id),slot=a?.slot,dx=row.x-pond.x,dz=row.z-pond.z;
 if(!a)return false;
 if(row.id===ID)return Math.hypot(dx,dz)<2*RADIUS+.04;
 if(slot==='wall'||slot==='facade'){
  const ang=Number(row.r)||0,cx=dx+Math.sin(ang)*.5,cz=dz+Math.cos(ang)*.5;
  const along=cx*Math.cos(ang)-cz*Math.sin(ang),across=cx*Math.sin(ang)+cz*Math.cos(ang),outside=Math.max(0,Math.abs(along)-.5);
  return Math.hypot(outside,across)<RADIUS+.09;
 }
 if(slot==='floor'||slot==='soil'||slot==='crop')return Math.hypot(Math.max(0,Math.abs(dx)-.5),Math.max(0,Math.abs(dz)-.5))<RADIUS;
 if(slot==='house'||slot==='store')return Math.hypot(Math.max(0,Math.abs(dx)-(slot==='store'?2:1.15)),Math.max(0,Math.abs(dz)-1.0))<RADIUS;
 if(['roof','roofDecor','roofEdge'].includes(slot))return Math.hypot(dx,dz)<RADIUS+.48;
 return Math.hypot(dx,dz)<RADIUS+(slot==='micro'?.23:.43);
}
function placementError(objects,row,items,{bounds=7,isLake=false,shore=7.8,ignoreUid=null}={}){
 if(!row||!Number.isFinite(row.x)||!Number.isFinite(row.z))return '请选择有效位置';
 const others=objects.filter(o=>o.uid!==ignoreUid||ignoreUid===null);
 if(row.id===ID){
  if(row.l!==0)return '养鱼池塘只能放在地面（1 层）';
  if(Math.abs(row.x)+RADIUS>bounds+.5||Math.abs(row.z)+RADIUS>bounds+.5)return '池塘需要边缘内完整的一圈空地';
  if(isLake&&row.z+RADIUS>=shore-.12)return '池塘要放在湖岸里面';
  if(others.some(o=>overlaps(row,o,items)))return '池塘占约 2×2 格，请找一块完整空地';
 }else if(row.l===0&&others.some(o=>o.id===ID&&overlaps(o,row,items)))return '这里已经是养鱼池塘，请留出水面';
 return '';
}
function kit(THREE){
 const {Mesh,Group,Vector3,Color}=THREE,TAU=Math.PI*2;
 const sphere=new THREE.SphereGeometry(1,12,9),rockGeo=new THREE.IcosahedronGeometry(1,1),cylGeo=new THREE.CylinderGeometry(1,1,1,8),leafGeo=new THREE.CircleGeometry(1,13);
 const matCache=new Map(),bodyCache={};
 function mat(col,rough=.8){let k=col+'|'+rough;if(!matCache.has(k)){let m=new THREE.MeshStandardMaterial({color:col,roughness:rough});m.userData.smoothLighting=true;matCache.set(k,m)}return matCache.get(k)}
 const waterVeil=new THREE.MeshBasicMaterial({color:0xb5e7d8,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide});
 const rippleMat=new THREE.MeshBasicMaterial({color:0xd9f4e3,transparent:true,opacity:.54,depthWrite:false,side:THREE.DoubleSide});
 const fishBodyMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.5});fishBodyMat.userData.smoothLighting=true;
 function mesh(g,geo,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,shadow=true){const v=new Mesh(geo,m);v.position.set(x,y,z);v.scale.set(sx,sy,sz);v.castShadow=shadow;v.receiveShadow=shadow;g.add(v);return v}
 function spin(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
 function branch(g,col,a,b,r){const v=new Vector3(...a),w=new Vector3(...b),dir=w.clone().sub(v);let m=mesh(g,cylGeo,mat(col),...v.add(w).multiplyScalar(.5).toArray(),r,dir.length(),r);m.quaternion.setFromUnitVectors(new Vector3(0,1,0),dir.normalize());return m}
 function waterDisk(){
  const positions=[],indices=[],colors=[],rings=8,segments=40,rands=spin(7311);
  function put(x,z,r){
   const col=new Color(0x278c99).lerp(new Color(0x84b9a2),Math.pow(r,2.4));
   const sparkle=(Math.sin(x*27+z*13)+Math.sin(z*30-x*11))*.029+(.05*rands()-.025);col.r=clamp(col.r+sparkle,0,1);col.g=clamp(col.g+sparkle,0,1);col.b=clamp(col.b+sparkle,0,1);
   positions.push(x,.055,z);colors.push(col.r,col.g,col.b)
  }
  put(0,0,0);
  for(let n=1;n<=rings;n++)for(let i=0;i<segments;i++){const a=i*TAU/segments,r=n/rings;put(Math.cos(a)*r*.82,Math.sin(a)*r*.75,r)}
  for(let i=0;i<segments;i++)indices.push(0,1+(i+1)%segments,1+i);
  for(let n=1;n<rings;n++)for(let i=0;i<segments;i++){const j=(i+1)%segments,s=1+(n-1)*segments,t=s+segments;indices.push(s+i,t+j,t+i,s+i,s+j,t+j)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();return geo
 }
 const waterBottom=waterDisk(),waterBottomMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.65,side:THREE.DoubleSide});
 const surfaceGeo=new THREE.CircleGeometry(1,40);
 const ringGeo=new THREE.RingGeometry(.91,1,24);
 const shadeGeo=new THREE.SphereGeometry(1,8,6);
 const finMaterial=(c)=>{let m=mat(c,.62);m.side=THREE.DoubleSide;return m};
 function finGeo(points){const p=new Float32Array(points.flat());const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.computeVertexNormals();return geo}
 const taperTail=finGeo([[0,0,0],[-.006,.045,-.080],[0,.013,-.070],[0,0,0],[0,.013,-.070],[0,-.041,-.083],[0,0,0],[0,-.041,-.083],[0,-.013,-.060]]);
 const fanTail=finGeo([[0,0,0],[-.053,.040,-.089],[0,.019,-.108],[0,0,0],[0,.019,-.108],[.053,.040,-.089],[0,0,0],[.053,.04,-.089],[0,-.015,-.088],[0,0,0],[0,-.015,-.088],[-.053,.04,-.089]]);
 const dorsal=finGeo([[0,0,.03],[0,.050,-.014],[0,.001,-.059]]);
 const pectoral=finGeo([[0,0,.022],[.041,-.017,-.025],[.013,-.007,-.052]]);
 function bodyGeom(kind){
  if(bodyCache[kind])return bodyCache[kind];
  const s=SPEC[kind],geo=new THREE.SphereGeometry(1,16,10),attr=geo.attributes.position,arr=[],base=new Color(s.color),accent=new Color(s.accent);
  for(let i=0;i<attr.count;i++){
   const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i),c=base.clone();
   // Koi and shubunkin carry distinct irregular patches over the silvery body.
   let mark=Math.sin(z*7.2+y*4.4)+Math.sin(x*7.8+z*3.1)+Math.cos(y*7-x*4);
   if(s.style==='koi'){if(mark>.35&&y>-.65)c.copy(accent)}
   if(s.style==='calico'){if(mark>.32)c.copy(accent);if(mark<-.47&&y>.05)c.setHex(0x6a7892)}
   if(s.style==='gold')c.lerp(accent,.24+Math.max(0,y)*.28);
   if(s.style==='blue')c.lerp(accent,Math.pow(Math.max(0,y),.6)*.8);
   if(s.style==='moor')c.lerp(accent,.16+Math.max(0,y)*.24);
   const v=.88+.16*Math.cos(z*29)*Math.cos(y*28);c.multiplyScalar(v);arr.push(clamp(c.r,0,1),clamp(c.g,0,1),clamp(c.b,0,1))
  }geo.setAttribute('color',new THREE.Float32BufferAttribute(arr,3));bodyCache[kind]=geo;return geo
 }
 function makeFish(kind){
  const s=SPEC[kind],g=new Group(),short=kind==='goldfish'||kind==='moor',thick=short?.047:kind==='medaka'?.023:.033,l=short?.084:.113;
  mesh(g,bodyGeom(kind),fishBodyMat,0,0,.015,thick,short?.049:.031,l,false);
  const eyes=kind==='moor'?.016:.009;
  for(const sign of [-1,1]){
   mesh(g,sphere,mat(0xe9dbbc,.4),sign*(thick*.92),.012,.077,eyes,eyes,eyes,false);
   mesh(g,shadeGeo,mat(0x27323b,.4),sign*(thick*.99+eyes*.34),.013,.079,eyes*.65,eyes*.65,eyes*.65,false);
  }
  const tails=new Group();tails.position.z=-l+.02;g.add(tails);
  mesh(tails,short?fanTail:taperTail,finMaterial(s.accent),0,0,0,1,1,short?1.12:1,false);
  mesh(g,dorsal,finMaterial(s.accent),0,short?.033:.022,0,1,short?.8:.9,1,false);
  const fins=[];
  for(const sign of [-1,1]){let m=mesh(g,pectoral,finMaterial(s.accent),sign*thick*.85,-.005,.027,sign,1,1,false);fins.push(m)}
  g.scale.setScalar(s.size);return {root:g,tail:tails,fins}
 }
 function lily(g,x,z,size,bloom,seed){const r=spin(seed),a=r()*TAU;const sh=new THREE.Shape();sh.moveTo(0,0);for(let i=0;i<=16;i++){const t=.23+(TAU-.46)*i/16;sh.lineTo(Math.cos(t)*size,Math.sin(t)*size)}sh.closePath();const geo=new THREE.ShapeGeometry(sh);geo.rotateX(-Math.PI/2);const pad=mesh(g,geo,mat(0x4e8962),x,.192,z,1,1,1,false);pad.rotation.y=a;pad.userData.ownGeometry=true;
  const spoke=mesh(g,leafGeo,mat(0x9dc38a),x,.194,z,.012,.012,.012,false);spoke.rotation.x=-Math.PI/2;
  if(bloom){for(let i=0;i<9;i++){let b=i*TAU/9,c=i%3?0xf9bdc7:0xffd7cb,m=mesh(g,sphere,mat(c),x+Math.cos(b)*size*.36,.213,z+Math.sin(b)*size*.36,size*.43,.019,size*.23,false);m.rotation.y=-b;m.rotation.z=.21*Math.cos(b)}
   for(let i=0;i<6;i++){let b=i*TAU/6;mesh(g,sphere,mat(0xffe2d0),x+Math.cos(b)*size*.20,.233,z+Math.sin(b)*size*.20,size*.19,.016,size*.19,false)}
   mesh(g,sphere,mat(0xe6b859),x,.245,z,.028,.018,.028,false)
  }
 }
 function makePond(g){
  const r=spin(4132);
  // A sculpted low rim, a jade basin with radial color gradients and a translucent surface.
  mesh(g,sphere,mat(0xb39976),0,-.015,0,.96,.059,.91,true);
  mesh(g,waterBottom,waterBottomMat,0,0,0,1,1,1,false);
  const surface=mesh(g,surfaceGeo,waterVeil,0,.18,0,.82,.75,1,false);surface.rotation.x=-Math.PI/2;surface.renderOrder=1;
  for(let j=0;j<28;j++){
   let a=(j+r()*.27)*TAU/28,rr=.79+r()*.035,x=Math.cos(a)*rr,z=Math.sin(a)*rr*.95;
   let b=mesh(g,rockGeo,mat([0x9f9e89,0xc0bca7,0xaab7a2,0xd3c2a8,0x82968a][j%5]),x,.08+r()*.033,z,.115+r()*.027,.075+r()*.038,.115+r()*.035);b.rotation.y=a+r();
   if(j%5===1)mesh(g,rockGeo,mat(0x759d68),x,.155,z,.065,.016,.067,false)
  }
  // Scattered pale gravel under the shallow shelf; fixed 3D reeds and flowering lily pads.
  for(let j=0;j<28;j++){const a=r()*TAU,rr=.66+r()*.09;mesh(g,rockGeo,mat([0x9ca790,0xc3bca1,0xa3b7a3][j%3]),Math.cos(a)*rr,.064,Math.sin(a)*rr*.9,.024+r()*.021,.014,.025+r()*.017,false)}
  for(let j=0;j<2;j++){const a=j?2.36:-.58;for(let i=0;i<8;i++){const t=a+(r()-.5)*.24,x=Math.cos(t)*(.84+r()*.09),z=Math.sin(t)*(.83+r()*.04),h=.20+r()*.27;branch(g,0x548868,[x,.11,z],[x+(r()-.5)*.09,h,z+(r()-.5)*.055],.008);if(i%3===0)mesh(g,sphere,mat(0xa98258),x,h+.018,z,.018,.036,.018)}}  
  lily(g,-.45,.28,.13,true,52);lily(g,-.57,.10,.10,false,83);lily(g,.45,-.36,.12,true,12);lily(g,.28,-.45,.11,false,55);
  // Weather-independent tiny reflected glints which remain readable in both renderers.
  for(let j=0;j<5;j++){const a=(j+1)*2.399,rr=.42+r()*.11;const m=mesh(g,ringGeo,rippleMat,Math.cos(a)*rr,.187,Math.sin(a)*rr,.05+r()*.025,.058,1,false);m.rotation.x=-Math.PI/2;m.renderOrder=2}
 }
 function swimPose(uid,index,count,t){
  const h=hash(uid),phase=index/Math.max(1,count)*TAU+((h%97)/97-.5)*.24;
  // School on staggered lanes; a tiny individual speed offset avoids synchronized motion.
  const a=t*(.53+(h%37)/1200)+phase;
  const rad=.33+(index%3)*.07+((h>>>9)%9)*.006;
  const x=rad*Math.cos(a)+.11*Math.sin(a*.73+phase),z=rad*.85*Math.sin(a)+.065*Math.cos(a*.63+phase);
  const vx=-rad*Math.sin(a)+.08*Math.cos(a*.73+phase),vz=rad*.85*Math.cos(a)-.04*Math.sin(a*.63+phase);
  return {x,z,y:.116+.010*Math.sin(t*2.2+phase),angle:Math.atan2(vx,vz),wag:Math.sin(t*9.5+phase)*.43};
 }
 function createRipples(g){
  const out=[];for(let j=0;j<3;j++){const m=mesh(g,ringGeo,rippleMat,0,.189,0,.05,.05,1,false);m.rotation.x=-Math.PI/2;m.renderOrder=2;out.push(m)}
  return out
 }
 function createFeed(g){const a=[];for(let i=0;i<8;i++)a.push(mesh(g,shadeGeo,mat(0xc68a4b),0,.192,0,.018,.009,.018,false));return a}
 function createRuntime(options){
  const {scene,getState,record,persist,notice,selectAsset,focus,dirty}=options;
  const rootGroup=new Group();rootGroup.name='pond-fish-dynamic';scene.add(rootGroup);
  let entries=new Map(),activePond=null,activeFish=null,currentKey=null;
  const doc=options.doc===undefined?(typeof document==='undefined'?null:document):options.doc;
  const $=id=>doc?.getElementById(id);
  const currentRow=()=>list(getState().objects).find(o=>o.uid===activePond);
  const currentFish=()=>currentRow()?.fish?.find(f=>f.uid===activeFish);
  const ensureSelections=()=>{
    const rows=list(getState().objects);if(!rows.some(o=>o.uid===activePond)){activePond=rows[0]?.uid||null;activeFish=null}
    const row=currentRow();if(!row?.fish?.some(f=>f.uid===activeFish))activeFish=row?.fish?.[0]?.uid||null;
    return row
  };
  function renderUI(){
   const rows=list(getState().objects),button=$('pond-open');if(button){button.title='鱼塘管理 · '+rows.length+' 座';button.setAttribute('aria-label','鱼塘管理（'+rows.length+' 座）')}
   const modal=$('pond-dialog');if(!modal?.open)return;
   const row=ensureSelections(),fish=currentFish(),empty=$('pond-empty'),panel=$('pond-controls');
   empty.hidden=!!row;panel.hidden=!row;
   if(!row)return;
   const pondSelect=$('pond-select'),fishSelect=$('pond-fish-select');
   const setOpts=(el,opts,value)=>{const key=JSON.stringify(opts);if(el.dataset.opts!==key){el.replaceChildren(...opts.map(([id,n])=>new Option(n,id)));el.dataset.opts=key}el.value=value||''};
   setOpts(pondSelect,rows.map((r,i)=>[r.uid,'池塘 '+(i+1)+' · ('+r.x+', '+r.z+') · '+(r.fish?.length||0)+' 条']),row.uid);
   setOpts(fishSelect,(row.fish||[]).length?row.fish.map(f=>[f.uid,SPEC[f.kind].name+' · '+f.name]):[['','暂无鱼类，先领养吧']],activeFish);
   $('pond-count').textContent=(row.fish?.length||0)+' / '+MAX_FISH+' 条';
   $('pond-name').value=fish?.name||'';$('pond-name').disabled=!fish;
   $('pond-hunger').value=fish?.hunger||0;$('pond-bond').textContent=String(fish?.bond||0);
   $('pond-feed').disabled=$('pond-release').disabled=!fish;
   $('pond-adopt').disabled=row.fish.length>=MAX_FISH;
   $('pond-hint').textContent=row.fish.length>=MAX_FISH?'这座池塘满啦，可以再放一座鱼塘。':fish?'鱼会在水里游动，喂食时游向鱼粮。':'从五种鱼类伙伴中选一条领养，不消耗收获。';
  }
  function sync(objects,models,key){
   if(currentKey!==key){entries.forEach(e=>rootGroup.remove(e.group));entries.clear();activePond=null;activeFish=null;currentKey=key}
   const active=new Set();for(const row of objects){if(row.id!==ID)continue;active.add(row.uid);let e=entries.get(row.uid);if(!e){
    const group=new Group();rootGroup.add(group);e={group,actors:new Map(),ripples:createRipples(group),feedParticles:createFeed(group),feed:null};e.feedParticles.forEach(p=>p.visible=false);entries.set(row.uid,e)
   }
   const model=models?.get(row.uid);if(model){e.group.position.copy(model.position);e.group.rotation.copy(model.rotation)}else{e.group.position.set(row.x,row.l*1.55,row.z);e.group.rotation.y=row.r}
   const f=normalize(row),uids=new Set(f.map(i=>i.uid));if(e.feed&&!uids.has(e.feed.uid))e.feed=null;for(const [uid,a] of e.actors)if(!uids.has(uid)){e.group.remove(a.rig.root);e.actors.delete(uid)}
   for(const fish of f){let a=e.actors.get(fish.uid);if(a&&a.fish.kind!==fish.kind){e.group.remove(a.rig.root);e.actors.delete(fish.uid);a=null}if(!a){const rig=makeFish(fish.kind);e.group.add(rig.root);a={rig,fish};e.actors.set(fish.uid,a)}a.fish=fish}
   }
   for(const [uid,e] of entries)if(!active.has(uid)){rootGroup.remove(e.group);entries.delete(uid)}
   ensureSelections();renderUI()
  }
  function animate(ms){
   const t=ms*.001;
   for(const e of entries.values()){
    const progress=e.feed?clamp((ms-e.feed.start)/4800,0,1):1;
    let i=0;for(const a of e.actors.values()){
     const p=swimPose(a.fish.uid,i++,e.actors.size,t),f=e.feed&&a.fish.uid===e.feed.uid;
     if(f&&progress<1){const amount=Math.sin(Math.PI*progress)**.75,k=clamp(amount*1.18,0,1),nx=e.feed.x,nz=e.feed.z;
      const dx=nx-p.x,dz=nz-p.z;p.x+=dx*k;p.z+=dz*k;p.y+=.028*k;p.angle=Math.atan2(dx,dz)+(1-k)*Math.sin(t*4)*.5;p.wag*=1.3}
     const rig=a.rig;rig.root.position.set(p.x,p.y,p.z);rig.root.rotation.y=p.angle;rig.root.rotation.z=Math.sin(t*5+i)*.04;rig.tail.rotation.y=p.wag;rig.fins.forEach((v,j)=>v.rotation.z=Math.sin(t*7.8+j+ i)*.15)
    }
    const rippleTime=t*.55;for(let k=0;k<e.ripples.length;k++){const m=e.ripples[k],a=(rippleTime+k/3)%1;const rad=.03+a*.18;m.position.x=Math.cos(k*2.4+.8)*.35;m.position.z=Math.sin(k*2.4+.8)*.31;m.scale.set(rad,rad*.86,1);m.visible=a<.82}
    for(let k=0;k<e.feedParticles.length;k++){const m=e.feedParticles[k];m.visible=progress<1&&k/8>progress*.92;if(m.visible){m.position.x=e.feed.x+Math.cos(k*2.4)*(.03+k*.009);m.position.z=e.feed.z+Math.sin(k*2.4)*(.03+k*.009);m.position.y=.198+.007*Math.sin(t*7+k)}}
    if(e.feed&&progress>=1)e.feed=null
   }
  }
  function open(uid){
   if(uid&&list(getState().objects).some(o=>o.uid===uid))activePond=uid;
   $('pond-dialog')?.showModal();ensureSelections();renderUI()
  }
  function focusRow(row){$('pond-dialog')?.close();focus?.(row);dirty?.()}
  if(doc){
   $('pond-open').onclick=()=>open();$('pond-close').onclick=()=>$('pond-dialog').close();
   $('pond-build').onclick=()=>{$('pond-dialog').close();selectAsset(ID)};
   $('pond-build-extra').onclick=$('pond-build').onclick;
   $('pond-select').onchange=e=>{activePond=e.target.value;activeFish=null;ensureSelections();renderUI()};
   $('pond-fish-select').onchange=e=>{activeFish=e.target.value;renderUI()};
   $('pond-focus').onclick=()=>{const row=currentRow();if(row)focusRow(row)};
   $('pond-name').onchange=e=>{const f=currentFish();if(!f)return;record();f.name=e.target.value.trim().slice(0,14)||SPEC[f.kind].nick;persist();renderUI()};
   $('pond-adopt').onclick=()=>{const row=currentRow();if(!row||row.fish.length>=MAX_FISH)return;const kind=$('pond-kind').value;if(!fishKind(kind))return;record();const f=adopt(row,kind);if(f){activeFish=f.uid;persist();options.refresh?.();renderUI();notice('新伙伴 '+f.name+' 来到鱼塘啦！')}};
   $('pond-feed').onclick=()=>{const row=currentRow(),fish=currentFish();if(!row||!fish)return;if(fish.hunger>=100){notice(fish.name+' 已经吃饱啦。');$('pond-hint').textContent='已经吃饱啦，明天再喂。';return}
    record();const f=feed(row,fish.uid);if(!f)return;persist();options.refresh?.();const entry=entries.get(row.uid);
    if(entry){const h=hash(f.uid),angle=h%100/100*TAU;entry.feed={uid:f.uid,start:performance.now(),x:.23*Math.sin(angle),z:.21*Math.cos(angle)}}
    focusRow(row);notice(f.name+' 游来吃鱼粮啦 · 饱腹 +30 · 亲密度 +2');dirty?.()
   };
   $('pond-release').onclick=()=>{const row=currentRow(),fish=currentFish();if(!row||!fish)return;record();release(row,fish.uid);activeFish=null;ensureSelections();persist();options.refresh?.();renderUI();notice(fish.name+' 回到自然保护池 · 可撤销')};
  }
  return {sync,animate,open,hasActive:()=>[...entries.values()].some(e=>e.actors.size>0||e.feed),hasPonds:()=>entries.size>0,state:()=>[...entries].map(([uid,e])=>({uid,x:e.group.position.x,z:e.group.position.z,fish:[...e.actors.values()].map(a=>({uid:a.fish.uid,kind:a.fish.kind,x:a.rig.root.position.x,z:a.rig.root.position.z,angle:a.rig.root.rotation.y}))}))};
 }
 return {makePond,makeFish,swimPose,createRuntime};
}
root.SunlitPond={ID,RADIUS,INNER,MAX_FISH,SPEC,normalize,adopt,feed,release,nextDay,list,placementError,kit};
})(typeof window!=='undefined'?window:globalThis);
