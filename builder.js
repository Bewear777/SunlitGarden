/* 3.2 modular architecture. All geometry is original; imported CC0 maps see MATERIALS.md. */
window.SunlitBuilder = function(H) {
  const {THREE,group,box,sphere,ico,cyl,cone,limb,mesh,seed,C,glowMat,glassMat,add}=H;
  const geometryCache = new Map(), textureCache = new Map(), materials = new Map();
  const spec=window.GARDEN_MATERIALS || {};
  const lightBR=0xe0c5a2, darkBR=0x7f6655, stone=0xbfb9ab, trim=0xf0e4cc;
  const HGT=1.55, Z=.5, DEP=.12, y0=.10;
  function tex(k,kind){
    const key=k+'-'+kind;if(textureCache.has(key))return textureCache.get(key);
    const uri=spec[k]?.[kind]||(k==='slate'?spec.roof?.[kind]:null); if(!uri)return null;
    const t=new THREE.TextureLoader().load(uri,loaded=>{
      if(kind==='color'){
        try{
          const src=loaded.image,cv=document.createElement('canvas');cv.width=src.width;cv.height=src.height;
          const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(src,0,0);
          const img=ctx.getImageData(0,0,cv.width,cv.height),px=img.data;
          const midpoint={brick:174,plaster:202,wood:149,roof:162,stone:157,slate:168}[k]||180;
          const strength={brick:.70,plaster:.68,wood:.79,roof:.72,stone:.78,slate:.73}[k]||.70;
          for(let i=0;i<px.length;i+=4){
            const l=.299*px[i]+.587*px[i+1]+.114*px[i+2];
            const neutral=Math.max(75,Math.min(255,235+(l-midpoint)*strength));
            px[i]=px[i+1]=px[i+2]=neutral;
          }
          ctx.putImageData(img,0,0);loaded.image=cv;loaded.needsUpdate=true;
        }catch(e){console.warn('Texture color correction unavailable',k,e.message)}
      }
      H.invalidate();
    });
    t.colorSpace=kind==='color'?THREE.SRGBColorSpace:THREE.NoColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;
    t.anisotropy=4;textureCache.set(key,t);return t;
  }
  function material(k,tint=0xffffff){
    let cache=k+':'+tint;if(materials.has(cache))return materials.get(cache);
    const m=new THREE.MeshStandardMaterial({color:tint,map:tex(k,'color'),normalMap:tex(k,'normal'),roughnessMap:tex(k,'rough'),roughness:.88,normalScale:new THREE.Vector2(.6,.6),metalness:0});
    m.userData={architectural:true};materials.set(cache,m);return m;
  }
  // UVs use measured world dimensions, instead of stretching one photograph onto each small face.
  function texturedBox(g,k,tint,x,y,z,w,h,d,tiling=1){
    const key=[w,h,d,tiling].join('|');
    let geometry=geometryCache.get(key);
    if(!geometry){
      geometry=new THREE.BoxGeometry(w,h,d);
      const uv=geometry.attributes.uv,pos=geometry.attributes.position,normal=geometry.attributes.normal;
      for(let i=0;i<pos.count;i++){
        let a,b;
        if(Math.abs(normal.getX(i))>.5){a=pos.getZ(i);b=pos.getY(i)}
        else if(Math.abs(normal.getY(i))>.5){a=pos.getX(i);b=pos.getZ(i)}
        else {a=pos.getX(i);b=pos.getY(i)}
        uv.setXY(i,(a+.5)*tiling,(b+.5)*tiling);
      }
      geometryCache.set(key,geometry);
    }
    return mesh(g,geometry,material(k,tint),x,y,z);
  }
  function panel(g,k,c,x,y,w,h,z=Z){
    if(w<=.001||h<=.001)return;
    texturedBox(g,k,c,x,y,z,w,h,DEP,k==='brick'?.8:k==='wood'?1.05:.8);
  }
  function ledge(g,x,y,z,w,d=.22){
    texturedBox(g,'stone',0xf1e7d8,x,y,z,w,.055,d,1.1);
    box(g,0x9b9483,x,y-.035,z,w-.035,.020,d-.025);
  }
  // This is an actual opening: masonry only surrounds it, never behind the glass or door.
  function wall(g,kind,c,opening='none',style='plain'){
    let w=.58,lo=.52,hi=1.26;
    if(opening==='door'){w=style==='arch'?.70:.66;lo=y0;hi=1.30}
    if(opening==='shop'){w=.84;lo=.21;hi=1.39}
    if(opening==='none')panel(g,kind,c,0,(y0+HGT)/2,1,HGT-y0);
    else {
      const side=(1-w)/2;
      panel(g,kind,c,-(.5-side/2),(y0+HGT)/2,side,HGT-y0);
      panel(g,kind,c,.5-side/2,(y0+HGT)/2,side,HGT-y0);
      panel(g,kind,c,0,(hi+HGT)/2,w,HGT-hi);
      panel(g,kind,c,0,(lo+y0)/2,w,lo-y0);
    }
    // thin band, foundation skirting, trim & true projecting lintels.
    if(style==='timber'||kind==='wood'){
      for(const x of [-.47,.47])texturedBox(g,'wood',0xad8d6d,x,.83,Z,.06,1.45,.16,1);
      texturedBox(g,'wood',0xa38a71,0,1.49,Z,1,.09,.17,1);
    }
    if(opening!=='door'){
      texturedBox(g,'stone',0xdfd4b9,0,.136,Z,1,.075,.17);
    }else for(let x of [-.425,.425])texturedBox(g,'stone',0xdfd4b9,x,.136,Z,.15,.075,.17);
    if(style==='cornice')for(const y of [1.45,1.51])ledge(g,0,y,Z,1,.23);
    if(opening==='none')return;
    if(opening==='door')door(g,c,w,lo,hi,style);
    else windowPanel(g,w,lo,hi,style);
  }
  function windowPanel(g,w,lo,hi,style){
    const h=hi-lo,y=(hi+lo)/2,z=Z+.01;
    const frame=style==='shop'?0x527d79:style==='blue'?0x759aac:0xecefe1;
    const m=glowMat(0x8fbfce,.055);m.roughness=.15;m.metalness=.16;
    // clear-ish blue glass is backed only by open interior (no solid masonry).
    m.transparent=true;m.opacity=.72;m.depthWrite=false;
    box(g,m,0,y,z,w-.065,h-.065,.023);
    const frameD=.085;
    for(const x of [-w/2+.02,w/2-.02])box(g,frame,x,y,z+.022,.042,h,frameD);
    for(const yy of [lo+.021,hi-.021])box(g,frame,0,yy,z+.022,w,.042,frameD);
    box(g,frame,0,y,z+.029,.031,h,frameD);
    if(style!=='shop')box(g,frame,0,y,z+.029,w,.026,frameD);
    if(style==='shop')for(let x of [-w/4,w/4])box(g,frame,x,y,z+.028,.023,h,frameD);
    ledge(g,0,lo-.025,z,w+.13,.24);ledge(g,0,hi+.025,z,w+.13,.17);
    if(style==='shutter'){
      for(const side of [-1,1]){
        let xx=side*(w/2+.075);
        texturedBox(g,'wood',0x8baf9e,xx,y,z+.082,.13,h-.03,.045,1);
        for(let i=0;i<9;i++)box(g,0x6b9283,xx,lo+.06+i*(h-.12)/8,z+.111,.125,.017,.025);
        for(let yy of [lo+.04,hi-.04])box(g,0x52746b,xx,yy,z+.117,.14,.018,.018);
      }
    }
    if(style==='curtain'){
      for(let side of [-1,1])for(let i=0;i<5;i++)box(g,i%2?0xf3dab4:0xd7b99b,side*(.18+i*.016),y,z-.025,.026,h-.10,.028);
    }
    // tiny glass highlights follow the frame, not an opaque blue rectangle.
    let refl=box(g,new THREE.MeshBasicMaterial({color:0xe6f7f6,transparent:true,opacity:.48}),-w*.22,y+.08,z+.034,.018,h*.36,.003);refl.rotation.z=-.38;
  }
  function door(g,c,w,lo,hi,style){
    let y=(hi+lo)/2,h=hi-lo,z=Z+.005;
    const frame=style==='blue'?0x5d8393:0xa38363;
    for(const side of [-1,1])texturedBox(g,'wood',frame,side*(w/2-.025),y,z,.05,h,.105,1.4);
    texturedBox(g,'wood',frame,0,hi-.025,z,w,.06,.11);
    if(style!=='open'){
      // separate rail-and-stile door, recessed lower panels + upper glass.
      const leaf=style==='blue'?0x7bacc1:style==='arch'?0xc89b71:0xd7b58b;
      texturedBox(g,'wood',leaf,0,lo+.35*h,z,w-.1,.68*h,.055,1.3);
      for(let side of [-1,1]){
        texturedBox(g,'wood',leaf,side*(w*.32),y,z,.07,h-.09,.067,1.3);
        texturedBox(g,'wood',0xb79976,side*.13,lo+.32*h,z+.037,.18,.36*h,.025,1.5);
      }
      box(g,glowMat(0x829fa7,.08),0,hi-.24,z,w-.17,.38,.03);
      for(let xx of [-.09,.09])box(g,frame,xx,hi-.24,z+.026,.022,.38,.035);
      box(g,frame,0,hi-.24,z+.026,w-.17,.024,.035);
      box(g,0x8e7452,w*.27,lo+h*.46,z+.045,.055,.11,.022);sphere(g,0xf4d88d,w*.27,lo+h*.46,z+.075,.033);
    }
    ledge(g,0,lo-.025,z,w+.16,.30);
    if(style==='arch'){
      // voussoirs create an ornamental arched surround in actual 3D.
      for(let i=0;i<11;i++){let a=Math.PI*i/10,m=box(g,lightBR,Math.cos(a)*.35,hi-.03+Math.sin(a)*.18,z+.075,.075,.082,.13);m.rotation.z=a-Math.PI/2;}
    }
  }
  function floor(g,k,c,base=false){
    texturedBox(g,base?'stone':k,c,0,.05,0,1,.10,1,1.05);
    if(base){texturedBox(g,'stone',0xd0c7b6,0,.015,0,1,.03,1,1);return}
    if(k==='wood')for(let i=0;i<5;i++){let x=-.4+i*.2;box(g,0x8c7157,x,.103,0,.009,.007,.998);for(let z of [-.42,.42])box(g,0x9a8061,x+.035,.105,z,.018,.004,.018)}
    else for(let x of [-.25,.25])for(let z of [-.25,.25]){box(g,0x9d9788,x,.103,z,.008,.008,.49);box(g,0x9d9788,x,.103,z,.49,.008,.008)}
  }
  function roofSlope(g,c,side,kind='tile'){
    const slope=.47,theta=Math.atan(slope),len=Math.hypot(1,slope),sign=side;
    // Roof plane slopes across single grid tile, high at one edge; adjacent opposite slope makes a two-cell roof.
    const g0=group();g.add(g0);g0.position.set(0,1.58+slope/2,0);g0.rotation.z=sign*theta;
    texturedBox(g0,kind==='slate'?'slate':'roof',c,0,0,0,len+.08,.075,1.06,1);
    // Rows of curved ridges, subtle individual edges and underside rafters.
    for(let j=0;j<5;j++){
      let lx=-len/2+.10+j*len/4.8;
      for(let k=0;k<5;k++){
        const zz=-.44+k*.22+(j%2)*.018;
        const col=new THREE.Color(c).lerp(new THREE.Color((j+k)%3===0?0x33465a:0xfff3df),(j+k)%3===0?.19:.13).getHex();
        const t=box(g0,col,lx,.042,zz,.024,.027,.19);t.castShadow=false;
      }
    }
    // Irregular snow accumulation follows each individual roof plane.
    let random=seed(183);
    for(let i=0;i<18;i++){let xx=(random()-.5)*len*.94,zz=(random()-.5)*.91;
      const snow=box(g0,i%3===0?0xd6e6e7:0xf4f4ea,xx,.058,zz,.12+random()*.21,.015,.10+random()*.13);
      snow.userData.snowCap=true;snow.visible=false;snow.castShadow=false}
    texturedBox(g0,'wood',0xa48a73,0,-.044,.48,len+.09,.07,.065,1);
    texturedBox(g0,'wood',0xa48a73,0,-.044,-.48,len+.09,.07,.065,1);
    for(const z of [-.3,0,.3])box(g0,0xa48a73,-sign*.49,-.075,z,.15,.05,.045);
  }
  function roofFlat(g,c){texturedBox(g,'stone',c,0,1.57,0,1.04,.12,1.04,.9);const snow=box(g,0xf0f2eb,0,1.64,0,.94,.022,.94);snow.userData.snowCap=true;snow.visible=false;for(let x of [-.48,.48])ledge(g,x,1.65,0,.075,1.03)}
  function gableEnd(g,c,side){
    const sh=new THREE.Shape();sh.moveTo(-.5,0);sh.lineTo(.5,0);sh.lineTo(side*.5,.47);sh.closePath();
    const ge=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false});ge.translate(0,1.55,.44);
    const m=mesh(g,ge,material('plaster',c),0,0,0);
    for(let i=0;i<4;i++){let height=.095*i,w=1-i*.20;box(g,0xe1d9c8,side*(1-w)*.5,1.61+height,.578,w,.014,.02)}
  }
  function panelDetail(g,c,kind){
    if(kind==='balcony'){
      texturedBox(g,'stone',0xe3d3b5,0,.16,.73,.96,.13,.53,1);
      for(let x of [-.43,.43]){box(g,0x677a73,x,.37,.98,.047,.45,.047);box(g,0x677a73,x,.37,.52,.047,.45,.047);box(g,0x677a73,x,.59,.75,.04,.033,.5)}
      for(let i=0;i<9;i++)box(g,0x66766d,-.42+i*.105,.40,.98,.027,.4,.026);
      for(let y of [.23,.58])texturedBox(g,'wood',0x7d8d7f,0,y,.98,.97,.038,.045,1);
      for(let x of [-.35,.35]){limb(g,0x887d68,[x,.05,.5],[x,-.18,.89],.035)}
    }else if(kind==='awning'){
      for(let i=0;i<10;i++){
        const m=box(g,i%2?c:0xf7d8a7,-.45+i*.1,1.27,.77,.10,.04,.64);m.rotation.x=-.22;
        box(g,i%2?c:0xf7d8a7,-.45+i*.1,1.17,1.085,.10,.11,.024);
      }
      for(let x of [-.45,.45])limb(g,0x735d49,[x,1.43,.50],[x,1.21,1.08],.023)
    }else if(kind==='chimney'){
      texturedBox(g,'brick',c,0,1.95,0,.28,.82,.29,1.0);ledge(g,0,2.39,0,.39,.38);box(g,0x554e46,0,2.428,0,.20,.012,.21);
    }else if(kind==='cornice'){
      for(let y of [1.39,1.45,1.51])ledge(g,0,y,.58,1.02,.22);
      for(let i=0;i<7;i++)box(g,0xb3aa95,-.43+i*.145,1.34,.59,.07,.09,.11);
    }else if(kind==='sign'){
      const cv=document.createElement('canvas');cv.width=256;cv.height=96;const ct=cv.getContext('2d');ct.fillStyle='#b86f52';ct.fillRect(0,0,256,96);ct.strokeStyle='#f6e1bd';ct.lineWidth=5;ct.strokeRect(8,8,240,80);ct.textAlign='center';ct.textBaseline='middle';ct.fillStyle='#fff0cb';ct.font='bold 40px Georgia';ct.fillText('WILLOW',128,33);ct.font='bold 22px Georgia';ct.fillText('TEA  &  POST',128,68);const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;
      box(g,0x82654e,0,1.46,.64,.94,.28,.09);
      box(g,new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.85}),0,1.46,.695,.90,.24,.015);
    }else if(kind==='gutter'){
      box(g,0x7d9690,0,1.49,.59,1.0,.07,.075);
      for(let x of [-.39,.39])box(g,0xd8dbce,x,1.49,.64,.025,.08,.025);
    }else if(kind==='lantern'){
      box(g,0x445954,0,1.28,.61,.10,.11,.15);limb(g,0x445954,[0,1.32,.61],[0,1.31,.79],.022);
      box(g,glowMat(0xffd593,.65),0,1.10,.78,.13,.19,.13);
      for(let x of [-.07,.07])for(let z of [-.07,.07])box(g,0x445954,x,1.10,.78+z,.014,.21,.014);
      cone(g,0x445954,0,1.235,.78,.11,.09);box(g,0x445954,0,.985,.78,.19,.038,.19);
    }else if(kind==='flower'){
      texturedBox(g,'wood',0xc09a70,0,.73,.65,.61,.14,.26,1);
      box(g,0x635645,0,.81,.65,.56,.025,.23);
      const random=seed(87);for(let i=0;i<12;i++){let x=-.26+random()*.52,z=.56+random()*.17,y=.86+random()*.17;
        limb(g,0x567c52,[x,.81,z],[x,y,z],.012);
        for(let j=0;j<4;j++){let a=j*Math.PI/2;sphere(g,i%3?c:0xffe3bb,x+.026*Math.cos(a),y,z+.026*Math.sin(a),.025,.015,.025)}sphere(g,0xebba62,x,y+.013,z,.018);
      }
    }else if(kind==='aircon'){
      texturedBox(g,'stone',0xe9dfcd,0,1.05,.67,.54,.32,.27,1.3);box(g,0x566868,-.09,1.05,.82,.23,.23,.016);
      for(let j=0;j<8;j++)box(g,0xced6cb,-.10, .94+j*.031,.834,.24,.012,.012);
      for(let i=0;i<4;i++)box(g,0x63817b,.14,1.0+i*.036,.834,.105,.01,.012)
    }else if(kind==='ivy'){
      let r=seed(119);for(let i=0;i<35;i++){let y=.2+i*.033,x=Math.sin(y*5)*.16,z=.61+r()*.05;
        limb(g,0x657747,[x,y,z],[x+.03,y+.06,z],.01);
        ico(g,i%4===0?0xb5b56d:0x82985b,x+(r()-.5)*.18,y,z,.06,.04,.025)}
    }
  }
  function stairs(g,c){for(let i=0;i<4;i++)texturedBox(g,'stone',c,0,.055*(i+1),.47+i*.17,.98,.11*(i+1),.18,1)}
  function interiorStair(g,c){for(let i=0;i<7;i++){let y=.14+i*.205,z=-.44+i*.125;texturedBox(g,'wood',c,0,y,z,.72,.10,.18,1.4);for(let x of [-.36,.36])box(g,0x7c6b54,x,y/2,z,.04,y,.06)}
    for(let x of [-.40,.40]){for(let i=0;i<4;i++){let z=-.43+i*.25,y=.22+i*.40;box(g,0x9f8162,x,y+.24,z,.035,.5,.035)}limb(g,0x9f8162,[x,.45,-.44],[x,1.69,.38],.032)}
  }
  // Three independent families; all use common grid and layer dimensions. No whole-house assets.
  const walls=[['bBrick','浅色旧砖','brick',0xffffff,'plain'],['bRedBrick','暖红砖墙','brick',0xf3b79d,'cornice'],['bPlaster','奶油灰泥','plaster',0xf0e4ca,'plain'],['bBlue','海蓝灰泥','plaster',0x9abcc4,'cornice'],['bPink','蔷薇灰泥','plaster',0xe2b9b7,'plain'],['bWood','木板护墙','wood',0xf5e0bd,'timber'],['bStone','石砌墙','stone',0xdcc9ba,'plain'],['bTimber','木梁灰泥墙','plaster',0xf0d9b8,'timber']];
  for(let [id,n,k,c,s] of walls)add(id,n,'build','brick',c,'wall',(g,t)=>wall(g,k,t,'none',s),'每段一格 · 自动贴边');
  const opens=[['bWindow','百叶窗墙','brick',0xffffff,'window','shutter'],['bBlueWindow','蓝框窗墙','plaster',0xf2dec0,'window','blue'],['bCurtain','窗帘窗墙','plaster',0xf0e4ca,'window','curtain'],['bShopGlass','商铺玻璃墙','brick',0xffffff,'shop','shop'],['bWoodWindow','木屋窗墙','wood',0xf5dfc0,'window','shutter'],['bArchDoor','拱形木门墙','brick',0xffffff,'door','arch'],['bBlueDoor','蓝色门墙','plaster',0xf1e1bf,'door','blue'],['bOpenDoor','开放门洞','brick',0xffffff,'door','open'],['bWoodDoor','木板门墙','wood',0xf3d6ad,'door','plain']];
  for(let [id,n,k,c,o,s] of opens)add(id,n,'doors',o==='door'?'door':'window',c,'wall',(g,t)=>wall(g,k,t,o,s),'真实留空洞口 · 替换同一边墙段');
  for(let [id,n,k,c,b] of [['bFoundation','石基础','stone',0xe3d7ca,true],['bFloorWood','原木楼板','wood',0xe0c7a4,false],['bFloorStone','石板楼板','stone',0xffffff,false],['bFloorCream','奶油露台','stone',0xeee6d5,false]])add(id,n,'floors','floor',c,'floor',(g,t)=>floor(g,k,t,b),'可逐格铺设 · 支持三层');
  for(let [id,n,c,s,k] of [['bRoofL','陶瓦左坡',0xc7806b,1,'tile'],['bRoofR','陶瓦右坡',0xc7806b,-1,'tile'],['bSlateL','青瓦左坡',0x7895a8,1,'slate'],['bSlateR','青瓦右坡',0x7895a8,-1,'slate']])add(id,n,'roof','roof',c,'roof',(g,t)=>roofSlope(g,t,s,k),'与反向坡相邻形成屋脊');
  add('bFlat','平屋顶','roof','roof',0xffffff,'roof',roofFlat,'单格屋面，拼接出露台');
  add('bGableL','左山墙三角','roof','roof',0xf2e1c5,'roofEdge',(g,t)=>gableEnd(g,t,1),'贴住屋顶端面，封闭三角');
  add('bGableR','右山墙三角','roof','roof',0xf2e1c5,'roofEdge',(g,t)=>gableEnd(g,t,-1),'贴住屋顶端面，封闭三角');
  add('bPillar','独立立柱','build','pillar',0xe0cfb2,'decor',(g,t)=>{texturedBox(g,'wood',t,0,.83,0,.13,1.45,.13,1);for(let y of [.13,1.49])ledge(g,0,y,0,.25,.25)},'可搭建走廊和门廊');
  add('bStairs','门前石梯','floors','stairs',0xf1dec5,'decor',stairs,'可旋转的入口台阶');
  add('bInteriorStair','室内楼梯','floors','stairs',0xdfc6a8,'decor',interiorStair,'连接当前层与上一层');
  const decor=[['bBalcony','铁艺阳台','fence',0xbeb6a5,'balcony'],['bAwning','布质遮阳棚','umbrella',0xbe795d,'awning'],['bChimney','烟囱','pillar',0xe8c5a9,'chimney'],['bCornice','雕花檐口','pillar',0xe1d2b8,'cornice'],['bShopSign','茶邮招牌','house',0xc07c58,'sign'],['bGutter','檐沟','pillar',0xa6bcae,'gutter'],['bLantern','壁灯','lamp',0xe8ce9b,'lantern'],['bFlowerbox','窗下鲜花','flower',0xe9a5a7,'flower'],['bAC','空调外机','crate',0xe9e0cd,'aircon'],['bIvy','爬墙藤蔓','flower',0x8eac76,'ivy']];
  for(let [id,n,ic,c,k] of decor)add(id,n,'details',ic,c,k==='chimney'?'roofDecor':'facade',(g,t)=>panelDetail(g,t,k),'独立细节 · 可叠加在外墙');
  return {material,texturedBox,wall,floor,roofSlope,detail:panelDetail};
};
