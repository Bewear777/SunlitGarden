/* 晴日小筑 4.1 · 花间小铺
 * All miniature buildings and botanical models below are original procedural meshes.
 * One-time crop barter unlocks reusable decoration patterns on the current plot.
 */
(() => {
'use strict';
const recipes=[
 {id:'flPeonyBowl',name:'霞粉牡丹花盆',kind:'花卉',cost:{strawberry:3},desc:'层叠牡丹、枝叶与雕纹陶器'},
 {id:'flHydrangea',name:'蓝紫绣球花丛',kind:'花卉',cost:{carrot:3,cabbage:3},desc:'疏密有致的蓝紫花球与嫩叶'},
 {id:'flTulipBasket',name:'郁金香藤篮',kind:'花卉',cost:{wheat:3},desc:'三色郁金香与编织花篮'},
 {id:'flLavender',name:'薰衣草石坛',kind:'花卉',cost:{corn:3,cabbage:3},desc:'一丛摇曳的薰衣草，浅色石槽'},
 {id:'flRoseArch',name:'蔷薇花园拱门',kind:'花卉',cost:{strawberry:6,tomato:3},desc:'精细铁艺拱门，攀附蔷薇花朵'},
 {id:'flWreath',name:'蔷薇门墙花环',kind:'墙饰',cost:{strawberry:3,wheat:3},desc:'挂在房屋边缘的花环，可随墙方向旋转'},
 {id:'flWallMosaic',name:'彩釉四季壁画',kind:'墙饰',cost:{pumpkin:3,corn:3},desc:'花草纹彩釉镶嵌与雕花边框'},
 {id:'flIronLamp',name:'鸢尾花复古壁灯',kind:'墙饰',cost:{sunflower:3,wheat:3},desc:'铁艺曲臂、雕花灯罩和暖色夜间光罩'},
 {id:'flWindowBox',name:'垂吊花墙木盒',kind:'墙饰',cost:{tomato:3,carrot:3},desc:'墙上花盒，粉白花与下垂绿植'},
 {id:'flPavilion',name:'中式六角青瓦亭',kind:'微缩建筑',cost:{wheat:9,carrot:6,sunflower:3},desc:'飞檐青瓦、朱红木柱、石阶、美人靠，完整微缩摆件'},
 {id:'flEiffel',name:'巴黎铁塔微缩景',kind:'微缩建筑',cost:{corn:9,tomato:6,sunflower:3},desc:'四足曲线、镂空桁架、三层观景平台'},
 {id:'flGlasshouse',name:'维多利亚玻璃花房',kind:'微缩建筑',cost:{cabbage:9,strawberry:6,tomato:3},desc:'复古玻璃温室、花架与细铁窗格'},
 {id:'flWindmill',name:'荷兰田园风车屋',kind:'微缩建筑',cost:{wheat:6,pumpkin:6,corn:3},desc:'石砖、木格窗、四叶风帆，温馨小屋摆件'},
 {id:'flPagoda',name:'三层琉璃小塔',kind:'微缩建筑',cost:{carrot:9,pumpkin:6,sunflower:3},desc:'三重出檐、金顶、微缩塔身与雕纹栏杆'}
];
const byId=new Map(recipes.map(r=>[r.id,r]));
const qty=(w,k)=>Math.max(0,Math.floor(Number.isFinite(Number(w.inventory?.[k]))?Number(w.inventory[k]):0));
function normalize(w){if(!w.inventory||typeof w.inventory!=='object'||Array.isArray(w.inventory))w.inventory={};w.shopUnlocks=Array.isArray(w.shopUnlocks)?[...new Set(w.shopUnlocks.filter(id=>byId.has(id)))]:[];return w}
function unlocked(w,id){return !byId.has(id)||Array.isArray(w.shopUnlocks)&&w.shopUnlocks.includes(id)}
function quote(w,id){let r=byId.get(id);if(!r)return {ok:false,missing:{},owned:false};const owned=unlocked(w,id),missing={};for(const [k,n] of Object.entries(r.cost))if(qty(w,k)<n)missing[k]=n-qty(w,k);return {ok:!owned&&Object.keys(missing).length===0,missing,owned}}
function exchange(w,id){const q=quote(w,id);if(!q.ok)return false;w.inventory=w.inventory||{};for(const [k,n] of Object.entries(byId.get(id).cost))w.inventory[k]=qty(w,k)-n;normalize(w);w.shopUnlocks.push(id);return true}
function register(H){
 const {THREE,group,box,sphere,ico,cyl,cone,limb,mesh,seed,glowMat,glassMat,add}=H;
 const G=0x578763,GL=0x88aa67,GD=0x355d49,CREAM=0xf2e5cf,WOOD=0x98633e,CLAY=0xcb8c79,IRON=0x53636a,BRASS=0xb88c58;
 const layer=(g,x=0,y=0,z=0)=>{const a=group();a.position.set(x,y,z);g.add(a);return a};
 const ringGeo=new THREE.TorusGeometry(1,.044,5,24);
 const leafGeo=new THREE.SphereGeometry(1,6,4);
 const petalGeo=new THREE.SphereGeometry(1,6,4);
 const leaf=(g,c,x,y,z,w,h,d,angle=0)=>{const m=mesh(g,leafGeo,c,x,y,z,w,h,d);m.rotation.z=angle;return m};
 const petal=(g,c,x,y,z,w,h,d,a=0)=>{let m=mesh(g,petalGeo,c,x,y,z,w,h,d);m.rotation.y=a;return m};
 function flower(g,type,palette,y=.3,scale=1){const f=layer(g,0,y,0);f.scale.setScalar(scale);const [light,mid,dark,core]=palette;
  if(type==='peony'||type==='rose'){const rose=type==='rose';for(let i=0;i<(rose?2:3);i++){let N=(rose?5:6)+i*2,r=.045+i*(rose?.09:.066),Y=.055-i*.022;for(let j=0;j<N;j++){let a=j/N*Math.PI*2+i*.55;let m=petal(f,i===0?dark:i===1?mid:light,Math.cos(a)*r,Y,Math.sin(a)*r,.095,.044,.062,a);m.rotation.x=-.25}}sphere(f,core,0,.074,0,.034,.018,.034)}
  if(type==='tulip'){for(let j=0;j<6;j++){let a=j*Math.PI/3;let m=petal(f,j%2?light:mid,Math.cos(a)*.053,.048,Math.sin(a)*.053,.062,.105,.044,-a);m.rotation.z=Math.sin(a)*.22}sphere(f,dark,0,.09,0,.035,.024,.035)}
  if(type==='hydrangea'){for(let j=0;j<8;j++){let a=j*2.399,r=Math.sqrt(j/8)*.15,Y=.06+Math.sqrt(1-(r/.17)**2)*.064;let p=layer(f,Math.cos(a)*r,Y,Math.sin(a)*r);for(let k=0;k<4;k++){let b=k*Math.PI/2;petal(p,j%3?mid:light,Math.cos(b)*.032,0,Math.sin(b)*.032,.032,.018,.033,b)}sphere(p,core,0,.012,0,.013,.01,.013)}}
  if(type==='lavender'){for(let i=0;i<6;i++){let a=i*2.399;let r=.035*(1-i*.085);for(let j=0;j<2;j++){let b=a+j*Math.PI;petal(f,(i+j)%3?mid:light,Math.cos(b)*r,i*.032,Math.sin(b)*r,.035,.027,.035,b)}}}
  if(type==='daisy'){for(let j=0;j<8;j++){let a=j*Math.PI/4;petal(f,light,Math.cos(a)*.063,0,Math.sin(a)*.063,.065,.016,.027,-a)}sphere(f,core,0,.023,0,.045,.02,.045)}
 }
 function stem(g,type,palette,x,z,h,bottom=.07,scale=1,lean=0){const s=layer(g,x,bottom,z);let a=lean;limb(s,GD,[0,0,0],[a,h,0],.014*scale);for(let j=1;j<=3;j++){let side=j%2?1:-1;leaf(s,j%3?G:GL,a*(j/4)+side*.065*scale,h*j/4,.02*side,.093*scale,.025*scale,.048*scale,side*.6)}let top=layer(s,a,h,0);flower(top,type,palette,0,scale)}
 function vase(g,c,kind='bowl'){let geo=new THREE.LatheGeometry((kind==='bowl'?[[0,0],[.20,0],[.27,.045],[.38,.22],[.38,.29],[.34,.31],[.33,.16]]:[[0,0],[.28,0],[.35,.055],[.36,.27],[.40,.29],[.39,.31],[.35,.30],[.33,.09]]).map(v=>new THREE.Vector2(...v)),24);let m=mesh(g,geo,c,0,0,0);m.userData.ownGeometry=true;const rim=mesh(g,ringGeo,0xe6b8a4,0,.3,0,.37,.45,.37);rim.rotation.x=Math.PI/2;cyl(g,0x655247,0,.272,0,.345,.015);for(let j=0;j<18;j++){let a=j*Math.PI/9;let m=box(g,j%2?0xa36b5f:0xe9b3a0,Math.cos(a)*.37,.19,Math.sin(a)*.37,.026,.13,.025,-a);m.rotation.z=.17}}
 function cluster(g,type,palette,n,root=.28,radius=.32,baseH=.24,variation=.2,randSeed=19){let rand=seed(randSeed);for(let i=0;i<n;i++){let a=i*2.399,r=Math.sqrt((i+.5)/n)*radius,h=baseH+rand()*variation;stem(g,type,palette,Math.cos(a)*r,Math.sin(a)*r,h,root,.72+rand()*.36,(rand()-.5)*.11)}}
 function foliage(g,rad=.35,y=.16,count=15){for(let i=0;i<count;i++){let a=i*2.399,r=Math.sqrt((i+.5)/count)*rad;let l=leaf(g,i%3?G:GL,Math.cos(a)*r,y+(i%4)*.03,Math.sin(a)*r,.08,.037,.13,.4);l.rotation.y=a}}
 const peony=[0xf7bfc6,0xeaa2b2,0xbc667f,0xeecd92],hydro=[0xc4d8ee,0x9ca9df,0x818ecc,0xf6daab],lav=[0xc8b5e5,0xa18ac9,0x8c74ba,0xf3d79a];
 const roses=[0xf5c1cb,0xdf8aa2,0xb95d79,0xf3d5a4],dais=[0xfff8d8,0xf5efa4,0xdec46c,0xd19340];
 const tul=[[0xe9c9e6,0xc58ec3,0xaa72a7,0xf0d4a3],[0xf5ce8c,0xf0b95c,0xd59551,0xefda76],[0xf5a8b7,0xe38797,0xc8667b,0xf3d5aa]];
 const cellPlinth=(g,c=0xa9aea2)=>{box(g,0x858b81,0,.035,0,.91,.07,.91);box(g,c,0,.083,0,.87,.04,.87);for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(g,(i+j)%2?0xd4cabb:0xc2b9ae,(i-1.5)*.21,.109,(j-1.5)*.21,.197,.025,.197)};
 const row=(id,color,slot,make,paint=true,icon='flower')=>{let r=byId.get(id);add(id,r.name,'boutique',icon,color,slot,make,r.desc+' · 花店兑换后不限次数摆放',paint)};
 row('flPeonyBowl',CLAY,'decor',(g,c)=>{vase(g,c);foliage(g,.31,.33);cluster(g,'peony',peony,6,.29,.25,.19,.15,113)});
 row('flHydrangea',0x9aa9d9,'decor',(g,c)=>{ico(g,0x686b55,0,.07,0,.43,.09,.4);foliage(g,.41,.13,20);cluster(g,'hydrangea',[0xd3c5ed,c,0xaab8db,0xf0e3c2],7,.07,.31,.21,.18,21)},true);
 row('flTulipBasket',0xc6a270,'decor',(g,c)=>{let b=box(g,c,0,.12,0,.72,.24,.53);for(let y of [.05,.11,.17,.23]){box(g,WOOD,0,y,.27,.73,.027,.025);box(g,WOOD,0,y,-.27,.73,.027,.025)}for(let i=0;i<13;i++)for(let z of [-.272,.272])box(g,i%2?0xa77b4a:0xdfbe8b,-.33+i*.055,.13,z,.023,.24,.026);box(g,0x72583d,0,.245,0,.67,.02,.49);let r=seed(129);for(let j=0;j<13;j++){let a=j*2.399,R=.15+Math.sqrt(j/13)*.11;stem(g,'tulip',tul[j%3],Math.cos(a)*R,Math.sin(a)*R*.77,.17+r()*.24,.25,.75+r()*.22)}});
 row('flLavender',0xb7b2a1,'decor',(g,c)=>{box(g,c,0,.11,0,.84,.22,.46);box(g,0xd8d1bd,0,.222,0,.86,.04,.49);box(g,0x695a49,0,.245,0,.73,.025,.35);for(let i=0;i<6;i++)box(g,0xa1a096,-.35+i*.14,.12,.233,.126,.075,.016);let r=seed(93);for(let i=0;i<15;i++){let x=-.33+(i%6)*.125,z=-.14+Math.floor(i/6)*.13;stem(g,'lavender',lav,x,z,.14+r()*.22,.25,.8+r()*.16,(r()-.5)*.06)}},true);
 row('flRoseArch',0x526d61,'decor',(g,c)=>{const a=.37,y=.87;for(let x of [-a,a]){box(g,0xa8a89b,x,.05,0,.22,.1,.24);for(let z of [-.075,.075])box(g,c,x,y/2,z,.031,y,.031);for(let i=0;i<7;i++)box(g,c,x,.13+i*.11,0,.036,.022,.18)}for(let k=0;k<2;k++){let z=k?.075:-.075;for(let i=0;i<14;i++){let t=i/14*Math.PI,b=(i+1)/14*Math.PI;limb(g,c,[a*Math.cos(t),y+a*Math.sin(t),z],[a*Math.cos(b),y+a*Math.sin(b),z],.015)}}for(let s of [-1,1])for(let i=0;i<10;i++){let t=i/9,x=s*(i<6?a:a*Math.cos((i-5)/4*Math.PI*.42)),yy=i<6?.12+i*.135:y+a*Math.sin((i-5)/4*Math.PI*.42);let f=layer(g,x,yy,.12);f.rotation.x=Math.PI/2;flower(f,'rose',roses,0,.54+(i%3)*.09);for(let j=0;j<3;j++)leaf(g,j%2?G:GL,x+Math.sin(j*2.4+i)*.07,yy+Math.cos(j*2.4+i)*.10,.09,.072,.041,.045,i+j)}},true,'fence');
 row('flWreath',0xe8a8b7,'facade',(g,c)=>{const f=layer(g,0,1.08,.61);let ring=mesh(f,ringGeo,0xa27b58,0,0,0,.31,.31,.5);for(let i=0;i<15;i++){let a=i/15*Math.PI*2;let x=Math.cos(a)*.29,y=Math.sin(a)*.29;let l=leaf(f,i%2?G:GL,x,y,.025,.087,.043,.029,a+Math.PI/3);l.rotation.y=.35;if(i%2===0){let sub=layer(f,x,y,.065);sub.rotation.x=Math.PI/2;flower(sub,'rose',[0xffd2d7,c,0xb76d85,0xf1d88f],0,.55)}}for(let s of [-1,1]){let bow=leaf(f,0xf2d5a7,s*.063,-.29,.08,.085,.045,.023,s*.55);box(f,0xe7c695,s*.041,-.38,.08,.044,.13,.016).rotation.z=s*.2}},true,'flower');
 row('flWallMosaic',0xc49b62,'facade',(g,c)=>{let z=.61;box(g,0x785942,0,.93,z,.78,.70,.065);box(g,c,0,.93,z+.04,.73,.65,.025);box(g,CREAM,0,.93,z+.055,.65,.57,.020);for(let row=0;row<7;row++)for(let i=0;i<8;i++){let x=(i-3.5)*.077,y=.93+(row-3)*.077;let color=(i===0||i===7||row===0||row===6)?0x699a96:((i+row)%3===0?0xc1bd90:0xeaddbb);box(g,color,x,y,z+.077,.073,.073,.016)}for(let j=0;j<4;j++){let a=j*Math.PI/2+Math.PI/4;let l=leaf(g,j%2?0x789f87:0x9eb192,Math.cos(a)*.133,.93+Math.sin(a)*.145,z+.093,.087,.045,.012,a);l.rotation.y=.1;leaf(g,0xd88787,Math.cos(a)*.151,.93+Math.sin(a)*.151,z+.112,.038,.033,.014,a)}sphere(g,0xe6b75d,0,.93,z+.113,.048,.048,.014)},true,'wall');
 row('flIronLamp',0x526c62,'facade',(g,c)=>{let z=.60;box(g,c,0,1.12,z,.15,.28,.05);limb(g,c,[0,1.19,z],[0,1.25,z+.22],.028);limb(g,c,[0,1.25,z+.22],[0,1.15,z+.33],.024);limb(g,BRASS,[0,1.15,z+.33],[0,1.09,z+.33],.024);let gl=glowMat(0xffdf9a,.28);gl.userData.windowLight=true;box(g,gl,0,.95,z+.32,.16,.245,.16);for(let x of [-.087,.087])for(let a of [-.087,.087])limb(g,c,[x,.79,z+.32+a],[x,.99,z+.32+a],.012);cone(g,c,0,1.105,z+.32,.143,.16);box(g,c,0,.79,z+.32,.21,.035,.21);sphere(g,BRASS,0,.756,z+.32,.019);},true,'lamp');
 row('flWindowBox',CLAY,'facade',(g,c)=>{let w=layer(g,0,.63,.66);box(w,c,0,.07,0,.75,.14,.24);box(w,WOOD,0,.146,0,.7,.027,.20);for(let i=0;i<5;i++){let x=-.3+i*.15;stem(w,'daisy',dais,x,0,.13+(i%3)*.05,.15,.7);for(let j=0;j<5;j++)leaf(w,j%2?GL:G,x+Math.sin(j+i)*.04,.10-j*.058,.135+j*.016,.055,.033,.026,j*.3)}},true,'flower');
 // Roof of a six/eight-sided Chinese pavilion, genuinely swept upward at its tiled eaves.
 function pagodaRoof(g,r,y,c,sides=6){let pos=[],idx=[];const R=[.05,.16,.29,.45,.65,.83,1],Y=[.39,.34,.27,.19,.11,.06,.12];let perSide=r<.37?3:5,n=sides*perSide;
  for(let i=0;i<R.length;i++)for(let j=0;j<=n;j++){let a=j/n*Math.PI*2+Math.PI/6;let edge=Math.cos(Math.PI/sides)/Math.cos(((a+Math.PI/sides)%(Math.PI*2/sides))-Math.PI/sides);let rr=r*R[i]*edge;let corners=Math.cos(j/perSide*Math.PI*2)*.04*R[i]**3;pos.push(Math.cos(a)*rr,y+r*(Y[i]+corners),Math.sin(a)*rr)}
  for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){let a=i*(n+1)+j,b=a+n+1;idx.push(a,b,a+1,b,b+1,a+1)}let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();let mat=new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:.88});let m=mesh(g,geo,mat,0,0,0);m.userData.ownGeometry=true;
  for(let j=0;j<n;j++){for(let i=1;i<R.length;i++){let k=(i*(n+1)+j)*3,l=((i-1)*(n+1)+j)*3;limb(g,j%perSide===0?0x334f48:0x577a6d,[pos[k],pos[k+1]+.015,pos[k+2]],[pos[l],pos[l+1]+.015,pos[l+2]],j%perSide===0?.016*r:.008*r)}}
  for(let j=0;j<n;j++){let a=((R.length-1)*(n+1)+j)*3,b=a+3;limb(g,0x2f5246,[pos[a],pos[a+1]-.012,pos[a+2]],[pos[b],pos[b+1]-.012,pos[b+2]],.025*r)}
  cyl(g,BRASS,0,y+r*.42,0,.043*r,.08*r);sphere(g,0xe8ca81,0,y+r*.49,0,.045*r,.063*r,.045*r)
 }
 row('flPavilion',0x4f786c,'decor',(g,c)=>{cellPlinth(g);let r=.355;for(let j=0;j<6;j++){let a=j*Math.PI/3+Math.PI/6,b=(j+1)*Math.PI/3+Math.PI/6;let x=Math.cos(a)*r,z=Math.sin(a)*r,X=Math.cos(b)*r,Z=Math.sin(b)*r;cyl(g,0xc2b5a2,x,.15,z,.073,.10);cyl(g,0xa65d49,x,.57,z,.038,.82);cyl(g,BRASS,x,.94,z,.051,.035);limb(g,0x8c523d,[x,.9,z],[X,.9,Z],.035);if(j!==0&&j!==1){limb(g,WOOD,[x,.34,z],[X,.34,Z],.022);for(let k=1;k<5;k++)limb(g,0xb48c63,[x+(X-x)*k/5,.15,z+(Z-z)*k/5],[x+(X-x)*k/5,.34,z+(Z-z)*k/5],.012)}limb(g,0x9d7151,[x,.77,z],[x*.75,.90,z*.75],.021)}pagodaRoof(g,.51,.92,c);box(g,0xb9a997,0,.034,.43,.36,.065,.12);sphere(g,0xf2dfbd,0,.19,0,.11,.06,.11)},true,'house');
 row('flEiffel',0x727c79,'decor',(g,c)=>{cellPlinth(g,0xb7b9b0);const levels=[[.34,.12],[.265,.37],[.18,.68],[.10,.94],[.06,1.21],[.025,1.49],[.01,1.62]];
 for(let i=0;i<levels.length-1;i++){let [r,y]=levels[i],[R,Y]=levels[i+1];let d=i<2?.016:.009;
  for(let x of [-1,1])for(let z of [-1,1])limb(g,c,[x*r,y,z*r],[x*R,Y,z*R],d);
  for(let k=0;k<4;k++){let a=k*Math.PI/2+Math.PI/4,b=(k+1)*Math.PI/2+Math.PI/4;const A=[Math.sign(Math.cos(a))*r,y,Math.sign(Math.sin(a))*r],B=[Math.sign(Math.cos(b))*r,y,Math.sign(Math.sin(b))*r],C=[Math.sign(Math.cos(a))*R,Y,Math.sign(Math.sin(a))*R],D=[Math.sign(Math.cos(b))*R,Y,Math.sign(Math.sin(b))*R];limb(g,c,A,B,d*.8);limb(g,c,A,D,d*.65);limb(g,c,B,C,d*.65)}
 }
 for(let [r,y] of [levels[2],levels[3],levels[5]]){box(g,c,0,y,0,2*r+.065,.041,2*r+.065);for(let x of [-1,1])for(let z of [-1,1])box(g,BRASS,x*(r+.018),y+.025,z*(r+.018),.019,.054,.019)}
 for(let k=0;k<4;k++){let ang=k*Math.PI/2;let arc=layer(g);arc.rotation.y=ang;for(let j=0;j<12;j++){let t=j/12*Math.PI,b=(j+1)/12*Math.PI,rr=.29;limb(arc,c,[Math.cos(t)*rr,.12+Math.sin(t)*.32,.30],[Math.cos(b)*rr,.12+Math.sin(b)*.32,.30],.016)}}
 limb(g,BRASS,[0,1.6,0],[0,1.74,0],.009);sphere(g,0xd4af61,0,1.755,0,.022)},true,'pillar');
 row('flGlasshouse',0x77a596,'decor',(g,c)=>{cellPlinth(g);let w=.38,d=.37,h=.77;for(let x of [-w,w])for(let z of [-d,d])box(g,c,x,h/2+.11,z,.043,h,.043);for(let z of [-d,d]){for(let x of [-.20,0,.20])box(g,c,x,.5,z,.018,.77,.03);for(let y of [.16,.45,.87])box(g,c,0,y,z,.79,.028,.034);for(let j=0;j<4;j++){let x=-.29+j*.19;box(g,glassMat,x,.62,z,.174,.47,.008)}}for(let x of [-w,w]){for(let z of [-.20,0,.20])box(g,c,x,.5,z,.034,.77,.018);for(let y of [.16,.45,.87])box(g,c,x,y,0,.034,.028,.75);for(let j=0;j<4;j++)box(g,glassMat,x,.62,-.28+j*.185,.008,.47,.17)}for(let z of [-d,0,d])for(let s of [-1,1])limb(g,c,[0,1.12,z],[s*w,.87,z],.017);for(let s of [-1,1]){let m=box(g,glassMat,s*.19,.995,0,.46,.008,.74);m.rotation.z=-s*.58;limb(g,c,[s*w,.87,-d],[s*w,.87,d],.02)}limb(g,c,[0,1.12,-d],[0,1.12,d],.025);for(let x of [-.22,.22]){box(g,WOOD,x,.24,0,.21,.055,.50);for(let z of [-.18,.02,.20]){cyl(g,CLAY,x,.30,z,.065,.09);stem(g,'tulip',tul[1],x,z,.13,.34,.46)}}},true,'house');
 row('flWindmill',0xcb9e86,'decor',(g,c)=>{cellPlinth(g);let m=mesh(g,new THREE.CylinderGeometry(.24,.32,.72,12),c,0,.50,0);m.userData.ownGeometry=true;for(let i=0;i<6;i++)for(let j=0;j<10;j++){let a=(j+i*.5)/10*Math.PI*2,r=.32-.08*(i/6);let stone=box(g,i%2?0xd0bea8:c,Math.cos(a)*r,.20+i*.1,Math.sin(a)*r,.1,.035,.022,-a+Math.PI/2)}cone(g,0x526b65,0,1.00,0,.31,.35);box(g,WOOD,0,.30,.326,.18,.28,.043);box(g,CREAM,0,.68,.28,.16,.17,.04);box(g,0x6da6b6,0,.68,.307,.115,.118,.008);box(g,CREAM,0,.68,.317,.015,.12,.012);let f=layer(g,0,.81,.31);f.rotation.z=.35;sphere(f,WOOD,0,0,0,.052);for(let j=0;j<4;j++){let a=j*Math.PI/2;let blade=layer(f);blade.rotation.z=a;box(blade,WOOD,0,.29,0,.035,.58,.035);box(blade,0x9f7756,.055,.38,0,.14,.35,.017);for(let k=0;k<6;k++)box(blade,CREAM,.055,.232+k*.061,.015,.13,.045,.009);box(blade,WOOD,.119,.38,.018,.018,.36,.022)}},true,'house');
 row('flPagoda',0x6a9185,'decor',(g,c)=>{cellPlinth(g);for(let i=0;i<3;i++){let y=.14+i*.36,rad=.29-i*.058;box(g,0xb7a692,0,y+.045,0,rad*2.05,.09,rad*2.05);box(g,0xe8dfce,0,y+.16,0,rad*1.65,.23,rad*1.65);for(let x of [-1,1])for(let z of [-1,1])box(g,0xa7654c,x*rad*.82,y+.164,z*rad*.82,.045,.235,.045);for(let s of [-1,1]){box(g,WOOD,0,y+.145,s*rad*.846,.11,.15,.02);box(g,0xb9d3cb,0,y+.165,s*(rad*.846+.015),.07,.095,.012)}pagodaRoof(g,rad*1.28,y+.28,c,6)}},true,'house');
 return recipes.length
}
window.SunlitFlowerShop={recipes,byId,normalize,unlocked,quote,exchange,qty,register};
})();
