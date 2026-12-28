'use strict';
const assert=require('node:assert/strict'),Farm=require('../farm41.js');
const crops={carrot:[2],wheat:[2],sunflower:[3]};
let world={weather:0,inventory:{carrot:1},harvest:6,objects:[
  {id:'soil',uid:'soil1'},{id:'carrot',uid:'c1',stage:2},{id:'carrot',uid:'c2',stage:1},
  {id:'wheat',uid:'w',stage:2},{id:'sunflower',uid:'s',stage:0,watered:true},
  {id:'bBrick',uid:'wall'}]};
let backup=JSON.stringify(world);
assert.equal(Farm.waterAll(world,crops),1);assert.equal(Farm.waterAll(world,crops),0);
assert.deepEqual(Farm.harvestAll(world,crops),{plants:2,units:6,byCrop:{carrot:3,wheat:3}});
assert.equal(world.inventory.carrot,4);assert.equal(world.inventory.wheat,3);assert.equal(world.harvest,12);
assert.deepEqual(world.objects.map(o=>o.uid),['soil1','c2','s','wall']);
assert.equal(Farm.harvestAll(world,crops).units,0);assert.equal(Farm.waterAll({...JSON.parse(backup),weather:3},crops),0);
assert.deepEqual(JSON.parse(backup).objects.map(o=>o.uid),['soil1','c1','c2','w','s','wall']);
console.log('PASS bulk watering, ripe harvest only, 3 units per crop, preserves soil/buildings, rain no-op and snapshot undo');
