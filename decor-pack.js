/* Sunlit Garden 4.0 — original modular streetscape and homewares.
 * All pieces are geometry, using the existing CC0 PBR maps for masonry and timber.
 */
window.SunlitDecorPack=function(H){
 const {THREE,group,box,sphere,ico,cyl,cone,limb,mesh,seed,C,glowMat,glassMat,add,builder}=H;
 const tx=builder.texturedBox,wood=0xaf825e,cream=0xf6efde,dark=0x586c68,leaf=0x6d9558,metal=0x566b73,glass=0x70a9bc;
 const refs=[],kits={},signCache=new Map(),detailGeos=new Map();
 const {mix,windowFrame,pane,paneMaterial,arc,archTop,polygon,ledge,panel,leafBlade,petalHead,plantFlower}=builder;
 function a(id,n,cat,icon,col,slot,fn,desc='',paint=true){add(id,n,cat,icon,col,slot,fn,desc,paint);refs.push(id)}
 function t(g,k,c,x,y,z,w,h,d,s=1){return tx(g,k,c,x,y,z,w,h,d,s)}
 function ring(g,c,x,y,z,r,th=.027,vertical=false){const key='ring:'+r+'|'+th;let ge=detailGeos.get(key);if(!ge){ge=new THREE.TorusGeometry(r,th,6,20);detailGeos.set(key,ge)}const m=mesh(g,ge,c,x,y,z);if(!vertical)m.rotation.x=Math.PI/2;return m}
 function label(g,text,sub,w,h,x,y,z,bg,fg=0xffefce){
  const key=[text,sub,bg,fg].join('|');let mat=signCache.get(key);
  if(!mat){
   const cv=document.createElement('canvas');cv.width=256;cv.height=128;
   const ctx=cv.getContext('2d');
   ctx.fillStyle='#'+mix(bg,0x344f50,.17).toString(16).padStart(6,'0');ctx.fillRect(0,0,256,128);
   ctx.fillStyle='#'+mix(bg,0xffe8bc,.2).toString(16).padStart(6,'0');ctx.fillRect(0,0,256,3);ctx.fillRect(0,4,256,1);
   ctx.strokeStyle='#'+fg.toString(16).padStart(6,'0');ctx.lineWidth=3;ctx.strokeRect(6,6,244,116);ctx.lineWidth=1;ctx.strokeRect(12,12,232,104);
   ctx.fillStyle=ctx.strokeStyle;ctx.font='bold 42px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,sub?46:64,218);
   if(sub){ctx.fillRect(45,77,166,1);ctx.font='bold 22px sans-serif';ctx.fillText(sub,128,94,218)}
   for(let xx of [20,232])for(let yy of [20,105])ctx.fillRect(xx,yy,3,3);
   let tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;
   mat=new THREE.MeshStandardMaterial({color:0xffffff,map:tex,roughness:.72});signCache.set(key,mat);
  }
  box(g,mat,x,y,z,w,h,.015);
 }
 function upright(g,c,x,z,h=.78){box(g,c,x,h/2,z,.045,h,.045)}
 function flower(g,c,x,y,z,scale=1){
  return plantFlower(g,c,x,y,z,.057*scale,.16*scale,x*11+z*6);
 }
 function pot(g,c,x=0,z=0,scale=1,variant=0){
  let p=group();g.add(p);p.position.set(x,0,z);p.scale.setScalar(scale);
  let geom=detailGeos.get('terracottaPot');
  if(!geom){
   // A tapered planter lip, foot and inner wall. Opening is visibly recessed.
   const profile=[[0,.016],[.095,.016],[.102,.031],[.112,.045],[.138,.194],[.151,.196],[.153,.219],[.144,.237],[.123,.233],[.123,.201],[.102,.058],[0,.058]].map(v=>new THREE.Vector2(...v));
   geom=new THREE.LatheGeometry(profile,12);detailGeos.set('terracottaPot',geom);
  }
  mesh(p,geom,c,0,0,0);ring(p,mix(c,0xf8dcb0,.25),0,.208,0,.146,.008);
  ring(p,mix(c,0x7f644e,.22),0,.038,0,.103,.006);
  cyl(p,0x65543e,0,.203,0,.12,.022);
  const r=seed(ital(variant+19));
  for(let i=0;i<7;i++){
   let xx=(r()-.5)*.18,zz=(r()-.5)*.18,h=.28+r()*.20,len=.065+r()*.04;
   if(variant!==3)plantFlower(p,variant===1?0xd89eb8:variant===2?0x9892cc:0xf7dca1,xx,h,zz,.039+(i%3)*.004,h-.214,i*2.39);
   else{
    limb(p,leaf,[xx,.218,zz],[xx,h,zz],.009);
    leafBlade(p,i%2?0x88ab65:0x557e56,xx,h-.04,zz,len,i*2.4,.37,1.25);
    leafBlade(p,0x9eae6b,xx,h-.1,zz,len,i*2.4+2.6,.21,1.16);
   }
  }
  return p;
 }
 function ital(x){return x*173+19}
 function booth(g,c,kind){
  const can=kind==='phone'?0xd8998b:kind==='ticket'?0x8dbac7:c;
  for(let x of [-.31,.31])for(let z of [-.28,.28])box(g,can,x,.66,z,.055,1.32,.055);
  box(g,can,0,1.35,0,.72,.11,.67);box(g,cream,0,1.27,.31,.62,.15,.028);label(g,kind==='phone'?'CALL':kind==='ticket'?'TICKET':'POST','OPEN',.57,.13,0,1.27,.335,can);
  box(g,glassMat,0,.80,-.28,.58,.85,.022);box(g,glassMat,-.31,.79,0,.018,.86,.55);box(g,glassMat,.31,.79,0,.018,.86,.55);
  box(g,can,0,.24,-.27,.58,.42,.035);box(g,metal,0,.065,0,.65,.13,.60);
  if(kind==='phone'){box(g,0x465a62,0,.78,-.20,.21,.33,.12);box(g,0xf0ddbf,0,.85,-.124,.14,.12,.015);limb(g,0x2f4047,[-.13,.88,-.13],[-.10,.65,-.12],.025)}
  else {box(g,wood,0,.7,0,.59,.065,.47);box(g,cream,0,.86,-.10,.25,.19,.03)}
 }
 // Architectural components: alternative wall silhouettes, genuine openings, supports, floors.
 const wallStyles=[
 ['dBrickTrim','雕花砖墙','brick',0xf1d6ba,'cornice'],['dCreamStone','米黄石墙','stone',0xffeacb,'cornice'],['dOchreWall','暖黄灰泥墙','plaster',0xf3c873,'plain'],['dSageWall','苔绿灰泥墙','plaster',0xb8cb9d,'cornice'],['dWhiteWood','白漆木墙','wood',0xfff2dc,'timber'],['dDarkWood','深木梁墙','wood',0xa7866c,'timber']];
 for(let [id,n,k,c,style] of wallStyles)a(id,n,'build','brick',c,'wall',(g,tint)=>builder.wall(g,k,tint,'none',style),'独立一格墙段');
 a('dHalfWall','石矮墙','build','brick',0xdcc9ac,'wall',(g,c)=>{t(g,'stone',c,0,.32,.5,1,.64,.14);t(g,'stone',0xf0e1bf,0,.66,.5,1.05,.07,.22)},'院墙或屋顶护墙');
 a('dStoneColumn','石雕柱','build','pillar',0xe3d1b4,'decor',(g,c)=>{t(g,'stone',c,0,.13,0,.33,.26,.33);cyl(g,c,0,.80,0,.10,1.16);for(let i=0;i<8;i++){let u=i*Math.PI/4;cyl(g,0xc6b39a,Math.cos(u)*.08,.8,Math.sin(u)*.08,.018,1.11)}for(let y of [1.37,1.47])t(g,'stone',c,0,y,0,.29,.10,.29)});
 a('dOpenArcade','石拱回廊','build','door',0xe7d2ae,'wall',(g,c)=>{for(let x of [-.43,.43])t(g,'stone',c,x,.64,.5,.14,1.28,.16);for(let i=0;i<15;i++){let u=Math.PI*i/14,m=box(g,c,Math.cos(u)*.39,1.01+Math.sin(u)*.39,.5,.105,.15,.20);m.rotation.z=u-Math.PI/2}t(g,'stone',c,0,1.49,.5,1,.12,.16)},'可连成真正走廊');
 a('dLattice','通风格栅墙','build','fence',0xae8b69,'wall',(g,c)=>{for(let x of [-.46,.46])t(g,'wood',c,x,.80,.5,.08,1.45,.12);for(let y of [.14,1.49])t(g,'wood',c,0,y,.5,1,.06,.12);for(let i=0;i<6;i++){box(g,c,-.39+i*.155,.81,.5,.035,1.28,.04);box(g,c,0,.25+i*.22,.52,.88,.035,.035)}},'透空格栅，适合露台');
 function opening(g,c,type){
  const z=.5,y0=.1,h=1.55;
  let w=type==='round'?.48:type==='tiny'?.35:.7,lo=type==='tiny'?.93:.48,hi=type==='tiny'?1.32:1.31;
  if(type==='french'){lo=.1;hi=1.39;w=.75}
  if(type==='round'){lo=.73;hi=1.21}
  let y=(hi+lo)/2;
  // Every variety uses a real, shaped opening. No hidden full wall behind the
  // apparent window; inside views and click-through stay consistent.
  for(let x of [-(1+w)/4,(1+w)/4])panel(g,'plaster',c,x,.825,(1-w)/2,1.45);
  if(type==='round'){
   archTop(g,'plaster',c,w,hi,h,z,.24);
   const rx=w/2,p=[[-rx,y0],[rx,y0]];
   for(let i=0;i<=16;i++){let a=Math.PI*i/16;p.push([rx*Math.cos(a),y-rx*Math.sin(a)])}
   polygon(g,p,z,.12,builder.material('plaster',c),.8);
   const m=cyl(g,paneMaterial(true),0,y,z-.02,.213,.021);m.rotation.x=Math.PI/2;m.castShadow=false;
   arc(g,0x758b8a,0,y,.195,.195,.043,z+.025,.084,0,Math.PI,16);
   arc(g,0x758b8a,0,y,.195,.195,.043,z+.025,.084,Math.PI,Math.PI*2,16);
   for(let i=0;i<2;i++)arc(g,cream,0,y,.226,.226,.033,z+.072,.044,Math.PI*i,Math.PI*(i+1),16);
   for(let xx of [-.12,.12])box(g,cream,xx,y,z+.08,.020,.31,.032);
   box(g,cream,0,y,z+.08,.42,.023,.034);
   ledge(g,0,lo-.03,z+.018,w+.105,.17,0xede0c4);
   return;
  }
  if(type==='arch'){
   const rise=.215,cy=hi-rise;
   archTop(g,'plaster',c,w,hi,h,z,rise);
   panel(g,'plaster',c,0,(lo+y0)/2,w,lo-y0);
   pane(g,0,(cy+lo)/2,z-.017,w-.056,cy-lo-.04,true);
   const p=[[-w/2+.035,cy],[w/2-.035,cy]];
   for(let i=0;i<=14;i++){let a=Math.PI*i/14;p.push([(w/2-.035)*Math.cos(a),cy+(rise-.021)*Math.sin(a)])}
   const geoPane=polygon(g,p,z-.017,.021,paneMaterial(true),1);geoPane.castShadow=false;
   const stone=0xf2e1c5,shadow=0x84948b;
   arc(g,shadow,0,cy,w/2-.035,rise-.025,.036,z+.018,.083);
   arc(g,stone,0,cy,w/2+.005,rise+.005,.045,z+.062,.069);
   for(let x of [-w/2+.024,w/2-.024]){box(g,shadow,x,(cy+lo)/2,z+.022,.053,cy-lo,.091);box(g,stone,x,(cy+lo)/2,z+.072,.039,cy-lo,.035)}
   for(let x of [-.17,0,.17]){
    const top=cy+Math.sqrt(1-(x/(w/2))**2)*(rise-.03);
    box(g,stone,x,(lo+top)/2,z+.054,.022,top-lo-.015,.033);
   }
   box(g,stone,0,cy,z+.06,w-.06,.026,.035);box(g,stone,0,lo+.024,z+.064,w,.046,.047);
   ledge(g,0,lo-.025,z+.025,w+.15,.231,0xeadbc2);
   for(let i=1;i<8;i++){let u=Math.PI*i/8;let m=box(g,0xc2ae93,Math.cos(u)*(w/2+.028),cy+Math.sin(u)*(rise+.028),z+.103,.008,.053,.01);m.rotation.z=u-Math.PI/2}
   return;
  }
  panel(g,'plaster',c,0,(hi+h)/2,w,h-hi);if(lo>y0)panel(g,'plaster',c,0,(lo+y0)/2,w,lo-y0);
  if(type==='bay'){
    // Front projection, two return panes and a short bevel roof. Width is
    // contained within the wall tile; neighbouring edge modules still snap.
    windowFrame(g,w+.02,lo+.012,hi-.03,cream,z+.245,3,2,true,0xe7d8bc);
    for(let x of [-w/2+.024,w/2-.024]){
      const paneSide=pane(g,x,y,z+.11,.21,hi-lo-.10,true);paneSide.rotation.y=Math.PI/2;
      // an additional return frame bonds the glass back to masonry
      box(g,0xbbc0a8,x,y,z+.12,.036,.027,.26);
      box(g,cream,x,lo+.027,z+.12,.046,.051,.26);box(g,cream,x,hi-.043,z+.12,.046,.051,.26);
      box(g,cream,x,y,z+.244,.046,hi-lo,.045);
    }
    let m=t(g,'stone',0xd7c5ac,0,lo-.06,z+.12,w+.11,.092,.35);m.castShadow=true;
    m=t(g,'roof',0x78928d,0,hi+.036,z+.12,w+.13,.055,.35);m.rotation.x=-.16;
  }else{
    let color=type==='tiny'?0x7494a3:type==='french'?0x89a69d:cream;
    windowFrame(g,w,lo,hi,color,z,type==='tiny'?1:2,type==='tiny'?1:type==='french'?3:2,type==='tiny',0xefdfc6);
    if(type==='french')for(let x of [-.045,.045]){
      box(g,0xb09564,x,y-.11,z+.10,.026,.08,.014);
      limb(g,0xf0c77f,[x,y-.15,z+.13],[x,y-.07,z+.13],.012);
      box(g,color,x<0?-.20:.20,lo+.105,z+.043,.24,.13,.029);
    }
  }
 }
 for(const [id,n,kind,c] of [['dRoundWindow','圆形舷窗','round',0xf5e1c6],['dArchWindow','拱形高窗','arch',0xf2d9b8],['dTinyWindow','阁楼小窗','tiny',0xf5e6cc],['dBayWindow','凸出飘窗','bay',0xe7d9ac],['dFrenchDoor','双开落地门','french',0xf3dfbc]])a(id,n,'doors',kind==='french'?'door':'window',c,'wall',(g,tint)=>opening(g,tint,kind),'真实窗口与框线');
 a('dShopEntrance','商铺双玻璃门','doors','door',0xe8d2b5,'wall',(g,c)=>opening(g,c,'french'),'双开落地玻璃');
 a('dMetalShutter','卷帘门墙','doors','door',0xb9c1bd,'wall',(g,c)=>{builder.wall(g,'plaster',0xe1cfb1,'shop','shop');box(g,c,0,.79,.59,.78,1.19,.04);for(let i=0;i<17;i++)box(g,0x83959a,0,.24+i*.065,.616,.78,.012,.015);box(g,metal,0,1.43,.60,.90,.12,.16)},'闭店卷闸');
 // Brighter, deeper blue glazing and green door modules for dense reference-style facades.
 function blueOpening(g,c,kind){
   const z=.5,w=kind==='large'?.86:kind==='little'?.34:.69,
    lo=kind==='green'?.10:kind==='little'?.94:kind==='large'?.22:.46,hi=kind==='little'?1.31:1.39,y=(lo+hi)/2,h=hi-lo;
   for(let x of [-(1+w)/4,(1+w)/4])panel(g,'brick',c,x,.825,(1-w)/2,1.45);
   panel(g,'brick',c,0,(hi+1.55)/2,w,1.55-hi);if(lo>.10)panel(g,'brick',c,0,(lo+.10)/2,w,lo-.10);
   const frame=0xe8e9d9;
   if(kind==='green'){
    const green=0x547d65,highlight=0x82af86,darkEdge=0x385b52;
    for(let x of [-w/2+.027,w/2-.027])t(g,'wood',darkEdge,x,y,z,.069,h,.13,1.3);
    t(g,'wood',green,0,y,z-.022,w-.10,h-.059,.059,1.2);
    t(g,'wood',highlight,0,hi-.027,z+.057,w,.055,.076);
    // upper glass panes, proper recessed lower joinery, brass hardware
    const gh=.37,gy=hi-.27;
    box(g,darkEdge,0,gy,z+.018,w-.15,gh+.04,.018);
    pane(g,0,gy,z+.037,w-.185,gh-.015,true);
    for(let x of [-.245,0,.245])box(g,highlight,x,gy,z+.064,.026,gh+.025,.044);
    for(let yy of [gy-gh/2,gy,gy+gh/2])box(g,highlight,0,yy,z+.064,w-.14,.027,.039);
    for(let yy of [lo+.27,lo+.59])for(let x of [-.14,.14]){
      box(g,darkEdge,x,yy,z+.021,.24,.23,.016);
      t(g,'wood',highlight,x,yy,z+.034,.211,.20,.014,1.4);
      t(g,'wood',green,x,yy,z+.045,.178,.165,.013,1.4);
    }
    for(let yy of [lo+.06,lo+.43,lo+.76])box(g,highlight,0,yy,z+.044,w-.107,.037,.028);
    box(g,0x917955,w*.28,y-.10,z+.062,.045,.09,.025);
    sphere(g,0xf1d08a,w*.28,y-.10,z+.088,.024);
    ledge(g,0,lo-.025,z+.02,w+.16,.28,0xf2e3c5);
   }else {
    const cols=kind==='large'?4:kind==='little'?2:2,rows=kind==='large'?3:kind==='little'?1:3;
    windowFrame(g,w,lo,hi,frame,z,cols,rows,true,0xf3e5cc);
    // Dark blue inner stiles provide contrast against pastel surround.
    for(let xx of [-w/2+.048,w/2-.048])box(g,0x466e86,xx,y,z+.001,.016,h-.083,.035);
   }
 }
 for(let [id,n,k,c] of [['dDeepBlueWindow','深蓝格栅窗','blue',0xffe3c6],['dLargeBlueWindow','宽大深蓝落地窗','large',0xffe3c6],['dTinyBlueWindow','深蓝方小窗','little',0xffe5cd],['dGreenDoor','墨绿木门','green',0xffe4c8]])a(id,n,'doors',k==='green'?'door':'window',c,'wall',(g,tint)=>blueOpening(g,tint,k),'参考街景的深蓝玻璃 / 绿门配色');
 a('dTallSteps','高台长石梯','floors','stairs',0xf3dfc3,'decor',(g,c)=>{for(let i=0;i<6;i++)t(g,'stone',c,0,.05*(i+1),.43-i*.155,.96,.10*(i+1),.17,1);for(let x of [-.49,.49]){for(let i=0;i<6;i++)box(g,0xdac8ab,x,.05+i*.055,.43-i*.155,.065,.10+i*.11,.17)}},'连接高石台基与地面');
 a('dCliff','苔藓岩石平台','nature','stone',0x8aa269,'decor',(g,c)=>{const r=seed(551);for(let n=0;n<6;n++){let x=(r()-.5)*.71,z=(r()-.5)*.65;ico(g,0x96958a,x,.33+r()*.06,z,.29+r()*.15,.30+r()*.13,.29+r()*.18);ico(g,c,x,.61+r()*.05,z,.26+r()*.13,.075,.26+r()*.13)}},'可布置山坡堆石');
 const floors=[
 ['dChecker','棋盘花砖',0xd5b8a3,'checker'],['dHerringbone','人字木地板',0xd1aa86,'planks'],['dBrickFloor','红砖铺地',0xda997c,'brick'],['dGravel','碎石步道',0xc8c5af,'gravel'],['dMarble','浅色方砖',0xe8dec5,'marble'],['dDeck','木质露台',0xcba47a,'deck'],['dRetaining','高石台基',0xcfbfa4,'raised']];
 for(let [id,n,c,type] of floors)a(id,n,'floors','floor',c,'floor',(g,tint)=>{
  if(type==='raised'){t(g,'stone',tint,0,.32,0,1,.64,1);t(g,'stone',0xf1dcc1,0,.66,0,1.02,.07,1.02);return}
  let k=type==='deck'||type==='planks'?'wood':type==='brick'?'brick':'stone';t(g,k,tint,0,.05,0,1,.10,1,1.4);
  if(type==='checker')for(let ix=0;ix<4;ix++)for(let iz=0;iz<4;iz++)box(g,(ix+iz)%2?tint:0xebe1c5,-.375+ix*.25,.105,-.375+iz*.25,.241,.012,.241);
  if(type==='planks')for(let ix=0;ix<6;ix++)for(let iz=0;iz<2;iz++){let m=t(g,'wood',tint,-.4+ix*.16,.105,-.25+iz*.5,.14,.014,.47);m.rotation.y=(ix+iz)%2?.6:-.6}
  if(type==='gravel'){let r=seed(123);for(let i=0;i<35;i++)ico(g,i%3?tint:0xa9ac9d,(r()-.5)*.94,.11,(r()-.5)*.94,.04+r()*.055,.028,.04+r()*.045)}
  if(type==='marble')for(let x of [-.25,.25])for(let z of [-.25,.25]){box(g,0xf0e9d4,x,.108,z,.48,.014,.48);let m=box(g,0xbab9a9,x,.117,z,.014,.007,.35);m.rotation.y=.6}
  if(type==='deck')for(let x of [-.4,-.2,0,.2,.4])box(g,0x8d7155,x,.105,0,.012,.008,.96);
 });
 function roof(g,c,style){
  const y=1.58;
  if(style==='terrace'){
   t(g,'stone',c,0,y,0,1.03,.13,1.03);
   for(let x of [-.46,.46]){
    t(g,'plaster',mix(c,0xfff0d0,.35),x,y+.17,0,.075,.28,1.02);
    t(g,'stone',0xefe5d1,x,y+.32,0,.13,.055,1.03);
    box(g,0xd6c3a4,x,y+.289,0,.115,.019,1.02);
   }
   return;
  }
  if(style==='glass'){
   for(let x of [-.46,.46])t(g,'wood',wood,x,y-.035,0,.074,.07,1.06);
   for(let z of [-.47,.47])t(g,'wood',wood,0,y-.035,z,1.06,.07,.06);
   let roofGlass=signCache.get('roof-glass');
   if(!roofGlass){roofGlass=paneMaterial(false).clone();roofGlass.userData={architectural:true,windowLight:false};signCache.set('roof-glass',roofGlass)}
   const m=box(g,roofGlass,0,y+.065,0,1.04,.026,1.04);m.castShadow=false;
   for(let x of [-.48,-.16,.16,.48])box(g,dark,x,y+.084,0,.032,.055,1.06);
   for(let z of [-.49,-.16,.16,.49])box(g,dark,0,y+.086,z,1.05,.050,.037);
   return;
  }
  const q=group();g.add(q);q.position.set(0,y+.145,0);q.rotation.x=style==='lean'?.32:0;
  t(q,'roof',mix(c,0x596b65,.12),0,0,0,1.10,.06,1.05,1.4);
  let geom=detailGeos.get('corrugatedRoof');
  if(!geom){
    const pp=[],ix=[];for(let i=0;i<=84;i++){
     const x=-.54+1.08*i/84,h=.036+.023*(1+Math.cos(i*Math.PI/4.2))*.5;
     pp.push(x,h,-.523,x,h,.523);if(i<84){let j=i*2;ix.push(j,j+1,j+2,j+1,j+3,j+2)}
    }
    geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));geom.setIndex(ix);geom.computeVertexNormals();detailGeos.set('corrugatedRoof',geom);
  }
  mesh(q,geom,c,0,0,0);
  for(let z of [-.52,.52]){t(q,'wood',wood,0,-.035,z,1.09,.06,.055);box(q,mix(c,0xffe8ca,.20),0,.038,z,1.10,.019,.022)}
  for(let x of [-.54,.54])box(q,mix(c,0x566762,.21),x,.016,0,.035,.064,1.06);
 }
 for(const [id,n,c,k] of [['dMetalRoof','波纹铁皮顶',0x91a9aa,'metal'],['dPorchRoof','斜阳棚屋顶',0xc9a07f,'lean'],['dGlassRoof','玻璃花房顶',0xaad4d4,'glass'],['dRoofTerrace','露台护栏顶',0xe3d4b5,'terrace']])a(id,n,'roof','roof',c,'roof',(g,tint)=>roof(g,tint,k));
 a('dTallChimney','高砖烟囱','roof','pillar',0xc89475,'roofDecor',(g,c)=>{t(g,'brick',c,0,2.12,0,.27,1.12,.28);t(g,'stone',cream,0,2.69,0,.38,.07,.39);box(g,0x554e48,0,2.733,0,.20,.012,.21)});
 a('dRoofVent','屋顶通风帽','roof','pillar',0x9caea9,'roofDecor',(g,c)=>{cyl(g,c,0,1.88,0,.13,.52);for(let y of [1.91,1.99,2.06])ring(g,metal,0,y,0,.14,.02);cone(g,c,0,2.20,0,.20,.16)});
 a('dSolar','屋顶太阳能板','roof','window',0x597c9a,'roofDecor',(g,c)=>{let q=group();g.add(q);q.position.y=1.72;q.rotation.x=-.27;box(q,metal,0,0,0,.79,.04,.65);for(let i=0;i<5;i++)for(let j=0;j<4;j++)box(q,c,-.30+i*.15,.028,-.24+j*.16,.139,.018,.146);for(let x of [-.32,.32])box(g,metal,x,1.59,0,.045,.17,.42)});
 // Raised inner roof pieces join two outer slopes into a single four-cell-wide gable.
 for(let [id,n,side] of [['dHighSlateL','青瓦高左坡',1],['dHighSlateR','青瓦高右坡',-1]]){
  a(id,n,'roof','roof',0x7895a8,'roof',(g,c)=>{let sub=group();sub.position.y=.47;g.add(sub);builder.roofSlope(sub,c,side,'slate')},'和普通青瓦坡连接，拼四格宽屋顶');
 }
 for(const [id,n,side] of [['dHighGableL','加高左山墙',1],['dHighGableR','加高右山墙',-1]]){
  a(id,n,'roof','roof',0xf5dfbd,'roofEdge',(g,c)=>{const sh=new THREE.Shape();sh.moveTo(-.5,0);sh.lineTo(.5,0);sh.lineTo(.5,.47+(side===1?.47:0));sh.lineTo(-.5,.47+(side===-1?.47:0));sh.closePath();let ge=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false});ge.translate(0,1.55,.44);let m=mesh(g,ge,builder.material('plaster',c),0,0,0);m.userData.ownGeometry=true;for(let y of [1.63,1.79,1.95])box(g,0xd6c3a1,0,y,.57,.96,.014,.016)},'填充宽跨屋顶的内侧山墙');
 }
 a('dDormer','青瓦老虎窗','roof','window',0x7b9c9c,'roofDecor',(g,c)=>{
  let q=group();q.position.set(0,1.88,.26);g.add(q);
  t(q,'plaster',0xf3dfbd,0,.25,0,.53,.50,.39);
  box(q,0x597e94,0,.26,.208,.32,.28,.035);
  for(let x of [-.16,0,.16])box(q,0xe5dfca,x,.26,.236,.025,.29,.034);
  for(let y of [.12,.26,.40])box(q,0xe5dfca,0,y,.236,.34,.025,.036);
  t(q,'stone',cream,0,.10,.23,.42,.047,.12);
  for(let side of [-1,1]){let m=t(q,'roof',c,side*.155,.59,0,.36,.075,.52);m.rotation.z=-side*.49;}
  box(q,c,0,.68,0,.092,.048,.55)
 },'独立屋顶窗，可放到宽跨青瓦顶');
 // Façade ornamentation. A different silhouette for each item, independently stackable.
 function facade(g,c,k){const z=.57;
  if(k==='balustrade'){t(g,'stone',cream,0,.17,.75,.97,.12,.51);for(let x=-.42;x<=.43;x+=.14){cyl(g,c,x,.41,.98,.033,.40);sphere(g,c,x,.42,.98,.055,.11,.055)}for(let y of [.23,.64])t(g,'stone',c,0,y,.98,1,.06,.08);for(let x of [-.46,.46])box(g,c,x,.41,.75,.06,.43,.46)}
  if(k==='verticalSign'){box(g,metal,.56,1.15,z,.055,.69,.25);box(g,c,.67,.94,.67,.25,.92,.10);label(g,'INN','◆',.205,.87,.67,.94,.731,c);for(let y of [.54,1.35])limb(g,metal,[.42,y,z],[.68,y,.67],.022)}
  if(k==='hangingSign'){limb(g,metal,[0,1.38,z],[0,1.38,.87],.028);for(let x of [-.24,.24])limb(g,metal,[x,1.38,.86],[x,1.11,.86],.013);box(g,c,0,1.02,.86,.58,.24,.065);label(g,'CAFE','EST. 24',.54,.20,0,1.02,.899,c)}
  if(k==='canopy'){box(g,mix(c,0x567b76,.47),0,1.48,.66,1.01,.24,.24);for(let y of [1.40,1.48,1.56])box(g,y===1.48?0xe9ad72:0xebdfbf,0,y,.80,1.01,.035,.022);box(g,glowMat(0xffe0a4,.8),0,1.34,.71,1,.025,.15)}
  if(k==='logo'){box(g,0xf1e9d7,0,1.57,.84,.99,.30,.10);label(g,'SUNLIT','FRESH MART',.94,.26,0,1.57,.898,mix(c,0x466f71,.55))}
  if(k==='shopLight'){box(g,glowMat(0xffdb9a,.55),0,.80,.34,.80,1.10,.017);for(let y of [.42,.68,.94]){box(g,0xcda06c,0,y,.36,.80,.026,.025);for(let i=0;i<7;i++){box(g,[0xd59563,0x82aa9b,0xe8d09c][i%3],-.33+i*.108,y+.075,.371,.080,.12,.018)}}}
  if(k==='longSign'){box(g,cream,0,1.34,.64,1.00,.25,.09);label(g,'FRESH','GROCERY',.96,.21,0,1.34,.696,c)}
  if(k==='neonSign'){box(g,metal,0,1.41,.63,.72,.20,.08);box(g,glowMat(c,.9),0,1.41,.68,.65,.14,.025);label(g,'OPEN','',.61,.13,0,1.41,.700,0x4a5d73)}
  if(k==='bunting'){let n=8;for(let i=0;i<n;i++){let x=-.47+i*.134,y=1.42-.12*Math.sin(Math.PI*i/(n-1));if(i<n-1)limb(g,0x8b7558,[x,y,.64],[x+.13,1.42-.12*Math.sin(Math.PI*(i+1)/(n-1)),.64],.007);let m=cone(g,i%3?c:0xeacb79,x,y-.045,.65,.055,.12);m.rotation.z=Math.PI}}
  if(k==='laundry'){limb(g,0x6b6157,[-.49,1.35,.72],[.49,1.29,.72],.012);for(let i=0;i<5;i++){let x=-.39+i*.18;box(g,[0xedc5ba,0xe8e3c7,c,0x84abbc,0xe4c28b][i],x,1.22-i*.011,.73,.13,.23+(i%2)*.08,.022);box(g,wood,x,1.35-i*.011,.744,.018,.055,.018)}}
  if(k==='plainAwning'){for(let i=0;i<7;i++){let m=box(g,c,-.43+i*.143,1.32,.78,.142,.04,.55);m.rotation.x=-.21}box(g,c,0,1.23,1.06,1,.12,.035);for(let x of [-.43,.43])limb(g,metal,[x,1.43,.55],[x,1.25,1.06],.025)}
  if(k==='pipe'){cyl(g,c,-.39,.80,.60,.033,1.38);for(let y of [.23,.81,1.39])ring(g,metal,-.39,y,.60,.048,.009);limb(g,c,[-.39,1.49,.60],[-.30,1.49,.68],.033);limb(g,c,[-.39,.10,.60],[-.24,.07,.69],.033)}
  if(k==='meter'){box(g,c,-.3,.64,.60,.23,.33,.15);box(g,0xc6d1c6,-.3,.72,.687,.17,.12,.02);for(let i=0;i<3;i++)box(g,metal,-.36+i*.06,.72,.704,.016,.07,.012);limb(g,metal,[-.3,.48,.60],[-.3,.08,.6],.02)}
  if(k==='dualAC'){for(let y of [.76,1.17]){box(g,c,.0,y,.67,.55,.33,.26);ring(g,metal,-.08,y,.82,.11,.024,true);for(let i=0;i<7;i++)box(g,metal,-.08,y-.09+i*.03,.84,.20,.009,.015);for(let i=0;i<5;i++)box(g,0x879b9b,.17,y-.084+i*.037,.84,.10,.012,.014)}}
  if(k==='houseNumber'){box(g,cream,.34,1.09,z,.17,.19,.04);label(g,'12','',.135,.147,.34,1.09,z+.023,0x385c6d)}
  if(k==='wallMail'){t(g,'wood',c,.30,.66,z+.09,.24,.26,.18);box(g,metal,.30,.71,z+.195,.18,.024,.016);box(g,cream,.30,.61,z+.20,.10,.048,.012)}
  if(k==='flowerCascade'){
    const r=seed(924);for(let i=0;i<10;i++){let x=-.38+i*.082,y=1.36-(i%3)*.07;
     limb(g,leaf,[x,1.43,z],[x+(i%2?-.036:.04),y-.46,z+.04],.008).castShadow=false;
     for(let j=0;j<5;j++){
      let yy=y-j*.083,xx=x+(j%2?-.025:.026),m=leafBlade(g,j%2?0x628e55:0x90a863,xx,yy,z+.070,.09,j%2?0:Math.PI,.20,1.40);m.rotation.x=Math.PI*.47;
      if((i+j)%4!==0){let head=petalHead(g,mix(c,0xf0deea,r()*.25),xx,yy-.018,z+.116,.025+r()*.012,5,'rose');head.rotation.x=Math.PI*.43}
     }
    }
  }
  if(k==='satellite'){cyl(g,metal,.25,1.38,.7,.03,.29);let dish=sphere(g,c,.25,1.55,.72,.22,.19,.06);dish.rotation.x=.4;limb(g,metal,[.25,1.55,.72],[.25,1.54,1.0],.018);sphere(g,metal,.25,1.54,1,.031)}
  if(k==='streetFlag'){limb(g,metal,[.34,1.48,z],[.63,1.35,.74],.021);for(let j=0;j<3;j++)box(g,j===1?cream:c,.61+j*.028,1.20-j*.035,.74,.028,.27,.16)}
 }
 const faces=[['dStoneBalcony','石雕栏杆阳台','fence',0xe7d7b9,'balustrade'],['dInnSign','旅馆竖招牌','house',0xc67857,'verticalSign'],['dCafeSign','咖啡悬挂牌','house',0x668975,'hangingSign'],['dMarketSign','鲜食商铺横牌','house',0x518b89,'longSign'],['dMarketCanopy','条纹店面檐牌','house',0x5a8c88,'canopy'],['dMarketLogo','原创鲜食标牌','house',0x5d938a,'logo'],['dShopGlow','暖光橱窗陈列','window',0xffd6a0,'shopLight'],['dNeon','发光营业牌','lamp',0x70b4c9,'neonSign'],['dBunting','节日三角彩旗','fence',0xde9e80,'bunting'],['dLaundry','晾衣绳','fence',0xe4b0c0,'laundry'],['dPlainAwning','素色遮棚','umbrella',0xe8a66c,'plainAwning'],['dDrainpipe','外墙雨水管','pillar',0x8b9c9b,'pipe'],['dPowerMeter','墙上电表','crate',0xbac1b3,'meter'],['dDoubleAC','双层空调外机','crate',0xe4dbc1,'dualAC'],['dHouseNo','蓝色门牌号','mail',0x8eb3b5,'houseNumber'],['dWallMail','壁挂小信箱','mail',0xc88d69,'wallMail'],['dWisteria','垂吊花藤','flower',0xc8a0d0,'flowerCascade'],['dSatellite','卫星天线','pillar',0xd6d1bd,'satellite'],['dFlag','墙边小旗帜','fence',0xc17d65,'streetFlag']];
 for(let [id,n,i,c,k] of faces)a(id,n,'details',i,c,'facade',(g,tint)=>facade(g,tint,k),'可贴在墙段上，独立拆除');
 // Furniture objects, with small hardware and layered textiles.
 function furniture(g,c,k){
  if(k==='bed'){for(let x of [-.36,.36])for(let z of [-.38,.38])box(g,wood,x,.14,z,.065,.28,.065);t(g,'wood',wood,0,.23,0,.82,.17,.98);box(g,cream,0,.36,0,.78,.12,.94);box(g,c,0,.43,-.10,.76,.07,.71);for(let x of [-.19,.19])sphere(g,0xf8ecd5,x,.44,.34,.17,.06,.13);t(g,'wood',wood,0,.47,.45,.85,.48,.07)}
  if(k==='sofa'){for(let x of [-.38,.38])for(let z of [-.26,.26])box(g,wood,x,.10,z,.055,.20,.055);box(g,c,0,.25,0,.95,.24,.61);box(g,c,0,.51,-.26,.95,.40,.15);for(let x of [-.4,.4])box(g,c,x,.40,0,.13,.30,.62);for(let x of [-.2,.2]){box(g,0xe6d5ab,x,.39,.04,.35,.10,.40);let p=box(g,c,x,.53,-.20,.20,.22,.10);p.rotation.x=-.22}}
  if(['desk','counter','table','round','picnic'].includes(k)){
   let h=k==='counter'?.87:k==='desk'?.66:.58;
   if(k==='round'){cyl(g,metal,0,h/2,0,.046,h);cyl(g,metal,0,.05,0,.24,.075);cyl(g,c,0,h,0,.39,.07);ring(g,cream,0,h+.02,0,.39,.02)}
   else {for(let x of [-.34,.34])for(let z of [-.26,.26])box(g,wood,x,h/2,z,.065,h,.065);t(g,'wood',c,0,h,0,.84,.075,.63);if(k==='desk'){box(g,c,.23,.43,-.06,.30,.38,.46);for(let y of [.34,.50]){box(g,wood,.23,y,.19,.27,.12,.02);sphere(g,0xd9c889,.23,y,.21,.018)}}if(k==='counter'){box(g,c,0,.45,0,.84,.77,.52);for(let x of [-.25,.25])box(g,wood,x,.45,.28,.34,.48,.026)}if(k==='picnic'){for(let z of [-.40,.40]){t(g,'wood',c,0,.29,z,.84,.055,.18);for(let x of [-.31,.31])limb(g,wood,[x,.12,z],[x,h-.12,0],.035)}}}
  }
  if(k==='chair'||k==='rocker'||k==='stool'){for(let x of [-.17,.17])for(let z of [-.15,.15])box(g,wood,x,.18,z,.045,.36,.045);t(g,'wood',c,0,.37,0,.42,.07,.39);if(k!=='stool'){for(let x of [-.17,.17])box(g,wood,x,.60,-.16,.045,.48,.04);for(let j=0;j<3;j++)box(g,c,0,.48+j*.11,-.16,.37,.06,.04)}if(k==='rocker')for(let x of [-.19,.19]){let m=ring(g,wood,x,.055,0,.35,.025,true);m.rotation.y=Math.PI/2}}
  if(k==='bookcase'||k==='dresser'||k==='wardrobe'){
   let h=k==='dresser'?.72:1.31;t(g,'wood',c,0,h/2,-.13,.78,h,.36);
   if(k==='bookcase'){for(let y of [.12,.43,.75,1.08]){box(g,wood,0,y,.09,.78,.046,.33);for(let i=0;i<8;i++)box(g,[0xc9816c,0x789c93,0xe2c482,0x90a7c0][i%4],-.30+i*.083,y+.12,.12,.066,.18+(i%3)*.025,.18)}}
   else if(k==='dresser'){for(let i=0;i<3;i++){box(g,c,0,.18+i*.19,.07,.72,.16,.06);sphere(g,0xe1c27e,0,.18+i*.19,.12,.025)}}
   else for(let x of [-.19,.19]){t(g,'wood',c,x,.67,.08,.35,1.16,.045);box(g,wood,x,.67,.114,.27,.95,.016);sphere(g,cream,x*.29,.67,.14,.025)}
  }
  if(k==='kitchen'){box(g,c,0,.45,0,.96,.85,.55);t(g,'stone',0xe8ddc8,0,.88,0,1.0,.08,.59);box(g,metal,-.25,.928,0,.31,.025,.32);box(g,0x9aadaa,-.25,.944,0,.25,.018,.25);limb(g,metal,[-.25,.93,-.16],[-.25,1.10,-.16],.023);for(let x of [.18,.36])ring(g,metal,x,.93,.05,.08,.018)}
  if(k==='bath'){box(g,0xdfd9c8,0,.22,0,.8,.42,.56);box(g,0x729eae,0,.44,0,.66,.02,.44);for(let x of [-.37,.37])box(g,c,x,.43,0,.07,.08,.54);for(let z of [-.25,.25])box(g,c,0,.43,z,.75,.08,.07);limb(g,metal,[-.31,.42,-.20],[-.31,.66,-.20],.025)}
  if(k==='fireplace'){t(g,'brick',c,0,.56,-.10,.76,1.12,.39);box(g,0x4a4941,0,.36,.11,.41,.48,.035);for(let x of [-.13,.08]){limb(g,wood,[x,.14,.14],[x+.08,.25,.12],.055);cone(g,glowMat(0xffac59,.6),x,.31,.165,.065,.21)}t(g,'wood',wood,0,1.12,0,.85,.08,.46)}
  if(k==='rug'){box(g,c,0,.017,0,.83,.025,.61);for(let z of [-.26,.26])box(g,cream,0,.032,z,.83,.005,.05);for(let i=0;i<7;i++)box(g,0xd5b58c,-.35+i*.12,.033,0,.025,.006,.42)}
  if(k==='piano'){t(g,'wood',c,0,.68,-.18,.86,1.18,.39);t(g,'wood',c,0,.40,.08,.87,.08,.29);for(let i=0;i<16;i++)box(g,0xf2eada,-.38+i*.05,.45,.14,.047,.025,.14);for(let i=0;i<10;i++)box(g,0x343d42,-.30+i*.06,.47,.09,.025,.024,.12)}
 }
 const furnitureRows=[['dBed','单人暖被床','bench',0xd4a58e,'bed'],['dSofa','布艺双人沙发','bench',0x89ad9d,'sofa'],['dDesk','带抽屉书桌','table',0xc5a278,'desk'],['dDining','木质餐桌','table',0xd9b788,'table'],['dBistro','圆形咖啡桌','table',0xd0a775,'round'],['dPicnic','户外野餐桌','table',0xc7a478,'picnic'],['dChair','靠背木椅','bench',0xd8b48a,'chair'],['dRocker','摇椅','bench',0xc89f72,'rocker'],['dStool','小圆凳','table',0xc6a982,'stool'],['dBookcase','满格书架','crate',0xd6b18a,'bookcase'],['dDresser','三屉柜','crate',0xd0af87,'dresser'],['dWardrobe','双门衣柜','crate',0xa9c3a5,'wardrobe'],['dKitchen','厨房灶台','table',0x92b3ad,'kitchen'],['dBath','复古浴缸','pond',0xf5e6c9,'bath'],['dFireplace','砖砌暖炉','brick',0xd8a584,'fireplace'],['dRug','编织地毯','floor',0xd6a3a0,'rug'],['dPiano','立式钢琴','crate',0x84705d,'piano']];
 for(let [id,n,i,c,k] of furnitureRows)a(id,n,'interior',i,c,k==='rug'?'micro':'decor',(g,tint)=>furniture(g,tint,k));
 // Smaller household props — half-cell precision instead of the former one-per-grid rule.
 function small(g,c,k){
  if(k==='book'){for(let i=0;i<3;i++){box(g,[c,0xd9b780,0x7fa7a0][i],0,.04+i*.048,0,.26,.042,.18);box(g,cream,0,.04+i*.048,.08,.24,.031,.02)}}
  if(k==='teapot'){sphere(g,c,0,.13,0,.11,.09,.10);cyl(g,c,0,.205,0,.06,.025);sphere(g,cream,0,.23,0,.019);limb(g,c,[.08,.14,0],[.16,.20,0],.028);ring(g,c,-.105,.14,0,.068,.019,true)}
  if(k==='cup'){cyl(g,c,0,.095,0,.067,.14);ring(g,cream,0,.163,0,.069,.009);cyl(g,0x835e43,0,.163,0,.052,.008);ring(g,c,.075,.105,0,.044,.014,true);cyl(g,cream,0,.018,0,.115,.02)}
  if(k==='basket'){cyl(g,c,0,.095,0,.15,.16);for(let i=0;i<6;i++)ring(g,0xa68658,0,.035+i*.025,0,.151,.009);let m=ring(g,c,0,.19,0,.13,.022,true);for(let i=0;i<5;i++)sphere(g,0xe7b568,-.1+i*.05,.185,(i%2)*.06,.035)}
  if(k==='watercan'){cyl(g,c,0,.12,0,.11,.23);ring(g,c,-.12,.22,0,.07,.018,true);limb(g,c,[.08,.1,0],[.26,.25,0],.027);sphere(g,c,.26,.26,0,.048,.035,.04)}
  if(k==='bottle'||k==='jar'){cyl(g,k==='jar'?0xc18b68:c,0,.13,0,.075,.24);cyl(g,c,0,.27,0,.035,.08);cyl(g,cream,0,.313,0,.041,.024);box(g,cream,0,.13,.078,.10,.078,.009)}
  if(k==='bread'){for(let i=0;i<3;i++){let x=-.1+i*.10;let p=sphere(g,c,x,.095,0,.075,.07,.15);p.rotation.y=.17;for(let j=0;j<3;j++)box(g,0xf3d3a0,x,.156,-.05+j*.045,.05,.01,.013)}}
  if(k==='fruit'){cyl(g,wood,0,.035,0,.18,.07);for(let i=0;i<7;i++){let u=i*2.4;sphere(g,i%2?c:0xd4b361,Math.cos(u)*.10,.10,Math.sin(u)*.10,.055)}}
  if(k==='bag'){box(g,c,0,.14,0,.23,.26,.16);for(let x of [-.07,.07])limb(g,cream,[x,.25,0],[x,.35,0],.016);limb(g,cream,[-.07,.35,0],[.07,.35,0],.016)}
  if(k==='lantern'){box(g,metal,0,.035,0,.18,.06,.18);box(g,glowMat(0xffd599,.7),0,.17,0,.14,.22,.14);for(let x of [-.08,.08])for(let z of [-.08,.08])box(g,metal,x,.17,z,.022,.25,.022);cone(g,metal,0,.30,0,.13,.08);ring(g,metal,0,.37,0,.045,.012,true)}
  if(k==='shoe'){for(let x of [-.08,.08]){sphere(g,c,x,.055,0,.08,.05,.14);box(g,cream,x,.025,0,.14,.022,.25);for(let z of [-.04,.02])box(g,cream,x,.10,z,.08,.009,.015)}}
  if(k==='sack'){for(let i=0;i<2;i++){sphere(g,c,i*.14-.07,.105,0,.10,.11,.12);ring(g,wood,i*.14-.07,.20,0,.04,.009)}}
  if(k==='clock'){cyl(g,c,0,.16,0,.15,.05).rotation.x=Math.PI/2;cyl(g,cream,0,.16,.035,.13,.025).rotation.x=Math.PI/2;limb(g,metal,[0,.16,.052],[.08,.19,.052],.01);limb(g,metal,[0,.16,.052],[0,.24,.052],.01)}
  if(k==='camera'){box(g,c,0,.09,0,.23,.14,.13);cyl(g,metal,0,.09,.10,.068,.105).rotation.x=Math.PI/2;ring(g,0x7aa5b6,0,.09,.157,.043,.015,true);box(g,cream,.065,.18,0,.07,.04,.05)}
  if(k==='radio'){box(g,c,0,.11,0,.29,.20,.12);for(let i=0;i<7;i++)box(g,metal,-.06,.055+i*.018,.065,.12,.010,.012);sphere(g,cream,.09,.13,.074,.035);limb(g,metal,[.12,.20,0],[.24,.39,0],.009)}
  if(k==='tool'){limb(g,wood,[-.13,.025,0],[.13,.06,0],.022);box(g,metal,.16,.04,0,.12,.055,.08);limb(g,wood,[-.05,.018,.10],[.14,.03,.10],.021);box(g,metal,.19,.025,.10,.12,.04,.07)}
  if(k==='towel'){for(let i=0;i<3;i++)box(g,i%2?cream:c,0,.025+i*.035,0,.26,.036,.18)}
  if(k==='newspaper'){box(g,cream,0,.02,0,.27,.026,.19);label(g,'DAILY','NEWS',.20,.11,0,.036,.01,0xe3d7b9,0x536979);for(let i=0;i<4;i++)box(g,0x9b9a8b,0,.038,-.06+i*.025,.19,.004,.009)}
  if(k==='toy'){sphere(g,c,0,.07,0,.075);ring(g,cream,0,.07,0,.07,.012,true)}
 }
 const smalls=[['dBooks','叠放书本','book',0xb58e75],['dTeapot','陶瓷茶壶','teapot',0x8ebcb2],['dCup','咖啡杯碟','cup',0xd9b584],['dBasket','藤编面包篮','basket',0xbf9b67],['dWatering','园艺浇水壶','watercan',0x8eb3a0],['dBottle','玻璃汽水瓶','bottle',0x7ab6b4],['dJam','果酱小罐','jar',0xd9b8a9],['dBread','烤面包','bread',0xc98b56],['dFruit','水果盘','fruit',0xd78e65],['dShoppingBag','牛皮纸购物袋','bag',0xcda16e],['dFloorLantern','手提小灯','lantern',0xc3b995],['dShoes','门口小鞋','shoe',0xad7586],['dSacks','麻布粮袋','sack',0xd4bb8b],['dClock','复古小钟','clock',0x8fa9ab],['dCamera','胶片相机','camera',0x6d828a],['dRadio','老式收音机','radio',0xc48c69],['dGardenTools','园艺工具','tool',0xa69379],['dTowels','叠放毛巾','towel',0xd7aeb5],['dPaper','晨报','newspaper',0xe2dac5],['dBall','小玩具球','toy',0xf0b76d]];
 for(let [id,n,k,c] of smalls)a(id,n,'small','crate',c,'micro',(g,tint)=>small(g,tint,k),'半格吸附 · 可与地板叠放');
 // lived-in market and street props, distinct shapes
 function street(g,c,k){
  if(k==='notice'){for(let x of [-.35,.35])box(g,wood,x,.55,0,.07,1.10,.07);t(g,'wood',c,0,.86,0,.80,.52,.08);box(g,cream,0,.86,.053,.71,.43,.013);for(let i=0;i<6;i++){let x=-.25+(i%3)*.24,y=.74+Math.floor(i/3)*.21;box(g,[0xf3d8a8,0xc98d72,0x8eb6bd][i%3],x,y,.064,.15,.13,.012)}}
  if(k==='menu'){for(let x of [-.18,.18]){limb(g,wood,[x,.02,-.13],[x,.67,0],.022);limb(g,wood,[x,.02,.19],[x,.67,0],.022)}box(g,wood,0,.37,.045,.42,.59,.06);label(g,'MENU','TEA  CAKE',.37,.52,0,.37,.083,c)}
  if(k==='trash'||k==='recycle'){box(g,c,0,.29,0,.41,.53,.35);box(g,k==='recycle'?0x8cbe8d:c,0,.57,0,.45,.09,.39);for(let x of [-.15,.15])cyl(g,metal,x,.07,.13,.048,.06).rotation.z=Math.PI/2;box(g,cream,0,.33,.183,.20,.075,.015)}
  if(k==='bike'){for(let x of [-.33,.33]){ring(g,0x4b575b,x,.28,0,.25,.029,true);ring(g,cream,x,.28,0,.203,.012,true);for(let a=0;a<8;a++){let u=a*Math.PI/4;limb(g,metal,[x,.28,0],[x+Math.cos(u)*.20,.28+Math.sin(u)*.20,0],.008)}}limb(g,c,[-.33,.28,0],[.01,.53,0],.025);limb(g,c,[.01,.53,0],[.33,.28,0],.025);limb(g,c,[-.33,.28,0],[-.12,.65,0],.025);limb(g,c,[-.12,.65,0],[.01,.53,0],.025);limb(g,metal,[.33,.28,0],[.18,.73,0],.022);box(g,wood,-.12,.67,0,.18,.045,.07);box(g,metal,.21,.74,0,.045,.045,.26)}
  if(k==='scooter'){for(let z of [-.38,.38]){ring(g,0x535859,0,.14,z,.13,.035,true).rotation.y=Math.PI/2;box(g,c,0,.26,z,.25,.15,.26)}box(g,c,0,.24,-.05,.30,.23,.62);box(g,wood,0,.39,-.12,.25,.08,.33);limb(g,metal,[0,.28,.30],[0,.65,.33],.035);box(g,metal,0,.65,.33,.35,.045,.05);sphere(g,glowMat(0xffdc9a,.5),0,.42,.51,.09,.08,.038)}
  if(k==='barrier'){for(let x of [-.4,.4]){box(g,metal,x,.22,0,.065,.44,.065);box(g,metal,x,.045,0,.27,.09,.14)}for(let i=0;i<8;i++)box(g,i%2?0xf7dbac:c,-.43+i*.12,.39,0,.12,.16,.09)}
  if(k==='signNo'){cyl(g,metal,0,.48,0,.028,.96);cyl(g,cream,0,.96,0,.20,.05).rotation.x=Math.PI/2;ring(g,c,0,.96,.035,.17,.035,true);let m=box(g,c,0,.96,.067,.045,.35,.018);m.rotation.z=-.62}
  if(k==='streetMap'){for(let x of [-.25,.25])cyl(g,metal,x,.52,0,.027,1.04);box(g,c,0,.94,0,.62,.45,.08);box(g,cream,0,.94,.055,.55,.39,.012);for(let i=0;i<4;i++){let m=box(g,0x84ada0,-.15+i*.1,.92,.067,.032,.30,.013);m.rotation.z=(i-1)*.31}box(g,0xc78f64,.1,1.0,.075,.060,.06,.012)}
  if(k==='bollardChain'){for(let x of [-.38,.38]){cyl(g,c,x,.28,0,.043,.56);sphere(g,cream,x,.56,0,.052)}for(let i=0;i<10;i++){let x=-.36+i*.08,y=.45-.16*Math.sin(Math.PI*i/9);let m=ring(g,metal,x,y,0,.046,.009,true);m.rotation.y=(i%2)*Math.PI/2}}
  if(k==='hydrant'){cyl(g,c,0,.19,0,.09,.38);sphere(g,c,0,.40,0,.10,.07,.10);for(let x of [-.11,.11]){cyl(g,c,x,.27,0,.066,.12).rotation.z=Math.PI/2;box(g,cream,x*1.55,.27,0,.035,.07,.07)}cyl(g,metal,0,.044,0,.14,.08)}
  if(k==='boxStack'){for(let i=0;i<3;i++){let x=i===2?-.07:i*.32-.16,y=i===2?.31:.12;t(g,'wood',c,x,y,0,.29,.23,.28);box(g,wood,x,y,.148,.31,.035,.016);box(g,cream,x,y+.04,.159,.10,.06,.008)}}
  if(k==='phone'||k==='ticket'||k==='post')booth(g,c,k)
  if(k==='crateFruit'){t(g,'wood',wood,0,.18,0,.70,.35,.48);for(let y of [.10,.27])box(g,c,0,y,.25,.72,.06,.035);for(let x of [-.24,0,.24])for(let z of [-.15,0,.15])sphere(g,(Math.round((x+z)*10)%2)?0xde9065:0x9eb16d,x,.36,z,.075)}
  if(k==='display'){for(let x of [-.36,.36])upright(g,wood,x,0,.95);for(let y of [.20,.45,.70]){t(g,'wood',c,0,y,0,.76,.06,.43);for(let i=0;i<6;i++){const x=-.31+i*.12,col=[0xc88968,0x7aa3a5,0xe7c77f][i%3];box(g,col,x,y+.10,.09,.09,.16,.15);box(g,cream,x,y+.12,.171,.065,.06,.009)}}}
  if(k==='bakery'){box(g,c,0,.40,0,.86,.78,.57);box(g,glassMat,0,.99,.01,.85,.39,.55);for(let x of [-.4,.4])box(g,metal,x,.98,.27,.035,.39,.04);for(let y of [.86,1.06]){box(g,cream,0,y,0,.78,.035,.50);for(let i=0;i<5;i++)sphere(g,0xd5a261,-.30+i*.15,y+.055,.09,.058,.055,.084)}}
  if(k==='shelfFlower'){for(let x of [-.35,.35])upright(g,wood,x,0,1.05);for(let y of [.25,.65]){t(g,'wood',c,0,y,0,.77,.06,.36);for(let i=0;i<3;i++){let q=group();g.add(q);q.position.set(-.25+i*.25,y+.03,0);pot(q,0xcc9574,0,0,.64,i)}}}
  if(k==='marketStall'){for(let x of [-.4,.4])for(let z of [-.3,.3])upright(g,wood,x,z,1.42);t(g,'wood',wood,0,.62,0,.85,.09,.63);for(let i=0;i<8;i++){let m=box(g,i%2?cream:c,-.45+i*.13,1.44,0,.13,.035,.78);m.rotation.x=-.16}for(let i=0;i<5;i++){box(g,wood,-.32+i*.16,.70,0,.14,.11,.24);sphere(g,i%2?0xd78a5d:0x83a96e,-.32+i*.16,.79,0,.058)}}
  if(k==='coffeeCart'){box(g,c,0,.51,0,.72,.64,.48);for(let x of [-.29,.29])ring(g,metal,x,.17,.27,.15,.024,true);box(g,cream,0,.84,0,.78,.06,.54);box(g,metal,-.19,.99,0,.22,.20,.19);label(g,'COFFEE','TO GO',.53,.21,0,.50,.253,c)}
 }
 const streets=[['dNotice','木质公告栏','street','mail',0xbe9e77,'notice'],['dMenu','门口手写菜单','shop','mail',0x5c857a,'menu'],['dTrash','绿色带轮垃圾桶','street','crate',0x6d9a70,'trash'],['dRecycle','蓝色回收桶','street','crate',0x83a8bb,'recycle'],['dBike','复古单车','street','crate',0xc77d65,'bike'],['dScooter','踏板小摩托','street','crate',0x9ac1be,'scooter'],['dTrafficBarrier','交通隔离栏','street','fence',0xd88c76,'barrier'],['dNoEntry','禁止通行牌','street','lamp',0xcd6454,'signNo'],['dStreetMap','旅游路线板','street','mail',0x79a49a,'streetMap'],['dChain','链条护栏','street','fence',0x718c91,'bollardChain'],['dHydrant','消防栓','street','pillar',0xcc7765,'hydrant'],['dParcel','快递纸箱堆','street','crate',0xc5aa83,'boxStack'],['dPhone','电话亭','street','house',0xd28a73,'phone'],['dTicket','售票小亭','street','house',0x79aab1,'ticket'],['dPostBooth','邮政报刊亭','street','house',0x7a9d7b,'post'],['dFruitCrate','水果木箱','shop','crate',0xd2b080,'crateFruit'],['dDisplay','满货商品架','shop','crate',0xcbad88,'display'],['dBakery','面包玻璃柜','shop','window',0xbb8e6b,'bakery'],['dFlowerShelf','花店陈列架','shop','flower',0xadb59a,'shelfFlower'],['dMarketStall','布棚市集摊','shop','umbrella',0xe7a16f,'marketStall'],['dCoffeeCart','移动咖啡车','shop','crate',0xa5b9ac,'coffeeCart']];
 for(let [id,n,cat,i,c,k] of streets)a(id,n,cat,i,c,'decor',(g,tint)=>street(g,tint,k));
 // Botanical clusters have irregular faceted surfaces, naturally darker
 // undersides, warm sunlit tips and tiny edge leaves. Three-ish cached meshes
 // replace dozens of identical green balls; no per-frame tessellation.
 function canopy(g,c,key,clusters){
  const ck='canopy:'+key;let meshes=detailGeos.get(ck);
  if(!meshes){
   const bins=[[],[],[],[]],rnd=seed(665+key.length*113),base=new THREE.IcosahedronGeometry(1,1),a=base.attributes.position;
   for(let i=0;i<clusters.length;i++){
    const [x,y,z,rx,ry,rz]=clusters[i],noise=.13,phase=rnd()*Math.PI*2;
    function vtx(j){let u=a.getX(j),v=a.getY(j),w=a.getZ(j);
     let d=1+noise*Math.sin(u*7.3+phase)*Math.cos(v*5+phase)*Math.sin(w*6.1+phase);
     return [x+u*rx*d,y+v*ry*d,z+w*rz*d];
    }
    for(let j=0;j<a.count;j+=3){
     const v=(a.getY(j)+a.getY(j+1)+a.getY(j+2))/3;
     const u=(a.getX(j)+a.getX(j+1)+a.getX(j+2))/3;
     const shade=v<-.30?0:v>.46?3:u>.30?1:rnd()>.68?2:1;
     bins[shade].push(...vtx(j),...vtx(j+1),...vtx(j+2));
    }
    // Leaf tips break the cloud silhouette and provide true layered detail.
    for(let j=0;j<5;j++){
     const u=rnd()*Math.PI*2,v=.2+rnd()*.82,co=Math.cos(u),si=Math.sin(u),
       xx=x+rx*co*.66,zz=z+rz*si*.66,yy=y+ry*(v-.45),len=Math.min(.095,Math.max(rx,rz)*.58),width=len*.28;
     const root=[xx,yy,zz],tip=[xx+co*len,yy+len*.12,zz+si*len],
     mid=[xx+co*len*.53,yy+len*.20,zz+si*len*.53],
     l=[xx+co*len*.49-si*width,yy,zz+si*len*.49+co*width],r=[xx+co*len*.49+si*width,yy,zz+si*len*.49-co*width];
     const b=bins[(i+j)%4===0?0:(i*j)%3===0?2:3];
     b.push(...root,...l,...mid,...l,...tip,...mid,...tip,...r,...mid,...r,...root,...mid,
       ...root,...mid,...l,...l,...mid,...tip,...tip,...mid,...r,...r,...mid,...root);
    }
   }
   base.dispose();
   meshes=bins.map(pp=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));geo.computeVertexNormals();geo.computeBoundingSphere();return geo});detailGeos.set(ck,meshes);
  }
  const palette=[mix(c,0x345a48,.29),mix(c,0x617e45,.10),mix(c,0xc5d28a,.15),mix(c,0xe1d791,.29)];
  meshes.forEach((geo,i)=>{if(geo.attributes.position.count)mesh(g,geo,palette[i],0,0,0)});
 }
 function branch(g,c,a,b,r,top=.64){
  const key='branch:'+top;let ge=detailGeos.get(key);if(!ge){ge=new THREE.CylinderGeometry(top,1,1,7,1);detailGeos.set(key,ge)}
  const v=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(v);const m=mesh(g,ge,c,0,0,0,r,dir.length(),r);m.position.copy(v.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return m;
 }
 function reed(g,c,x,y,z,len,yaw,lean){
  // long blade with central ridge, tapering bent tip, two-sided actual strip
  let ge=detailGeos.get('reedBlade');
  if(!ge){
   const p=[],indices=[];
   for(let i=0;i<5;i++){const t=i/4,w=.11*Math.sin(Math.PI*(.15+t*.85)),xx=t*t*.50;
    p.push(xx,t,-w,xx+.032*(1-t),t,0,xx,t,w);
    if(i<4){let a=i*3;for(let j=0;j<2;j++){let k=a+j;indices.push(k,k+3,k+1,k+1,k+3,k+4,k,k+1,k+3,k+1,k+4,k+3)}}
   }
   ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(p,3));ge.setIndex(indices);ge.computeVertexNormals();detailGeos.set('reedBlade',ge);
  }
  const m=mesh(g,ge,c,x,y,z,len*.55,len,len*.55,yaw);m.rotation.z=lean;m.castShadow=false;return m;
 }
 // Fine landscaping and foliage: many separate plant shapes and miniature props.
 function garden(g,c,k){
  let r=seed(55+k.length);
  if(['lavender','daisy','tulip','reeds','wild','mushrooms'].includes(k)){
   for(let i=0;i<13;i++){
    let x=(r()-.5)*.83,z=(r()-.5)*.81,y=.13+r()*.31;
    if(k==='mushrooms'){
     const h=y*.62;branch(g,0xe4d5bc,[x,0,z],[x,h,z],.026,.83);
     let cap=detailGeos.get('mushroomCap');
     if(!cap){cap=new THREE.LatheGeometry([[0,-.12],[.58,-.17],[.98,-.06],[1,.07],[.85,.40],[.61,.70],[.34,.88],[0,.95]].map(v=>new THREE.Vector2(...v)),10);detailGeos.set('mushroomCap',cap)}
     mesh(g,cap,i%4===0?mix(c,0xe8be88,.32):c,x,h,z,.07+i%3*.012,.052,.07+i%3*.012);cyl(g,0xe5d9c1,x,h-.006,z,.048,.012);
     continue;
    }
    if(k==='reeds'){
     for(let j=0;j<4;j++)reed(g,j%3?0x799751:0xadb475,x,0,z,y*(.78+r()*.65),j*1.57+i*.9,.12*(j-2));
     if(i%3!==0){const head=y+.07;branch(g,0x6f8352,[x,0,z],[x,head,z],.009,.65);cyl(g,i%2?0xa38b51:0xbba16a,x,head,z,.023,.105);cone(g,0xbba16a,x,head+.062,z,.023,.027)}
     continue;
    }
    if(k==='lavender'){
     branch(g,0x67895d,[x,0,z],[x,y+.06,z],.008,.7);
     for(let j=1;j<4;j++)leafBlade(g,j%2?0x7e9e6c:0x54794f,x,y*.14+j*.06,z,.08,j*2.39+i,.32,.65);
     for(let j=0;j<5;j++){const he=petalHead(g,mix(c,0x7b6ca0,.19*j/5),x,y+j*.024,z,.036-j*.003,5,'rose');he.rotation.z=(j%3-1)*.09}
     continue;
    }
    if(k==='tulip'){
     branch(g,0x5b8651,[x,0,z],[x,y,z],.011,.74);
     for(let j=0;j<3;j++)reed(g,0x80a35d,x,0,z,y*.77,j*2.39+i,.08*j);
     const cup=petalHead(g,c,x,y,z,.075,5,'rose');cup.scale.y=.155;cup.rotation.z=.12*Math.sin(i);
     const inner=petalHead(g,mix(c,0xe8c1ab,.30),x,y+.031,z,.040,5,'rose');inner.scale.y=.108;inner.rotation.y=.6;
     continue;
    }
    plantFlower(g,k==='wild'?[c,0xe8d59a,0xe8b2b5][i%3]:c,x,y,z,.054+r()*.02,y,i*2.39);
   }
  }
  if(k==='cypress'){
   branch(g,0x98765b,[0,0,0],[.015,2.43,0],.071,.3);const cl=[];
   for(let i=0;i<17;i++){let y=.46+i*.115,rad=.34*(1-i/20)+.026,u=i*2.4;
    cl.push([Math.cos(u)*.065,y,Math.sin(u)*.048,rad,.22,rad*.77]);
    if(i%2===0)cl.push([Math.sin(u)*rad*.53,y-.063,Math.cos(u)*rad*.47,rad*.64,.16,rad*.54]);
   }
   canopy(g,c,'cypress',cl);
  }
  if(k==='willow'){
   branch(g,0x9a7659,[0,0,0],[.04,.85,0],.108,.67);
   branch(g,0xa17d60,[.04,.82,0],[.13,1.82,.025],.077,.48);
   const cl=[];for(let i=0;i<9;i++){
    let u=i*2.4,x=Math.cos(u)*(.46+r()*.18),z=Math.sin(u)*(.45+r()*.18),height=1.70+r()*.13;
    branch(g,0x99795d,[.04,.88+r()*.26,0],[x,height,z],.038,.35);
    branch(g,0x75834e,[x,height,z],[x+.10*Math.cos(u),height-.68,z+.10*Math.sin(u)],.013,.20);
    cl.push([x*.88,height,z*.88,.24,.22,.23]);cl.push([x,height-.25,z,.19,.29,.17]);
    cl.push([x+.05*Math.cos(u),height-.51,z+.05*Math.sin(u),.12,.27,.12]);
    for(let j=0;j<4;j++){const yy=height-j*.16;let m=leafBlade(g,mix(c,0xe6e2a0,j%2*.22),x+.07*Math.cos(u),yy,z+.07*Math.sin(u),.13,u+Math.PI*j,-1.1,.65)}
   }
   cl.push([.03,1.78,.02,.41,.26,.40],[.17,1.91,-.12,.22,.18,.23]);
   canopy(g,c,'willow',cl);
  }
  if(k==='orange'||k==='birch'){
   const birch=k==='birch',cl=[],tc=birch?0xe6dcc4:0x9b7659;
   let height=birch?2.18:1.91;
   branch(g,tc,[0,0,0],[.025,.92,.02],.092,.68);
   branch(g,tc,[.025,.92,.02],[.08,height,0],.066,.26);
   for(let i=0;i<7;i++){
    let u=i*2.4,x=Math.cos(u)*(.32+r()*.12),z=Math.sin(u)*(.33+r()*.13),yy=1.38+r()*.48+(birch?.10:0);
    branch(g,tc,[.02,.63+r()*.63,.02],[x,yy,z],.038,.35);
    for(let j=0;j<5;j++){
     const xx=x+(r()-.5)*.36,zz=z+(r()-.5)*.36,yj=yy+(r()-.5)*.34;
     cl.push([xx,yj,zz,(.15+r()*.10)*(birch?.88:1),.12+r()*.09,.13+r()*.08]);
    }
    if(!birch)for(let j=0;j<3;j++){
     let az=u+j*.52,xx=x+Math.cos(az)*.14,zz=z+Math.sin(az)*.14,yf=yy-.12-r()*.12;
     limb(g,0x6d8350,[xx,yf+.04,zz],[xx,yf,zz],.007);
     sphere(g,j%2?0xe4a04e:0xf0b967,xx,yf,zz,.043,.043,.041);
     leafBlade(g,0x679253,xx,yf+.04,zz,.066,u,.2,.9);
    }
   }
   cl.push([.08,height,.01,.26,.19,.25]);canopy(g,c,k,cl);
   if(birch)for(let y=.16;y<=1.4;y+=.21){
    const w=.055+r()*.045;
    box(g,0x8e897b,.009,y,.074-(y/1.7)*.037,w,.017+r()*.018,.012,(r()-.5)*.11);
    box(g,0xb6b09d,-.061,y+.05,-.013,.017,.018,.055);
   }
  }
  if(k==='roseTrellis'){for(let x of [-.42,.42])box(g,wood,x,.65,.15,.055,1.30,.055);for(let i=0;i<5;i++){box(g,wood,-.35+i*.175,.65,.15,.02,1.18,.02);box(g,wood,0,.23+i*.20,.15,.86,.025,.025)}for(let i=0;i<24;i++){let x=(r()-.5)*.70,y=.24+r()*.93;const l=leafBlade(g,i%2?0x7d9d5e:0x5e895c,x,y,.206,.12,i%2?0:Math.PI,.33,1.3);l.rotation.x=1.35;if(i%3!==0){const f=petalHead(g,mix(c,0xffe1bb,(i%4)*.08),x,y,.245,.043+(i%2)*.012,6,'rose');f.rotation.x=1.45}}}
  if(k==='planter'){
   t(g,'wood',0xb58c65,0,.18,0,.82,.35,.47);
   box(g,0x65553e,0,.363,0,.72,.028,.37);
   for(let x of [-.39,.39])for(let z of [-.21,.21])box(g,0xd1b185,x,.17,z,.056,.34,.045);
   for(let yy of [.06,.327])box(g,0xd6b78a,0,yy,.249,.84,.035,.034);
   for(let i=0;i<14;i++){const x=-.32+(i%7)*.106,z=i<7?-.12:.12,yy=.44+r()*.19;plantFlower(g,i%4===0?0xe6ca78:i%5===0?0xebdad0:c,x,yy,z,.050+r()*.022,yy-.36,i*2.39)}
  }
  if(k==='bonsai'||k==='cactus'){cyl(g,0xc38f6f,0,.10,0,.16,.20);if(k==='cactus'){for(let x of [-.09,0,.08]){cyl(g,c,x,.30,0,.046,.37+(x===0?.18:0));sphere(g,c,x,.50+(x===0?.08:0),0,.047,.045,.047)}flower(g,0xeab8ad,.07,.55,0,.55)}else{limb(g,wood,[0,.18,0],[.04,.52,0],.04);for(let i=0;i<6;i++){let u=i*2.39;ico(g,c,Math.cos(u)*.12,.47+i*.035,Math.sin(u)*.14,.15,.075,.13)}}}
  if(k==='clipped'){
   branch(g,0x9a795a,[0,0,0],[.012,.75,0],.043,.55);
   const cl=[];for(let i=0;i<14;i++){let y=.34+i*.030,u=i*2.39,rad=.17-(y-.34)*.20;cl.push([Math.cos(u)*rad*.55,y,Math.sin(u)*rad*.55,rad,.14,rad*.93])}
   canopy(g,c,'clipped',cl);
  }
  if(k==='potted'){for(let i=0;i<3;i++)pot(g,0xc58d70,-.24+i*.24,(i%2)*.14,.62,i)}
  if(k==='rock'){for(let i=0;i<5;i++){let x=(r()-.5)*.65,z=(r()-.5)*.60;ico(g,0x9b9b8a,x,.12+r()*.1,z,.15+r()*.19,.15+r()*.09,.13+r()*.18);ico(g,c,x,.25+r()*.04,z,.16,.04,.15)}}
  if(k==='log'){let m=cyl(g,wood,0,.13,0,.11,.75);m.rotation.z=Math.PI/2;for(let x of [-.38,.38]){let q=cyl(g,cream,x,.13,0,.10,.028);q.rotation.z=Math.PI/2;for(let rr of [.047,.076]){let ring0=ring(g,0xa48b63,x,.13,0,rr,.006,true);ring0.rotation.y=Math.PI/2}}for(let i=0;i<3;i++)ico(g,c,-.2+i*.19,.22,.02,.09,.025,.06)}
  if(k==='lily'){sphere(g,0x85b5ae,0,.025,0,.46,.035,.43);for(let i=0;i<5;i++){let u=i*2.399,x=Math.cos(u)*.28,z=Math.sin(u)*.28; sphere(g,c,x,.054,z,.09,.018,.075);if(i%2)flower(g,0xf2c4ce,x,.08,z,.80)}}
  if(k==='fountain'){cyl(g,c,0,.07,0,.44,.14);cyl(g,0x76b2bb,0,.15,0,.35,.035);ring(g,cream,0,.18,0,.40,.045);cyl(g,c,0,.34,0,.08,.34);cyl(g,c,0,.55,0,.23,.07);cyl(g,0x86bac0,0,.59,0,.19,.02);for(let i=0;i<8;i++){let u=i*Math.PI/4;limb(g,new THREE.MeshStandardMaterial({color:0xbfe2e2,transparent:true,opacity:.65}),[0,.71,0],[Math.cos(u)*.17,.57,Math.sin(u)*.17],.009)}}
  if(k==='birdbath'){cyl(g,c,0,.07,0,.21,.14);cyl(g,c,0,.29,0,.075,.40);cyl(g,c,0,.50,0,.27,.09);cyl(g,0x92c2cb,0,.55,0,.23,.02);ring(g,cream,0,.55,0,.25,.025)}
  if(k==='bridge'){for(let i=0;i<7;i++){let z=-.44+i*.146,y=.12+.15*Math.sin(Math.PI*i/6);t(g,'wood',c,0,y,z,.76,.052,.145);for(let x of [-.33,.33])if(i%2===0)box(g,wood,x,y+.19,z,.055,.38,.05)}for(let x of [-.36,.36])for(let i=0;i<6;i++)limb(g,wood,[x,.37+.15*Math.sin(Math.PI*i/6),-.44+i*.146],[x,.37+.15*Math.sin(Math.PI*(i+1)/6),-.44+(i+1)*.146],.025)}
  if(k==='pergola'){for(let x of [-.42,.42])for(let z of [-.42,.42])box(g,wood,x,.78,z,.075,1.56,.075);for(let x of [-.42,.42])t(g,'wood',c,x,1.54,0,.09,.11,1.06);for(let i=0;i<7;i++)t(g,'wood',c,0,1.61,-.45+i*.15,1.06,.055,.055);for(let i=0;i<18;i++){let x=(r()-.5)*.82,z=(r()-.5)*.82;ico(g,0x739860,x,1.63,z,.11,.04,.08)}}
  if(k==='gazebo'){for(let x of [-.40,.40])for(let z of [-.4,.4])box(g,wood,x,.63,z,.055,1.26,.055);cone(g,c,0,1.40,0,.70,.35);for(let x of [-.40,.40])box(g,cream,x,.48,0,.04,.34,.8);t(g,'wood',wood,0,.07,0,.94,.12,.94)}
 }
 const gardens=[['dLavender','紫色薰衣草丛','garden','flower',0xb5a0ce,'lavender'],['dDaisy','白雏菊草丛','garden','flower',0xf2e5c9,'daisy'],['dTulips','粉色郁金香','garden','flower',0xe89aa9,'tulip'],['dReeds','湖边芦苇','nature','flower',0xc5ba7a,'reeds'],['dWildflowers','混合野花草甸','nature','flower',0xf3db9d,'wild'],['dMushrooms','林下蘑菇','nature','flower',0xcf8c71,'mushrooms'],['dCypress','高窄柏树','garden','tree',0x6f915d,'cypress'],['dWillow','垂柳','garden','tree',0x8aab69,'willow'],['dOrange','橘子果树','garden','tree',0x83a86b,'orange'],['dBirch','白桦树','garden','tree',0x9cb57b,'birch'],['dTrellis','攀花木格架','garden','fence',0xe7a3ae,'roseTrellis'],['dPlanter','木箱满盆花','garden','flower',0xe5ad88,'planter'],['dBonsai','盆景小松','garden','flower',0x8dab63,'bonsai'],['dCactus','仙人掌花盆','garden','flower',0x81ab77,'cactus'],['dTopiary','修剪球形绿植','garden','tree',0x7da26c,'clipped'],['dPots','三盆错落鲜花','garden','flower',0xe7ab9a,'potted'],['dMossRock','苔藓叠石','nature','stone',0x9bac75,'rock'],['dLog','苔藓枯木','nature','crate',0x9daf76,'log'],['dLilyPond','睡莲小池','nature','pond',0x8db87d,'lily'],['dFountain','石材喷泉','garden','pond',0xddd0b4,'fountain'],['dBirdbath','庭院鸟浴盆','garden','pond',0xd5c9ad,'birdbath'],['dBridge','拱形木桥','nature','floor',0xcda477,'bridge'],['dPergola','藤蔓木花架','garden','house',0xcca87a,'pergola'],['dGazebo','小型花园凉亭','garden','house',0xe0ad76,'gazebo']];
 for(let [id,n,cat,i,c,k] of gardens)a(id,n,cat,i,c,['dMushrooms','dReeds','dBonsai','dCactus'].includes(id)?'micro':'decor',(g,tint)=>garden(g,tint,k));
 // Decorations left by the people who live here; no copyrighted game character.
 function resident(g,c,kind){
  if(kind==='bird'){sphere(g,c,0,.10,0,.075,.065,.10);sphere(g,c,0,.16,.05,.052);cone(g,0xe0b76b,0,.16,.10,.024,.06).rotation.x=Math.PI/2;for(let x of [-.026,.026])sphere(g,0x414d4e,x,.176,.091,.012);return}
  let y=kind==='seated'?.32:0;
  sphere(g,0xe3b48f,0,.58+y,0,.105,.12,.095);sphere(g,kind==='elder'?0xc9c6bd:0x72574a,0,.645+y,-.025,.11,.068,.10);
  box(g,c,0,.37+y,0,.19,.24,.12);for(let x of [-.095,.095]){limb(g,0xe3b48f,[x,.44+y,0],[x*1.35,.29+y,.06],.027);limb(g,0x6c8593,[x*.55,.25+y,0],[x*.65,.045+y,kind==='seated'?.14:.02],.039);box(g,0x4d5759,x*.65,.025+y,kind==='seated'?.16:.04,.085,.05,.12)}
  for(let x of [-.036,.036])sphere(g,0x4f5350,x,.59+y,.083,.011);
  if(kind==='gardener'){cyl(g,0xd7b477,0,.70+y,0,.145,.027);cyl(g,0xd7b477,0,.735+y,0,.092,.06)}
 }
 for(const [id,n,c,k] of [['dReader','捧书居民',0x8db1ac,'seated'],['dGardener','花匠居民',0xc8a77c,'gardener'],['dElder','散步老人',0x9ca9b2,'elder'],['dBird','屋边小鸟',0x747b77,'bird']])a(id,n,'small',k==='bird'?'bird':'cat',c,'micro',(g,tint)=>resident(g,tint,k),'原创小居民/动物装饰');
 // A small group of pet-scale furniture. Each piece stays separately editable.
 a('dPawBed','宠物藤编睡篮','interior','basket',0xd88f72,'decor',(g,c)=>{
  const wicker=0xbd8b55;
  const base=cyl(g,0x966b44,0,.066,0,.42,.099);base.scale.z*=.81;
  for(let i=0;i<5;i++){
   const hoop=ring(g,i%2?0xc49461:0xd9ab75,0,.067+i*.029,0,.40+i*.012,.021);
   hoop.scale.z=.81
  }
  for(let i=0;i<24;i++){
   const t=Math.PI*i/12,x=Math.sin(t),z=Math.cos(t)*.81;
   limb(g,wicker,[x*.39,.046,z*.39],[x*.453,.206,z*.453],.014)
  }
  ring(g,0x946749,0,.211,0,.453,.023).scale.z=.81;
  sphere(g,c,0,.165,0,.423,.102,.32);
  for(const s of [-1,1])sphere(g,mix(c,0xffffff,.64),s*.13,.258,0,.018,.012,.018);
  const pillow=sphere(g,cream,0,.26,-.182,.23,.09,.093);pillow.rotation.x=-.25;
  for(let x of [-.13,.13])sphere(g,mix(c,cream,.32),x,.28,-.109,.023,.024,.021);
 },'藤条、滚边和软垫 · 可更换布色');
 a('dPawTower','宠物猫爬架','interior','pillar',0x72a4a0,'decor',(g,c)=>{
  t(g,'wood',0xe8cda3,0,.055,0,.84,.105,.69);
  for(const [x,z,h] of [[-.20,-.08,1.10],[.21,.04,.57]]){
   cyl(g,0xc9945f,x,h/2+.102,z,.076,h);
   for(let j=0;j<h*15;j++)ring(g,j%2?0xe2ba89:0xe8c79b,x,.122+j*.066,z,.077,.010);
   cyl(g,cream,x,h+.13,z,.273,.072);
   cyl(g,c,x,h+.176,z,.259,.039);
   ring(g,mix(c,cream,.40),x,h+.208,z,.239,.025)
  }
  limb(g,0x8e7250,[-.14,1.22,.13],[-.103,.94,.181],.007);
  sphere(g,0xd78d75,-.10,.91,.187,.062);
  ring(g,cream,-.10,.91,.187,.061,.006);
 },'麻绳立柱、软绒跳台和垂挂绒球');
 a('dPawStation','宠物双碗食架','small','cup',0x78a9c5,'micro',(g,c)=>{
  for(let x of [-.284,.284])t(g,'wood',wood,x,.069,0,.048,.138,.29);
  t(g,'wood',0xe2bc8c,0,.14,0,.69,.046,.33);
  for(let i of [-1,1]){
   const x=i*.165;cyl(g,c,x,.187,0,.121,.072);
   ring(g,cream,x,.224,0,.12,.016);cyl(g,i===1?0x8ec9d9:0x8c5c37,x,.223,0,.106,.009);
   if(i<0)for(let k=0;k<11;k++)ico(g,k%2?0xc88d53:0xa7724b,x+Math.sin(k*2.4)*.024*Math.sqrt(k),.235,Math.cos(k*2.4)*.024*Math.sqrt(k),.025,.018,.022);
   else sphere(g,0xdaf3f0,x-.036,.232,.023,.012,.004,.046)
  }
 },'半格装饰 · 两只釉碗与榉木小架');
 a('dPawCabin','宠物花园小屋','decor','house',0x629c89,'decor',(g,c)=>{
  const pine=0xe5bc89,trim=0xffe6bc;
  t(g,'wood',wood,0,.060,0,.86,.115,.80);
  for(let x of [-.373,.373])t(g,'wood',pine,x,.363,0,.065,.515,.72);
  for(let j=0;j<6;j++){
   t(g,'wood',pine,0,.157+.083*j,-.344,.79,.081,.066);
   for(const s of [-1,1])t(g,'wood',pine,s*.302,.157+.083*j,.343,.192,.081,.059)
  }
  for(let s of [-1,1]){
   t(g,'wood',trim,s*.209,.292,.382,.043,.382,.051);
   const roof=t(g,'wood',c,s*.223,.738,0,.545,.066,.904);roof.rotation.z=-s*.56;
   for(let k=0;k<5;k++)box(g,mix(c,0xffffff,.1),s*(.048+k*.091),.899-k*.057,0,.108,.037,.94).rotation.z=-s*.56;
   box(g,trim,s*.229,.743,.454,.558,.062,.032).rotation.z=-s*.56
  }
  for(let j=0;j<6;j++)t(g,'wood',pine,0,.589+j*.048,.34,.782-j*.129,.052,.065);
  for(let j=0;j<13;j++){
   let t0=Math.PI*j/12;
   box(g,trim,.208*Math.cos(t0),.474+.152*Math.sin(t0),.388,.056,.05,.052).rotation.z=t0
  }
  box(g,c,0,.92,0,.084,.058,.948);
  sphere(g,c,0,.725,.382,.064,.045,.02);
  for(let i=-1;i<=1;i++)sphere(g,c,i*.052,.798-.021*Math.abs(i),.382,.019,.022,.017);
  sphere(g,mix(c,cream,.26),0,.139,.104,.306,.057,.232);
 },'松木门廊与爪印山墙 · 庭院摆件');
 a('dPawGarden','宠物花园路牌','decor','sign',0x53887d,'decor',(g,c)=>{
  t(g,'wood',wood,0,.47,0,.084,.94,.094);
  t(g,'wood',cream,0,.72,.066,.76,.327,.055);
  label(g,'伙伴花园','PAW PARK',.72,.295,0,.72,.104,c);
  for(let s of [-1,1])box(g,0xc87c55,s*.21,.949,.03,.458,.046,.183).rotation.z=-s*.255;
  for(let j=0;j<7;j++)flower(g,j%2?0xe49d73:0xffe3a8,Math.sin(j*3.9)*.35,.17+j%3*.045,Math.cos(j*2.2)*.24,.79+j%3*.18);
 },'手绘路牌与小花丛');
 kits.dKitPaws={name:'宠物花园组合',col:0x95b5a0,entries:[['dPawCabin',-1,-1],['dPawGarden',1,0],['dPawStation',-1,0],['dPawBed',0,-1],['dPawTower',1,-1],['dBall',-.5,.5],['dDaisy',-1,1]]};
 // Landscape arrangements are plans, not combined object meshes. Every row is a real editable item.
 kits.dKitCafe={name:'咖啡露台组合',col:0xd2aa83,entries:[['dBistro',0,0],['dChair',-1,0,1],['dChair',1,0,3],['dMenu',-1,1],['dPlanter',1,1],['dPots',0,-1],['umbrella',0,1]]};
 kits.dKitGarden={name:'花园休憩组合',col:0xa6b780,entries:[['dPergola',0,0],['dBirdbath',1,0],['bench',-1,0],['dTrellis',0,-1],['dLavender',-1,-1],['dTulips',1,-1],['dPots',0,1]]};
 kits.dKitMarket={name:'周末市集组合',col:0xd5a87d,entries:[['dMarketStall',0,0],['dCoffeeCart',1,0],['dFruitCrate',-1,0],['dMenu',0,1],['dFlowerShelf',-1,-1],['dNotice',1,1],['dParcel',1,-1]]};
 kits.dKitPond={name:'鱼池花境组合',col:0x85b6ad,entries:[['dLilyPond',0,0],['dBridge',1,0],['dReeds',-1,0],['dMossRock',-1,-1],['dWillow',0,-1],['dBirdbath',1,1],['dWildflowers',-1,1]]};
 kits.dKitStreet={name:'街角生活组合',col:0x89abb0,entries:[['dPhone',-1,0],['dNotice',0,0],['dTrash',1,0],['dBike',-1,1],['dNoEntry',1,1],['streetlight',0,-1],['dBollardChain',0,1]]};
 kits.dKitPicnic={name:'湖滨野餐组合',col:0xc9ad7c,entries:[['dPicnic',0,0],['umbrella',1,0],['dBasket',-.5,.5],['dBall',.5,.5],['dPots',-1,0],['dDaisy',0,-1],['dTopiary',1,-1]]};
 // Correct the shared existing asset id: manifests stay stable.
 kits.dKitStreet.entries[kits.dKitStreet.entries.length-1][0]='dChain';
 return {refs,kits};
};
