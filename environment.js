/* Original terrain, atmospheric weather and perspective-projected precipitation. */
window.SunlitEnvironment = function(H) {
  const {THREE,mesh,box,sphere,ico,cyl,limb,group,seed,material,grass,water,root,skyRoot,scene,camera,viewport,soft,buildRoot}=H;
  const originalMaterials=new WeakMap();
  let shoreLine=4.05;
  let animatedWater=[],wetSurfaces=[],clouds=[],weather=0,canvas=document.getElementById('weather-fx'),ctx=canvas.getContext('2d'),particles=[],splashes=[],last=0,weatherClock=0;
  const rand=seed(71825);
  function texturedGround(g,mat,x,z,w,d,y,rx,rz){
    let geom=new THREE.BoxGeometry(w,.08,d);let uv=geom.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*rx,uv.getY(i)*rz);
    let m=mesh(g,geom,mat,x,y,z);m.userData.ownGeometry=true;m.castShadow=false;return m;
  }
  function ridge(g,cx,cz,width,depth,height,palette,randomSeed){
    const r=seed(randomSeed),nx=42,nz=18,pts=[];
    for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++){
      let u=x/nx*2-1,v=z/nz*2-1,fall=Math.max(0,1-Math.abs(u)**1.65-Math.abs(v)**1.5);
      let h=height*fall*(.81+.14*Math.sin((u+.7)*7+randomSeed)+.09*Math.sin(u*13+v*4))+
        height*fall*.08*r();
      pts.push([cx+u*width*.5,h-.6,cz+v*depth*.5]);
    }
    const buckets=palette.map(()=>[]);
    function tri(a,b,c){const h=(pts[a][1]+pts[b][1]+pts[c][1])/3;
      const snow=h>height*.63,shade=snow?palette.length-1:Math.max(0,Math.min(palette.length-2,Math.floor(h/height*4)+(r()<.18?1:0)));
      buckets[shade].push(...pts[a],...pts[b],...pts[c]);}
    for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
      let i=z*(nx+1)+x;tri(i,i+nx+1,i+1);tri(i+1,i+nx+1,i+nx+2);
    }
    for(let i=0;i<buckets.length;i++)if(buckets[i].length){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(buckets[i],3));geo.computeVertexNormals();
      const m=mesh(g,geo,new THREE.MeshStandardMaterial({color:palette[i],roughness:1,side:THREE.DoubleSide}),0,0,0);m.userData.ownGeometry=true;m.castShadow=false;}
  }
  function tree(g,x,z,scale,c,r){
    const t=group();g.add(t);t.position.set(x,0,z);t.scale.setScalar(scale);
    // Tapered trunk, physically branching silhouette and clustered canopy.
    limb(t,0x8b7357,[0,-.01,0],[.05,2.2,.04],.105);
    limb(t,0xa18a65,[.02,.12,0],[.07,1.6,.04],.061);
    for(let i=0;i<7;i++){
      let a=i*2.399+r()*.30,px=Math.cos(a)*(.46+r()*.33),pz=Math.sin(a)*(.42+r()*.30),py=1.65+r()*.76;
      limb(t,0x8e7759,[.03,.8+i*.12,.02],[px,py,pz],.037);
      for(let j=0;j<13;j++){
        const col=new THREE.Color(c).lerp(new THREE.Color(j%2?0xd3e6a1:0x2c8959),.1+r()*.18);
        ico(t,col.getHex(),px+(r()-.5)*.49,py+(r()-.5)*.38,pz+(r()-.5)*.45,.16+r()*.12,.13+r()*.11,.16+r()*.12);
      }
    }
    return t;
  }
  function scenery(shoreZ=4.05,variant='lake'){
    shoreLine=shoreZ;const delta=shoreZ-4.05;
    animatedWater=[];wetSurfaces=[];clouds=[];const r=seed(1738);
    const groundMat=grass();
    // Broad land beyond the selectable plot. No floating cube or slab edging.
    texturedGround(root,groundMat,0,-11+delta/2,48,30+delta,-.045,9,6);
    const shore=material('stone',0xdacdb0);if(variant==='tea'){texturedGround(root,material('stone',0xf0e0c6),0,shoreZ-.65,37,1.15,.015,7,1);}
    for(let x=-22;x<23;x+=1){
      let z=4.02+delta+Math.sin(x*.27)*.32+Math.sin(x*.82)*.09;
      texturedGround(root,shore,x,z,.99,.70,.005,1,.45);
      if(Math.abs(x)>6.5)for(let j=0;j<3;j++)ico(root,[0xa2aa92,0xb9b9a4,0x8e9e8c][j],x+(r()-.5)*.65,.09+r()*.06,z+(r()-.5)*.36,.15+r()*.24,.07+r()*.11,.12+r()*.22);
    }
    const lakeMat=water();
    lakeMat.roughness=.17;lakeMat.metalness=.22;
    texturedGround(root,lakeMat,0,13+delta,64,18,-.09,5,2);
    // Travel toward distant mountains: shore on the far side, slopes with multiple color zones.
    ridge(root,-17,-33,30,14,2.6,[0x4f99c0,0x629fc9,0x8ac3df,0xd5edf5],17);
    ridge(root,4,-39,34,16,3.0,[0x4c87b8,0x619bc8,0x8abada,0xe5f2f6],3);
    ridge(root,22,-33,29,12,2.3,[0x62a6c0,0x7cbacb,0x99d0dc,0xd9f1f1],67);
    ridge(root,-14,-20,28,12,2.2,[0x65ae79,0x7dbd78,0x8ed098,0xc4dfa0],9);
    ridge(root,14,-22,28,11,2.5,[0x4b9d75,0x74ba8c,0x9acb99,0xbadfba],28);
    // Foreground and far grove outside buildable area. Distinct branches, palette, heights.
    // A smaller, cooler tree line makes depth legible without crowding the plot.
    for(let i=0;i<38;i++){
      const x=-24+r()*48,z=-15.4-r()*3.6,h=.65+r()*.75;
      if(Math.abs(x)<3&&i%2)continue;
      const col=[0x438f73,0x6eae7c,0x78b687,0x549f80][i%4];
      cyl(root,0x8c8e64,x,h*.28,z,.034,h*.56);
      ico(root,col,x,h*.75,z,.27+r()*.15,h*.50,.28+r()*.14);
    }
    for(let i=0;i<20;i++){
      const x=i<9?-15+r()*6:i<16?9+r()*7:-9+r()*18,z=i<16?-8+r()*10:-11-r()*3;
      tree(root,x,z,.7+r()*.85,[0x6baa70,0x55a578,0x9bc970][i%3],r);
    }
    // Fine grass tuft / reed geometry around shore and field perimeter only.
    for(let i=0;i<145;i++){
      let x=(r()-.5)*28,z=i<70?3.63+delta+r()*.36:-8+r()*2;
      if(i<70&&Math.abs(x)<3.8)continue;
      const stem=.06+r()*.20;for(let j=0;j<3;j++)limb(root,j%2?0x65a864:0xb4d380,[x+j*.04,0,z],[x+(r()-.5)*.17,stem+r()*.08,z+.04],.009);
      if(i%5===0){const y=stem+.03;for(let j=0;j<4;j++)sphere(root,[0xfff4d6,0xeec1cd,0xf9d98b][i%3],x+.025*Math.cos(j*1.57),y,z+.025*Math.sin(j*1.57),.025,.018,.025)}
    }
    // Reflection-colored highlights and glints in the water. Not a repeating screen filter.
    for(let i=0;i<105;i++){
      let x=(r()-.5)*46,z=4.4+delta+r()*15,ww=.14+r()*1.25,dd=.015+r()*.05;
      const c=i%7===0?0xf2fff3:i%3===0?0x9fe1df:0x36a5be;
      const mat=new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:.20+r()*.30,roughness:.25});
      let m=box(root,mat,x,-.043,z,ww,.004,dd);m.castShadow=false;animatedWater.push({m,x,ww,phase:r()*9});
    }
    for(let i=0;i<8;i++){
      let cloud=group();skyRoot.add(cloud);
      cloud.position.set(-27+i*8,2.85+r()*.42,-24-r()*6);
      for(let j=0;j<5;j++)sphere(cloud,0xfffcf3,(j-2)*.81,.07*Math.sin(j),0,.96,.24+.16*(j%2),.45);
      clouds.push({cloud,x:cloud.position.x,phase:r()*6});
    }
  }
  function distant(theme){
    const r=seed(563+theme.length*9);
    const evening=theme==='harbor',coastal=theme==='coast'||evening,autumn=theme==='autumn',alpine=theme==='alpine';
    const far=autumn?[0xc99165,0xe3b47c,0xf3d6a0,0xffe9c2]:alpine?[0x6097b4,0x7dacc4,0xb0d7e2,0xf7fbf6]:coastal?[0x52a0b5,0x70b7c8,0x9dd6d8,0xe4f6ec]:[0x6faebe,0x8cc8cb,0xaddddd,0xe1f2d5];
    const near=autumn?[0xb9834e,0xdca65e,0xe9c176,0xf0d794]:alpine?[0x589c88,0x80baa4,0xa4d7be,0xe6f2e6]:[0x63b282,0x88ca91,0xabd8a1,0xd7e7bc];
    if(!coastal){
      texturedGround(root,new THREE.MeshStandardMaterial({color:autumn?0xe6bf85:alpine?0xb8d5c8:0xa9d996,roughness:1}),0,-12,90,70,-.15,1,1);
    }else{
      texturedGround(root,new THREE.MeshStandardMaterial({color:0x55bad2,roughness:.28}),0,-10,96,70,-.12,1,1);
      for(let i=0;i<75;i++){const x=-33+r()*66,z=-30+r()*22;box(root,i%5?0x97dfe1:0xe6faf1,x,-.07,z,.23+r()*1.8,.009,.045+r()*.035).castShadow=false;}
    }
    for(let i=0;i<3;i++)ridge(root,-25+i*25,-31-r()*6,34,14,alpine?3.8+r()*1.8:1.9+r()*.8,far,20+i*17);
    if(!coastal)for(let i=0;i<2;i++)ridge(root,-15+i*30,-20,28,11,2.0,near,40+i*16);
    for(let i=0;i<6;i++){
      const cloud=group();skyRoot.add(cloud);cloud.position.set(-22+i*9,4.2+r()*.9,-24-r()*6);
      for(let j=0;j<5;j++)sphere(cloud,evening?0xffe3c5:0xfffbed,(j-2)*.81,.09*Math.sin(j),0,.90,.22+.10*(j%2),.43);
      clouds.push({cloud,x:cloud.position.x,phase:r()*6});
    }
  }
  function landscape(theme){
    const r=seed(731+theme.length*37),coastal=theme==='coast',autumn=theme==='autumn',alpine=theme==='alpine';
    const ground=coastal?0xa8d68d:autumn?0xd6cb84:alpine?0xb5d9bf:0xa2d68d;
    const turf=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,map:H.landscapeMap(autumn?'autumn':alpine?'alpine':'grassDemo')});
    // All seven backgrounds share the same flat, unrestricted 15x15 building area.
    // Terrain extends well beyond the plot, rather than appearing as a floating cube.
    if(coastal){
      const green=new THREE.MeshStandardMaterial({color:0xcdebb4,map:grass().map,roughness:1});
      texturedGround(root,green,-10,-3,36,54,-.04,7,9);
      texturedGround(root,material('stone',0xf5dca9),8.8,0,3.7,54,-.055,1,8);
      texturedGround(root,water(),18,0,16,54,-.10,4,10);
      for(let i=0;i<120;i++){
        let x=10.1+r()*14,z=-24+r()*48;
        const mat=new THREE.MeshStandardMaterial({color:i%5===0?0xf4fff4:0x94e6e1,transparent:true,opacity:.32,roughness:.3});
        let m=box(root,mat,x,-.049,z,.09+r()*.24,.005,.55+r()*1.16);m.castShadow=false;animatedWater.push({m,x,ww:.13+r()*.28,phase:r()*7});
      }
    }else{
      // Use the full-color grass texture with a light per-biome tint, rather than double darkening it.
      texturedGround(root,turf,0,-2,56,49,-.04,9,8).userData.biomeGrass=true;
    }
    const colors=autumn?[0xdc9650,0xf0b25d,0xc97550,0xe3c46d]:alpine?[0x499779,0x659f89,0x7bbca7,0x94c9a7]:[0x69b16e,0x85c778,0x56a879,0xa1cf84];
    for(let i=0;i<26;i++){
      const x=i<11?-15+r()*6:i<20?9.5+r()*6:-9+r()*18,z=i<20?-12+r()*24:-12-r()*5;
      if(coastal&&x>8)continue;
      if(alpine){const h=.9+r()*1.1;cyl(root,0x8c765d,x,h*.25,z,.058,h*.5);for(let j=0;j<3;j++){let con=new THREE.ConeGeometry(.46-j*.09,.72,11);mesh(root,con,colors[i%4],x,h*.58+j*.35,z).userData.ownGeometry=true}}
      else tree(root,x,z,.55+r()*.60,colors[i%4],r);
    }
    // Small wildflower patches are outside the plot and never obstruct construction.
    for(let i=0;i<100;i++){
      const x=(i%2?-1:1)*(8.4+r()*5),z=-13+r()*25;if(coastal&&x>8)continue;
      const col=autumn?[0xe8c46c,0xf2cb89,0xd88767][i%3]:[0xfff4d3,0xf2a9be,0xc6afd9,0xffd985][i%4];
      const h=.09+r()*.12;limb(root,0x6eab70,[x,0,z],[x+.04,h,z],.009);for(let j=0;j<3;j++)sphere(root,col,x+.04+.024*Math.cos(j*2.094),h,z+.023*Math.sin(j*2.094),.026,.017,.026);
    }
  }
  function setWeather(i){
    if(weather!==i){particles=[];splashes=[]}
    weather=i;
    const colors=[0xb4e0ed,0xf2c1bd,0x344b72,0x93aab7,0xd0e7ed,0xb8ced1];
    scene.fog=new THREE.Fog(colors[i],i===3?29:i===4?32:i===5?34:54,i===3?77:i===4?84:115);
    canvas.style.opacity=(i===3||i===4)?'1':'0';
    // Materials react to wet weather and regain their dry values when it clears.
    const seen=new Set();for(let g of [root,buildRoot])g.traverse(o=>{
      let m=o.material;if(!o.isMesh||!m?.color||seen.has(m)||m.transparent)return;seen.add(m);
      if(!m.userData?.architectural)return;
      let orig=originalMaterials.get(m);if(!orig){orig={color:m.color.clone(),rough:m.roughness};originalMaterials.set(m,orig)}
      m.color.copy(orig.color);m.roughness=orig.rough;
      if(i===3){m.color.multiplyScalar(.78);m.roughness=Math.min(.42,orig.rough)}
    });
    for(const w of animatedWater){w.m.material.opacity=i===3?.48:i===2?.16:.32;w.m.scale.z=i===3?.065:.035}
    viewport.classList.toggle('storm-weather',i===3);viewport.classList.toggle('overcast-weather',i===3||i===5||i===4);
  }
  function project(x,y,z){
    const p=new THREE.Vector3(x,y,z).project(camera);
    return [(p.x+1)*canvas.width/2,(1-p.y)*canvas.height/2,p.z];
  }
  function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}}
  function initParticle(i){return {x:(rand()-.5)*32,y:rand()*10,z:-12+rand()*28,speed:i===3?9+rand()*6:.38+rand()*.7,wind:.25+rand()*.8,alpha:.20+rand()*.55,phase:rand()*6}}
  function animate(t){
    if(t-last<33)return;let dt=Math.min(.10,(t-last)/1000||.033);last=t;weatherClock+=dt;
    if(!soft)for(let w of animatedWater){w.m.position.x=w.x+Math.sin(t*.0008+w.phase)*.35;w.m.scale.x=w.ww*(.85+.15*Math.sin(t*.001+w.phase))}
    if(!soft)for(let c of clouds)c.cloud.position.x=c.x+Math.sin(t*.00012+c.phase)*1.6;
    if(weather!==3&&weather!==4){ctx.clearRect(0,0,canvas.width,canvas.height);return}
    resize();ctx.clearRect(0,0,canvas.width,canvas.height);
    const rain=weather===3,num=rain?240:135;
    while(particles.length<num)particles.push(initParticle(weather));
    for(let i=0;i<particles.length;i++){
      let p=particles[i];p.y-=p.speed*dt;p.x+=p.wind*dt*(rain?2:.5)+(!rain?Math.sin(weatherClock*2+p.phase)*dt*.4:0);
      if(p.y<.0){if(rain&&p.z>shoreLine-.35&&splashes.length<65)splashes.push({x:p.x,z:p.z,t:0});p=particles[i]=initParticle(weather);p.y=8+rand()*4}
      const a=project(p.x,p.y,p.z);if(a[0]<-30||a[0]>canvas.width+30||a[1]<-30||a[1]>canvas.height+30||a[2]>1)continue;
      if(rain){const b=project(p.x-p.wind*.085,p.y+p.speed*.034,p.z);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineWidth=.65+(1-a[2])*.35;ctx.strokeStyle='rgba(231,245,248,'+(p.alpha*.72)+')';ctx.stroke()}
      else{let rad=Math.max(.65,Math.min(2.6,1.0+(1-a[2])*.7+p.alpha));ctx.fillStyle='rgba(247,251,250,'+p.alpha+')';ctx.beginPath();ctx.arc(a[0],a[1],rad,0,Math.PI*2);ctx.fill()}
    }
    for(let s of splashes){s.t+=dt;const p=project(s.x,-.03,s.z),q=project(s.x+.12+s.t*.45,-.03,s.z);let rad=Math.max(.3,Math.abs(q[0]-p[0]));if(p[0]>0&&p[0]<canvas.width){ctx.strokeStyle='rgba(215,235,228,'+Math.max(0,.6-s.t)+')';ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(p[0],p[1],rad,rad*.24,0,0,Math.PI*2);ctx.stroke()}}
    splashes=splashes.filter(s=>s.t<.6);
  }
  return {scenery,distant,landscape,setWeather,animate,reset:()=>{animatedWater=[];clouds=[];wetSurfaces=[]},resize};
};
