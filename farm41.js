/* 4.1 可选批量田园操作：和逐株操作使用同一份菜地/收成状态。 */
(function(global){
'use strict';
function waterable(rows,crops,raining){
  return raining?[]:rows.filter(o=>Object.hasOwn(crops,o.id)&&Number(o.stage)<crops[o.id][0]&&!o.watered);
}
function ripe(rows,crops){
  return rows.filter(o=>Object.hasOwn(crops,o.id)&&Number(o.stage)>=crops[o.id][0]);
}
function waterAll(world,crops){
  let rows=waterable(world.objects,crops,world.weather===3);
  rows.forEach(o=>{o.watered=true});
  return rows.length;
}
function harvestAll(world,crops){
  let rows=ripe(world.objects,crops);
  if(!rows.length)return {plants:0,units:0,byCrop:{}};
  const removed=new Set(rows),byCrop={};
  world.inventory=world.inventory||{};
  for(const row of rows){byCrop[row.id]=(byCrop[row.id]||0)+3;world.inventory[row.id]=(Number(world.inventory[row.id])||0)+3;}
  world.objects=world.objects.filter(o=>!removed.has(o));
  world.harvest=(Number(world.harvest)||0)+rows.length*3;
  return {plants:rows.length,units:rows.length*3,byCrop};
}
global.SunlitFarmBatch={waterable,ripe,waterAll,harvestAll};
if(typeof module!=='undefined'&&module.exports)module.exports=global.SunlitFarmBatch;
})(typeof window==='undefined'?globalThis:window);
