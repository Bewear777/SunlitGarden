/* Structural plans are pure. No UID allocation, history or mesh mutation
 * until every destination has passed validation. */
(function(root){
'use strict';
const MAX=6,LIMIT=4000,roofTypes=['roof','roofEdge','roofDecor'];
function isFloor(a){return a?.slot==='floor'&&(a.cat==='floors'||a.id==='aTile')}
function planStorey(rows,items,level,withWalls,moveRoof){
 if(level>=MAX-1)return {error:'已经是第六层，不能继续向上加盖。'};
 const source=rows.filter(o=>o.l===level),next=level+1;
 const slot=o=>items.get(o.id)?.slot;
 const target=rows.filter(o=>o.l===next);
 const floors=source.filter(o=>isFloor(items.get(o.id)));
 if(!floors.length)return {error:'请先在本层铺设楼板，再向上加盖。'};
 const walls=withWalls?source.filter(o=>slot(o)==='wall'&&!items.get(o.id).legacyOnly):[];
 const roof=moveRoof?source.filter(o=>roofTypes.includes(slot(o))):[];
 const key=o=>o.x+','+o.z,edge=o=>{
  const q=(Math.round(o.r*2/Math.PI)%4+4)%4;
  return [2*o.x+[0,1,0,-1][q],2*o.z+[1,0,-1,0][q]].join(',')
 };
 const taken=new Set(target.map(o=>slot(o)+'/'+(['wall','roofEdge'].includes(slot(o))?edge(o):key(o))));
 const changes=[...floors,...walls,...roof];
 for(const o of changes){
  const k=slot(o)+'/'+(['wall','roofEdge'].includes(slot(o))?edge(o):key(o));
  if(taken.has(k))return {error:'第 '+(next+1)+' 层与「'+items.get(o.id).name+'」位置冲突，未覆盖任何物品。'};
  taken.add(k);
 }
 if(rows.length+floors.length+walls.length>LIMIT)return {error:'加盖后会超过本地块的存档上限。'};
 const copies=[...floors,...walls].map(o=>{
  const raised=o.id==='dRetaining';
  return {id:raised?'bFloorStone':o.id,x:o.x,z:o.z,r:o.r,l:next,c:o.c,...(o.art?{art:{...o.art}}:{})}
 });
 return {copies,roof: new Set(roof.map(o=>o.uid)),floors:floors.length,walls:walls.length,next}
}
function rectangle(a,b){
 const out=[];
 for(let x=Math.min(a.x,b.x);x<=Math.max(a.x,b.x);x++)
  for(let z=Math.min(a.z,b.z);z<=Math.max(a.z,b.z);z++)out.push({x,z});
 return out
}
root.SunlitLevels={MAX,LIMIT,isFloor,planStorey,rectangle};
})(typeof window==='undefined'?globalThis:window);
