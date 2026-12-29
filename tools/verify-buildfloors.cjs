/* Regression: editing-view cutaway and ray/guide alignment for all six floors.
 * Run at repository root: node tools/verify-buildfloors.cjs
 * This invokes the actual functions in game.js in a small deterministic Three.js
 * scene, including the actual guide and floor visibility logic.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game.js'),'utf8');
const THREE=require('../three.min.js');
const slice=(a,b)=>{let i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i,a);return src.slice(i,j)};
const nodes=new Map();
const $=id=>{if(!nodes.has(id))nodes.set(id,{setAttribute(k,v){this[k]=v}});return nodes.get(id)};
const items=new Map([['bFloorWood',{slot:'floor',cat:'floors'}],['bBrick',{slot:'wall'}],['bFlatRoof',{slot:'roof'}],['crop',{slot:'crop'}],['dRetaining',{slot:'floor'}]]);
const models=new Map();
const roofPart=new THREE.Group();roofPart.userData.roofPart=true;
const rows=[{uid:'foundation',id:'bFloorWood',x:0,z:0,l:0},{uid:'wall1',id:'bBrick',x:0,z:0,l:0},{uid:'roof1',id:'bFlatRoof',x:0,z:0,l:0},{uid:'floor2',id:'bFloorWood',x:0,z:0,l:1},{uid:'wall2',id:'bBrick',x:0,z:0,l:1},{uid:'roof2',id:'bFlatRoof',x:0,z:0,l:1},{uid:'floor3',id:'bFloorWood',x:0,z:0,l:2}];
for(const row of rows)models.set(row.uid,new THREE.Group());
models.get('wall1').add(roofPart);
const camera=new THREE.OrthographicCamera(-12,12,8,-8,.1,120);
const state={objects:rows};
const original=JSON.stringify(rows);
require('../levels.js');require('../atrium.js');
const context=vm.createContext({
 SunlitLevels:global.SunlitLevels,isBed:global.SunlitAtrium.isBed,scene:new THREE.Scene(),
 viewport:{classList:{toggle(){}}},editorModes:new Set(['build']),
 petRoot:{},petPropRoot:{},sliced:()=>false,
 THREE,mode:'build',selected:'bFloorWood',level:0,floorHeight:1.55,
 grid:{position:{y:0},material:{opacity:0},visible:false},showGrid:true,$,
 state,models,items,roofHidden:false,renderer:{invalidateShadows(){}},dirty:false,
 camera,canvas:{getBoundingClientRect:()=>({left:0,top:0,width:1200,height:800})},
 ray:new THREE.Raycaster(),pointer:new THREE.Vector2(),plane:new THREE.Plane(new THREE.Vector3(0,1,0),0),pos:new THREE.Vector3(),
 raisedPlane:new THREE.Plane(new THREE.Vector3(0,1,0),0),raisedPos:new THREE.Vector3(),
 autoEdge:true,rotation:0,moveSelection:()=>null,
 liftAt:o=>o.l===0&&items.get(o.id)?.slot==='floor'?0:state.objects.some(t=>t.id==='dRetaining'&&t.l===0&&Math.round(o.x)===t.x&&Math.round(o.z)===t.z)?.6:0,
 isEdge:a=>['wall','roofEdge','facade'].includes(a.slot)
});
vm.runInContext(slice('function levelBar()', 'function drawRange(')+slice('function groundOnly(','function ensureBuildCamera')+'\n'+slice('function pointAt(','function hover('),context);
const sync=()=>vm.runInContext('updateBuildLayer()',context);
const click=(x,y,z,azimuth=.18,elevation=.6,centerY=2.2)=>{
 camera.position.set(Math.sin(azimuth)*Math.cos(elevation)*36,centerY+Math.sin(elevation)*36,Math.cos(azimuth)*Math.cos(elevation)*36);
 camera.lookAt(0,centerY,0);camera.updateMatrixWorld();camera.updateProjectionMatrix();
 const p=new THREE.Vector3(x,y,z).project(camera);
 context.event={clientX:(p.x+1)*600,clientY:(1-p.y)*400};
 return vm.runInContext('pointAt(event,true)',context)
};
for(const l of [0,1,2,3,4,5]){
 context.level=l;context.mode='build';context.selected='bFloorWood';sync();
 const y=l*1.55+.125;
 assert.equal(context.grid.position.y,y);
 assert.ok(context.grid.visible);
 assert.equal($('floor').value,String(l));
 assert.ok($('floor-guide').textContent.includes('施工 '+(l+1)+' 层'));
 for(const azi of [.18,1.3,-1.7])for(const elev of [.44,.6,.92]){
   const p=click(2,y,-1,azi,elev,l*1.55+.68);
   assert.equal(p.x,2);assert.equal(p.z,-1);
 }
 for(const row of rows){
   const expect=row.l<=l&&items.get(row.id).slot!=='roof';
   assert.equal(models.get(row.uid).visible,expect,row.uid+' level '+l);
 }
}
context.selected='bBrick';context.level=1;sync();
const edge=click(2,1.675,-.55);
assert.equal(edge.x,2);assert.equal(edge.z,-1);assert.equal(edge.r,0);
context.selected='bFlatRoof';sync();assert.ok(models.get('roof2').visible);assert.ok(!models.get('roof1').visible);
context.mode='view';sync();assert.ok(rows.every(o=>models.get(o.uid).visible));assert.ok(roofPart.visible);assert.ok(!context.grid.visible);assert.ok($('floor-guide').hidden);
context.roofHidden=true;sync();assert.ok(!models.get('roof1').visible&&!roofPart.visible);
context.mode='build';context.roofHidden=false;context.selected='crop';sync();assert.equal(context.grid.position.y,.125);
context.selected='bBrick';context.level=1;
state.objects.push({id:'dRetaining',uid:'plinth',l:0,x:2,z:-1});sync();
const raised=click(2,1.675+.6,-1);assert.equal(raised.x,2);assert.equal(raised.z,-1);state.objects.pop();
assert.equal(JSON.stringify(rows),original,'view/cutaway did not mutate save data');
console.log('PASS 6 floors: selector and elevated grid/ray match same x/z over rotations/elevations; exact wall edge; cutaway/roof restoration non-destructive; raised plinth picker; crops ground plane.');
