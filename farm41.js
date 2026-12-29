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
function harvest(world,crops,selection){
  const rows=ripe(world.objects,crops).filter(o=>!selection||selection.has(o));
  if(!rows.length)return {plants:0,units:0,byCrop:{}};
  const removed=new Set(),byCrop={};
  world.inventory=world.inventory||{};
  for(const row of rows){
    if(global.SunlitAtrium?.isBed(row.id)){row.stage=0;row.watered=false}
    else removed.add(row);
    byCrop[row.id]=(byCrop[row.id]||0)+3;world.inventory[row.id]=(Number(world.inventory[row.id])||0)+3;}
  world.objects=world.objects.filter(o=>!removed.has(o));
  world.harvest=(Number(world.harvest)||0)+rows.length*3;
  return {plants:rows.length,units:rows.length*3,byCrop};
}
function harvestAll(world,crops){return harvest(world,crops)}
global.SunlitFarmBatch={waterable,ripe,waterAll,harvestAll,harvest};
if(typeof module!=='undefined'&&module.exports)module.exports=global.SunlitFarmBatch;
})(typeof window==='undefined'?globalThis:window);
