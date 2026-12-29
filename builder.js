/* 4.0 modular architecture and sculpted detail. All geometry is original; imported CC0 maps see MATERIALS.md. */
window.SunlitBuilder = function(H) {
  const {THREE,group,box,sphere,ico,cyl,cone,limb,mesh,seed,C,glowMat,glassMat,add}=H;
  const geometryCache = new Map(), textureCache = new Map(), materials = new Map(), signs = new Map();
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
          // Tone-neutral high-contrast CC0 material grain so player tint is the base
          // colour, not muddy multiplication of the source photograph. Mortar and
          // plank seams survive at thumbnail magnification.
          const midpoint={brick:174,plaster:202,wood:149,roof:162,stone:157,slate:168}[k]||180;
          const strength={brick:2.72,plaster:.98,wood:1.62,roof:.92,stone:.91,slate:.92}[k]||.78;
          for(let i=0;i<px.length;i+=4){
            const l=.299*px[i]+.587*px[i+1]+.114*px[i+2];
            // Slightly brighter highlights, appreciably deeper recesses.
            const neutral=Math.max(90,Math.min(255,239+(l-midpoint)*strength-(l<midpoint-20?7:0)));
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
    t.anisotropy=8;textureCache.set(key,t);return t;
  }
  function material(k,tint=0xffffff){
    let cache=k+':'+tint;if(materials.has(cache))return materials.get(cache);
    const m=new THREE.MeshStandardMaterial({color:tint,map:tex(k,'color'),normalMap:tex(k,'normal'),roughnessMap:tex(k,'rough'),roughness:k==='roof'||k==='slate'?.74:.86,normalScale:new THREE.Vector2(k==='plaster'?.38:.72,k==='plaster'?.38:.72),metalness:0});
    m.userData={architectural:true};materials.set(cache,m);return m;
  }
  // UVs use measured world dimensions, instead of stretching one photograph onto each small face.
  function texturedBox(g,k,tint,x,y,z,w,h,d,tiling=1,aligned=false){
    const dx=aligned?x:0,dy=aligned?y:0,dz=aligned?z:0;
    const key=[w,h,d,tiling,dx,dy,dz].join('|');
    let geometry=geometryCache.get(key);
    if(!geometry){
      geometry=new THREE.BoxGeometry(w,h,d);
      const uv=geometry.attributes.uv,pos=geometry.attributes.position,normal=geometry.attributes.normal;
      for(let i=0;i<pos.count;i++){
        let a,b;
        if(Math.abs(normal.getX(i))>.5){a=pos.getZ(i)+dz;b=pos.getY(i)+dy}
        else if(Math.abs(normal.getY(i))>.5){a=pos.getX(i)+dx;b=pos.getZ(i)+dz}
        else {a=pos.getX(i)+dx;b=pos.getY(i)+dy}
        uv.setXY(i,(a+.5)*tiling,(b+.5)*tiling);
      }
      geometryCache.set(key,geometry);
    }
    return mesh(g,geometry,material(k,tint),x,y,z);
  }
  function mix(c,other,w){
    return new THREE.Color(c).lerp(new THREE.Color(other),w).getHex();
  }
  // Soft reflective glass remains translucent from both sides. Compact pixel
  // sky/nearby tree reflection is painted procedurally, not a stock photograph.
  function paneMaterial(deep=false){
    const key=deep?'glass-nightBlue':'glass-clear';if(materials.has(key))return materials.get(key);
    const cv=document.createElement('canvas');cv.width=48;cv.height=64;
    const ctx=cv.getContext('2d');
    for(let y=0;y<64;y++){
      const col=new THREE.Color(deep?0x25475e:0x82b4c1).lerp(new THREE.Color(deep?0x91bfcb:0xddece6),Math.pow(1-y/63,1.5));
      ctx.fillStyle='#'+col.getHexString();ctx.fillRect(0,y,48,1);
    }
    ctx.fillStyle=deep?'rgba(217,241,229,.17)':'rgba(240,252,243,.24)';
    for(let y=0;y<42;y++){let x=Math.floor(24-y*.48);ctx.fillRect(x,y,5,1);ctx.fillRect(x+9,y,2,1)}
    ctx.fillStyle=deep?'rgba(37,74,81,.36)':'rgba(76,118,111,.15)';
    for(let x=0;x<48;x++){const h=5+Math.floor(3*Math.sin(x*.47)+4*Math.cos(x*.17)+5);ctx.fillRect(x,64-h,1,h)}
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
    const m=new THREE.MeshStandardMaterial({color:0xffffff,map:tex,roughness:.21,metalness:.03,transparent:true,opacity:deep?.76:.62,depthWrite:false});
    m.userData.architectural=true;m.userData.windowLight=true;materials.set(key,m);return m;
  }
  function pane(g,x,y,z,w,h,deep=false){
    const m=box(g,paneMaterial(deep),x,y,z,w,h,.021);m.castShadow=false;return m;
  }
  function panel(g,k,c,x,y,w,h,z=Z){
    if(w<=.001||h<=.001)return;
    texturedBox(g,k,c,x,y,z,w,h,DEP,k==='brick'?.48:k==='wood'?.75:.8,true);
  }
  // A solid vertical polygon extrusion with UVs anchored to the wall's
  // coordinate domain; exact circular and arched openings can be cut without CSG.
  function polygon(g,points,z,d,mat,kTile=.48){
    const sh=new THREE.Shape();points.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();
    const ge=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:4,steps:1});ge.translate(0,0,z-d/2);
    const pos=ge.attributes.position,uv=ge.attributes.uv,n=ge.attributes.normal;
    for(let i=0;i<pos.count;i++)uv.setXY(i,((Math.abs(n.getX(i))>.75?pos.getZ(i):pos.getX(i))+.5)*kTile,(pos.getY(i)+.5)*kTile);
    const m=mesh(g,ge,mat,0,0,0);m.userData.ownGeometry=true;return m;
  }
  function arc(g,c,x,cy,rx,ry,t,z,d,start=0,end=Math.PI,count=12){
    const points=[];for(let i=0;i<=count;i++){const a=start+(end-start)*i/count;points.push([x+(rx+t)*Math.cos(a),cy+(ry+t)*Math.sin(a)])}
    for(let i=count;i>=0;i--){const a=start+(end-start)*i/count;points.push([x+rx*Math.cos(a),cy+ry*Math.sin(a)])}
    return polygon(g,points,z,d,c);
  }
  function archTop(g,k,c,w,hi,yTop=HGT,z=Z,rise=.19){
    const cy=hi-rise,rx=w/2,points=[[-rx,yTop],[rx,yTop]];
    const n=14;for(let i=0;i<=n;i++){const a=Math.PI*i/n;points.push([rx*Math.cos(a),cy+rise*Math.sin(a)])}
    polygon(g,points,z,DEP,material(k,c),k==='brick'?.48:.8);
  }
  function ledge(g,x,y,z,w,d=.22,c=0xf3e7d3){
    // Bevel-like shadow course inset below the smooth projecting stone cap.
    texturedBox(g,'stone',mix(c,0x9b8a78,.20),x,y-.032,z,w-.027,.025,d-.026,1.1);
    texturedBox(g,'stone',c,x,y,z,w,.043,d,1.1);
    box(g,mix(c,0xffffff,.17),x,y+.024,z,w-.018,.014,d-.013);
  }
  function wall(g,kind,c,opening='none',style='plain'){
    let w=.58,lo=.52,hi=1.26;
    if(opening==='door'){w=style==='arch'?.70:.66;lo=y0;hi=1.30}
    if(opening==='shop'){w=.84;lo=.21;hi=1.39}
    if(opening==='none')panel(g,kind,c,0,(y0+HGT)/2,1,HGT-y0);
    else {
      const side=(1-w)/2;
      panel(g,kind,c,-(.5-side/2),(y0+HGT)/2,side,HGT-y0);
      panel(g,kind,c,.5-side/2,(y0+HGT)/2,side,HGT-y0);
      if(opening==='door'&&style==='arch')archTop(g,kind,c,w,hi,HGT,Z,.22);
      else panel(g,kind,c,0,(hi+HGT)/2,w,HGT-hi);
      panel(g,kind,c,0,(lo+y0)/2,w,lo-y0);
    }
    if(style==='timber'||kind==='wood'){
      for(const x of [-.47,.47]){
        texturedBox(g,'wood',0xb28c65,x,.83,Z,.065,1.45,.165,1);
        box(g,0xe4c39a,x+.014,.83,Z+.084,.013,1.42,.012);
      }
      texturedBox(g,'wood',0xa68b70,0,1.49,Z,1,.085,.178,1);
    }
    if(opening!=='door'){
      texturedBox(g,'stone',mix(c,0xe6d7bc,.78),0,.139,Z,1,.077,.171);
      box(g,0xb9ad98,0,.185,Z+.027,1,.010,.125);
    }else for(let x of [-.425,.425])texturedBox(g,'stone',0xe4d8c3,x,.136,Z,.15,.075,.17);
    if(style==='cornice'){
      ledge(g,0,1.47,Z,1,.185,0xf2e6ca);ledge(g,0,1.52,Z,1,.213,0xf6eada);
    }
    if(opening==='none')return;
    if(opening==='door')door(g,c,w,lo,hi,style);
    else windowPanel(g,w,lo,hi,style);
  }
  function windowFrame(g,w,lo,hi,frame,z=Z,cols=2,rows=2,deep=false,trimColor=0xece3d2){
    const h=hi-lo,y=(hi+lo)/2;
    pane(g,0,y,z-.019,w-.066,h-.066,deep);
    const casing=mix(frame,0x2d4b51,.28),reveal=mix(trimColor,0x6e776e,.24),bright=mix(frame,0xffffff,.22);
    // The casing has 3 levels: recess inside wall, thicker painted outer
    // surround and edge moulding. Recess is deliberately dark, not flat beige.
    for(const x of [-w/2+.026,w/2-.026]){
      box(g,reveal,x,y,z-.015,.055,h,.122);
      box(g,casing,x,y,z+.044,.052,h+.023,.064);
      box(g,frame,x,y,z+.079,.038,h+.019,.030);
      box(g,bright,x-.007,y,z+.097,.009,h+.014,.006);
    }
    for(const yy of [lo+.025,hi-.025]){
      box(g,reveal,0,yy,z-.015,w,.05,.122);
      box(g,casing,0,yy,z+.044,w+.018,.048,.063);
      box(g,frame,0,yy,z+.080,w,.035,.028);
    }
    for(let i=1;i<cols;i++){const x=-w/2+w*i/cols;box(g,casing,x,y,z+.025,.032,h-.058,.045);box(g,frame,x,y,z+.054,.025,h-.050,.029)}
    for(let i=1;i<rows;i++){const yy=lo+h*i/rows;box(g,casing,0,yy,z+.025,w-.056,.029,.045);box(g,frame,0,yy,z+.054,w-.056,.022,.028)}
    ledge(g,0,lo-.028,z+.026,w+.14,.24,trimColor);
    ledge(g,0,hi+.024,z+.02,w+.11,.16,trimColor);
  }
  function windowPanel(g,w,lo,hi,style){
    const h=hi-lo,y=(hi+lo)/2,z=Z+.009;
    const frame=style==='shop'?0x537d77:style==='blue'?0x6796b8:0xf2ead6;
    windowFrame(g,w,lo,hi,frame,z,style==='shop'?3:2,style==='shop'?2:2,style==='blue',0xf1e4ca);
    if(style==='shutter'){
      const shutter=0x82b2a2,edge=0x547e73;
      for(const side of [-1,1]){
        let xx=side*(w/2+.08),ww=.133;
        texturedBox(g,'wood',edge,xx,y,z+.088,ww,h-.038,.049,1);
        for(let i=0;i<11;i++){const m=box(g,mix(shutter,i%3?0xf7eac8:0x47685b,i%3?.07:.12),xx,lo+.071+i*(h-.142)/10,z+.122,ww-.025,.043,.025);m.rotation.x=.16}
        for(let xx2 of [xx-.060,xx+.060])box(g,shutter,xx2,y,z+.139,.018,h-.025,.024);
        for(let yy of [lo+.04,hi-.04])box(g,shutter,xx,yy,z+.139,ww,.026,.024);
        for(let yy of [lo+.1,hi-.1])box(g,0x5b6b61,xx-side*.053,yy,z+.155,.024,.033,.014);
      }
    }
    if(style==='curtain'){
      for(let side of [-1,1])for(let i=0;i<7;i++){
        const f=i/6;
        const strip=box(g,i%2?0xf5ddbd:0xd5b59d,side*(w*.22+f*.126),y,z-.045-(i%2)*.012,.025,h-.112,.022);strip.rotation.z=side*(.12*(1-f));
      }
      for(let side of [-1,1])box(g,0xb18b69,side*w*.32,y-.12,z-.029,.11,.023,.03);
    }
  }
  function door(g,c,w,lo,hi,style){
    let y=(hi+lo)/2,h=hi-lo,z=Z+.005;
    const frame=style==='blue'?0x5b8196:0x9c7659;
    const rounded=style==='arch',rise=.22,cy=hi-rise,head=rounded?cy:hi;
    const trimC=style==='blue'?0xb2c9c6:0xf0dfbe;
    for(const side of [-1,1]){
      texturedBox(g,'wood',frame,side*(w/2-.027),(head+lo)/2,z,.066,head-lo,.119,1.4);
      if(rounded)texturedBox(g,'stone',trimC,side*(w/2+.023),(head+lo)/2,z+.069,.068,head-lo,.066,1.4);
    }
    if(rounded){
      arc(g,trimC,0,cy,w/2,.22,.06,z+.07,.071);
      arc(g,mix(frame,0x343c3b,.15),0,cy,w/2-.036,.187,.035,z,.105);
      // individual keystone grooves create true carved voussoir rhythm.
      for(let i=1;i<11;i++){let a=Math.PI*i/11,m=box(g,0xbca385,Math.cos(a)*(w/2+.030),cy+Math.sin(a)*.25,z+.110,.010,.065,.009);m.rotation.z=a-Math.PI/2}
    }else texturedBox(g,'wood',frame,0,hi-.026,z,w,.062,.12);
    if(style!=='open'){
      const leaf=style==='blue'?0x7baac5:rounded?0xb98d60:0xd0a777;
      const leafDark=mix(leaf,0x5f4837,.20),leafLight=mix(leaf,0xfff0ce,.16);
      const bodyH=rounded?head-lo:h;
      texturedBox(g,'wood',leaf,0,lo+bodyH*.5,z-.018,w-.085,bodyH-.045,.049,1.35);
      if(rounded){
        const pts=[[-w/2+.05,cy],[w/2-.05,cy]];
        for(let i=0;i<=16;i++){let a=Math.PI*i/16;pts.push([(w/2-.05)*Math.cos(a),cy+(rise-.042)*Math.sin(a)])}
        polygon(g,pts,z-.016,.05,material('wood',leaf));
        for(let i=1;i<5;i++){let x=(-w/2+.06)+i*(w-.12)/5;box(g,leafDark,x,cy+.055,z+.015,.01,.11,.008)}
      }
      const gy=lo+bodyH*.71,gh=bodyH*.37,gw=w-.19;
      box(g,frame,0,gy,z+.025,gw+.021,gh+.023,.013);
      pane(g,0,gy,z+.040,gw,gh,style==='blue');
      for(let xx of [-gw*.48,0,gw*.48])box(g,leafLight,xx,gy,z+.067,.023,gh+.025,.032);
      for(let yy of [gy-gh*.5,gy,gy+gh*.5])box(g,leafLight,0,yy,z+.065,gw,.023,.031);
      for(let side of [-1,1]){
        const xx=side*(w*.19),pw=(w-.20)/2;
        box(g,leafDark,xx,lo+bodyH*.26,z+.017,pw,bodyH*.34,.023);
        texturedBox(g,'wood',leafLight,xx,lo+bodyH*.26,z+.035,pw-.026,bodyH*.31,.014,1.2);
        for(let yy of [lo+bodyH*.11,lo+bodyH*.41])box(g,leaf,xx,yy,z+.049,pw-.012,.021,.015);
      }
      for(let yy of [lo+.059,lo+bodyH*.5])texturedBox(g,'wood',leafLight,0,yy,z+.035,w-.083,.053,.022,1.4);
      box(g,0x8d7355,w*.28,lo+h*.46,z+.049,.041,.087,.016);
      sphere(g,0xe7c37d,w*.28,lo+h*.46,z+.073,.024);
      box(g,0x6f5d48,w*.28,lo+h*.43,z+.059,.010,.016,.006);
    }
    ledge(g,0,lo-.024,z+.012,w+.14,.285,0xe9d8bb);
  }
  function floor(g,k,c,base=false){
    texturedBox(g,base?'stone':k,c,0,.05,0,1,.10,1,1.05);
    if(base){texturedBox(g,'stone',0xd0c7b6,0,.015,0,1,.03,1,1);return}
    if(k==='wood')for(let i=0;i<5;i++){let x=-.4+i*.2;box(g,0x8c7157,x,.103,0,.009,.007,.998);for(let z of [-.42,.42])box(g,0x9a8061,x+.035,.105,z,.018,.004,.018)}
    else for(let x of [-.25,.25])for(let z of [-.25,.25]){box(g,0x9d9788,x,.103,z,.008,.008,.49);box(g,0x9d9788,x,.103,z,.49,.008,.008)}
  }
  // Each tile is a tiny shaped ceramic surface, with lapped courses, curved
  // terracotta profiles or flatter slate. Instead of one Mesh for every tile,
  // three reusable geometry batches retain shade variation with little draw cost.
  function roofTiles(kind){
    const key='roofTiles:'+kind;if(geometryCache.has(key))return geometryCache.get(key);
    const len=Math.hypot(1,.47),W=len+.076,D=1.045,rows=6,cols=8,course=W/rows,span=D/cols;
    const data=[[],[],[]];
    function tri(a,b,c,d){d.push(...a,...b,...c)}
    const slate=kind==='slate';
    for(let i=0;i<rows;i++)for(let j=0;j<cols+1;j++){
      let x0=-W/2+i*course+.007,x1=-W/2+(i+1)*course-.003;
      // Alternating half-joints for slate; barrel profile for terracotta.
      let z0=Math.max(-D/2,-D/2+j*span-(slate&&i%2?span*.5:0))+.006,
          z1=Math.min(D/2,-D/2+(j+1)*span-(slate&&i%2?span*.5:0))-.006;
      if(z1-z0<.022)continue;
      let zz=[z0,z0+(z1-z0)*.25,(z0+z1)/2,z1-(z1-z0)*.25,z1];
      let prof=slate?[.040,.047,.050,.047,.040]:[.044,.057,.077,.057,.044];
      const arr=data[(i*7+j*11)%9<2?0:(i*5+j*3)%7===0?2:1];
      for(let k=0;k<4;k++){
        // Course laps are higher at the lower edge so sun catches each lip.
        const A=[x0,prof[k]+.008,zz[k]], B=[x0,prof[k+1]+.008,zz[k+1]], C=[x1,prof[k],zz[k]], D0=[x1,prof[k+1],zz[k+1]];
        tri(A,B,C,arr);tri(B,D0,C,arr);
        // visible ceramic lip at the course break
        tri([x0,.037,zz[k]], [x0,.037,zz[k+1]],A,arr);
        tri([x0,.037,zz[k+1]],B,A,arr);
      }
    }
    const gs=data.map(arr=>{let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));geo.computeVertexNormals();geo.computeBoundingSphere();return geo});
    geometryCache.set(key,gs);return gs;
  }
  function roofSlope(g,c,side,kind='tile'){
    const slope=.47,theta=Math.atan(slope),len=Math.hypot(1,slope),sign=side;
    const g0=group();g.add(g0);g0.position.set(0,1.58+slope/2,0);g0.rotation.z=sign*theta;
    const slate=kind==='slate';
    texturedBox(g0,slate?'slate':'roof',mix(c,0x435158,.18),0,-.005,0,len+.08,.075,1.06,1.2);
    const colors=[mix(c,slate?0x334c5f:0x864c3c,.19),c,mix(c,0xfdf1d5,.15)];
    roofTiles(kind).forEach((geo,i)=>{
      const m=mesh(g0,geo,colors[i],0,0,0);if(sign<0)m.rotation.y=Math.PI;
      m.castShadow=false;
    });
    // Detailed underside profile follows the existing modular boundaries.
    for(const z of [-.519,.519]){
      texturedBox(g0,'wood',0x8c7561,0,-.039,z,len+.086,.072,.041,1.3);
      box(g0,mix(c,0x394d54,.27),0,.010,z,len+.089,.030,.032);
      box(g0,mix(c,0xffefcf,.15),0,.032,z,len+.089,.017,.037);
    }
    for(const z of [-.39,-.16,.08,.34]){
      box(g0,0x8f745f,-sign*.51,-.073,z,.124,.062,.048);
      box(g0,0xb79b79,-sign*.56,-.073,z,.036,.048,.037);
    }
    // Snow has uneven stepped, overlapping tongues and follows roof profile;
    // retain the renderer's snowCap contract on every separate mesh.
    const rnd=seed(193+kind.length);
    for(let j=0;j<6;j++)for(let k=0;k<2;k++){
      const snow=box(g0,(j+k)%3===0?0xdbe6e4:0xf6f6ef,-len/2+.095+j*.182+(rnd()-.5)*.03,.085,-.24+k*.46+(rnd()-.5)*.12,.15+rnd()*.09,.022,.41+rnd()*.10);
      snow.userData.snowCap=true;snow.visible=false;snow.castShadow=false;
    }
  }
  function roofFlat(g,c){texturedBox(g,'stone',c,0,1.57,0,1.04,.12,1.04,.9);const snow=box(g,0xf0f2eb,0,1.64,0,.94,.022,.94);snow.userData.snowCap=true;snow.visible=false;for(let x of [-.48,.48])ledge(g,x,1.65,0,.075,1.03)}
  function gableEnd(g,c,side){
    polygon(g,[[-.5,1.55],[.5,1.55],[side*.5,2.02]],.50,.12,material('plaster',c));
    const shade=mix(c,0x7d8c7f,.27),bright=mix(c,0xffffff,.42);
    for(let i=0;i<4;i++){
      let height=.085+i*.095,w=1-height/.47;
      box(g,shade,side*(1-w)*.5,1.55+height,.566,w,.012,.013);
      box(g,bright,side*(1-w)*.5,1.568+height,.570,w,.013,.028);
    }
    // Slanted rake trim matches roof side, and the vertical end-moulding lies
    // exactly against its neighbouring gable module.
    const m=box(g,0xeee4d1,0,1.795,.588,Math.hypot(1,.47),.044,.075);m.rotation.z=side*Math.atan(.47);
    box(g,0xd1be9f,0,1.563,.584,1.005,.052,.084);
  }
  // Compact botanical geometry shared by all façades and garden assets.
  // Leaf blade has a central raised vein and a closed, very thin underside.
  function leafBlade(g,c,x,y,z,len=.11,yaw=0,tilt=0,width=1){
    let ge=geometryCache.get('leafBlade');
    if(!ge){
      const pp=[0,0,0,.36,.02,-.20,.68,.04,-.155,1,.035,0,.68,.04,.155,.36,.02,.20,.48,.075,0,.48,-.015,0],idx=[];
      for(let i=0;i<6;i++){let j=(i+1)%6;idx.push(i,6,j,i,j,7)}
      ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));ge.setIndex(idx);ge.computeVertexNormals();geometryCache.set('leafBlade',ge);
    }
    const m=mesh(g,ge,c,x,y,z,len,len,len*width,yaw);m.rotation.z=tilt;m.castShadow=false;return m;
  }
  function petalHead(g,c,x,y,z,size=.055,count=7,shape='daisy'){
    const key='petals:'+count+':'+shape;let ge=geometryCache.get(key);
    if(!ge){
      const pos=[],idx=[];const petalLen=shape==='rose'?1:.92, petalW=shape==='rose'?.40:.28;
      for(let i=0;i<count;i++){
        const u=i*Math.PI*2/count,co=Math.cos(u),si=Math.sin(u),offset=pos.length/3;
        for(let [a,b,h] of [[.15,0,.04],[.46,-petalW,.09],[.80,-petalW*.69,.15],[petalLen,0,.25],[.8,petalW*.69,.15],[.46,petalW,.09],[.57,0,.22],[.57,0,-.01]])pos.push(co*a-si*b,h,si*a+co*b);
        for(let j=0;j<6;j++){const n=(j+1)%6;idx.push(offset+j,offset+6,offset+n,offset+j,offset+n,offset+7)}
      }
      ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ge.setIndex(idx);ge.computeVertexNormals();geometryCache.set(key,ge);
    }
    const m=mesh(g,ge,c,x,y,z,size,size,size);m.castShadow=false;
    let core=geometryCache.get('flowerCore');
    if(!core){core=new THREE.CylinderGeometry(.74,.84,.43,9,1);geometryCache.set('flowerCore',core)}
    const k=mesh(g,core,0xe6b86b,x,y+.011*size/.055,z,size*.32,size*.30,size*.32);k.castShadow=false;
    return m;
  }
  function plantFlower(g,c,x,y,z,sz=.052,stem=.13,yaw=0){
    if(stem>0){
      limb(g,0x557f4d,[x,y-stem,z],[x,y,z],Math.max(.004,sz*.11)).castShadow=false;
      leafBlade(g,0x7d9d5f,x,y-stem*.62,z,sz*1.45,yaw,.32);
      leafBlade(g,0x577e55,x,y-stem*.29,z,sz*1.22,yaw+Math.PI,.49);
    }
    const h=petalHead(g,c,x,y,z,sz,7,'daisy');h.rotation.z=.12*Math.sin(y*12+x*5);
    return h;
  }
  function panelDetail(g,c,kind){
    if(kind==='balcony'){
      texturedBox(g,'stone',0xe4d3b6,0,.16,.73,.96,.13,.53,1);
      box(g,0xf4e8cf,0,.228,.72,.98,.028,.54);
      const iron=mix(c,0x344c52,.72),rail=mix(c,0x4a625e,.48);
      for(let x of [-.44,.44]){
        box(g,iron,x,.405,.98,.052,.45,.052);box(g,iron,x,.405,.52,.046,.45,.046);
        sphere(g,rail,x,.632,.98,.031);
        box(g,rail,x,.602,.75,.045,.045,.49);
        for(let z of [.66,.82])box(g,iron,x,.404,z,.025,.40,.025);
      }
      // slender uprights and alternating diamond ornaments, not chunky bars.
      for(let i=0;i<7;i++){
        let x=-.33+i*.11;box(g,iron,x,.402,.98,.018,.37,.020);
        if(i%2===1){const d=.038;limb(g,rail,[x,.40-d,.986],[x-d,.40,.986],.011);limb(g,rail,[x-d,.40,.986],[x,.4+d,.986],.011);limb(g,rail,[x,.4+d,.986],[x+d,.40,.986],.011);limb(g,rail,[x+d,.40,.986],[x,.4-d,.986],.011);}
      }
      box(g,rail,0,.601,.98,.96,.045,.058);
      box(g,iron,0,.251,.98,.91,.029,.036);
      for(let x of [-.35,.35]){
        limb(g,0x8f826a,[x,.075,.5],[x,-.13,.86],.026);
        box(g,0xe1cfad,x,.059,.72,.085,.045,.45);
      }
    }else if(kind==='awning'){
      const fabricAlt=0xffedd2,hem=0xf2dfbf,shaded=mix(c,0x786457,.14),slope=.18;
      const canopy=group();g.add(canopy);canopy.position.set(0,1.31,.794);canopy.rotation.x=-slope;
      for(let i=0;i<8;i++){
        const xx=-.4375+i*.125,col=i%2?c:fabricAlt;
        box(canopy,col,xx,0,0,.124,.033,.575);
        box(canopy,mix(col,0x746458,.13),xx-.058,.020,0,.009,.009,.565).castShadow=false;
        // Fabric hangs in scalloped hems; extrusion is convex and remains 3D.
        const points=[[xx-.0625,.06],[xx+.0625,.06],[xx+.0625,-.028],[xx+.033,-.048],[xx,-.054],[xx-.033,-.048],[xx-.0625,-.028]].map(([a,b])=>[a,b+1.205]);
        polygon(g,points,1.085,.024,col);
      }
      box(g,shaded,0,1.153,1.095,.99,.015,.018);box(g,hem,0,1.427,.521,1.01,.042,.058);
      for(let x of [-.45,.45]){limb(g,0x766653,[x,1.43,.50],[x,1.23,1.079],.020);limb(g,0x766653,[x,1.13,.53],[x,1.24,1.075],.017)}
    }else if(kind==='chimney'){
      texturedBox(g,'brick',c,0,1.95,0,.28,.82,.29,1.0);ledge(g,0,2.39,0,.39,.38);box(g,0x554e46,0,2.428,0,.20,.012,.21);
    }else if(kind==='cornice'){
      for(let y of [1.39,1.45,1.51])ledge(g,0,y,.58,1.02,.22);
      for(let i=0;i<7;i++)box(g,0xb3aa95,-.43+i*.145,1.34,.59,.07,.09,.11);
    }else if(kind==='sign'){
      let mat=signs.get(c);
      if(!mat){
        const cv=document.createElement('canvas');cv.width=256;cv.height=88;const ct=cv.getContext('2d');
        ct.fillStyle='#'+mix(c,0x746659,.18).toString(16).padStart(6,'0');ct.fillRect(0,0,256,88);
        ct.strokeStyle='#f7e5bf';ct.lineWidth=3;ct.strokeRect(6,6,244,76);ct.lineWidth=1;ct.strokeRect(12,12,232,64);
        ct.textAlign='center';ct.textBaseline='middle';ct.fillStyle='#fff3d2';ct.font='bold 36px Georgia';ct.fillText('WILLOW',128,32);ct.font='bold 19px Georgia';ct.fillText('TEA  &  POST',128,61);
        ct.fillRect(21,41,12,2);ct.fillRect(223,41,12,2);
        const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.NearestFilter;
        mat=new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.74});signs.set(c,mat);
      }
      texturedBox(g,'wood',0x8e7357,0,1.46,.64,.94,.28,.09);
      box(g,mat,0,1.46,.695,.90,.24,.015);
      for(let x of [-.445,.445])box(g,0xc1a278,x,1.46,.704,.021,.255,.031);
    }else if(kind==='gutter'){
      box(g,0x7d9690,0,1.49,.59,1.0,.07,.075);
      for(let x of [-.39,.39])box(g,0xd8dbce,x,1.49,.64,.025,.08,.025);
    }else if(kind==='lantern'){
      box(g,0x445954,0,1.28,.61,.10,.11,.15);limb(g,0x445954,[0,1.32,.61],[0,1.31,.79],.022);
      box(g,glowMat(0xffd593,.65),0,1.10,.78,.13,.19,.13);
      for(let x of [-.07,.07])for(let z of [-.07,.07])box(g,0x445954,x,1.10,.78+z,.014,.21,.014);
      cone(g,0x445954,0,1.235,.78,.11,.09);box(g,0x445954,0,.985,.78,.19,.038,.19);
    }else if(kind==='flower'){
      texturedBox(g,'wood',0xaa805b,0,.72,.65,.65,.15,.27,1);
      box(g,0x5f5743,0,.801,.65,.594,.022,.224);
      for(let x of [-.29,.29])box(g,0xc69e74,x,.721,.80,.031,.169,.025);
      for(let yy of [.66,.775])box(g,0xd2ad7b,0,yy,.793,.65,.025,.034);
      const random=seed(87);
      for(let i=0;i<16;i++){
        let x=-.27+random()*.54,z=.555+random()*.193,y=.84+random()*.16,sz=.033+random()*.018;
        let col=i%6===0?0xffe2a2:i%5===0?0xe9ecce:mix(c,0xffe9d8,(i%3)*.09);
        plantFlower(g,col,x,y,z,sz,Math.max(.055,y-.804),i*2.39);
        if(i%2===0)leafBlade(g,0x92a66e,x,.832,z,.09,i*2.3,-.25,1.35);
      }
    }else if(kind==='aircon'){
      texturedBox(g,'stone',0xe9dfcd,0,1.05,.67,.54,.32,.27,1.3);box(g,0x566868,-.09,1.05,.82,.23,.23,.016);
      for(let j=0;j<8;j++)box(g,0xced6cb,-.10, .94+j*.031,.834,.24,.012,.012);
      for(let i=0;i<4;i++)box(g,0x63817b,.14,1.0+i*.036,.834,.105,.01,.012)
    }else if(kind==='ivy'){
      const r=seed(119);
      for(let branch=0;branch<3;branch++){
        let start=.17+branch*.16,last=null;
        for(let i=0;i<19;i++){
          let y=start+i*.062,x=(branch-1)*.11+Math.sin(y*4.8+branch)*.13,z=.587+r()*.034;
          if(last)limb(g,0x5c7650,last,[x,y,z],.008).castShadow=false;
          last=[x,y,z];
          let len=.065+r()*.055,col=i%4===0?mix(c,0xe0d17b,.27):mix(c,0x416e51,(i%3)*.1);
          let l=leafBlade(g,col,x,y,z,len,i%2?0:Math.PI,(i%3)*.34-.15,1.4);l.rotation.x=Math.PI*.48;
          if(i%3===0){let l2=leafBlade(g,mix(c,0xf0e3a4,.18),x,y-.009,z+.012,len*.78,i%2?Math.PI:0,.45,1.4);l2.rotation.x=Math.PI*.48}
        }
      }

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
  for(let [id,n,k,c,b] of [['bFoundation','石基础','stone',0xe3d7ca,true],['bFloorWood','原木楼板','wood',0xe0c7a4,false],['bFloorStone','石板楼板','stone',0xffffff,false],['bFloorCream','奶油露台','stone',0xeee6d5,false]])add(id,n,'floors','floor',c,'floor',(g,t)=>floor(g,k,t,b),'可逐格铺设 · 支持六层');
  for(let [id,n,c,s,k] of [['bRoofL','陶瓦左坡',0xc7806b,1,'tile'],['bRoofR','陶瓦右坡',0xc7806b,-1,'tile'],['bSlateL','青瓦左坡',0x7895a8,1,'slate'],['bSlateR','青瓦右坡',0x7895a8,-1,'slate']])add(id,n,'roof','roof',c,'roof',(g,t)=>roofSlope(g,t,s,k),'与反向坡相邻形成屋脊');
  add('bFlat','平屋顶','roof','roof',0xffffff,'roof',roofFlat,'单格屋面，拼接出露台');
  add('bGableL','左山墙三角','roof','roof',0xf2e1c5,'roofEdge',(g,t)=>gableEnd(g,t,1),'贴住屋顶端面，封闭三角');
  add('bGableR','右山墙三角','roof','roof',0xf2e1c5,'roofEdge',(g,t)=>gableEnd(g,t,-1),'贴住屋顶端面，封闭三角');
  add('bPillar','独立立柱','build','pillar',0xe0cfb2,'decor',(g,t)=>{texturedBox(g,'wood',t,0,.83,0,.13,1.45,.13,1);for(let y of [.13,1.49])ledge(g,0,y,0,.25,.25)},'可搭建走廊和门廊');
  add('bStairs','门前石梯','floors','stairs',0xf1dec5,'decor',stairs,'可旋转的入口台阶');
  add('bInteriorStair','室内楼梯','floors','stairs',0xdfc6a8,'decor',interiorStair,'连接当前层与上一层');
  const decor=[['bBalcony','铁艺阳台','fence',0xbeb6a5,'balcony'],['bAwning','布质遮阳棚','umbrella',0xbe795d,'awning'],['bChimney','烟囱','pillar',0xe8c5a9,'chimney'],['bCornice','雕花檐口','pillar',0xe1d2b8,'cornice'],['bShopSign','茶邮招牌','house',0xc07c58,'sign'],['bGutter','檐沟','pillar',0xa6bcae,'gutter'],['bLantern','壁灯','lamp',0xe8ce9b,'lantern'],['bFlowerbox','窗下鲜花','flower',0xe9a5a7,'flower'],['bAC','空调外机','crate',0xe9e0cd,'aircon'],['bIvy','爬墙藤蔓','flower',0x8eac76,'ivy']];
  for(let [id,n,ic,c,k] of decor)add(id,n,'details',ic,c,k==='chimney'?'roofDecor':'facade',(g,t)=>panelDetail(g,t,k),'独立细节 · 可叠加在外墙');
  return {material,texturedBox,wall,floor,roofSlope,detail:panelDetail,pane,paneMaterial,windowFrame,ledge,polygon,arc,archTop,mix,panel,leafBlade,petalHead,plantFlower};
};
