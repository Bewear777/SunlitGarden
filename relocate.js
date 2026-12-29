/* Non-destructive object relocation. The plan never edits data or replaces a destination item. */
(function(root){
'use strict';
const edges=new Set(['wall','roofEdge','facade']),same=(a,b)=>a.x===b.x&&a.z===b.z&&a.l===b.l;
function edge(o){const q=((Math.round(o.r/(Math.PI/2))%4)+4)%4;return [2*o.x+[0,1,0,-1][q],2*o.z+[1,0,-1,0][q]];}
function edgeSame(a,b){const p=edge(a),q=edge(b);return a.l===b.l&&p[0]===q[0]&&p[1]===q[1]}
function plan(objects,uid,x,z,items,options={}){
 const src=objects.find(o=>o.uid===uid),slot=o=>items.get(o.id)?.slot;
 if(!src)return {error:'原组件已不存在，请重新选取'};
 const kind=slot(src);if(!kind||kind==='kit')return {error:'请选择一个独立组件'};
 if(!Number.isFinite(x)||!Number.isFinite(z))return{error:'请选择有效位置'};
 const half=kind==='micro'||src.x%1!==0||src.z%1!==0;x=Math.round(x*(half?2:1))/(half?2:1);z=Math.round(z*(half?2:1))/(half?2:1);
 if(src.x===x&&src.z===z)return{error:'这里是原位置，请点另一个位置'};
 const ids=new Set([uid]);
 // Soil and its living crop are a single unit when relocating soil; moving a crop alone requires prepared soil.
 if(kind==='soil')for(const o of objects)if(slot(o)==='crop'&&same(o,src))ids.add(o.uid);
 const moved=objects.filter(o=>ids.has(o.uid)).map(o=>({...o,x:o.x+x-src.x,z:o.z+z-src.z}));
 const rest=objects.filter(o=>!ids.has(o.uid));
 for(const o of moved){
  const k=slot(o),list=rest.filter(v=>same(v,o));
  if(Math.abs(o.x)>(options.bounds??7)||Math.abs(o.z)>(options.bounds??7))return {error:'目标超出可建造区'};
  if(options.isLake&&o.z>=(options.shore??7.8)-.25&&!['woodpath','dBridge','dLilyPond','dReeds'].includes(o.id))return {error:'这里是湖水，请搬到岸上'};
  if(edges.has(k)){
   if(rest.some(v=>slot(v)===k&&edgeSame(v,o)&&(k!=='facade'||v.id===o.id)))return {error:'目标边已有组件，不会覆盖原物品'};
  }else if(list.some(v=>slot(v)===k))return {error:'目标已有同类组件，不会覆盖原物品'};
  if(root.SunlitAtrium?.isBed(o.id)){
    if(list.some(v=>['soil','decor'].includes(slot(v))))return {error:'花槽自带土，请搬到空格或楼板上'};
  }else if(k==='crop'&&![...list,...moved].some(v=>slot(v)==='soil'&&same(v,o)))return {error:'作物需要搬到空的菜地上'};
  if(k==='floor'&&list.some(v=>slot(v)==='soil')||k==='soil'&&list.some(v=>['floor','decor','crop'].includes(slot(v)))||k==='decor'&&list.some(v=>slot(v)==='crop'))return {error:'目标地块与现有地板、耕地或装饰冲突'};
  if(k==='micro'&&rest.some(v=>v.l===o.l&&slot(v)==='micro'&&Math.hypot(v.x-o.x,v.z-o.z)<.36))return {error:'小物距离太近'};
  if(rest.some(v=>v.l===o.l&&['house','store'].includes(slot(v))&&Math.abs(v.x-o.x)<=(slot(v)==='store'?2:1)&&Math.abs(v.z-o.z)<=1))return {error:'目标位置已有旧版建筑'};
  if(['house','store'].includes(k)&&rest.some(v=>v.l===o.l&&Math.abs(v.x-o.x)<=(k==='store'?2:1)&&Math.abs(v.z-o.z)<=1))return{error:'目标区域不够放置旧版建筑'};
 }
 return {moved,ids};
}
root.SunlitRelocate={plan};
})(typeof window!=='undefined'?window:globalThis);
