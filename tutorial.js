/* 晴日小筑 · 新手手册. Lessons never place/delete an object, spend a crop,
   advance time or change a save. Only successful actions complete a practice. */
(function(root){
'use strict';
const lessons=[
 {id:'base',title:'地基与视角',label:'铺第一块楼板',pic:'bFloorWood',tool:'bFloorWood',level:0,mark:'#floor',hint:'点空格铺一块原木楼板，试着拼成 2 × 2。',steps:[
 '在「地块＋」里可以创建新的空地。也可以直接在当前地块找一块空草地。',
 '选「楼板」里的「原木楼板」，确认是 1 层。依次点四个相邻格子的中心，拼一个小房间的地面。',
 '单指拖动旋转，双指同向移动平移，捏合缩放。电脑用右键拖动平移，滚轮缩放。点 ⌂ 重置视角。']},
 {id:'wall',title:'墙体与门窗',label:'沿楼板边缘砌墙',pic:'bBlueDoor',tool:'bBrick',level:0,mark:'#edge-snap',hint:'点楼板边缘砌墙，再选「门窗」点同一条边。',steps:[
 '在「墙体」选一段浅色旧砖。开启「自动贴边」后，点靠近楼板边缘的位置。',
 '在「门窗」选门墙或窗墙，再点同一条边就能换掉原墙。空着的一边也可以直接放门窗。',
 '想自己定朝向时，点「旋转」或按 R。再点「锁定朝向」就会恢复自动贴边。']},
 {id:'upper',title:'二至六层',label:'在一层上加盖',pic:'bInteriorStair',tool:'bFloorWood',level:1,mark:'#floor',hint:'点抬高的网格铺二层楼板，再沿边放墙。',steps:[
 '先铺好一层并围墙。若已经封顶，用「拆除」取下原屋顶，避免夹在两层中间。',
 '在楼层下拉框选「2 层」，等网格抬高。点一层正上方的网格铺楼板，再放二层墙和窗。',
 '在下层留出楼梯位置，可放「室内楼梯」。逐层重复铺板、围墙，或用「加盖一层」复制楼板和门窗，最高六层。']},
 {id:'roof',title:'屋顶与观景',label:'给顶层封顶',pic:'bRoofL',tool:'bRoofL',mark:'#floor',hint:'选最上面一层，在相邻两格放左坡、右坡。',steps:[
 '楼层选最高的那层。两格宽的小屋，先在左格放「陶瓦左坡」，右格放「陶瓦右坡」。',
 '坡向不合适可用「旋转」，想做露台可改用「平屋顶」。重复点同一格可替换屋面。',
 '施工时上层会暂时隐藏。切到「观景」查看整栋房子，用右侧屋顶按钮查看室内。']},
 {id:'move',title:'搬移',label:'把摆件搬到新位置',pic:'bench',mode:'relocate',mark:'[data-mode="relocate"]',hint:'先点要搬的物件，再点同层的空位。',steps:[
 '点「搬移」，轻点已有摆件、墙或屋顶，看到选中框后再移动。',
 '点同层的新位置。原有朝向、颜色和涂鸦都会保留。搬菜地时，上面的作物也会跟着走。',
 '位置冲突时可再选空位。切到「观景」取消选择，搬错了点「撤销」。']},
 {id:'paint',title:'喷漆换色',label:'换一面墙的颜色',pic:'bPink',mode:'paint',mark:'#swatches',hint:'选色块或自定义颜色，再点已有墙面。',steps:[
 '先点「喷漆」。底部会出现一排颜色，最后一个色框可以自定义。',
 '选一个不同的颜色，再点想改色的墙或摆件。固定材质的部件不能改色。',
 '新建时也能先选素材、再挑颜色。换色不满意，点「撤销」即可恢复。']},
 {id:'art',title:'墙面涂鸦',label:'为墙画一幅小画',pic:'bPlaster',mode:'art',mark:'[data-mode="art"]',hint:'点一面墙，画好后点「应用到墙面」。',steps:[
 '点「涂鸦」，再点一段墙。第一次推荐使用浅色实墙，便于看清图案。',
 '选画笔颜色和粗细，用手指或鼠标绘画。也可点「选择本机图片」，用橡皮修边。',
 '调整宽度、高度、左右和离地距离，点「应用到墙面」。再点这面墙可修改或移除。']},
 {id:'delete',title:'拆除与撤销',label:'练习拆除与恢复',pic:'dPawGarden',mode:'delete',mark:'#undo',hint:'点一个可移除的摆件，随后点「撤销」恢复。',steps:[
 '先挑一件不重要的摆件。切到「拆除」后，轻点它就会立即移除。',
 '拆菜地会连同作物一起移除。按钮「重建」会重置整块地，拆单件时只用「拆除」。',
 '点「撤销」恢复，点「重做」再执行。练习结束切回「观景」，避免误拆。']},
 {id:'pet',title:'宠物照料',label:'认识第一只伙伴',pic:'dPawTower',mode:'pet',mark:'#pet-stroke',hint:'点「摸头」或「跟拍」，也可以领养新伙伴。',steps:[
 '点「宠物」，在「新增伙伴」选择品种再点「领养」。上方下拉框切换当前伙伴。',
 '点「跟拍」近看它散步，点「摸头」增加亲密度。喂食或梳毛时，先选工具再点空地。',
 '两只伙伴可用「伙伴打闹」。移动后会原地等待，点「自由散步」恢复行走。搜索「宠物」找专属摆件。']},
 {id:'farm',title:'种田与收获',label:'种一格小麦',pic:'wheat',tool:'soil',level:0,mark:'[data-mode="water"]',hint:'先铺菜地，再选「小麦」点同一格播种。',steps:[
 '点「农场」里的「松软菜地」铺一格土，选「小麦」点这格土播种。',
 '用「浇水」点小麦，再点「下一天」。重复两次就成熟，雨天可省去浇水。',
 '用「收获」点成熟的小麦，会得到 3 份。「田园生活」还可以全部浇水、批量收获。']},
 {id:'pond',title:'池塘养鱼',label:'安置第一条鱼',pic:'fishPond',open:'pond-open',mark:'#pond-open',hint:'放好养鱼池塘后点「鱼」，选择品种领养。',steps:[
 '点右侧「鱼」，选择「放置养鱼池塘」，在一层找约 2 × 2 格空地。装饰池不支持养鱼。',
 '再点「鱼」，选当前鱼塘和品种，点「领养」。每座鱼塘最多养 12 条，可单独取名。',
 '在「鱼儿」里选中一条，点「喂鱼 · 看游动」或「近看鱼塘」。需要更多空间可以再建鱼塘。']},
 {id:'shop',title:'花店兑换',label:'用收获换一篮花',pic:'flTulipBasket',open:'flower-shop',mark:'#flower-shop',hint:'用 3 份小麦兑换藤篮，点「去摆放」选位置。',steps:[
 '先收获一格小麦，点素材栏的「花店」，在「花卉」里找到郁金香藤篮。',
 '查看还缺的作物。集齐 3 份小麦后点「兑换解锁」，只会扣除游戏内的收获。',
 '点「去摆放」，再点场景。解锁后可在当前地块反复使用，墙饰和微缩建筑也能兑换。']},
 {id:'save',title:'地块与存档',label:'留住今天的作品',pic:'dPawCabin',open:'life',mark:'#save',hint:'关掉田园生活，点「保存」练习保存。',steps:[
 '「地块＋」可以创建独立空地。「换背景」会保留当前建筑、宠物和进度。',
 '在「田园生活」切换季节和天气、调整配乐。游戏每 7 天换季，关闭页面时天数暂停。',
 '编辑后会在本机自动保存，也能手动「保存」。换设备前先在「田园生活」导出存档，导入会替换现有进度。']},
 {id:'area',title:'框铺与加盖',label:'两点铺满一间房',pic:'aTile',tool:'aTile',level:0,mark:'#area-build',hint:'已开启框铺 · 点两个对角，试着铺一间 3 × 2 的花房。',steps:[
 '选楼板或花房星纹砖，点「框铺」。依次点矩形的两个对角，只填空格。刚进入练习时已开启框铺。',
 '沿边摆好墙窗，再点「加盖一层」。先看数量，再选择是否复制墙窗、上移屋顶。本层所有建筑会一起加盖。',
 '加盖最多到六层。点「仅本层」单独装修，点「观景」看全貌。框铺和加盖都能整批撤销。']},
 {id:'bloom',title:'花房与蝴蝶',label:'养一槽虞美人',pic:'aPoppy',tool:'aPoppy',level:0,mark:'[data-mode="water"]',hint:'把花槽放在空地或楼板上，浇水后点「下一天」。',steps:[
 '在「花房」选择花槽，各层都能放，自带土。浇水后点「下一天」，虞美人和白菊要两天，鸢尾要三天。',
 '同格安上「花房玻璃拱顶」后，每次浇水隔天长两天。雨天自动浇水。晴天、阴天或黄昏能看到蝴蝶。',
 '选「仅本层」避开上层遮挡，再浇水或收获。每次剪下三支花，留根再生。去花店「花艺」换摆件。']},
 {id:'hunt',title:'伙伴寻宝',label:'陪伙伴找花包',pic:'aGarland',mode:'pet',mark:'#pet-hunt',hint:'在「宠物」点「寻宝」，等伙伴到花包旁挖开它。',steps:[
 '选中地面上的伙伴，点「寻宝」。跟拍时可以旋转和缩放镜头。找不到路时先挪开挡路的物件。',
 '每只伙伴每天可找到一次花包。等它挖出礼物，仓库会增加三支花。中途摸头或换伙伴会打断寻宝。',
 '点「退出跟拍」，在「头饰」里更换装扮。蝴蝶结随时可用，前三次寻宝分别解锁雏菊、小橘子和蓝蝶。']}
];
function create({doc=document,activate,thumb}){
 const $=id=>doc.getElementById(id),dialog=$('guide'),pin=$('lesson-pin'),book=$('lesson-menu');
 const key='sunlit-lessons-v42',done=new Set();
 let current=0,practice=null,highlight=null,seen=false;
 try{
  const memo=JSON.parse(localStorage.getItem(key)||'{}');
  current=Math.max(0,lessons.findIndex(l=>l.id===memo.last));seen=!!memo.seen;
  for(const l of lessons)if(memo.done?.includes(l.id))done.add(l.id)
 }catch{}
 function persist(){
  try{localStorage.setItem(key,JSON.stringify({last:lessons[current].id,done:[...done],seen:true}))}catch{}
 }
 function leave(){
  practice=null;pin.hidden=true;highlight?.classList.remove('lesson-target');highlight=null;
  $('viewport').classList.remove('in-lesson')
 }
 function draw(){
  const l=lessons[current];$('lesson-title').textContent=l.label;
  $('lesson-count').textContent='第 '+(current+1)+' / '+lessons.length+' 课';
  $('lesson-progress').textContent='已练习 '+done.size+' / '+lessons.length;
  $('lesson-bar').value=done.size;$('lesson-bar').max=lessons.length;
  $('lesson-list').replaceChildren(...l.steps.map(s=>{const el=doc.createElement('li');el.textContent=s;return el}));
  $('lesson-prev').disabled=current===0;$('lesson-next').textContent=current===lessons.length-1?'结束阅读':'下一课 →';
  $('lesson-try').textContent=done.has(l.id)?'再练一次':'去练习';
  for(let i=0;i<lessons.length;i++){
   const button=book.children[i];
   button.setAttribute('aria-current',String(i===current));
   button.textContent=(done.has(lessons[i].id)?'✓ ':String(i+1).padStart(2,'0')+'  ')+lessons[i].title
  }
  $('lesson-page').scrollTop=0;
  const pic=$('lesson-img');pic.hidden=true;
  try{pic.src=thumb(l.pic);pic.hidden=false}catch{}
  book.children[current].scrollIntoView?.({block:'nearest',inline:'nearest'});
  persist()
 }
 function welcomeOff(){
  $('lesson-invite').hidden=true;$('viewport').classList.remove('lesson-welcome');persist()
 }
 function open(index=current){
  leave();welcomeOff();current=index;
  if(!dialog.open)dialog.showModal();draw()
 }
 function hint(text){if(practice&&!done.has(practice.id))$('lesson-pin-text').textContent=text}
 function finish(id){
  if(practice?.id!==id)return;
  done.add(id);persist();highlight?.classList.remove('lesson-target');
  $('lesson-pin-text').textContent='✓ 已练习 · '+practice.title;
  $('lesson-pin-open').textContent=current===lessons.length-1?'回手册':'下一课';
  $('lesson-pin-open').onclick=()=>open(Math.min(current+1,lessons.length-1))
 }
 for(const [i,l] of lessons.entries()){
  const b=doc.createElement('button');b.type='button';b.onclick=()=>open(i);book.append(b)
 }
 $('help').onclick=()=>open();$('lesson-start').onclick=()=>open(0);$('lesson-skip').onclick=welcomeOff;
 $('close-guide').onclick=()=>dialog.close();
 $('lesson-prev').onclick=()=>open(Math.max(current-1,0));
 $('lesson-next').onclick=()=>current===lessons.length-1?dialog.close():open(current+1);
 $('lesson-pin-close').onclick=leave;
 $('lesson-try').onclick=()=>{
  leave();dialog.close();practice=lessons[current];activate(practice);
  pin.hidden=false;$('viewport').classList.add('in-lesson');
  $('lesson-pin-text').textContent=practice.hint;
  $('lesson-pin-open').textContent='看步骤';$('lesson-pin-open').onclick=()=>open();
  highlight=doc.querySelector(practice.mark);highlight?.classList.add('lesson-target')
 };
 if(!seen){$('lesson-invite').hidden=false;$('viewport').classList.add('lesson-welcome')}
 return {open,finish,leave,hint,active:()=>practice?.id}
}
root.SunlitLessons={create,lessons}
})(typeof window==='object'?window:globalThis);
