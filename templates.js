/* Original editable example homesteads. Each entry is a real modular part, never a prefab. */
window.SunlitTemplates=function(key,legacy=false){
 const pos=[],q=Math.PI/2,put=(id,x,z,l=0,r=0,c)=>pos.push({id,x,z,l,r:r*q,...(c===undefined?{}:{c})});

 // A facade gets a coherent base color across plain walls, door/window surrounds
 // and gables. Contrasting roof and awnings give each building a distinct identity.
 const schemes={
  showcaseHillside:[{wall:0xf2e9d7,upper:0xfff6e6,roof:0xc87967,accent:0x608c87},{wall:0x91bcb5,upper:0xb9d8d0,roof:0x678b9e,accent:0xe6b287},{wall:0xe8c497,upper:0xf4dfb6,roof:0x9c736d,accent:0x719b85}],
  showcaseStreet:[{wall:0xf1c7b5,upper:0xf5d8c9,roof:0x926e78,accent:0x779c93},{wall:0x91b8cc,upper:0xc2dce7,roof:0x71949e,accent:0xd79c77},{wall:0xb4cba1,upper:0xd2e0bd,roof:0x628b9e,accent:0xe8c785}],
  showcaseCafe:[{wall:0xf3dfbb,upper:0xfff1d9,roof:0x63879e,accent:0x75a99b}],
  showcaseMarket:[{wall:0xc9e1d4,upper:0xe4efe1,roof:0x779fae,accent:0xe5a89a}],
  showcaseGarden:[{wall:0xd7e4c7,upper:0xf5ecdb,roof:0xc77d72,accent:0x8ea9c1}]
 };
 const wallIds=new Set(['bBrick','bRedBrick','bPlaster','bBlue','bPink','bWood','bStone','bTimber','dWhiteWood','dOchreWall','dSageWall','bWindow','bBlueWindow','bCurtain','bShopGlass','bWoodWindow','bArchDoor','bBlueDoor','bOpenDoor','bWoodDoor','dTinyWindow','dArchWindow','dFrenchDoor','dBayWindow','dRoundWindow','dShopEntrance','dDeepBlueWindow','dLargeBlueWindow','dTinyBlueWindow','dGreenDoor','bGableL','bGableR','dHighGableL','dHighGableR']);
 const roofIds=new Set(['bRoofL','bRoofR','bSlateL','bSlateR','dHighSlateL','dHighSlateR','dMetalRoof','dRoofTerrace','dDormer']);
 const accentIds=new Set(['bAwning','dPlainAwning','dMarketCanopy','dCafeSign','dMarketSign','dMarketLogo','bShopSign','dInnSign','dNeon']);
 const finish=(weather=0)=>{
  if(!legacy)for(const o of pos){
   const family=schemes[key]||schemes.showcaseGarden;
   const scheme=family[family.length===1?0:o.x<-1?0:o.x<2?1:2];
   if(wallIds.has(o.id))o.c=o.l===0?scheme.wall:scheme.upper;
   else if(roofIds.has(o.id))o.c=scheme.roof;
   else if(accentIds.has(o.id))o.c=scheme.accent;
   else if(['bFoundation','dRetaining','dTallSteps','bStairs'].includes(o.id))o.c=0xd7d2c1;
   else if(['dStoneBalcony','bCornice','bGutter'].includes(o.id))o.c=0xf1e9d9;
   else if(o.id==='dBunting')o.c=0xe8b8a8;
   else if(o.id==='dWisteria')o.c=0xc4b6da;
   else if(['dPots','dPlanter','dMarketStall','dCoffeeCart'].includes(o.id))o.c=scheme.accent;
   else if(o.id==='bFlowerbox')o.c=0xd5b5a2;
  }
  return {day:1,harvest:0,weather,objects:pos};
 };
 const ground=(id,x0,x1,z0,z1)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)put(id,x,z)};
 function structure(x0,w,z0,d,floors,family,front,roof='terrace'){
  let back=family==='wood'?'dWhiteWood':family==='ochre'?'dOchreWall':family==='sage'?'dSageWall':'bBrick';
  for(let l=0;l<floors;l++){
   for(let x=x0;x<x0+w;x++)for(let z=z0;z<z0+d;z++)put(l?'bFloorWood':'bFoundation',x,z,l);
   for(let ix=0;ix<w;ix++){let x=x0+ix;put(front(l,ix),x,z0+d-1,l);put(l?'dTinyWindow':back,x,z0,l,2)}
   for(let z=z0;z<z0+d;z++){put(z===z0+1?'dArchWindow':back,x0,z,l,3);put(z===z0+1?'bBlueWindow':back,x0+w-1,z,l,1)}
  }
  let top=floors-1;
  if(w===2&&roof!=='terrace'){
   const slate=roof==='blue';for(let z=z0;z<z0+d;z++){put(slate?'bSlateL':'bRoofL',x0,z,top);put(slate?'bSlateR':'bRoofR',x0+1,z,top)}
   for(let x=x0;x<x0+w;x++){put(x===x0?'bGableL':'bGableR',x,z0+d-1,top);put(x===x0?'bGableR':'bGableL',x,z0,top,2)}
  }else for(let x=x0;x<x0+w;x++)for(let z=z0;z<z0+d;z++)put(roof==='metal'?'dMetalRoof':'dRoofTerrace',x,z,top);
 }
 if(key==='showcaseStreet'){
  // irregular rooflines, many window types, overlaid trims, frontage and garden street furniture
  structure(-3,2,-2,3,2,'ochre',(l,i)=>l?(i?'dFrenchDoor':'dArchWindow'):(i?'bShopGlass':'bArchDoor'),'red');
  structure(-1,3,-2,3,3,'brick',(l,i)=>l===0?(i===0?'bBlueDoor':'bShopGlass'):l===1?(i===2?'dFrenchDoor':i===0?'bWindow':'dBayWindow'):(i===0?'dTinyWindow':i===1?'dFrenchDoor':'bBlueWindow'),'metal');
  structure(2,2,-2,3,2,'sage',(l,i)=>l?(i?'dArchWindow':'bCurtain'):(i?'dShopEntrance':'bShopGlass'),'blue');
  put('dTallChimney',-3,-1,1);put('dRoofVent',0,-1,2);put('dSatellite',1,0,2);put('bChimney',3,-1,1);
  // signs and balconies distributed throughout the face, not baked into building model.
  for(const [id,x,l,r,c] of [
    ['dCafeSign',-2,0,0,0x466f6c],['bAwning',-2,0,0,0xc69770],['dStoneBalcony',-2,1,0],['dBunting',-3,1,0,0xd8a26e],['dWallMail',-3,0,0],
    ['dMarketSign',0,0,0,0x66895b],['dPlainAwning',1,0,0,0xd09566],['dNeon',1,0,0,0x83b9c2],['dDoubleAC',-1,1,0],['bBalcony',1,1,0],['dWisteria',0,2,0,0xd0a4d3],['dStoneBalcony',0,2,0],['dInnSign',1,2,0,0xc37d58],['dLaundry',-1,2,0],['dFlag',-1,0,0],['bLantern',-1,0,0],['dPowerMeter',1,0,0],['dDrainpipe',-1,0,3],
    ['dMarketSign',2,0,0,0x7798a0],['dPlainAwning',2,0,0,0xb9bd85],['dInnSign',3,1,0,0xb66d52],['dHouseNo',3,0,0],['dWisteria',2,1,0,0xe8b5ba],['bFlowerbox',2,1,0],['dBunting',3,1,0,0x91a77d]
  ])put(id,x,0,l,r,c);
  ground('dMarble',-4,4,1,1);ground('pavement',-6,6,2,2);ground('road',-7,7,3,3);
  put('dNotice',-4,0);put('dMenu',-2,1);put('dTrash',-3,1);put('dNoEntry',3,1);put('dBike',2,1);put('dScooter',4,1);put('dPots',-4,1);put('dMarketStall',4,0,0,0,0xc38d65);put('dFruitCrate',5,0);put('dFlowerShelf',5,1);put('dCoffeeCart',-5,0);
  put('dBistro',-5,1);put('dChair',-6,1,0,1);put('dPlanter',-6,0);put('dBistro',6,0);put('dChair',6,1,0,2);
  put('dCypress',-5,-2);put('dCypress',5,-2);put('dOrange',-6,-1);put('dWillow',6,-1);put('dMossRock',-7,0);put('dTrellis',4,-1);
  put('dWildflowers',-6,-2);put('dLavender',6,-2);put('dReeds',-6,3);put('dGardener',-4.5,1.5);put('dElder',-.5,1.5);put('dReader',5.5,1.5);put('dBird',2.5,1.5);put('dBasket',-5.5,.5);put('dShoppingBag',1.5,1.5);put('dWatering',-6.5,.5);put('dParcel',4,2);put('streetlight',-4,2);put('streetlight',4,2);put('dChain',-7,2);put('dChain',7,2);
  return finish();
 }
 if(key==='showcaseMarket'){
  structure(-3,6,-3,3,1,'sage',(l,i)=>i===2?'dShopEntrance':i===5?'bBlueDoor':'bShopGlass','metal');
  for(let x=-3;x<=2;x++){put('dMarketCanopy',x,-1,0);put('bGutter',x,-1,0);put('dShopGlow',x,-1,0)}
  put('dMarketLogo',0,-1);put('dNeon',-3,-1);put('dDoubleAC',2,-1);put('dRoofVent',1,-3,0);put('dSolar',-2,-3,0);put('dSatellite',2,-3);
  for(let x=-2;x<=1;x++){put('dDisplay',x,-3,0,0);put('dBakery',x,-2,0,0)}
  put('cashier',-3,-2);put('fridge',2,-2);put('dCoffeeCart',-4,-1);put('dPhone',3,-1);put('dMenu',-4,0);put('dTrash',3,0);put('dBike',-2,0);put('dScooter',0,0);put('dParcel',2,0);
  ground('pavement',-5,4,0,0);ground('parking',-4,1,2,3);ground('road',-5,4,1,1);ground('crosswalk',3,4,2,2);
  put('car',-3,3,0,1);put('streetlight',-5,1);put('streetlight',4,1);put('utility',-6,-3);put('utility',-6,2);put('traffic',-5,3);put('dNoEntry',4,3);
  put('dChain',4,0);put('dChain',4,1,0,1);put('dStreetMap',3,-2);put('dStreetMap',-5,-2);put('dFruitCrate',-4,-2);put('dFlowerShelf',3,-3);put('dPots',-4,-3);put('dOrange',-5,-4);put('palm',3,-5);put('palm',-3,-5);put('lighthouse',5,-5);put('bollard',-4,2);put('dShoppingBag',-.5,.5);put('dElder',1.5,.5);put('dReader',3.5,1.5);put('dBird',-3.5,.5);
  return finish(1);
 }
 if(key==='showcaseHillside'){
  // Inspired by the reference's offset levels and green doors; original editable reconstruction.
  structure(-3,2,-2,3,2,'wood',(l,i)=>l?(i?'dTinyBlueWindow':'dDeepBlueWindow'):(i?'dGreenDoor':'dLargeBlueWindow'),'red');
  structure(-1,3,-3,4,3,'brick',(l,i)=>l===0?(i===0?'dDeepBlueWindow':i===1?'dLargeBlueWindow':'dGreenDoor'):l===1?(i===0?'dFrenchDoor':i===1?'dLargeBlueWindow':'dTinyBlueWindow'):(i===0?'dDeepBlueWindow':i===1?'dGreenDoor':'dTinyBlueWindow'),'metal');
  structure(2,2,-2,3,2,'ochre',(l,i)=>l?(i?'dTinyBlueWindow':'dDeepBlueWindow'):(i?'dGreenDoor':'dLargeBlueWindow'),'red');
  // Raised platform for left and center wings (foundation tiles lift all attached floors).
  for(let row of pos)if(row.id==='bFoundation'&&row.x<=1)row.id='dRetaining';
  put('dTallSteps',-2,1);put('dTallSteps',1,1);put('dCliff',-4,0);put('dMossRock',-4,1);put('dCliff',-5,-1);
  put('dRoofVent',0,-2,2);put('dTallChimney',-3,-2,1);put('dSatellite',1,0,2);put('bChimney',3,-2,1);
  put('dStoneBalcony',-3,0,1);put('dLaundry',-2,0,1);put('dPlainAwning',-3,0,0,0,0xe29b68);put('dCafeSign',-2,0,0,0,0x5c8261);
  put('dStoneBalcony',-1,0,1);put('bFlowerbox',-1,0,1);put('dWisteria',0,0,2,0,0xd1b2bd);put('bBalcony',0,0,2);put('dDoubleAC',1,0,2);
  put('dWisteria',-1,0,0);put('dBunting',0,0,1,0,0xa4b47b);put('dPlainAwning',0,0,1,0,0xd8b765);put('dMarketSign',-1,0,2,0,0x59825c);put('dInnSign',1,0,1,0,0xc67958);put('dPowerMeter',1,0);put('dDrainpipe',1,0);put('dWallMail',1,0);
  put('dInnSign',3,0,1,0,0xc77e5a);put('dFlag',3,0,0);put('dBunting',2,0,1);put('dWisteria',3,0,1);put('bLantern',3,0,0);
  ground('pavement',-6,6,2,2);ground('dMarble',-4,4,1,1);ground('road',-7,7,3,3);
  put('dNotice',4,1);put('dNoEntry',5,1);put('dTrash',2,1);put('dMenu',-3,1);put('dMarketStall',-5,1);put('dBistro',-6,1);put('dChair',-6,0);put('dPlanter',4,0);put('dPots',-4,-1);
  put('dCypress',5,-2);put('dCypress',-5,-3);put('dWillow',6,-1);put('dOrange',-5,0);put('dOrange',4,-1);put('dWildflowers',5,0);put('dLavender',4,2);put('dTrellis',-4,-2);put('dMossRock',6,0);
  put('dGardener',-4.5,1.5);put('dElder',.5,1.5);put('dReader',5.5,1.5);put('dBird',2.5,1.5);put('dBike',-1,2);put('dShoppingBag',1.5,1.5);put('dWatering',-5.5,.5);put('streetlight',-3,2);put('streetlight',4,2);put('dChain',-7,2);put('dChain',7,2);
  return finish();
 }
 if(key==='showcaseCafe'){
  // 4×3 base / two stories. Wide blue ridge of four independent slopes with gable infills.
  for(let l=0;l<2;l++){
   for(let x=-2;x<=1;x++)for(let z=-2;z<=0;z++)put(l?'bFloorWood':'bFoundation',x,z,l);
   for(let x=-2;x<=1;x++){
    put(l?'bWindow':x===-1?'bArchDoor':x===0?'dShopEntrance':'bShopGlass',x,0,l);
    put(l?'dArchWindow':'bBrick',x,-2,l,2);
   }
   for(let z=-2;z<=0;z++){put(z===-1?'bWindow':'bBrick',-2,z,l,3);put(z===-1?'bWindow':'bBrick',1,z,l,1)}
  }
  for(let z=-2;z<=0;z++){put('bSlateL',-2,z,1);put('dHighSlateL',-1,z,1);put('dHighSlateR',0,z,1);put('bSlateR',1,z,1)}
  for(let x=-2;x<=1;x++){
   let a=x===-2?'bGableL':x===-1?'dHighGableL':x===0?'dHighGableR':'bGableR',b=x===-2?'bGableR':x===-1?'dHighGableR':x===0?'dHighGableL':'bGableL';
   put(a,x,0,1);put(b,x,-2,1,2);
  }
  put('dDormer',-1,0,1);put('dTallChimney',1,-2,1);
  for(let x=-2;x<=1;x++){put('bCornice',x,0,0);put('bGutter',x,0,1);put('bFlowerbox',x,0,1,0,x%2?0xd8a2a4:0xe7c3a3)}
  put('dMarketLogo',-1,0,0);put('bShopSign',0,0,0);put('bBalcony',-1,0,1);put('bBalcony',0,0,1);
  put('bAwning',-2,0,0,0,0xb87962);put('bAwning',1,0,0,0,0xb87962);put('dShopGlow',-2,0);put('dShopGlow',1,0);
  put('bLantern',-1,0);put('dHouseNo',0,0);put('dWallMail',0,0);put('dCafeSign',1,0);put('dWisteria',-2,0,1);
  ground('dMarble',-3,2,1,2);ground('dGravel',-4,-4,0,2);put('bStairs',-1,1,0,2);put('bStairs',0,1,0,2);
  put('dBistro',-3,1);put('dChair',-4,1,0,1);put('dMenu',2,1);put('dBistro',3,1);put('dChair',4,1,0,3);
  put('dPots',-3,0);put('dPlanter',2,0);put('dFlowerShelf',3,0);put('dPots',4,0);put('dTrash',-5,1);put('dBike',3,2);put('dNotice',5,1);
  put('dOrange',-4,-2);put('dWillow',4,-3);put('dCypress',5,-2);put('dCypress',-5,-3);put('dWildflowers',-5,0);put('dLavender',5,0);put('dBirdbath',-5,2);put('dDaisy',4,2);
  put('streetlight',-4,2);put('streetlight',4,2);put('dChain',-3,3);put('dChain',3,3);put('dBunting',1,0,1);put('dReader',-3.5,1.5);put('dElder',2.5,1.5);put('dBasket',3.5,1.5);put('dCup',-3.5,.5);put('dBird',1.5,2.5);
  for(let x=-6;x<=-5;x++)for(let z=-2;z<=-1;z++){put('soil',x,z);put(z===-1?'tomato':'wheat',x,z)}
  return finish();
 }
 // Vineyard/garden homestead with fully built small house, covered dining and detailed grounds.
 structure(-1,2,-3,3,2,'wood',(l,i)=>l?(i?'dRoundWindow':'bWoodWindow'):(i?'dBayWindow':'bWoodDoor'),'red');
 put('dTallChimney',0,-2,1);put('dStoneBalcony',-1,-1,1);put('dWisteria',0,-1,1);put('dLaundry',-1,-1);put('dPlainAwning',0,-1,0,0,0xd6a971);put('dHouseNo',-1,-1);put('dWallMail',-1,-1);put('bLantern',-1,-1);put('bStairs',-1,0);
 ground('dGravel',-1,0,0,1);ground('dDeck',2,4,0,1);put('dPergola',3,0);put('dBistro',3,1);put('dChair',2,1,0,1);put('dChair',4,1,0,3);put('dCafeSign',0,-1);
 put('dFountain',-3,1);put('dBirdbath',-4,2);put('dWillow',-5,1);put('dTrellis',-3,0);put('dLavender',-4,1);put('dTulips',-2,1);put('dMossRock',-5,2);put('dReeds',-6,3);put('dLilyPond',-6,0);put('dBridge',-5,0);put('dWildflowers',-6,1);put('dOrange',2,-3);put('dBirch',4,-3);put('dPlanter',2,0);put('dTopiary',4,0);put('dGazebo',5,-2);put('dPicnic',5,-1);put('dGardenTools',-2.5,.5);put('dWatering',-1.5,1.5);put('dGardener',-3.5,.5);put('dBasket',3.5,1.5);put('dCup',2.5,1.5);put('dReader',4.5,.5);put('dBird',-5.5,1.5);
 for(let x=-5;x<=-3;x++)for(let z=-4;z<=-2;z++){put('soil',x,z);put(['carrot','tomato','wheat','strawberry','sunflower'][(x+5+z+4)%5],x,z)}
 for(let x=-5;x<=-3;x++)put('whitefence',x,-1);put('dCypress',-6,-4);put('dCypress',5,-4);put('dDaisy',-2,2);put('dLavender',1,2);put('dPots',0,2);put('dLog',5,2);put('bench',2,2);
 return finish();
};
