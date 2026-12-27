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
    const r=seed(randomSeed),nx=36,nz=15,pts=[];
    for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++){
      let u=x/nx*2-1,v=z/nz*2-1,fall=Math.max(0,1-Math.abs(u)**1.65-Math.abs(v)**1.5);
      let h=height*fall*(.81+.14*Math.sin((u+.7)*7+randomSeed)+.09*Math.sin(u*13+v*4))+
        height*fall*.14*r();
      pts.push([cx+u*width*.5,h-.6,cz+v*depth*.5]);
    }
    const buckets=palette.map(()=>[]);
    function tri(a,b,c){const h=(pts[a][1]+pts[b][1]+pts[c][1])/3;
      const snow=h>height*.63,shade=snow?palette.length-1:Math.max(0,Math.min(palette.length-2,Math.floor(h/height*4)+(r()<.30?1:0)));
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
        const col=new THREE.Color(c).lerp(new THREE.Color(j%2?0xd2d199:0x416b66),.1+r()*.18);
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
    ridge(root,-15,-31,27,14,4.3,[0x608cb3,0x547fa8,0x729bb9,0xf3ebe0],17);
    ridge(root,6,-36,30,15,5.3,[0x5c91b6,0x4d80a8,0x739fb7,0xf6f4e7],3);
    ridge(root,21,-29,24,13,4.1,[0x6e9db5,0x6894aa,0x90b2bd,0xf0efe2],67);
    ridge(root,-12,-19,26,12,1.95,[0x88aa7b,0x729b79,0x8aaf8c,0xa5b688],9);
    ridge(root,13,-20,26,11,2.2,[0x8bac84,0x6f9875,0x9aae88,0xa9bd96],28);
    // Foreground and far grove outside buildable area. Distinct branches, palette, heights.
    for(let i=0;i<20;i++){
      const x=i<9?-15+r()*6:i<16?9+r()*7:-9+r()*18,z=i<16?-8+r()*10:-11-r()*3;
      tree(root,x,z,.7+r()*.85,[0x8ea66f,0x7d9e71,0x96b477][i%3],r);
    }
    // Fine grass tuft / reed geometry around shore and field perimeter only.
    for(let i=0;i<145;i++){
      let x=(r()-.5)*28,z=i<70?3.63+delta+r()*.36:-8+r()*2;
      if(i<70&&Math.abs(x)<3.8)continue;
      const stem=.06+r()*.20;for(let j=0;j<3;j++)limb(root,j%2?0x8da96a:0xb7bf81,[x+j*.04,0,z],[x+(r()-.5)*.17,stem+r()*.08,z+.04],.009);
      if(i%5===0){const y=stem+.03;for(let j=0;j<4;j++)sphere(root,0xe8dfbc,x+.025*Math.cos(j*1.57),y,z+.025*Math.sin(j*1.57),.025,.018,.025)}
    }
    // Reflection-colored highlights and glints in the water. Not a repeating screen filter.
    for(let i=0;i<105;i++){
      let x=(r()-.5)*46,z=4.4+delta+r()*15,ww=.14+r()*1.25,dd=.015+r()*.05;
      const c=i%7===0?0xe6e9d3:i%3===0?0x94bab7:0x649ca5;
      const mat=new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:.20+r()*.30,roughness:.25});
      let m=box(root,mat,x,-.043,z,ww,.004,dd);m.castShadow=false;animatedWater.push({m,x,ww,phase:r()*9});
    }
    for(let i=0;i<8;i++){
      let cloud=group();skyRoot.add(cloud);
      cloud.position.set(-28+i*8,4.8+r()*.8,-27-r()*12);
      for(let j=0;j<5;j++)sphere(cloud,0xecefe2,(j-2)*.68,.1*Math.sin(j),0,.75,.28+.12*(j%2),.41);
      clouds.push({cloud,x:cloud.position.x,phase:r()*6});
    }
  }
  function setWeather(i){
    if(weather!==i){particles=[];splashes=[]}
    weather=i;
    const colors=[0xc5dce0,0xe7b9b2,0x344b72,0x93aab7,0xc7d9de,0xb8ced1];
    scene.fog=new THREE.Fog(colors[i],i===3?29:i===4?32:i===5?34:42,i===3?77:i===4?84:95);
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
  return {scenery,setWeather,animate,reset:()=>{animatedWater=[];clouds=[];wetSurfaces=[]},resize};
};
