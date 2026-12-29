/* Original editable example homesteads. Each entry is a real modular part, never a prefab. */
window.SunlitTemplates=function(key,legacy=false){
 const pos=[],q=Math.PI/2,put=(id,x,z,l=0,r=0,c)=>pos.push({id,x,z,l,r:r*q,...(c===undefined?{}:{c})});

 // A facade gets a coherent base color across plain walls, door/window surrounds
 // and gables. Contrasting roof and awnings give each building a distinct identity.
 // Fresh, sunlit palettes inspired by real coastal painted stucco, mineral
 // pigments, glazed clay and dyed timber. Soft wall values, substantial roof
 // tones, an ink accent and warm fabric tones create a readable hierarchy.
 const schemes={
  showcaseHillside:[
   {wall:0xf4dbb9,upper:0xffedce,roof:0xb86b58,accent:0x568e83,ink:0x426d70,fabric:0xe3a875,bloom:0xe7a1ad},
   {wall:0xa0cbbd,upper:0xcbe3d2,roof:0x567e97,accent:0xd0a36b,ink:0x385f72,fabric:0xe8c289,bloom:0xe8b0b7},
   {wall:0xe9bf96,upper:0xf6dfb7,roof:0x95605c,accent:0x608f73,ink:0x486d63,fabric:0xd9a3b1,bloom:0xe7a185}],
  showcaseStreet:[
   {wall:0xf2c3ad,upper:0xf9ddc8,roof:0x8e6169,accent:0x57948b,ink:0x416b68,fabric:0xe0b77b,bloom:0xe4a9ad},
   {wall:0x95c1d9,upper:0xcee5e8,roof:0x5f8299,accent:0xd3a067,ink:0x496c8a,fabric:0xe7bc7a,bloom:0xf0c3ac},
   {wall:0xb2cb9b,upper:0xdce8bf,roof:0x587e95,accent:0x629786,ink:0x456d72,fabric:0xdba086,bloom:0xd3a0ae}],
  showcaseCafe:[{wall:0xf1d4a8,upper:0xffe8c0,roof:0x557e99,accent:0x619e90,ink:0x406e73,fabric:0xd79e72,bloom:0xe5a7b0}],
  showcaseMarket:[{wall:0xcbe3cf,upper:0xe8efdc,roof:0x6e98a6,accent:0x73b0a2,ink:0x477c78,fabric:0xe7ae8a,bloom:0xe7b399}],
  showcaseOrchard:[
   {wall:0xf3dac7,upper:0xffeddc,roof:0xc07b69,accent:0x6b9f8d,ink:0x527b77,fabric:0xddae96,bloom:0xe3a8bd},
   {wall:0xc8dfc8,upper:0xe3efcf,roof:0x699bae,accent:0x78a8b0,ink:0x436e83,fabric:0xe8d1a0,bloom:0xe7b8cf}],
  showcaseGarden:[{wall:0xd5e5b9,upper:0xffead3,roof:0xc37767,accent:0x7eaac2,ink:0x5d8197,fabric:0xe8c58b,bloom:0xe2a1b4}]
 };
 const wallIds=new Set(['bBrick','bRedBrick','bPlaster','bBlue','bPink','bWood','bStone','bTimber','dWhiteWood','dOchreWall','dSageWall','bWindow','bBlueWindow','bCurtain','bShopGlass','bWoodWindow','bArchDoor','bBlueDoor','bOpenDoor','bWoodDoor','dTinyWindow','dArchWindow','dFrenchDoor','dBayWindow','dRoundWindow','dShopEntrance','dDeepBlueWindow','dLargeBlueWindow','dTinyBlueWindow','dGreenDoor','bGableL','bGableR','dHighGableL','dHighGableR']);
 const roofIds=new Set(['bRoofL','bRoofR','bSlateL','bSlateR','dHighSlateL','dHighSlateR','dMetalRoof','dRoofTerrace','dDormer']);
 const accentIds=new Set(['bAwning','dPlainAwning','dMarketCanopy','dCafeSign','dMarketSign','dMarketLogo','bShopSign','dInnSign','dNeon']);
 const finish=(weather=0)=>{
  if(!legacy)for(const o of pos){
   const family=schemes[key]||schemes.showcaseGarden;
   const scheme=family[family.length===1?0:key==='showcaseOrchard'?(o.x<0?0:1):o.x<-1?0:o.x<2?1:2];
   if(wallIds.has(o.id))o.c=o.l===0?scheme.wall:scheme.upper;
   else if(roofIds.has(o.id))o.c=scheme.roof;
   else if(accentIds.has(o.id)){
    if(['bAwning','dPlainAwning'].includes(o.id))o.c=scheme.fabric;
    else if(['dInnSign','bShopSign','dMarketSign','dCafeSign'].includes(o.id))o.c=scheme.ink;
    else o.c=scheme.accent;
   }
   else if(['bFoundation','dRetaining','dTallSteps','bStairs'].includes(o.id))o.c=0xe0d4bb;
   else if(['dStoneBalcony','bCornice','bGutter'].includes(o.id))o.c=0xf4e8cf;
   else if(o.id==='dBunting')o.c=scheme.fabric;
   else if(o.id==='dWisteria')o.c=0xbaa3d5;
   else if(['dPots','dPlanter'].includes(o.id))o.c=scheme.bloom;
   else if(['dMarketStall','dCoffeeCart'].includes(o.id))o.c=scheme.accent;
   else if(o.id==='bFlowerbox')o.c=o.x%2===0?scheme.bloom:0xf3d69d;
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
 if(key==='showcaseAtrium'){
  // Former lakeside seed library. Recessed greenhouse, veranda, and two
  // offset towers. This entry is a list of regular editable components.
  const jade=0x396862,mint=0x81afa0,porcelain=0xffe8c7;
  structure(-3,2,-3,3,3,'ochre',(l,i)=>l===0?(i?'bArchDoor':'dArchWindow'):l===1?'dFrenchDoor':'aWindow','blue');
  structure(2,2,-3,3,1,'wood',(l,i)=>i?'bWoodWindow':'dGreenDoor','red');
  for(let x=-1;x<=1;x++){
   for(let z=-3;z<=-1;z++){
    put('bFoundation',x,z);put('aTile',x,z,1);put('aVault',x,z,1,0,jade);
    if(x===1)put('aWindow',1,z,1,1,mint);
   }
   put('bPlaster',x,-3,0,2,porcelain);put('aWindow',x,-3,1,2,mint);
   put(x?'aWindow':'aDoor',x,-1,0,0,jade);
   put('aWindow',x,-1,1,0,jade);put('aFan',x,-1,1,0,jade);put('aFan',x,-3,1,2,jade);
   put('bCornice',x,-1,0);
   put('aTile',x,0,1);put('aRail',x,0,1);put('aTile',x,0);
   if(x)put('aArcade',x,0);
   put('aLamp',x,-1,0);
  }
  put('aRail',-1,0,1,3);put('aRail',1,0,1,1);
  for(const [x,id,n] of [[-1,'aPoppy',2],[0,'aDaisy',2],[1,'aIris',3]]){
   put(id,x,0,1);pos[pos.length-1].stage=n;
   put(id,x,-2,1);pos[pos.length-1].stage=n-1;
  }
  put('dTallChimney',-3,-3,2);put('dDormer',-2,-2,2);
  put('dStoneBalcony',-3,-1,1);put('bFlowerbox',-2,-1,1);
  put('bFlowerbox',-3,-1,2);put('bFlowerbox',-2,-1,2);
  put('bIvy',-3,-1);put('bLantern',-2,-1);put('dCafeSign',2,-1);put('dPlainAwning',3,-1);
  put('dWisteria',3,-1);put('bChimney',3,-3);put('dPots',3,0);
  ground('dGravel',-4,4,1,1);put('dMarble',-2,0);put('dMarble',2,0);
  ground('dDeck',-1,1,2,3);
  put('dBistro',1,2);put('dChair',1,3);put('dCup',1.5,2);
  put('dFountain',-3,1);put('dBirch',-5,-2);put('dCypress',-4,-3);
  put('dPots',-3,0);put('dOrange',-5,2);put('dTulips',-4,2);put('dLavender',-3,2);put('dDaisy',-2,2);
  put('dWillow',5,0);put('dLilyPond',4,2);put('dReeds',5,2);put('dDaisy',3,2);
  put('dPawGarden',2,2,0,1);put('dBird',.5,3);put('dBirch',4,-4);put('dPlanter',-4,-1);
  put('dPawBed',2,0);put('dBasket',-1.5,1.5);put('dWatering',-1.5,2);
  return finish()
 }
 if(key==='showcaseOrchard'){
  // A storybook flower tea-room: asymmetric rooflines, a rose-covered
  // pergola, small orchard and waterside reading garden. All independent.
  structure(-3,2,-3,3,2,'wood',(l,i)=>l?(i?'dBayWindow':'dArchWindow'):(i?'bArchDoor':'dFrenchDoor'),'red');
  structure(0,2,-2,3,1,'sage',(l,i)=>i?'dShopEntrance':'bShopGlass','blue');
  put('dDormer',-3,-2,1);put('dTallChimney',-2,-3,1);put('bChimney',1,-2,0);
  put('dStoneBalcony',-3,-1,1);put('bFlowerbox',-2,-1,1);put('dWisteria',-2,-1,1);
  put('dBunting',-3,-1,1);put('bLantern',-2,-1,0);put('dCafeSign',-3,-1,0);put('dHouseNo',-2,-1,0);put('dWallMail',-2,-1,0);
  put('dPlainAwning',0,0,0);put('dMarketSign',0,0,0);put('dCafeSign',1,0,0);put('dShopGlow',0,0,0);put('bLantern',1,0,0);
  put('dPergola',-1,0);put('dTrellis',-1,-1);put('dFlowerShelf',2,0);put('dPots',-4,-1);put('dPots',2,-1);
  // Terrace furniture, light-colored stones and scattered individual props.
  ground('dMarble',-4,2,1,1);ground('dGravel',-4,2,2,2);ground('dDeck',-1,1,-1,0);
  put('bStairs',-2,0);put('dBistro',-4,0);put('dChair',-5,0,0,1);put('dCafeSign',-3,-3,0,2);
  put('dBistro',2,1);put('dChair',3,1,0,3);put('dChair',1,2,0,2);put('dBistro',-1,2);put('dChair',0,2,0,1);
  put('dBistro',4,-1);put('dChair',5,-1,0,3);put('dGazebo',4,-3);put('dPlanter',3,-2);
  put('dMenu',-3,0);put('dCoffeeCart',-4,1);put('dMarketStall',3,0);put('dFruitCrate',3,2);put('bench',-2,3);
  put('dCup',-4.5,.5);put('dTeapot',1.5,1.5);put('dBooks',-.5,1.5);put('dBasket',3.5,1.5);
  put('dReader',-1.5,2.5);put('dGardener',4.5,1.5);put('dElder',-5.5,1.5);put('dBird',-.5,2.5);put('dBike',2,2);
  // An orchard path and floral shore.
  put('dWillow',6,-2);put('dBirch',5,-4);put('dCypress',-5,-4);put('dOrange',-6,-2);put('dOrange',-5,-3);
  put('dLilyPond',5,0);put('dBridge',5,1);put('dMossRock',6,1);put('dBirdbath',4,2);put('dFountain',-5,2);
  for(let [x,z,id] of [[-6,1,'dLavender'],[-5,1,'dTulips'],[-4,3,'dPots'],[-3,3,'dDaisy'],[-1,3,'dLavender'],[0,3,'dTulips'],[1,3,'dPots'],[3,3,'dDaisy'],[4,3,'dLavender'],[6,2,'dWildflowers'],[5,3,'dReeds'],[-6,3,'dReeds']])put(id,x,z);
  put('streetlight',-4,2);put('streetlight',3,2);put('dChain',-6,2);put('dChain',6,3);
  for(let x=-6;x<=-5;x++)for(let z=-1;z<=0;z++){if(x===-5&&z===0)continue;put('soil',x,z);put(z===0?'strawberry':'tomato',x,z)}
  return finish();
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
