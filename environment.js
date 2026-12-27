/*
 * 晴日小筑 4.0 — hand-painted, fully procedural 3-D countryside.
 * Assets are original: coherent hill heightfields, pixel-albedo terrain and leaf
 * textures, ribbon beaches, diffuse reflection bands, layered cloud billboards,
 * curved rain ripples. All are ordinary Three.js meshes (including fallback).
 */
window.SunlitEnvironment = function(H) {
  const {THREE,mesh,box,sphere,ico,cyl,limb,group,seed,root,skyRoot,scene,camera,viewport,soft,buildRoot}=H;
  const architecturalOriginal=new WeakMap(), ownedMaterials=new Set(), transientTextures=new Set();
  const textureCache=new Map(), materialCache=new Map(), seasonMaterials=new Map();
  let waterBodies=[], waves=[], clouds=[], foliage=[], grounds=[], snowCaps=[], weather=0, season=0, theme='lake';
  let canvas=document.getElementById('weather-fx'),ctx=canvas.getContext('2d'),particles=[],splashes=[],last=0,clock=0;
  const rand=seed(71825);
  const PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
  const rgb=h=>[(h>>16)&255,(h>>8)&255,h&255];
  const hex=(r,g,b)=>(Math.round(clamp(r,0,255))<<16)|(Math.round(clamp(g,0,255))<<8)|Math.round(clamp(b,0,255));
  const rgbMix=(a,b,t)=>{a=rgb(a);b=rgb(b);return hex(...a.map((v,i)=>mix(v,b[i],t)));};
  const css=h=>'#'+h.toString(16).padStart(6,'0');
  const scaleColor=(h,k)=>hex(...rgb(h).map(v=>v*k));
  function texturedCanvas(w,h,fn,repeat=false,temporary=false) {
    let c=document.createElement('canvas');c.width=w;c.height=h;
    let q=c.getContext('2d');fn(q,w,h);
    let tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    // Nearest magnification preserves our small painted strokes without turning
    // the scene into giant block pixels. Mipmaps keep distant terrain stable.
    tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.wrapS=tex.wrapT=repeat?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;
    if(temporary)transientTextures.add(tex);
    return tex;
  }
  function cachedTexture(key,fn){if(!textureCache.has(key))textureCache.set(key,fn());return textureCache.get(key);}
  function mat(key,color,opts={}) {
    if(!materialCache.has(key)){
      const m=new THREE.MeshStandardMaterial({color,roughness:1,...opts});
      ownedMaterials.add(m);materialCache.set(key,m);
    }
    return materialCache.get(key);
  }
  function specialMat(color,opts={}){const m=new THREE.MeshStandardMaterial({color,roughness:1,...opts});ownedMaterials.add(m);return m;}
  function tag(o,geometryOwned=false,cast=true){o.userData.environmentOwned=true;if(geometryOwned)o.userData.ownGeometry=true;o.castShadow=cast;return o;}
  function drawMesh(g,geo,material,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,cast=true){
    return tag(mesh(g,geo,material,x,y,z,sx,sy,sz),true,cast);
  }
  function boxM(g,m,x,y,z,w,h,d,rot=0,cast=true){return tag(box(g,m,x,y,z,w,h,d,rot),false,cast);}
  function icoM(g,m,x,y,z,w,h,d){return tag(ico(g,m,x,y,z,w,h,d),false,true);}
  function limbM(g,m,a,b,r,cast=true){return tag(limb(g,m,a,b,r),false,cast);}
  function geom(positions,uvs,index) {
    let g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    if(uvs)g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    if(index)g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }

  // Tileable original terrain textures. Broad brush stipple and warm micro-
  // contrast are deliberate; no uniform checkerboards or high-frequency noise.
  const turfPal={
    spring:[0x91c776,0xb2d78c,0x74b46d,0x8bc078,0xd3df9d],
    summer:[0x76ad69,0x9acb75,0x64965e,0x84bb73,0xc1d894],
    autumn:[0xc2b373,0xd8c78b,0xa8a26a,0xb8af6d,0xe4d39b],
    winter:[0xcfded7,0xe8eee7,0xb6cccb,0xdbe4df,0xf4f7ed],
    alpine:[0x9ebf9b,0xb7d3ab,0x789f88,0x99b89b,0xcfe0c0],
    coast:[0xa5d082,0xc2dfa1,0x83b575,0xa0c98b,0xd9e8af],
    sand:[0xeddbaf,0xf5e8c3,0xd9c395,0xe7d09f,0xffedcb],
    pebble:[0xc6c3a8,0xe3dcc4,0xabb098,0xc1bd9e,0xf1e6c8]
  };
  function terrainTex(key){
    return cachedTexture('terrain:'+key,()=>texturedCanvas(128,128,(q,w,h)=>{
      const p=turfPal[key]||turfPal.spring,r=seed(11219+key.length*73),im=q.createImageData(w,h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        let u=x/w*TAU,v=y/h*TAU;
        const n=.28*Math.sin(u*2+Math.cos(v)*1.4)+.20*Math.cos(v*3+.6*Math.sin(u*4))+.14*Math.sin(u*5+v*2);
        let col=rgbMix(p[0],n>0?p[1]:p[2],Math.abs(n)*.85);
        col=rgbMix(col,p[3],.22);
        const grain=(r()-.5)*.035,k=4*(x+y*w),a=rgb(scaleColor(col,1+grain));
        im.data[k]=a[0];im.data[k+1]=a[1];im.data[k+2]=a[2];im.data[k+3]=255;
      }
      q.putImageData(im,0,0);
      for(let i=0;i<1200;i++){
        const x=Math.floor(r()*w),y=Math.floor(r()*h),n=r();
        q.globalAlpha=.10+n*.22;q.fillStyle=css(p[i%4===0?4:i%3===0?2:1]);
        if(key==='sand'||key==='pebble'||key==='winter')q.fillRect(x,y,1+Math.floor(r()*4),1+Math.floor(r()*2));
        else {q.fillRect(x,y,1,2+Math.floor(r()*3));if(i%3===0)q.fillRect(x+1,y-1,1,2);}
      }
      q.globalAlpha=1;
    },true));
  }
  function ground(g,key,x,z,w,d,y=-.055,rx=w/4,rz=d/4,seasonal=false){
    let geo=new THREE.BoxGeometry(w,.08,d),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*rx,uv.getY(i)*rz);
    const m=specialMat(0xffffff,{map:terrainTex(key),roughness:1});
    const o=drawMesh(g,geo,m,x,y,z,1,1,1,false);
    if(seasonal)grounds.push({o,m,key});return o;
  }
  function groundKey(base){
    if(season===3)return 'winter';
    if(season===2)return 'autumn';
    if(base==='autumn')return 'autumn';
    if(season===1&&base!=='alpine'&&base!=='coast')return 'summer';
    return base;
  }

  // Readable rolling relief. The heightfield's coherent slope and grass color
  // texture share the same continuous mathematical ridge profile. Each layer
  // is an actual smooth triangulated mound, not a flat polygon on the sky.
  const hillPals={
    blueFar:[0xa8cbd3,0xb9d7da,0x80b5c1,0xd1e4df],
    blue:[0x83b4bf,0x9ec8cc,0x679cae,0xc1dad7],
    teal:[0x74aa99,0x91c2aa,0x58978e,0xb7d7b5],
    jade:[0x79ae81,0x9ac48c,0x589373,0xbfd5a1],
    leaf:[0x8fbc80,0xb0cf8f,0x679d68,0xc8dda1],
    gold:[0xc2ab75,0xd9bd89,0xa79770,0xe7d3a1],
    amber:[0xc0a16c,0xd5b178,0x9a8c67,0xe8c99d],
    alpine:[0x91b6bd,0xacccd0,0x7297a5,0xecf1eb],
    alpineNear:[0x81ab9f,0xa6c6b6,0x5c9288,0xdce7d9]
  };
  function ridge(cx,cz,w,d,height,key,s){
    const r=seed(s),phase=r()*TAU,phase2=r()*TAU;
    const peakSet=Array.from({length:5},(_,i)=>({cx:-.8+i*.4+(r()-.5)*.2,w:.22+r()*.32,h:.55+r()*.45,cz:(r()-.5)*.30}));
    function h(u,v){
      // A continuous envelope prevents hard cut edges and triangular spikes.
      const edge=Math.max(0,1-u*u)*Math.max(0,1-v*v),lobes=peakSet.reduce((a,p)=>a+p.h*Math.exp(-(((u-p.cx)/p.w)**2)-((v-p.cz)/.65)**2),0);
      const broad=Math.max(0,lobes*.43+.12*(1+Math.cos(u*6+v*2+phase)));
      const detail=.025*Math.sin(u*19+v*9+phase2)+.014*Math.sin(u*30-v*18);
      return Math.max(0,height*edge**.71*(broad+detail));
    }
    const nx=48,nz=15,pos=[],uv=[],ix=[];
    for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++){
      let u=x/nx*2-1,v=z/nz*2-1;
      // Taper the distant rim below the horizon, so the orthographic front view
      // reveals the hill silhouettes rather than the rectangular terrain edge.
      const backSlope=Math.max(0,-v)**2*Math.min(2.7,d*.12);
      pos.push(cx+u*w/2,h(u,v)-.22-backSlope,cz+v*d/2);uv.push(x/nx,1-z/nz);
    }
    for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
      let i=z*(nx+1)+x;ix.push(i,i+nx+1,i+1,i+1,i+nx+1,i+nx+2);
    }
    const p=hillPals[key];
    const texture=texturedCanvas(176,64,(q,tw,th)=>{
      const im=q.createImageData(tw,th),rr=seed(s*97);
      for(let y=0;y<th;y++)for(let x=0;x<tw;x++){
        const u=x/(tw-1)*2-1,v=y/(th-1)*2-1,vh=h(u,v);
        const sx=(h(u+.014,v)-h(u-.014,v))/w,sz=(h(u,v+.023)-h(u,v-.023))/d;
        const n=.33*Math.sin(u*17+Math.sin(v*11)*.7)+.25*Math.sin(v*21-u*5)+.12*Math.cos(u*41+v*37);
        let col=rgbMix(p[0],p[1],clamp(.13+vh/height*.4+n*.13));
        col=rgbMix(col,p[2],clamp(.06+vh/height*.19+(sx-sz)*1.8-n*.18,0,.4));
        // Softer ridge tops and snow traces on actual elevated contours.
        const snow=key.startsWith('alpine')?clamp((vh/height-.48)*2.8+n*.20,0,.82):clamp((vh/height-.57)*.72,0,.23);
        col=rgbMix(col,p[3],snow);col=scaleColor(col,.985+rr()*.03);
        const k=(x+y*tw)*4,a=rgb(col);
        im.data[k]=a[0];im.data[k+1]=a[1];im.data[k+2]=a[2];im.data[k+3]=255;
      }q.putImageData(im,0,0);
      // Broad, subtle painterly streaks along slope rather than random triangles.
      q.globalAlpha=.10;for(let i=0;i<190;i++){
        q.fillStyle=css(p[i%2?1:2]);q.fillRect(Math.floor(rr()*tw),Math.floor(rr()*th),2+Math.floor(rr()*7),1);
      }q.globalAlpha=1;
    },false,true);
    const material=specialMat(0xffffff,{map:texture,side:THREE.DoubleSide});
    material.userData.smoothLighting=true;
    drawMesh(root,geom(pos,uv,ix),material,0,0,0,1,1,1,false).userData.envFeature='ridge';
  }

  // Leaf and bark dabs are painted on true irregular 3-D canopy volumes.
  function leafTex(){
    return cachedTexture('leafDabs',()=>texturedCanvas(72,48,(q,w,h)=>{
      const r=seed(72177);q.fillStyle='#e2e9c3';q.fillRect(0,0,w,h);
      for(let i=0;i<1700;i++){
        const x=Math.floor(r()*w),y=Math.floor(r()*h),v=r();
        q.fillStyle=['#c0d0a4','#d4e0b8','#ebf1cf','#f8f5d9','#a9c393'][Math.floor(v*5)];
        const ww=1+Math.floor(r()*4),hh=1+Math.floor(r()*3);
        q.fillRect(x,y,ww,hh);if(i%3===0)q.fillRect(x+1,y-1,1,1);
      }
    },true));
  }
  function barkTex(){
    return cachedTexture('bark',()=>texturedCanvas(32,64,(q,w,h)=>{
      q.fillStyle='#f2dfcb';q.fillRect(0,0,w,h);const r=seed(831);
      for(let i=0;i<300;i++){
        q.fillStyle=['#d2bba5','#ccb296','#e6cdb0','#f2e0c7'][i%4];q.fillRect(Math.floor(r()*w),Math.floor(r()*h),1+Math.floor(r()*2),2+Math.floor(r()*10));
      }
    },true));
  }
  const leafBase=[0x83b779,0x71a968,0x95bf78,0x5e9b72,0xaacb83];
  function foliageM(col,kind='broad'){
    const key=kind+':'+col;
    if(!seasonMaterials.has(key)){
      const m=specialMat(col,{map:leafTex(),roughness:.96});m.userData.smoothLighting=true;
      seasonMaterials.set(key,{m,base:col,kind});
    }
    return seasonMaterials.get(key).m;
  }
  function canopy(g,col,x,y,z,sx,sy,sz,r,kind='broad'){
    const geo=new THREE.SphereGeometry(1,10,7),a=geo.attributes.position;
    // The perturbation is deterministic and smooth at shared sphere seams.
    const ph=r()*TAU;
    for(let k=0;k<a.count;k++){
      const x=a.getX(k),y=a.getY(k),z=a.getZ(k),s=1+.09*Math.sin(x*7+z*4+ph)+.055*Math.cos(y*8+z*5);
      a.setXYZ(k,x*s,y*s,z*s);
    }geo.computeVertexNormals();
    const o=drawMesh(g,geo,foliageM(col,kind),x,y,z,sx,sy,sz);
    foliage.push(o);return o;
  }
  const bark=mat('bark',0xab8b66,{map:barkTex()});
  const barkLight=mat('barkLight',0xc0a27f,{map:barkTex()});
  function tree(g,x,z,scale,c,r,kind='oak'){
    const t=group();g.add(t);t.position.set(x,0,z);t.scale.setScalar(scale);
    const trunkTop=kind==='poplar'?2.45:kind==='willow'?1.7:kind==='pine'?2.35:1.9;
    limbM(t,bark,[0,-.05,0],[.06,trunkTop,.025],.092);
    limbM(t,barkLight,[.035,.08,.05],[.07,trunkTop*.66,.05],.026);
    for(let i=0;i<4;i++){
      const a=i*TAU/4+.1;
      limbM(t,bark,[Math.cos(a)*.18,.015,Math.sin(a)*.18],[0,.42,0],.041);
    }
    if(kind==='pine'){
      for(let j=0;j<5;j++){
        const y=.68+j*.37,w=.71-j*.112,geo=new THREE.ConeGeometry(w,.80,11,2);
        const o=drawMesh(t,geo,foliageM(rgbMix(c,j%2?0x92b990:0x4e987e,.21),'evergreen'),.025,y+.35,0,1,1,1);foliage.push(o);
        if(j>1){const snowG=new THREE.ConeGeometry(w*.62,.49,11);let m=drawMesh(t,snowG,mat('snow',0xeaf0eb),.025,y+.50,0,1,1,1,false);m.visible=false;snowCaps.push(m);}
      }
    } else {
      const tall=kind==='poplar',droop=kind==='willow',branches=tall?4:5;
      for(let j=0;j<branches;j++){
        const a=j*2.399+r()*.3,rad=tall?.25+r()*.14:droop?.55+r()*.16:.39+r()*.25;
        const xx=Math.cos(a)*rad,zz=Math.sin(a)*rad,yy=droop?1.48+r()*.28:trunkTop-.17+r()*.34;
        limbM(t,bark,[.04,.87+j*.11,.02],[xx,yy,zz],.040);
        const shade=rgbMix(c,j%2?0xc2d692:0x4d9476,.17+r()*.12);
        canopy(t,shade,xx,yy+.18,zz,tall?.29:.47,tall?.64:.44,tall?.31:.46,r);
        canopy(t,rgbMix(shade,0xb7d899,.15),xx*.9+.08,yy+.49,zz*.86,.29,tall?.47:.30,.31,r);
        if(droop)canopy(t,rgbMix(c,0x5b9b76,.32),xx*1.22,yy-.18,zz*1.1,.26,.49,.26,r);
      }
      canopy(t,rgbMix(c,0xaacb8b,.22),.04,trunkTop+.52,0,tall?.39:.57,tall?.63:.55,tall?.38:.57,r);
      if(!tall){
        let cap=drawMesh(t,new THREE.SphereGeometry(1,10,5),mat('snow',0xeaf0eb),.04,trunkTop+.96,0,.37,.085,.36,false);cap.visible=false;snowCaps.push(cap);
      }
    }
    return t;
  }
  function farTree(x,z,s,r,base,evergreen=false){
    const col=rgbMix(base,0xadd0b9,.28),b=foliageM(col,evergreen?'evergreen':'far');
    const t=group();root.add(t);t.position.set(x,0,z);t.scale.setScalar(s);
    // Distant groves remain volume-based but purposefully cheaper.
    limbM(t,bark,[0,0,0],[.015,.88,0],.038,false);
    if(evergreen){drawMesh(t,new THREE.ConeGeometry(.37,1.12,9),b,0,.96,0,1,1,1,false);}
    else {canopy(t,col,0,.89,0,.43,.58,.40,r,'far');canopy(t,rgbMix(col,0xb8d3b3,.20),-.23,.82,.02,.25,.33,.27,r,'far');}
  }
  // Groups of meadow blades and petals become contiguous meshes instead of
  // hundreds of limb + flower objects. Their geometry retains world depth.
  function vegetationPatches(r,positions,pal,flowerPal){
    let buckets=new Map();
    function tri(c,a,b,d,flower=false){let key=(flower?'f':'g')+c;if(!buckets.has(key))buckets.set(key,{c,flower,pos:[],uv:[]});let B=buckets.get(key);B.pos.push(...a,...b,...d);B.uv.push(0,0,1,0,.5,1);}
    for(let i=0;i<positions.length;i++){
      const [x,z,k]=positions[i],amount=k||1;
      for(let j=0;j<5;j++){
        const xx=x+(r()-.5)*.30,zz=z+(r()-.5)*.24,a=r()*TAU,h=(.06+r()*.20)*amount,w=.013+r()*.017;
        const ax=Math.cos(a)*w,az=Math.sin(a)*w,dx=(r()-.5)*.09,dz=(r()-.5)*.09,col=pal[(i+j)%pal.length];
        const b0=[xx-ax,.01,zz-az],b1=[xx+ax,.01,zz+az],tip=[xx+dx,h,zz+dz],mid=[xx+ax*.55+dx*.43,h*.53,zz+az*.55+dz*.43];
        tri(col,b0,b1,mid);tri(col,b0,mid,tip);
      }
      if(flowerPal&&i%3===0){
        let h=(.14+r()*.11)*amount,xx=x+(r()-.5)*.16,zz=z+(r()-.5)*.16;
        tri(pal[1],[xx-.009,.018,zz],[xx+.009,.018,zz],[xx+.023,h,zz]);
        const c=flowerPal[i%flowerPal.length],size=.038+r()*.018;
        for(let j=0;j<5;j++){
          let a=j*TAU/5,b=a+.71,bb=a-.71,xx1=xx+.023;
          tri(c,[xx1,h,zz],[xx1+Math.cos(b)*size,h+.011,zz+Math.sin(b)*size],[xx1+Math.cos(a)*size*1.3,h+.026,zz+Math.sin(a)*size*1.3],true);
          tri(c,[xx1,h,zz],[xx1+Math.cos(a)*size*1.3,h+.026,zz+Math.sin(a)*size*1.3],[xx1+Math.cos(bb)*size,h+.011,zz+Math.sin(bb)*size],true);
        }
        tri(0xf4ce78,[xx+.003,h+.017,zz-.012],[xx+.043,h+.017,zz-.012],[xx+.023,h+.039,zz+.018],true);
      }
    }
    for(let {c,flower,pos,uv} of buckets.values())drawMesh(root,geom(pos,uv),flower?mat('flower'+c,c,{side:THREE.DoubleSide}):foliageM(c,'grass'),0,0,0,1,1,1,false).material.side=THREE.DoubleSide;
  }
  function stone(x,z,r,scale=1){
    const c=[0xc6c0aa,0xaaa994,0xd5cbb4,0x9fa99d][Math.floor(r()*4)];
    const a=.15+r()*.25,b=.08+r()*.13;
    let o=icoM(root,mat('stone'+c,c),x,b*.58,z,a*scale,b*scale,(a*.72+r()*.11)*scale);o.rotation.y=r()*TAU;
    if(r()<.36){
      let q=icoM(root,foliageM(0x8da17c,'grass'),x+.04,b+.018,z+.02,a*.45*scale,.025,a*.36*scale);q.rotation.y=r()*TAU;
    }
  }

  // Beaches are actual curved ribbons with a gentle approach, not separated
  // blocks. Width and the 15x15 construction surface remain unchanged.
  function shoreCurve(x,z0){return z0+Math.sin(x*.25)*.23+Math.sin(x*.73)*.065;}
  function coastCurve(z,x0){return x0+Math.sin(z*.26)*.25+Math.sin(z*.71)*.10;}
  function ribbon(orientation,edge,half,w,y,m,offset=0) {
    const P=[],U=[],I=[],n=120;
    for(let j=0;j<=n;j++){
      const a=-half+2*half*j/n,b=(orientation==='lake'?shoreCurve(a,edge):coastCurve(a,edge))+offset;
      if(orientation==='lake')P.push(a,y,b-w/2,a,y,b+w/2);
      else P.push(b-w/2,y,a,b+w/2,y,a);
      U.push(j/n*half/2,0,j/n*half/2,1);
      if(j<n){const k=j*2;if(orientation==='lake')I.push(k,k+1,k+2,k+1,k+3,k+2);else I.push(k,k+2,k+1,k+1,k+2,k+3);}
    }
    return drawMesh(root,geom(P,U,I),m,0,0,0,1,1,1,false);
  }
  function waterTex(key){
    return cachedTexture('water:'+key,()=>texturedCanvas(256,128,(q,w,h)=>{
      const r=seed(78211+key.length*111),im=q.createImageData(w,h);
      const colors={lake:[0x80c3bd,0x52a6bc,0x4599b4],coast:[0x9ad8d0,0x65bfc7,0x4fabc4],sea:[0x86c8cc,0x5db0c1,0x4da4bc]}[key];
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const u=x/w,v=y/h,s=.04*Math.sin(u*TAU*5+Math.sin(v*TAU*6))+.06*Math.cos(v*TAU*4+u*.7);
        let c=rgbMix(colors[0],colors[1],clamp(v*1.7));
        c=rgbMix(c,colors[2],clamp((v-.47)*.78+s));c=scaleColor(c,1+.028*Math.sin(u*TAU*11+v*TAU*8));
        let k=(x+y*w)*4,a=rgb(c);im.data[k]=a[0];im.data[k+1]=a[1];im.data[k+2]=a[2];im.data[k+3]=255;
      }q.putImageData(im,0,0);
      // Horizontal tapered reflection dabs, organically varying width/density.
      for(let i=0;i<690;i++){
        let x=Math.floor(r()*w),y=Math.floor(r()*h),ww=2+Math.floor(r()**1.7*26);
        q.globalAlpha=.06+r()*.20;q.fillStyle=i%5===0?'#edf7e5':i%3===0?'#b7e2d6':'#397e98';
        q.fillRect(x,y,ww,1);if(i%4===0)q.fillRect(x+2,y+1,Math.max(1,ww-4),1);
      }
      q.globalAlpha=1;
    },false));
  }
  function waterSurface(key,x,z,w,d,orientation='lake',edge=4.05){
    // Custom UVs preserve the shore-to-depth palette while keeping visual wave
    // strokes fine and horizontal from the default view.
    const geo=new THREE.PlaneGeometry(w,d,1,1);geo.rotateX(-PI/2);
    if(orientation==='coast'){let uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){let u=uv.getX(i),v=uv.getY(i);uv.setXY(i,v,1-u);}}
    const m=specialMat(0xffffff,{map:waterTex(key),roughness:.29,metalness:.10,side:THREE.DoubleSide});
    let o=drawMesh(root,geo,m,x,-.085,z,1,1,1,false);o.receiveShadow=false;o.userData.waterSurface=true;m.userData.waterSurface=true;
    waterBodies.push({o,m,key,orientation,edge,x,z,w,d});
    return o;
  }
  function waterGlints(r,b,amount=80) {
    const {x,z,w,d,orientation,edge}=b;
    const p=[],uv=[],idx=[], mats=[0xc5eee3,0xe5f3e2,0x379bb1,0x90d8d1];
    const groups=mats.map(()=>({pos:[],uv:[],ix:[]}));
    for(let i=0;i<amount;i++){
      const cx=x+(r()-.5)*w*.92,cz=z+(r()-.5)*d*.92,
            len=.16+r()**1.45*1.12,th=.018+r()*.022,col=i%11===0?1:i%3===0?2:i%4===0?3:0;
      const g=groups[col],k=g.pos.length/3;
      let a=orientation==='coast'?th:len,b=orientation==='coast'?len:th;
      g.pos.push(cx-a/2,-.075,cz,cx-a*.32,-.075,cz-b*.5,cx+a*.38,-.075,cz-b*.5,cx+a/2,-.075,cz,cx+a*.30,-.075,cz+b*.5,cx-a*.37,-.075,cz+b*.5);
      g.uv.push(0,.5,.2,0,.8,0,1,.5,.8,1,.2,1);g.ix.push(k,k+5,k+1,k+1,k+5,k+4,k+1,k+4,k+2,k+2,k+4,k+3);
    }
    for(let j=0;j<groups.length;j++){
      let g=groups[j],m=specialMat(mats[j],{transparent:true,opacity:j===1?.55:.39,depthWrite:false,side:THREE.DoubleSide,roughness:.55});
      let o=drawMesh(root,geom(g.pos,g.uv,g.ix),m,0,0,0,1,1,1,false);o.receiveShadow=false;o.userData.waterGlint=true;waves.push({o,m,phase:r()*TAU,opacity:m.opacity,orientation});
    }
  }

  function cloudTexture(v){
    return cachedTexture('cloud:'+v,()=>texturedCanvas(180,68,(q,w,h)=>{
      const r=seed(34819+v*734);
      // A coherent alpha-edged cloud silhouette, painted pixel by pixel in
      // soft cream/highlight and blue-gray undershadows (no sphere stack).
      const blobs=[];let n=9+Math.floor(r()*4);
      for(let i=0;i<n;i++){let u=.10+i/(n-1)*.80,center=1-Math.abs(u-.52)*1.5;blobs.push([u,.57-r()*.14*center,.06+r()*.09,.15+r()*.20*center]);}
      const im=q.createImageData(w,h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        let u=x/w,vv=y/h,inside=0;
        for(let b of blobs){
          let f=1-((u-b[0])/b[2])**2-((vv-b[1])/b[3])**2;
          inside=Math.max(inside,f);
        }
        const a=clamp(inside*6);
        if(!a)continue;
        let col=rgbMix(0xfdf8eb,0xd6e3e5,clamp((vv-.33)*1.68+(.07*Math.sin(u*25))));
        col=rgbMix(col,0xfffcf2,clamp((.45-vv)*1.15));
        let k=(x+y*w)*4,p=rgb(scaleColor(col,.994+r()*.012));im.data[k]=p[0];im.data[k+1]=p[1];im.data[k+2]=p[2];im.data[k+3]=Math.round(a*246);
      }q.putImageData(im,0,0);
    },false));
  }
  function makeClouds(r,lake=false){
    const count=lake?7:8;
    for(let i=0;i<count;i++){
      // At the lake camera's shallow 6.6° elevation, distant Z projects high
      // into the image. Keep individual little clouds below the top crop and
      // leave airy blue between them; avoid giant continuous cloud bands.
      const x=lake?-24+i*7.9+(r()-.5)*1.7:-26+i*8.0+(r()-.5)*2.5;
      const z=lake?-23-r()*3.5:-19-r()*5;
      const y=lake?2.52+r()*.36:2.3+r()*.78;
      const w=lake?2.9+r()*1.15:3.1+r()*1.7,h=w*(.23+r()*.07);
      const mat=new THREE.MeshBasicMaterial({map:cloudTexture(i%5),transparent:true,opacity:.92,depthWrite:false,side:THREE.DoubleSide});ownedMaterials.add(mat);
      const o=drawMesh(skyRoot,new THREE.PlaneGeometry(w,h),mat,x,y,z,1,1,1,false);o.receiveShadow=false;o.userData.envFeature='cloud';
      clouds.push({o,m:mat,x,y,z,phase:r()*TAU});
      o.quaternion.copy(camera.quaternion);
    }
  }

  function scenery(shoreZ=4.05,variant='lake'){
    theme=variant==='tea'?'fineLake':'builderLake';
    const r=seed(1738),delta=shoreZ-4.05;
    ground(root,'spring',0,-11+delta/2,66,30+delta,-.055,16,(30+delta)/4,true);
    const sandMat=mat('shoreSand',0xffffff,{map:terrainTex('sand'),side:THREE.DoubleSide});
    const pebble=mat('shorePebble',0xffffff,{map:terrainTex('pebble'),side:THREE.DoubleSide});
    ribbon('lake',shoreZ,30,.96,-.007,sandMat,-.05);
    ribbon('lake',shoreZ,30,.30,.002,pebble,-.35);
    if(variant==='tea')ground(root,'pebble',0,shoreZ-.86,39,.76,-.004,9,.2,false);
    waterSurface('lake',0,shoreZ+10.6,74,22,'lake',shoreZ);
    waterGlints(r,waterBodies.at(-1),130);
    const foam=mat('foamLake',0xc1e8d8,{transparent:true,opacity:.72,depthWrite:false,side:THREE.DoubleSide});
    ribbon('lake',shoreZ,30,.10,-.063,foam,.49);
    // Cool atmospheric distance, warmer verdant foreground. Several broad
    // overlapping volumes create an uninterrupted rolling ridgeline.
    // Carefully framed for a street-front cottage camera: lower near hills,
    // rather than pushing tall far hills into the top of a tight crop.
    ridge(-20,-32,31,14,2.65,'blueFar',121);
    ridge(5,-31,31,14,2.2,'blueFar',442);
    ridge(27,-34,38,15,2.9,'blueFar',224);
    ridge(-21,-25,29,12,1.92,'blue',482);
    ridge(4,-27,33,13,2.10,'blue',361);
    ridge(26,-27,32,13,2.05,'blue',561);
    ridge(-18,-20.5,33,10,1.36,'teal',617);
    ridge(13,-22,37,11,1.58,'teal',892);
    ridge(-23,-17.6,30,9,1.10,'jade',720);
    ridge(20,-18.2,29,9,1.23,'leaf',937);
    for(let i=0;i<42;i++){
      const x=-29+r()*58,z=-16-r()*4.2,s=.55+r()*.71;
      if(Math.abs(x)<3.5&&i%3)continue;
      farTree(x,z,s,r,[0x76ac87,0x86b78c,0x67a382,0x9ac291][i%4],i%7===0);
    }
    // Varied height silhouettes and a clear center for the player's home.
    const trunks=[[-14,-7,1.25,'oak'],[-11,-10,1.10,'willow'],[-12.2,1.9,.89,'oak'],[-9.2,-5.3,.82,'poplar'],[-16,-1,1.20,'oak'],[-9.5,-12,.94,'poplar'],[10,-4,1.04,'willow'],[13,-9,1.25,'oak'],[15,1.6,.95,'oak'],[9.4,-11,1.10,'poplar'],[17,-3,1.1,'oak'],[-6.5,-13.5,.75,'oak'],[5,-14,.65,'poplar'],[0,-15,.63,'oak']];
    for(let i=0;i<trunks.length;i++){let [x,z,s,k]=trunks[i];tree(root,x,z,s,leafBase[i%5],r,k);}
    const tufts=[];
    for(let i=0;i<240;i++){
      const x=-25+r()*50,z=i<150?shoreZ-.52-r()*.58:-9-r()*5.6;
      if(i<150&&Math.abs(x)<8.2&&z>-8&&z<8)continue;
      tufts.push([x,z,.72+r()*.8]);
      if(i%9===0&&Math.abs(x)>8.1)stone(x,shoreCurve(x,shoreZ)-.10+r()*.12,r,.68+r()*.65);
    }
    for(let i=0;i<55;i++)tufts.push([(i%2?1:-1)*(8.7+r()*4.5),-7+r()*13,.7+r()*.55]);
    vegetationPatches(r,tufts,[0x699d62,0x8ebb71,0xa9c97f,0x729e75],[0xf7ebc4,0xf0b0b6,0xd0bdd7,0xffdb8b]);
    makeClouds(r,true);setSeason(season);
  }
  function distant(key){
    theme=key;const r=seed(563+key.length*9),coastal=key==='coast'||key==='harbor',alpine=key==='alpine',autumn=key==='autumn';
    if(coastal){
      waterSurface('sea',0,-10,100,76,'sea',8.0);waterGlints(r,waterBodies.at(-1),90);
    }else{
      ground(root,autumn?'autumn':alpine?'alpine':'spring',0,-12,96,76,-.15,22,18,true);
    }
    const far=alpine?'alpine':autumn?'blueFar':'blueFar',mid=alpine?'alpineNear':autumn?'gold':coastal?'blue':'teal',near=alpine?'alpineNear':autumn?'amber':'jade';
    ridge(-24,-40,51,19,alpine?6.4:3.1,far,121);
    ridge(19,-45,57,21,alpine?7.3:3.7,far,224);
    ridge(-19,-32,42,15,alpine?5.0:3.0,mid,482);
    ridge(18,-34,45,16,alpine?5.8:3.2,mid,561);
    if(!coastal){
      ridge(-17,-22,38,13,alpine?3.0:2.45,near,617);
      ridge(16,-24,40,14,alpine?3.6:2.7,near,892);
      for(let i=0;i<41;i++){
        const x=-29+r()*58,z=-16-r()*5;
        farTree(x,z,.49+r()*.63,r,autumn?[0xc4aa75,0xddb878,0xbd926a][i%3]:[0x7eaf8d,0x8fbe99,0x74a58b][i%3],alpine||i%7===0);
      }
    }else if(key==='harbor'){
      // Little rocky capes on the distant horizon give depth to the street's
      // own generated promenade without entering or covering its build zone.
      ridge(-24,-20,26,12,1.8,'teal',671);
      ridge(25,-23,28,13,1.9,'teal',619);
      for(let i=0;i<14;i++){
        let x=(i%2?1:-1)*(14+r()*6),z=-17-r()*5;
        farTree(x,z,.46+r()*.48,r,0x83b28d,false);
      }
    }
    makeClouds(r);setSeason(season);
  }
  function landscape(key){
    const r=seed(731+key.length*37),coastal=key==='coast',alpine=key==='alpine',autumn=key==='autumn';
    const base=autumn?'autumn':alpine?'alpine':coastal?'coast':'spring';
    if(coastal){
      ground(root,base,-13.1,-3,41.8,57,-.055,10,13,true); // exact x7.8 edge
      const sandMat=mat('coastalSand',0xffffff,{map:terrainTex('sand'),side:THREE.DoubleSide});
      ribbon('coast',9.05,28,3.05,-.027,sandMat);
      ribbon('coast',10.4,28,.20,-.050,mat('coastalFoam',0xd9eee0,{transparent:true,opacity:.72,depthWrite:false,side:THREE.DoubleSide}));
      waterSurface('coast',23.1,-1.5,27,60,'coast',10.4);waterGlints(r,waterBodies.at(-1),120);
      for(let i=0;i<55;i++){let z=-24+r()*48,x=coastCurve(z,8.42)+(r()-.5)*.35;stone(x,z,r,.6+r()*.72);}
    } else ground(root,base,0,-2,66,52,-.055,16,13,true);
    const colors=autumn?[0xc89b65,0xdaac70,0xbe956d,0xe0be7a]:alpine?[0x77a687,0x8db6a0,0x669580,0xa0c1ab]:leafBase;
    // Never enter the 15 × 15 buildable square; use spaced groves outside.
    const spots=[];
    for(let i=0;i<8;i++)spots.push([-11-r()*5,-12+i*3.2+(r()-.5)*1.2]);
    if(!coastal)for(let i=0;i<7;i++)spots.push([10+r()*6,-12+i*3.9]);
    for(let i=0;i<6;i++)spots.push([-10+i*4+r(),-12-r()*2.8]);
    for(let i=0;i<spots.length;i++){
      const [x,z]=spots[i],kind=alpine?'pine':i%6===0?'willow':i%4===0?'poplar':'oak';
      tree(root,x,z,.61+r()*.63,colors[i%colors.length],r,kind);
    }
    const patches=[];
    for(let i=0;i<220;i++){
      let x=(i%2?-1:1)*(8.4+r()*6),z=-13+r()*26;
      if(coastal&&x>7.7)continue;
      patches.push([x,z,.68+r()*.72]);
      if(i%12===0)stone(x,z,r,.7+r()*.7);
    }
    for(let i=0;i<48;i++)patches.push([-12+r()*24,-8.3-r()*5.5,.7+r()*.6]);
    vegetationPatches(r,patches,autumn?[0xc4ae72,0xb2aa6d,0xd3bf85]:[0x75a36f,0x91b981,0xaec987,0x8bb58b],autumn?[0xe5c279,0xeab68e,0xd7a098]:[0xfff4d8,0xefaac0,0xc6b6dc,0xf8d694]);
    setSeason(season);
  }

  function setSeason(index) {
    season=clamp(Number(index)||0,0,3);
    for(const {m,key} of grounds)m.map=terrainTex(groundKey(key));
    for(const {m,base,kind} of seasonMaterials.values()){
      let col=base,inherentlyAutumn=theme==='autumn';
      if(season===1&&!inherentlyAutumn)col=rgbMix(base,0x73a765,kind==='grass'?.35:.20);
      if(season===2&&!inherentlyAutumn&&kind!=='evergreen')col=rgbMix(base,kind==='grass'?0xb6a86c:0xd5a45c,kind==='grass'?.64:.58);
      if(season===3)col=rgbMix(base,kind==='evergreen'?0xaac5b7:kind==='grass'?0xd6e5d9:0xbac7b3,kind==='evergreen'?.30:kind==='grass'?.70:.60);
      m.color.setHex(col);
    }
    for(let o of snowCaps)o.visible=season===3||weather===4;
    // Do not mutate any user placement, save, or thematic backdrop settings.
  }

  function paintWeather(i) {
    // Keep architectural wet materials as before, with gentler actual wetness
    // and color cooling rather than a scene-wide black filter.
    const seen=new Set();
    for(let g of [root,buildRoot])g.traverse(o=>{
      let m=o.material;if(!o.isMesh||!m?.color||seen.has(m)||m.transparent||!m.userData?.architectural)return;
      seen.add(m);let orig=architecturalOriginal.get(m);
      if(!orig){orig={color:m.color.clone(),rough:m.roughness};architecturalOriginal.set(m,orig);}
      m.color.copy(orig.color);m.roughness=orig.rough;
      if(i===3){m.color.multiplyScalar(.85).lerp(new THREE.Color(0x96aeb1),.042);m.roughness=Math.min(.46,orig.rough);}
    });
  }
  function setWeather(i){
    if(weather!==i){particles=[];splashes=[];}
    weather=i;
    const fogColors=[0xc1e5e6,0xf1c6ae,0x506883,0xaac2c8,0xe0e9e7,0xcbdedd];
    const skies=[
      'radial-gradient(ellipse at 18% 17%,#fff8d929,transparent 50%),linear-gradient(180deg,#448fd0 0%,#68b6e0 37%,#a4dbeb 70%,#e2f2df 100%)',
      'radial-gradient(ellipse at 78% 60%,#ffedb7 0%,#f7bc9b 22%,transparent 58%),linear-gradient(175deg,#7688bc 0%,#cb9eb9 43%,#efc0ad 74%,#f8e7c5 100%)',
      'radial-gradient(ellipse at 30% 24%,#617a9f55,transparent 55%),linear-gradient(180deg,#122844 0%,#294968 52%,#5d8293 100%)',
      'radial-gradient(ellipse at 64% 35%,#d1deda77,transparent 54%),linear-gradient(180deg,#7796ab 0%,#a0b9c3 55%,#c3d6cf 100%)',
      'linear-gradient(180deg,#adc8db 0%,#d5e6ec 48%,#eff1e8 100%)',
      'radial-gradient(ellipse at 30% 44%,#f8f1d978,transparent 60%),linear-gradient(180deg,#9fbdcb 0%,#bfd7d9 50%,#dfebdf 100%)'
    ];
    viewport.style.background=skies[i]||skies[0];
    scene.fog=new THREE.Fog(fogColors[i]??fogColors[0],i===3?25:i===4?28:i===5?38:48,i===3?91:i===4?86:120);
    canvas.style.opacity=(i===3||i===4)?'1':'0';
    const skyTint=[0xffffff,0xffdbb4,0x8da4c8,0xcbd9dc,0xefefea,0xe3e9e5];
    for(let {m} of clouds){m.color.setHex(skyTint[i]??0xffffff);m.opacity=[.88,.85,.56,.87,.90,.88][i];}
    for(let b of waterBodies){
      b.m.color.setHex([0xffffff,0xf8e1c4,0x8faec8,0xc6e0dd,0xe1edeb,0xd9e5df][i]);
      b.m.roughness=i===3?.49:i===5?.37:.27;
    }
    for(let w of waves){w.m.opacity=w.opacity*[1,1.15,.60,.7,.82,.74][i];}
    for(let s of snowCaps)s.visible=season===3||i===4;
    paintWeather(i);viewport.classList.toggle('storm-weather',i===3);viewport.classList.toggle('overcast-weather',i===3||i===5||i===4);
  }
  function project(x,y,z){const p=new THREE.Vector3(x,y,z).project(camera);return [(p.x+1)*canvas.width/2,(1-p.y)*canvas.height/2,p.z];}
  function resize(){let w=viewport.clientWidth,h=viewport.clientHeight;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}}
  function isWater(x,z){
    for(let b of waterBodies){
      if(x<b.x-b.w/2||x>b.x+b.w/2||z<b.z-b.d/2||z>b.z+b.d/2)continue;
      if(b.orientation==='lake'&&z>shoreCurve(x,b.edge)+.42)return true;
      if(b.orientation==='coast'&&x>coastCurve(z,b.edge)+.10)return true;
      // Only actual visible water beside the promenade; never splash through
      // the dry building plot when a giant sea mesh underlies the terrain.
      if(b.orientation==='sea'&&(Math.abs(x)>14||z<-20)&&theme==='harbor')return true;
    }return false;
  }
  function initParticle(i){
    return {x:(rand()-.5)*36,y:rand()*12,z:-17+rand()*39,speed:i===3?8.6+rand()*5.8:.48+rand()*.73,wind:.25+rand()*.64,alpha:.27+rand()*.55,phase:rand()*TAU,size:.45+rand()*.9};
  }
  function animate(t){
    // Billboards follow even the software camera during orbit. Position
    // animation is only enabled for WebGL; no continuous CPU rerender churn.
    for(let c of clouds)c.o.quaternion.copy(camera.quaternion);
    if(t-last<33)return;const dt=Math.min(.105,(t-last)/1000||.033);last=t;clock+=dt;
    if(!soft){
      for(let w of waves){
        let shift=Math.sin(t*.00046+w.phase)*.20;
        if(w.orientation==='coast')w.o.position.z=shift;else w.o.position.x=shift;
        w.m.opacity=w.opacity*[1,1.15,.60,.70,.82,.74][weather]*(.87+.13*Math.sin(t*.0013+w.phase));
      }
      for(let c of clouds)c.o.position.x=c.x+Math.sin(t*.000035+c.phase)*1.0;
    }
    if(weather!==3&&weather!==4){ctx.clearRect(0,0,canvas.width,canvas.height);return;}
    resize();ctx.clearRect(0,0,canvas.width,canvas.height);
    const rain=weather===3,num=rain?260:155;
    while(particles.length<num)particles.push(initParticle(weather));
    for(let i=0;i<particles.length;i++){
      let p=particles[i];p.y-=p.speed*dt;p.x+=p.wind*dt*(rain?1.7:.36)+(!rain?Math.sin(clock*1.4+p.phase)*dt*.45:0);
      p.z+=!rain?Math.cos(clock*.9+p.phase)*dt*.20:0;
      if(p.y<0){
        if(rain&&isWater(p.x,p.z)&&splashes.length<85)splashes.push({x:p.x,z:p.z,t:0});
        p=particles[i]=initParticle(weather);p.y=9+rand()*4;
      }
      const a=project(p.x,p.y,p.z);
      if(a[0]<-40||a[0]>canvas.width+40||a[1]<-40||a[1]>canvas.height+40||a[2]>1||a[2]<-1)continue;
      const close=clamp((p.z+16)/35),alpha=p.alpha*(.43+close*.48);
      if(rain){
        const b=project(p.x-p.wind*.092,p.y+p.speed*(.022+.015*p.size),p.z);
        ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineWidth=.58+close*.73;ctx.strokeStyle='rgba(221,239,239,'+alpha*.76+')';ctx.stroke();
      }else{
        let rad=.46+p.size*(.66+close*.65);ctx.fillStyle='rgba(248,250,244,'+alpha+')';ctx.beginPath();ctx.arc(a[0],a[1],rad,0,TAU);ctx.fill();
      }
    }
    // Project a circle in world-horizontal coordinates to form the correct,
    // camera-dependent ellipse on the lake. Two expanding rings soften rain.
    for(let s of splashes){
      s.t+=dt;let strength=Math.max(0,1-s.t/.73);
      for(let k=0;k<2;k++){
        let age=s.t-k*.11;if(age<0)continue;let r=.045+age*.52;
        ctx.beginPath();
        for(let j=0;j<=16;j++){
          let a=j*TAU/16,p=project(s.x+Math.cos(a)*r,-.065,s.z+Math.sin(a)*r);
          if(j===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);
        }
        ctx.strokeStyle='rgba(227,246,232,'+strength*(k?.22:.53)+')';ctx.lineWidth=k?.6:.85;ctx.stroke();
      }
    }splashes=splashes.filter(s=>s.t<.73);
  }
  function reset(){
    waves=[];waterBodies=[];clouds=[];foliage=[];grounds=[];snowCaps=[];particles=[];splashes=[];
    // Shared, reusable albedo palettes persist; materials and ridge textures
    // belonging to the discarded terrain are disposed deterministically.
    for(let m of ownedMaterials)if(m!==bark&&m!==barkLight)m.dispose();ownedMaterials.clear();materialCache.clear();seasonMaterials.clear();
    // bark constants above are cached materials: recreate their cache on the
    // next biome by retaining shared instances via these two registrations.
    ownedMaterials.add(bark);ownedMaterials.add(barkLight);materialCache.set('bark',bark);materialCache.set('barkLight',barkLight);
    for(let t of transientTextures)t.dispose();transientTextures.clear();last=0;
  }
  return {scenery,distant,landscape,setWeather,setSeason,animate,reset,resize};
};
