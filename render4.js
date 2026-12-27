/* SunlitGarden 4.0. Orthographic software renderer with genuine directional
 * shadow mapping and stable contact occlusion. Works without a GPU and shares
 * the exact Three.js meshes, UVs, and camera used for game picking.
 */
(function(root){
'use strict';
function software(canvas,THREE){
 const ctx=canvas.getContext('2d',{alpha:true}),buffer=document.createElement('canvas'),out=buffer.getContext('2d');
 let w=1,h=1,W=1,H=1,frame,depth,receive,waterMask,shadowSun,shadowVP,shadowData,shadowTime=-Infinity;
 const texCache=new WeakMap(),colorCache=new WeakMap(),S=384,SHADOW_RANGE=15.9,DEPTH_BIAS=.0022;
 const shadowDepth=new Float32Array(S*S);
 const moods=[
  {ambient:.69,direct:.45,tint:[1.045,1.015,.97],shadow:.34,ao:.15,emit:.34},
  {ambient:.55,direct:.43,tint:[1.14,.96,.83],shadow:.38,ao:.12,emit:.53},
  {ambient:.31,direct:.16,tint:[.78,.93,1.16],shadow:.15,ao:.10,emit:1.14},
  {ambient:.64,direct:.16,tint:[.88,.98,1.045],shadow:.11,ao:.13,emit:.55},
  {ambient:.78,direct:.22,tint:[.94,1.01,1.08],shadow:.19,ao:.13,emit:.47},
  {ambient:.72,direct:.20,tint:[.96,1.01,1.045],shadow:.10,ao:.13,emit:.42}
 ];
 const V=new THREE.Vector3(),world=new THREE.Vector3(),N=new THREE.Vector3(),Nmat=new THREE.Matrix3(),P=new THREE.Matrix4(),M=new THREE.Matrix4(),Q=new THREE.Matrix4();
 function pixels(img,version=0){
  if(!img)return null;const old=texCache.get(img);if(old&&old.version===version)return old.data;
  try{let t=document.createElement('canvas');t.width=img.width;t.height=img.height;if(!t.width||!t.height)return null;let c=t.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0,t.width,t.height);let data=c.getImageData(0,0,t.width,t.height);texCache.set(img,{version,data});return data}catch{return null}
 }
 // When maps are CanvasTextures, their resolution is already suitable for CPU sampling.
 function vertexPigments(attr){
  if(!attr)return null;let entry=colorCache.get(attr);if(entry&&entry.version===attr.version)return entry.data;
  const a=new Float32Array(attr.count*3),srgb=v=>v<=.0031308?12.92*v:1.055*Math.max(0,v)**(1/2.4)-.055;
  for(let i=0;i<attr.count;i++){a[3*i]=srgb(attr.getX(i));a[3*i+1]=srgb(attr.getY(i));a[3*i+2]=srgb(attr.getZ(i))}
  colorCache.set(attr,{version:attr.version,data:a});return a;
 }
 function wrap(v,mode){if(mode===THREE.ClampToEdgeWrapping)return Math.min(.999999,Math.max(0,v));let q=v-Math.floor(v);return mode===THREE.MirroredRepeatWrapping&&Math.floor(v)%2!==0?1-q:q}
 function projectedVertices(o,vp,sx,sy){
  const a=o.geometry.attributes.position,arr=new Float32Array(a.count*3);
  P.multiplyMatrices(vp,o.matrixWorld);
  for(let i=0;i<a.count;i++){
   V.fromBufferAttribute(a,i).applyMatrix4(P);let j=i*3;
   arr[j]=(V.x+1)*sx*.5;arr[j+1]=(1-V.y)*sy*.5;arr[j+2]=V.z;
  }
  return arr;
 }
 function shadowTriangle(a,b,c,arr){
  const ax=arr[a],ay=arr[a+1],az=arr[a+2],bx=arr[b],by=arr[b+1],bz=arr[b+2],cx=arr[c],cy=arr[c+1],cz=arr[c+2];
  const dx1=bx-ax,dy1=by-ay,dx2=cx-ax,dy2=cy-ay,det=dx1*dy2-dy1*dx2;if(Math.abs(det)<.001)return;
  const xmin=Math.max(0,Math.floor(Math.min(ax,bx,cx))),xmax=Math.min(S-1,Math.ceil(Math.max(ax,bx,cx)));
  const ymin=Math.max(0,Math.floor(Math.min(ay,by,cy))),ymax=Math.min(S-1,Math.ceil(Math.max(ay,by,cy)));
  if(xmax<xmin||ymax<ymin)return;
  const inv=1/det,dz1=bz-az,dz2=cz-az,step0=dy2*inv,step1=-dy1*inv;
  for(let y=ymin;y<=ymax;y++){
   const rx=xmin+.5-ax,ry=y+.5-ay;let u=(rx*dy2-ry*dx2)*inv,v=(dx1*ry-dy1*rx)*inv;
   let k=y*S+xmin;
   for(let x=xmin;x<=xmax;x++,u+=step0,v+=step1,k++){
    if(u<-.0001||v<-.0001||1-u-v<-.0001)continue;
    const z=az+u*dz1+v*dz2;if(z<shadowDepth[k])shadowDepth[k]=z;
   }
  }
 }
 function makeShadow(scene,sun,dir,now){
  // Rebuild at most twice per second; slow-moving animals and leaves do not need
  // a full shadow pass every rendered screen refresh. Camera motion never changes
  // the sun's world-space shadow coordinate system.
  if(shadowVP&&shadowSun&&shadowSun.distanceToSquared(dir)<.0001&&now-shadowTime<400)return;
  const view=new THREE.OrthographicCamera(-SHADOW_RANGE,SHADOW_RANGE,SHADOW_RANGE,-SHADOW_RANGE,.1,80);
  view.position.copy(dir).multiplyScalar(38).add(new THREE.Vector3(0,1,0));view.lookAt(0,1,0);view.updateMatrixWorld(true);
  shadowVP=new THREE.Matrix4().multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
  shadowSun=dir.clone();shadowTime=now;shadowDepth.fill(Infinity);
  scene.traverseVisible(o=>{
   if(!o.isMesh||!o.castShadow||o.userData?.noSoftwareShadow)return;
   const g=o.geometry,a=g?.attributes?.position;if(!a||a.count<3)return;
   const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||m.transparent&&m.opacity<.75||m.isMeshBasicMaterial)return;
   if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;
   world.copy(bs.center).applyMatrix4(o.matrixWorld);const scale=o.matrixWorld.getMaxScaleOnAxis(),radius=bs.radius*scale;
   // Distant objects, expansive terrain slabs and self-illuminated effects do not
   // meaningfully cast shadows across the actual 15×15 building area.
   if(Math.abs(world.x)-radius>18||Math.abs(world.z)-radius>18||radius>12&&world.y<.2)return;
   const arr=projectedVertices(o,shadowVP,S,S),idx=g.index,count=idx?idx.count:a.count;
   for(let i=0;i<count;i+=3)shadowTriangle(3*(idx?idx.getX(i):i),3*(idx?idx.getX(i+1):i+1),3*(idx?idx.getX(i+2):i+2),arr);
  });
  shadowData=shadowDepth;
 }
 function softenShadows(rgba,mood,camera,dir){
  const proj=Q.multiplyMatrices(shadowVP,M.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)).elements;
  // View is orthographic: light-space coordinate is a linear function of the
  // screen X/Y and depth. Reconstruct the visible point from final z-buffer,
  // not from every overdrawn triangle.
  const x0=proj[12]-proj[0]+proj[4],y0=proj[13]-proj[1]+proj[5],z0=proj[14]-proj[2]+proj[6];
  const dx0=proj[0]*2/W,dx1=proj[1]*2/W,dx2=proj[2]*2/W;
  const dy0=proj[4]*-2/H,dy1=proj[5]*-2/H,dy2=proj[6]*-2/H;
  for(let y=0;y<H;y++){
   let ax=x0+(y+.5)*dy0+dx0*.5,ay=y0+(y+.5)*dy1+dx1*.5,az=z0+(y+.5)*dy2+dx2*.5;
   for(let x=0;x<W;x++,ax+=dx0,ay+=dx1,az+=dx2){
    let p=y*W+x,z=depth[p];if(!Number.isFinite(z)||receive[p]<2)continue;
    const sx=(ax+proj[8]*z+1)*S*.5,sy=(1-ay-proj[9]*z)*S*.5,sz=az+proj[10]*z;
    if(sx<1||sy<1||sx>S-2||sy>S-2)continue;
    let ix=Math.floor(sx-.5),iy=Math.floor(sy-.5),fx=sx-.5-ix,fy=sy-.5-iy;
    // Four comparison samples implement a tiny PCF penumbra. Bias tolerates
    // small masonry tiles and foliage without a z-fighting speckle pattern.
    const bias=DEPTH_BIAS+(1-receive[p]/255)*.0018,k=iy*S+ix,d=sz-bias;
    const c0=Number(shadowData[k]<d)*(1-fx)+Number(shadowData[k+1]<d)*fx;
    const c1=Number(shadowData[k+S]<d)*(1-fx)+Number(shadowData[k+S+1]<d)*fx;
    const mask=c0*(1-fy)+c1*fy;if(mask<.02)continue;
    let strength=mood.shadow*mask*(.42+.58*receive[p]/255),j=p*4;
    // Cool sky fill remains in cast shadow and gently neutralizes warm sun.
    rgba[j]*=1-strength;rgba[j+1]*=1-strength*.87;rgba[j+2]*=1-strength*.53;
   }
  }
 }
 // Very subtle contact shading around steps, wall edges and stacked ornament.
 // Requiring a nearby depth discontinuity avoids drawing black outlines on the sky.
 function reflectWater(scene,camera,rgba,viewProj,reflectables,mood){
  // A mirrored view of nearby actual objects/trees, clipped by the visible
  // water ID mask. Low-resolution raster and a small horizontal ripple offset
  // mimic the broken, soft reflection on moving water, not a static picture.
  let waterPixels=0;for(let i=0;i<waterMask.length;i+=16)if(waterMask[i])waterPixels++;
  if(waterPixels<100||!reflectables.length)return;
  const RW=Math.ceil(W*.5),RH=Math.ceil(H*.5),rd=new Float32Array(RW*RH),rgb=new Uint8ClampedArray(RW*RH*4);rd.fill(Infinity);
  const mirror=new THREE.Matrix4().makeScale(1,-1,1);mirror.elements[13]=-.17;
  const reflectedVP=new THREE.Matrix4().multiplyMatrices(viewProj,mirror);
  for(const o of reflectables){
   const g=o.geometry,a=g?.attributes?.position,m=Array.isArray(o.material)?o.material[0]:o.material;if(!a||!m)continue;
   if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere;
   world.copy(bs.center).applyMatrix4(o.matrixWorld);const radius=bs.radius*o.matrixWorld.getMaxScaleOnAxis();
   if(Math.abs(world.x)-radius>13||Math.abs(world.z)-radius>13||world.y+radius<.05||radius>7)continue;
   let pos=projectedVertices(o,reflectedVP,RW,RH),index=g.index,count=index?index.count:a.count;
   const c=m.color?.getHex()??0x9ab19c,em=m.emissive?.getHex()??0,emPower=m.emissiveIntensity||0;
   // Texture-detail is deliberately blurred in water; use its average pigment.
   const tx=pixels(m.map?.image,m.map?.version??0);let rc=(c>>16)&255,gc=(c>>8)&255,bc=c&255;
   if(tx){let ra=0,ga=0,ba=0,n=0;const data=tx.data,step=Math.max(4,Math.floor(data.length/25/4)*4);for(let i=0;i<data.length;i+=step){ra+=data[i];ga+=data[i+1];ba+=data[i+2];n++}rc*=ra/(255*n);gc*=ga/(255*n);bc*=ba/(255*n)}
   const reflColor=[Math.min(255,rc*(mood.ambient+.23)*mood.tint[0]+((em>>16)&255)*emPower*.42),Math.min(255,gc*(mood.ambient+.23)*mood.tint[1]+((em>>8)&255)*emPower*.42),Math.min(255,bc*(mood.ambient+.24)*mood.tint[2]+(em&255)*emPower*.42)];
   for(let i=0;i<count;i+=3){
    let ia=3*(index?index.getX(i):i),ib=3*(index?index.getX(i+1):i+1),ic=3*(index?index.getX(i+2):i+2);
    let ax=pos[ia],ay=pos[ia+1],az=pos[ia+2],bx=pos[ib],by=pos[ib+1],bz=pos[ib+2],cx=pos[ic],cy=pos[ic+1],cz=pos[ic+2];
    const dx1=bx-ax,dy1=by-ay,dx2=cx-ax,dy2=cy-ay,det=dx1*dy2-dy1*dx2;
    if(Math.abs(det)<.01||det<0&&m.side!==THREE.DoubleSide)continue;
    const xmin=Math.max(0,Math.floor(Math.min(ax,bx,cx))),xmax=Math.min(RW-1,Math.ceil(Math.max(ax,bx,cx))),ymin=Math.max(0,Math.floor(Math.min(ay,by,cy))),ymax=Math.min(RH-1,Math.ceil(Math.max(ay,by,cy)));
    if(xmin>xmax||ymin>ymax)continue;const inv=1/det,step0=dy2*inv,step1=-dy1*inv,dz1=bz-az,dz2=cz-az;
    for(let y=ymin;y<=ymax;y++){
     const ry=y+.5-ay,rx=xmin+.5-ax;let u=(rx*dy2-ry*dx2)*inv,v=(dx1*ry-dy1*rx)*inv;
     for(let x=xmin;x<=xmax;x++,u+=step0,v+=step1){
      if(u<0||v<0||u+v>1)continue;let p=y*RW+x;const z=az+u*dz1+v*dz2;if(z>rd[p])continue;
      rd[p]=z;let k=p*4;rgb[k]=reflColor[0];rgb[k+1]=reflColor[1];rgb[k+2]=reflColor[2];rgb[k+3]=255;
     }
    }
   }
  }
  const t=performance.now()*.0005,strength=[.29,.34,.43,.15,.19,.23][api.weatherMode]||.26;
  for(let y=0;y<H;y++){
   const ry=Math.min(RH-1,Math.floor(y*.5)),distort=Math.sin(y*.16+t)*1.35+Math.sin(y*.052-t*.7)*1.1;
   for(let x=0;x<W;x++){
    const p=y*W+x;if(!waterMask[p])continue;const rx=Math.max(1,Math.min(RW-2,Math.floor(x*.5+distort+Math.sin(x*.018+y*.032)*.6)));
    let rr=0,gg=0,bb=0,n=0;for(let off=-1;off<=1;off++){let k=(ry*RW+rx+off)*4;if(!rgb[k+3])continue;rr+=rgb[k];gg+=rgb[k+1];bb+=rgb[k+2];n++}
    if(!n)continue;const j=p*4,mix=strength*n/3;rgba[j]=rgba[j]*(1-mix)+rr/n*mix*.93;rgba[j+1]=rgba[j+1]*(1-mix)+gg/n*mix;rgba[j+2]=rgba[j+2]*(1-mix)+bb/n*mix*1.04;
   }
  }
 }
 function warmLocalLight(rgba,camera,sources,mood){
  // Point lamps are evaluated at the visible world-space surface. They light
  // nearby paving, doors and walls, not a screen-fixed orange circle.
  if(!sources.length)return;
  const mat=M.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse).elements;
  const x0=mat[12]-mat[0]+mat[4],y0=mat[13]-mat[1]+mat[5],z0=mat[14]-mat[2]+mat[6],
    dx=[mat[0]*2/W,mat[1]*2/W,mat[2]*2/W],dy=[-mat[4]*2/H,-mat[5]*2/H,-mat[6]*2/H];
  const pxPerWorld=H/(camera.top-camera.bottom);
  for(const light of sources){
   const lp=light.pos.clone().project(camera),cx=(lp.x+1)*W*.5,cy=(1-lp.y)*H*.5,rr=light.radius*pxPerWorld;
   const xmin=Math.max(0,Math.floor(cx-rr)),xmax=Math.min(W-1,Math.ceil(cx+rr)),ymin=Math.max(0,Math.floor(cy-rr)),ymax=Math.min(H-1,Math.ceil(cy+rr));
   const lx=light.pos.x,ly=light.pos.y,lz=light.pos.z,r2=light.radius**2;
   for(let y=ymin;y<=ymax;y++){
    let a=x0+(y+.5)*dy[0]+(xmin+.5)*dx[0],b=y0+(y+.5)*dy[1]+(xmin+.5)*dx[1],c=z0+(y+.5)*dy[2]+(xmin+.5)*dx[2];
    for(let x=xmin;x<=xmax;x++,a+=dx[0],b+=dx[1],c+=dx[2]){
     const p=y*W+x,z=depth[p];if(!receive[p]||!Number.isFinite(z))continue;
     const u=a+mat[8]*z-lx,v=b+mat[9]*z-ly,w=c+mat[10]*z-lz,d2=u*u+v*v+w*w;
     if(d2>=r2)continue;
     const fall=1-d2/r2,lum=light.power*fall*fall,ix=p*4;
     // Soft shoulder limits the saturation of sandstone and ivory.
     rgba[ix]=Math.min(255,rgba[ix]+lum*(1-rgba[ix]/360));rgba[ix+1]=Math.min(255,rgba[ix+1]+lum*.69*(1-rgba[ix+1]/360));rgba[ix+2]=Math.min(255,rgba[ix+2]+lum*.31);
    }
   }
  }
 }
 function contactAO(rgba,mood){
  const step=W>800?3:2,off=[-step,step,-step*W,step*W];
  for(let y=step;y<H-step;y++)for(let x=step;x<W-step;x++){
   const p=y*W+x,z=depth[p];if(!Number.isFinite(z)||!receive[p])continue;
   let sum=0;
   for(let j of off){const k=depth[p+j];if(!Number.isFinite(k))continue;let d=z-k;if(d>.0008&&d<.009)sum+=Math.min(1,d/.004)}
   if(sum<.1)continue;let j=p*4,f=1-mood.ao*sum*.25;
   rgba[j]*=f;rgba[j+1]*=f;rgba[j+2]*=1-(1-f)*.78;
  }
 }
 const api={shadowMap:{},toneMappingExposure:1.2,weatherMode:0,shadowQuality:true,setPixelRatio(){},setSize(x,y){
  w=x;h=y;canvas.width=w;canvas.height=h;const scale=Math.min(1,1280/x,850/y);
  W=buffer.width=Math.max(1,Math.round(x*scale));H=buffer.height=Math.max(1,Math.round(y*scale));frame=out.createImageData(W,H);depth=new Float32Array(W*H);receive=new Uint8Array(W*H);waterMask=new Uint8Array(W*H);
 },invalidateShadows(){shadowTime=-Infinity},render(scene,camera){
  if(!frame)return;scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);const rgba=frame.data;rgba.fill(0);depth.fill(Infinity);receive.fill(0);waterMask.fill(0);
  const mood=moods[api.weatherMode]||moods[0],opaque=[],alpha=[],lines=[],lightSources=[],reflectables=[],viewProj=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow),light=sun?sun.position.clone().sub(sun.target.position).normalize():new THREE.Vector3(-.4,.85,.45).normalize();
  const doShadow=api.shadowQuality&&W>=300&&sun&&mood.shadow>.06;
  if(doShadow)makeShadow(scene,sun,light,performance.now());
  const a3=new THREE.Vector3(),b3=new THREE.Vector3(),c3=new THREE.Vector3(),n=new THREE.Vector3(),e3=new THREE.Vector3();
  const fog=scene.fog,fc=fog?.color?.getHex()??0,fr=(fc>>16)&255,fg=(fc>>8)&255,fb=fc&255;
  scene.traverseVisible(o=>{
   if(!o.geometry||(!o.isMesh&&!o.isLineSegments))return;
   const geom=o.geometry,attr=geom.attributes.position,idx=geom.index,uv=geom.attributes.uv,normal=geom.attributes.normal,mat=Array.isArray(o.material)?o.material[0]:o.material;
   if(!attr||!mat)return;
   const isWater=!!(o.userData?.waterSurface||mat.userData?.waterSurface);
   if(W>=300&&!isWater&&o.isMesh&&o.castShadow&&!mat.transparent&&!o.userData?.noGlowPool&&(o.userData?.uid||o.userData?.environmentOwned))reflectables.push(o);
   const pts=projectedVertices(o,viewProj,W,H);
   if(o.isLineSegments){for(let i=0;i<pts.length;i+=6)lines.push([pts.slice(i,i+3),pts.slice(i+3,i+6),mat.color?.getHex()??0x75bdad]);return}
   const color=mat.color?.getHex()??0x789b77,emissive=mat.emissive?.getHex()??0,em=emissive?(mat.emissiveIntensity||0):0;
   const er=(emissive>>16)&255,eg=(emissive>>8)&255,eb=emissive&255;
   if((api.weatherMode===1||api.weatherMode===2)&&!o.userData?.noGlowPool&&em>=.45&&er>eb*1.18&&eg>eb*1.07){
    if(!geom.boundingSphere)geom.computeBoundingSphere();const bs=geom.boundingSphere;
    const pos=bs.center.clone().applyMatrix4(o.matrixWorld);if(Math.abs(pos.x)<=12&&Math.abs(pos.z)<=12){
     const p=pos.clone().project(camera);if(Math.abs(p.x)<1.6&&Math.abs(p.y)<1.6)lightSources.push({pos,radius:Math.min(2.9,1.2+bs.radius*o.matrixWorld.getMaxScaleOnAxis()*1.7),power:api.weatherMode===2?52:22,rank:Math.abs(p.x)+Math.abs(p.y)})
    }
   }
   const map=mat.map,tex=pixels(map?.image,map?.version??0),tr=(color>>16)&255,tg=(color>>8)&255,tb=color&255,count=idx?idx.count:attr.count;
   const normalTex=mat.userData?.architectural&&W>=300?pixels(mat.normalMap?.image,mat.normalMap?.version??0):null;
   const pigment=mat.vertexColors?vertexPigments(geom.attributes.color):null;
   if(map?.matrixAutoUpdate)map.updateMatrix();const uvmat=map?.matrix?.elements;
   const texCoords=id=>{let u=uv.getX(id),v=uv.getY(id);if(uvmat){let U=uvmat[0]*u+uvmat[3]*v+uvmat[6];v=uvmat[1]*u+uvmat[4]*v+uvmat[7];u=U}return[u,map?.flipY===false?v:1-v]};
   const basic=mat.isMeshBasicMaterial,shadeIndoor=o.userData.indoor?1.05:1,arch=mat.userData?.architectural;
   // Curved models receive smooth interpolated vertex lighting, while masonry
   // and faceted rocks retain the deliberately painterly, small planes.
   const smooth=normal&&!mat.flatShading&&(geom.type==='SphereGeometry'||geom.type==='CylinderGeometry'||geom.type==='ConeGeometry'||geom.type==='TubeGeometry'||mat.userData?.smoothLighting||o.userData?.batched);
   let normals=null;
   if(smooth){Nmat.getNormalMatrix(o.matrixWorld);normals=new Float32Array(attr.count);for(let i=0;i<attr.count;i++){N.fromBufferAttribute(normal,i).applyMatrix3(Nmat).normalize();normals[i]=Math.max(0,N.dot(light));}}
   for(let i=0;i<count;i+=3){
    let ia=idx?idx.getX(i):i,ib=idx?idx.getX(i+1):i+1,ic=idx?idx.getX(i+2):i+2;
    const aa=ia*3,bb=ib*3,cc=ic*3,ax=pts[aa],ay=pts[aa+1],az=pts[aa+2],bx=pts[bb],by=pts[bb+1],bz=pts[bb+2],cx=pts[cc],cy=pts[cc+1],cz=pts[cc+2];
    const dx1=bx-ax,dy1=by-ay,dx2=cx-ax,dy2=cy-ay,det=dx1*dy2-dy1*dx2;
    if(det>=0&&mat.side!==THREE.DoubleSide||Math.abs(det)<.01)continue;
    const xmin=Math.max(0,Math.floor(Math.min(ax,bx,cx))),xmax=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),ymin=Math.max(0,Math.floor(Math.min(ay,by,cy))),ymax=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));
    if(xmin>xmax||ymin>ymax)continue;
    a3.fromBufferAttribute(attr,ia).applyMatrix4(o.matrixWorld);b3.fromBufferAttribute(attr,ib).applyMatrix4(o.matrixWorld);c3.fromBufferAttribute(attr,ic).applyMatrix4(o.matrixWorld);
    n.subVectors(b3,a3).cross(e3.subVectors(c3,a3)).normalize();if(det>=0)n.negate();
    const dl=Math.max(0,n.dot(light)),skyFill=.055*Math.max(0,n.y),base=(mood.ambient+skyFill)*(arch?1.025:1)*shadeIndoor;
    const d0=normals?normals[ia]:dl,d1=normals?normals[ib]:dl,d2=normals?normals[ic]:dl;
    const fogD=fog?Math.max(0,Math.min(.90,(a3.distanceTo(camera.position)-fog.near)/(fog.far-fog.near))):0;
    const opacity=mat.transparent?mat.opacity:1,emission=Math.min(1.2,em*mood.emit);
    let spec=0;if(!basic&&(mat.roughness??1)<.42&&dl>.1){
     // A small artist-friendly specular accent, based on normal and view
     // half-vector. Rough stone does not acquire a plastic highlight.
     e3.copy(camera.position).sub(a3).normalize().add(light).normalize();spec=(Math.max(0,n.dot(e3))**(12+28*(1-(mat.roughness??1))))*(1-(mat.roughness??1))*(api.weatherMode===2?7:27)
    }
    const coords=tex&&uv?[...texCoords(ia),...texCoords(ib),...texCoords(ic)]:null;
    let normalBasis=null;
    if(normalTex&&coords){
     const du1=coords[2]-coords[0],dv1=coords[3]-coords[1],du2=coords[4]-coords[0],dv2=coords[5]-coords[1],den=du1*dv2-dv1*du2;
     if(Math.abs(den)>1e-7){
      const e1=b3.clone().sub(a3),e2=c3.clone().sub(a3);
      const tangent=e1.clone().multiplyScalar(dv2).addScaledVector(e2,-dv1).multiplyScalar(1/den).normalize();
      const bitangent=e2.clone().multiplyScalar(du1).addScaledVector(e1,-du2).multiplyScalar(1/den).normalize();
      normalBasis=[tangent.dot(light),-bitangent.dot(light),n.dot(light),mat.normalScale?.x??1,mat.normalScale?.y??1]
     }
    }
    const face={ax,ay,az,dx1,dy1,dx2,dy2,dz1:bz-az,dz2:cz-az,det,xmin,xmax,ymin,ymax,tr,tg,tb,base,d0,d1,d2,tex,
     uv:coords,wrapS:map?.wrapS,wrapT:map?.wrapT,normalTex,normalBasis,alphaTest:mat.alphaTest||0,
     pigment:pigment?[...pigment.subarray(3*ia,3*ia+3),...pigment.subarray(3*ib,3*ib+3),...pigment.subarray(3*ic,3*ic+3)]:null,
     fogD,opacity,basic,emission,er,eg,eb,spec,isWater,shadow:o.receiveShadow&&!basic&&em<.4,sort:(az+bz+cz)/3};
    (opacity<.999?alpha:opaque).push(face);
   }
  });
  function draw(f,solid){
   const {ax,ay,az,dx1,dy1,dx2,dy2,dz1,dz2,det,xmin,xmax,ymin,ymax,tr,tg,tb,base,d0,d1,d2,tex,uv,wrapS,wrapT,normalTex,normalBasis,pigment,alphaTest,fogD,opacity,basic,emission,er,eg,eb,spec,isWater,shadow}=f;
   const inv=1/det,step0=dy2*inv,step1=-dy1*inv,L=mood.direct,tint=mood.tint;
   // Textures have repeat UVs in world units. No procedural blur, preserving
   // the sharp edges of original tiny roughness and brushstroke patterns.
   for(let y=ymin;y<=ymax;y++){
    let rx=xmin+.5-ax,ry=y+.5-ay,u=(rx*dy2-ry*dx2)*inv,v=(dx1*ry-dy1*rx)*inv,p=y*W+xmin;
    for(let x=xmin;x<=xmax;x++,u+=step0,v+=step1,p++){
     const a=1-u-v;if(u<-.0001||v<-.0001||a<-.0001)continue;let z=az+u*dz1+v*dz2;
     if(z>depth[p]+1e-6)continue;const j=p*4;
     let direct=a*d0+u*d1+v*d2,r=tr,g=tg,b=tb,al=opacity;
     if(tex&&uv){
      const U=wrap(a*uv[0]+u*uv[2]+v*uv[4],wrapS),Vv=wrap(a*uv[1]+u*uv[3]+v*uv[5],wrapT),tx=Math.min(tex.width-1,Math.floor(U*tex.width)),ty=Math.min(tex.height-1,Math.floor(Vv*tex.height)),k=(ty*tex.width+tx)*4;
      r=tex.data[k]*tr/255;g=tex.data[k+1]*tg/255;b=tex.data[k+2]*tb/255;
      if(alphaTest&&tex.data[k+3]/255<alphaTest)continue;
      if(!solid){al*=tex.data[k+3]/255;if(al<.002)continue}
      if(normalTex&&normalBasis){
       const ix=Math.min(normalTex.width-1,Math.floor(U*normalTex.width)),iy=Math.min(normalTex.height-1,Math.floor(Vv*normalTex.height)),kk=(iy*normalTex.width+ix)*4,nn=normalTex.data;
       const nx=(nn[kk]/127.5-1)*normalBasis[3],ny=(nn[kk+1]/127.5-1)*normalBasis[4],nz=nn[kk+2]/127.5-1;
       const detail=Math.max(0,(nx*normalBasis[0]+ny*normalBasis[1]+nz*normalBasis[2])/Math.max(.2,Math.hypot(nx,ny,nz)));
       direct=direct*.56+detail*.44;
      }
     }
     if(pigment){r*=a*pigment[0]+u*pigment[3]+v*pigment[6];g*=a*pigment[1]+u*pigment[4]+v*pigment[7];b*=a*pigment[2]+u*pigment[5]+v*pigment[8]}
     const shade=basic?1:base+L*direct;
     // Retain saturated pastel pigments while softly rolling off values near white.
     const rr=r*shade*(basic?1:tint[0])+spec+er*emission,gg=g*shade*(basic?1:tint[1])+spec+eg*emission,bb=b*shade*(basic?1:tint[2])+spec+eb*emission;
     r=rr>232?232+(rr-232)*.56:rr;g=gg>232?232+(gg-232)*.56:gg;b=bb>232?232+(bb-232)*.56:bb;
     if(fogD){r=r*(1-fogD)+fr*fogD;g=g*(1-fogD)+fg*fogD;b=b*(1-fogD)+fb*fogD}
     if(solid){depth[p]=z;waterMask[p]=isWater?1:0;receive[p]=shadow?Math.max(1,Math.min(255,Math.round(direct*255))):0;rgba[j]=r;rgba[j+1]=g;rgba[j+2]=b;rgba[j+3]=255}
     else{const old=rgba[j+3]/255,nA=al+old*(1-al);if(nA>.002){rgba[j]=(r*al+rgba[j]*old*(1-al))/nA;rgba[j+1]=(g*al+rgba[j+1]*old*(1-al))/nA;rgba[j+2]=(b*al+rgba[j+2]*old*(1-al))/nA;rgba[j+3]=nA*255}}
    }
   }
  }
  for(const f of opaque)draw(f,true);
  if(doShadow&&shadowData)softenShadows(rgba,mood,camera,light);
  if(W>=300){contactAO(rgba,mood);if(lightSources.length){lightSources.sort((a,b)=>a.rank-b.rank);warmLocalLight(rgba,camera,lightSources.slice(0,24),mood)}}
  if(W>=300)reflectWater(scene,camera,rgba,viewProj,reflectables,mood);
  alpha.sort((a,b)=>b.sort-a.sort);for(const f of alpha)draw(f,false);
  for(const [a,b,col] of lines){
   const steps=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))));
   for(let i=0;i<=steps;i++){let t=i/steps,x=Math.round(a[0]+(b[0]-a[0])*t),y=Math.round(a[1]+(b[1]-a[1])*t),z=a[2]+(b[2]-a[2])*t;if(x<0||x>=W||y<0||y>=H||z>depth[y*W+x]+.003)continue;let k=(y*W+x)*4;rgba[k]=rgba[k]*.45+((col>>16)&255)*.55;rgba[k+1]=rgba[k+1]*.45+((col>>8)&255)*.55;rgba[k+2]=rgba[k+2]*.45+(col&255)*.55;rgba[k+3]=Math.max(rgba[k+3],200)}
  }
  out.putImageData(frame,0,0);ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.drawImage(buffer,0,0,w,h);
 }};
 return api;
}
// Batch only opaque, static meshes within one independently editable object.
// Mesh geometry stays in component local coordinates, so clicking, moving,
// deleting, painting and stacking still refer to the same saved uid.
function mergeStatic(group,THREE){
 group.updateMatrixWorld(true);
 const batches=new Map(),owner=new THREE.Matrix4().copy(group.matrixWorld).invert(),M=new THREE.Matrix4(),N=new THREE.Matrix3(),v=new THREE.Vector3();
 group.traverseVisible(o=>{
  if(!o.isMesh||o.children.length||!o.visible||Array.isArray(o.material)||!o.material||o.material.transparent||o.material.alphaTest||o.material.emissive?.getHex()&&o.material.emissiveIntensity>.1||o.isSkinnedMesh)return;
  const a=o.geometry?.attributes;
  if(!a?.position||!a.normal||o.geometry.morphAttributes?.position||o.geometry.groups?.length>1&&Array.isArray(o.material))return;
  const flag=o.userData,meta=[flag.roofPart?1:0,flag.snowCap?1:0,flag.indoor?1:0,flag.noGlowPool?1:0,flag.windowLight?1:0,o.castShadow?1:0,o.receiveShadow?1:0,a.uv?1:0,a.color?1:0].join('');
  const key=o.material.uuid+'|'+meta;
  if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o);
 });
 let removed=0;
 for(const list of batches.values()){
  if(list.length<4)continue;
  const first=list[0],hasUV=!!first.geometry.attributes.uv,hasColor=!!first.geometry.attributes.color;
  let pos=[],norm=[],uv=[],color=[],indices=[],base=0;
  for(const o of list){
   const geo=o.geometry,a=geo.attributes,p=a.position,n=a.normal,index=geo.index,count=index?index.count:p.count;
   M.multiplyMatrices(owner,o.matrixWorld);N.getNormalMatrix(M);const reversed=M.determinant()<0;
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(M);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();norm.push(v.x,v.y,v.z);
    if(hasUV)uv.push(a.uv.getX(i),a.uv.getY(i));if(hasColor)color.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));
   }
   for(let i=0;i+2<count;i+=3){const a0=index?index.getX(i):i,b=index?index.getX(i+1):i+1,c=index?index.getX(i+2):i+2;indices.push(base+a0,base+(reversed?c:b),base+(reversed?b:c))}
   base+=p.count;
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));if(hasUV)geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(hasColor)geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));geo.setIndex(indices);geo.computeBoundingSphere();
  const merged=new THREE.Mesh(geo,first.material);merged.castShadow=first.castShadow;merged.receiveShadow=first.receiveShadow;
  merged.userData={...first.userData,ownGeometry:true,batched:true};if(first.material.userData?.smoothLighting)merged.material.userData.smoothLighting=true;
  for(const o of list){o.parent?.remove(o);if(o.userData.ownGeometry&&o.geometry!==geo)o.geometry.dispose();removed++}
  group.add(merged);removed--;
 }
 return removed;
}
// Hardware path: an oblique reflected camera renders to a small texture and
// the existing water PBR material blends that view using a projected world
// position with gently animated wave distortion. No scene object is duplicated.
function webglReflection(renderer,THREE){
 const target=new THREE.WebGLRenderTarget(512,320,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true,stencilBuffer:false});
 const uniforms={uGardenReflection:{value:target.texture},uGardenReflectionVP:{value:new THREE.Matrix4()},uGardenReflectionStrength:{value:0},uGardenReflectionTime:{value:0}};
 const patched=new WeakSet(),clip=new THREE.Plane(new THREE.Vector3(0,1,0),.08),refCamera=new THREE.OrthographicCamera();
 const dir=new THREE.Vector3(),up=new THREE.Vector3(),look=new THREE.Vector3(),clear=new THREE.Color();
 let surface=[],glints=[],last=0,valid=false,disabled=false;
 function patch(mat){
  if(patched.has(mat))return;patched.add(mat);
  const previous=mat.onBeforeCompile?.bind(mat);
  mat.onBeforeCompile=(shader,r)=>{
   previous?.(shader,r);
   Object.assign(shader.uniforms,uniforms);
   shader.vertexShader='varying vec3 vGardenWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGardenWorld = (modelMatrix * vec4(transformed,1.0)).xyz;');
   shader.fragmentShader='varying vec3 vGardenWorld;\nuniform sampler2D uGardenReflection;\nuniform mat4 uGardenReflectionVP;\nuniform float uGardenReflectionStrength;\nuniform float uGardenReflectionTime;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec4 gardenClip=uGardenReflectionVP*vec4(vGardenWorld,1.0);
    vec2 gardenUV=gardenClip.xy/max(gardenClip.w,.0001)*.5+.5;
    gardenUV.x+=sin(vGardenWorld.z*8.1+uGardenReflectionTime*.73)*.0048+sin(vGardenWorld.z*3.2+vGardenWorld.x*2.2-uGardenReflectionTime*.9)*.002;
    gardenUV.y+=sin(vGardenWorld.x*5.0+uGardenReflectionTime*.61)*.0019;
    float gardenFresnel=pow(1.0-max(0.0,normalize(cameraPosition-vGardenWorld).y),2.0);
    if(gardenUV.x>.001&&gardenUV.x<.999&&gardenUV.y>.001&&gardenUV.y<.999){
      vec3 gardenRef=texture2D(uGardenReflection,gardenUV).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,gardenRef,clamp(uGardenReflectionStrength*(.38+.62*gardenFresnel),0.0,.58));
    }`);
  };
  mat.customProgramCacheKey=()=> 'sunlit-water-4.0-projective';
  mat.needsUpdate=true;
 }
 return {invalidate(){valid=false;last=0},update(scene,camera,weather,t){
  if(disabled)return;
  if(!valid){surface=[];glints=[];scene.traverseVisible(o=>{if(o.userData?.waterSurface)surface.push(o);if(o.userData?.waterGlint)glints.push(o)});for(const o of surface)if(o.material?.isMeshStandardMaterial)patch(o.material);valid=true;}
  if(!surface.length){uniforms.uGardenReflectionStrength.value=0;return;}
  if(t-last<140&&last)return;
  last=t;const waterY=-.085;clip.constant=-waterY-.009;
  if(camera.position.y<=waterY+.08)return;
  refCamera.copy(camera,false);refCamera.position.copy(camera.position);refCamera.position.y=2*waterY-camera.position.y;
  camera.getWorldDirection(dir);dir.y=-dir.y;up.set(0,1,0).applyQuaternion(camera.quaternion);up.y=-up.y;
  refCamera.up.copy(up);look.copy(refCamera.position).add(dir);refCamera.lookAt(look);refCamera.updateMatrixWorld(true);
  uniforms.uGardenReflectionVP.value.multiplyMatrices(refCamera.projectionMatrix,refCamera.matrixWorldInverse);
  const oldTarget=renderer.getRenderTarget(),oldClips=renderer.clippingPlanes,oldAlpha=renderer.getClearAlpha(),oldShadow=renderer.shadowMap.autoUpdate,oldClear=renderer.getClearColor(clear).clone();
  const saved=[...surface,...glints].map(o=>[o,o.visible]);
  try{
   for(const [o] of saved)o.visible=false;
   renderer.shadowMap.autoUpdate=false;renderer.clippingPlanes=[clip];
   renderer.setRenderTarget(target);
   renderer.setClearColor([0x91c8d8,0xe4ad9e,0x294767,0xa7c4ca,0xd5e8ed,0xb6d5d5][weather]??0x98c9d4,1);
   renderer.clear();renderer.render(scene,refCamera);
   uniforms.uGardenReflectionStrength.value=[.42,.51,.54,.21,.28,.32][weather]??.4;uniforms.uGardenReflectionTime.value=t*.001;
  }catch(e){disabled=true;uniforms.uGardenReflectionStrength.value=0;console.warn('Planar water reflections unavailable; retaining painted water',e)}
  finally{
   for(const [o,v] of saved)o.visible=v;
   renderer.setRenderTarget(oldTarget);renderer.clippingPlanes=oldClips;renderer.shadowMap.autoUpdate=oldShadow;renderer.setClearColor(oldClear,oldAlpha);
  }
 }};
}
root.SunlitRender4={software,mergeStatic,webglReflection};
})(typeof window!=='undefined'?window:globalThis);
