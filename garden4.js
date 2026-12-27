/* Original garden assets: furrow profiles, botanical leaf geometry, real fruit
 * silhouettes and varied growth stages. Shared cached geometry keeps the field light.
 */
(function(root){
 'use strict';
 function create(H){
 const {THREE,mesh,box,sphere,ico,cyl,cone,limb,group,seed}=H;
 const colors={leaf:0x609744,light:0x92be5c,deep:0x347c49,stem:0x4d8141};
 const tint=new Map();
 function leafMat(c){if(!tint.has(c)){const m=new THREE.MeshStandardMaterial({color:c,roughness:.82,side:THREE.DoubleSide,vertexColors:true});m.userData.smoothLighting=true;tint.set(c,m)}return tint.get(c)}
 const leafGeo=new THREE.BufferGeometry(),pos=[],col=[],idx=[];
 // A real longitudinal folded shape (lower stalk to pointed blade).
 for(let i=0;i<=8;i++){
  const u=i/8,ww=(Math.sin(u*Math.PI)**.9)*(.44+.04*Math.sin(u*12));
  for(let j=0;j<3;j++){
   const x=(j-1)*ww,y=u,z=.18*Math.sin(Math.PI*u)+(j===1?.05:-.04)*Math.sin(Math.PI*u);
   pos.push(x,y,z);const value=j===1?.97:j===0?.72:.90;col.push(value,value,Math.min(1,value*1.03));
  }
  if(i<8)for(let j=0;j<2;j++){let a=i*3+j,b=a+3;idx.push(a,b,a+1,a+1,b,b+1)}
 }
 leafGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));leafGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));leafGeo.setIndex(idx);leafGeo.computeVertexNormals();
 function leaf(g,c,x,y,z,length,width,angle=0,lean=.5){
  const m=mesh(g,leafGeo,leafMat(c),x,y,z,width,length,length*.72);
  m.rotation.order='YXZ';m.rotation.y=angle;m.rotation.x=lean;return m
 }
 const pumpkinGeo=new THREE.BufferGeometry();
 {const p=[],idx=[];const nx=36,ny=16;
 for(let i=0;i<=ny;i++){let a=Math.PI*i/ny;
  for(let j=0;j<=nx;j++){let b=j/nx*2*Math.PI,r=Math.sin(a)*(1+.095*Math.cos(b*9));p.push(r*Math.cos(b),Math.cos(a)*.77,r*Math.sin(b))}
 }
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let a=y*(nx+1)+x,b=a+nx+1;idx.push(a,a+1,b,a+1,b+1,b)}
 pumpkinGeo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));pumpkinGeo.setIndex(idx);pumpkinGeo.computeVertexNormals();}
 function pumpkin(g,x,y,z,r,c){mesh(g,pumpkinGeo,c,x,y,z,r,r,r);cyl(g,0x80964d,x+.012,y+r*.79,z,.024,r*.45).rotation.z=.24;}
 // Raised and slightly rounded soil channels, in one mesh, no overlapping boxes.
 const furrows=new THREE.BufferGeometry();
 {const pp=[],uu=[],ii=[];for(let row=0;row<4;row++){let cx=-.36+row*.24,base=pp.length/3;
  for(let z of [-.465,.465])for(let j=0;j<=8;j++){
   let a=j/8*Math.PI,x=cx-.107+.214*j/8,y=.072+.072*Math.sin(a);
   pp.push(x,y,z);uu.push((x+.5)*1.7,(z+.5)*1.5);
  }
  for(let j=0;j<8;j++){let a=base+j,b=a+9;ii.push(a,b,a+1,a+1,b,b+1)}
 }
 furrows.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));furrows.setAttribute('uv',new THREE.Float32BufferAttribute(uu,2));furrows.setIndex(ii);furrows.computeVertexNormals();}
 let soilTexture;
 function soilTex(){
  if(soilTexture)return soilTexture;
  if(typeof document==='undefined')return null;
  try{let c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),r=seed(71429);
   ctx.fillStyle='#c9b195';ctx.fillRect(0,0,128,128);
   const p=['#d6c5aa','#b6a083','#b09c83','#e0ccb0','#a18d74','#c4ab8f'];
   for(let i=0;i<900;i++){ctx.fillStyle=p[Math.floor(r()*p.length)];ctx.globalAlpha=.46+r()*.28;ctx.fillRect(Math.floor(r()*128),Math.floor(r()*128),1+Math.floor(r()*5),1+Math.floor(r()*4))}
   ctx.globalAlpha=1;soilTexture=new THREE.CanvasTexture(c);soilTexture.colorSpace=THREE.SRGBColorSpace;soilTexture.wrapS=soilTexture.wrapT=THREE.RepeatWrapping;soilTexture.magFilter=THREE.NearestFilter;return soilTexture;
  }catch{return null}
 }
 const soils=new Map();
 function soil(g,c){
  if(!soils.has(c)){let m=new THREE.MeshStandardMaterial({color:new THREE.Color(c).lerp(new THREE.Color(0xc7a47c),.30),roughness:1,map:soilTex(),side:THREE.DoubleSide});m.userData.architectural=true;soils.set(c,m)}
  box(g,0x99764f,0,.033,0,.995,.071,.995);
  mesh(g,furrows,soils.get(c),0,0,0);
  // Scattered small stones and dry leaf bits, within the exact soil footprint.
  let r=seed(927);for(let i=0;i<11;i++)ico(g,i%3?0xaa8c63:0xc0a887,(r()-.5)*.9,.103+r()*.015,(r()-.5)*.9,.009+r()*.015,.006,.012+r()*.016);
 }
 function plant(g,id,stage,max,wet){
  let f=Math.min(1,stage/max),ripe=stage>=max,r=seed(553+id.length*133),grow=.18+f*.82;
  if(wet)for(let i=0;i<3;i++)box(g,0x805f45,-.25+i*.25,.076,(i-1)*.14,.055,.009,.65);
  const P=id==='wheat'?[-.31,-.11,.10,.30]:id==='pumpkin'?[-.22,.22]:[-.28,0,.28];
  for(let i=0;i<P.length;i++){
   let x=P[i],z=(i%2?.19:-.15)+(r()-.5)*.12,y=.13;
   let angle=r()*2*Math.PI;
   if(id==='carrot'){
    if(ripe){const carrot=cone(g,0xeb8840,x,y+.025,z,.064,.15);carrot.rotation.z=Math.PI;for(let n=0;n<2;n++)box(g,0xcf7838,x+.014,y+.045-n*.025,z+.054,.034,.008,.005)}
    for(let j=0;j<5;j++){
     const a=angle+j*2.39,h=(.15+f*.26)*(.85+r()*.22),xx=x+Math.cos(a)*h*.31,zz=z+Math.sin(a)*h*.31;
     limb(g,0x4d9441,[x,y+.02,z],[xx,y+h,zz],.007);
     for(let k=0;k<3;k++)leaf(g,k%2?0x75a84a:0x4d8f42,xx-(xx-x)*k*.24,y+h-k*h*.19,zz-(zz-z)*k*.24,h*.37,.095*grow,a+k*1.1,.90)
    }
   }else if(id==='cabbage'){
    const radius=.04+.12*f;
    sphere(g,ripe?0xb7ce77:0x789f57,x,y+radius*.60,z,radius*.82,radius*.80,radius*.82);
    for(let j=0;j<8;j++)leaf(g,j%3===0?0x769a57:j%2?0x9bc46a:0x4d8c4a,x,y+.015,z,radius*1.55,radius*1.12,angle+j*Math.PI/4,1.20);
    if(ripe)for(let j=0;j<5;j++)leaf(g,j%2?0xb3cd76:0x92b25c,x,y+.04,z,radius*1.1,radius*.9,angle+j*1.26,.74);
   }else if(id==='pumpkin'){
    let h=.06+f*.13;
    for(let j=0;j<5;j++)leaf(g,j%2?0x75a858:0x568f48,x,y,z,.11+f*.15,.12+f*.18,angle+j*1.25,1.28);
    if(f>.45){let xx=x+(i?-.09:.09),zz=z+.09;limb(g,0x4e8a42,[x,y+.02,z],[xx,y+.02,zz],.017);
     if(ripe)pumpkin(g,xx,y+.115,zz,.15+i*.012,i?0xe6a949:0xf2a247);else pumpkin(g,xx,y+.065,zz,.067,0x8db152)}
   }else if(id==='wheat'){
    for(let j=0;j<2;j++){
     let xx=x+(j-.5)*.07,zz=z+(r()-.5)*.18,h=.13+f*(.41+r()*.13);
     limb(g,ripe?0xb89b48:0x639b4d,[xx,y,zz],[xx+.012,y+h,zz],.009);
     leaf(g,ripe?0xc4a75c:0x72a54b,xx,y+h*.38,zz,.13*grow,.031,angle+j*1.4,1.0);
     if(f>.33){let c=ripe?0xe6c26c:0x9db65c;
      for(let k=0;k<4;k++){const sy=y+h-.028*k;sphere(g,c,xx-.018,sy,zz,.026,.038,.020).rotation.z=.42;sphere(g,k%2?0xcba653:c,xx+.028,sy-.014,zz,.026,.036,.019).rotation.z=-.43}
      limb(g,ripe?0xb9994c:0x9db760,[xx+.012,y+h,zz],[xx+.022,y+h+.075,zz],.005)
     }
    }
   }else if(id==='corn'){
    const h=.16+f*.67;
    limb(g,0x6e9842,[x,y,z],[x,y+h,z],.014+f*.012);
    for(let j=0;j<4;j++)leaf(g,j%2?0x7aa44a:0x569145,x,y+.04+h*j*.18,z,(.13+f*.32)*(1-j*.10),.09*grow,angle+j*2.1,1.12);
    if(f>.4){let yy=y+h*.56+.02,c=ripe?0xe3c850:0xa6bb64;
     let cob=sphere(g,c,x+.045,yy,z,.04,.13,.052);cob.rotation.z=-.24;
     for(let j=0;j<2;j++)leaf(g,0x789e47,x+.025,yy-.11,z,.21,.052,angle+j*2,.2);
     if(ripe)for(let j=0;j<4;j++)sphere(g,0xf3d971,x+.078,yy-.075+j*.045,z+.02,.015,.022,.013)
    }
   }else if(id==='sunflower'){
    const h=.14+f*.54;limb(g,0x54873b,[x,y,z],[x,y+h,z],.017);
    for(let j=0;j<3;j++)leaf(g,j%2?0x78a957:0x579147,x,y+.06+h*j*.24,z,.16*grow,.13*grow,angle+j*2.4,1.06);
    if(f>.5){
     const yy=y+h,rr=ripe?.106:.062;
     let q=group();q.position.set(x,yy,z);q.rotation.y=angle*.16;q.rotation.x=.17;g.add(q);
     sphere(q,0x7f8f44,0,0,-.011,rr*.65,rr*.65,.035);
     if(ripe){for(let j=0;j<11;j++){let a=j*Math.PI*2/11;let m=sphere(q,j%3===0?0xefb747:0xf3d271,Math.sin(a)*rr*.87,Math.cos(a)*rr*.87,.022,.030,.065,.019);m.rotation.z=-a}
      sphere(q,0x8d6540,0,0,.039,rr*.58,rr*.58,.033);for(let j=0;j<7;j++){let a=j*2.4;ico(q,0xb08c49,Math.sin(a)*.038,Math.cos(a)*.038,.062,.010,.01,.006)}
     }
    }
   }else{
    const isBerry=id==='strawberry',h=(isBerry?.08:.17)+f*(isBerry?.15:.37);
    limb(g,0x4e8842,[x,y,z],[x,y+h,z],.011);
    for(let j=0;j<(isBerry?5:4);j++){
     let a=angle+j*2.4,yy=y+h*(isBerry?.45:(.25+j*.16));leaf(g,j%2?0x77a651:0x4f8d47,x,yy,z,.11+f*(isBerry?.08:.13),.105*grow,a,1.14)
    }
    if(f>.30){
     for(let j=0;j<(ripe?3:2);j++){
      let a=angle+j*2.13,xx=x+Math.cos(a)*(.06+f*.035),zz=z+Math.sin(a)*(.04+f*.045),yy=y+h*(isBerry?.5:.64)+j*.025;
      limb(g,0x698e48,[x,y+h*.75,z],[xx,yy,zz],.007);
      let c=ripe?(isBerry?0xed6b64:0xe46a4c):0x9eb55c,rad=(ripe?.052:.027)*(isBerry?.80:1.08);
      sphere(g,c,xx,yy-.027,zz,rad,isBerry?rad*1.34:rad*.94,rad);
      for(let k=0;k<3;k++)leaf(g,0x548c43,xx,yy+.014,zz,rad*.7,rad*.30,k*2.094,.95);
      if(isBerry&&ripe)for(let k=0;k<4;k++)ico(g,0xf8d38c,xx+Math.cos(k*1.8)*.028,yy-.023-k*.010,zz+.034,.006,.006,.004)
     }
    }
   }
  }
 }
 return {soil,crop:plant};
 }
 root.SunlitCropArt={create};
})(typeof window!=='undefined'?window:globalThis);
