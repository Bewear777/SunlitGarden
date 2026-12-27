/* 晴日小筑 · 潮汐小街 — original painterly pixel-art 2.5D sandbox */
(()=>{'use strict';
const $=id=>document.getElementById(id), W=720,H=405,G=302;
const cv=$('canvas'),ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
const layer=()=>{let c=document.createElement('canvas');c.width=W;c.height=H;return c};
const bg=layer(),bld=layer(),world=layer();let g=ctx;
function rand(seed){let n=seed>>>0;return()=>((n=(1664525*n+1013904223)>>>0)/4294967296)}
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
function P(points,c){g.fillStyle=c;g.beginPath();g.moveTo(points[0][0],points[0][1]);for(let p of points.slice(1))g.lineTo(p[0],p[1]);g.closePath();g.fill()}
const RGB=c=>{if(c[0]==='#')return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];return [100,120,120]};
const shade=(c,v)=>'#'+RGB(c).map(x=>Math.min(255,Math.max(0,Math.round(x*v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>'#'+RGB(a).map((x,i)=>Math.round(x+(RGB(b)[i]-x)*t).toString(16).padStart(2,'0')).join('');
const C={dark:'#3a4b51',wood:'#9a7759',ivory:'#e7dfc5',glass:'#7faebc',plant:'#628b72',soil:'#9c7858',roof:'#8e6252'};
const palette=['#e0d4b5','#c48672','#8caf9b','#839eb6','#e9b779','#a3a4a1','#bd95a4','#7a766b'];
const assets=[];const add=(id,name,category,w,h,layer,col,fn,description='',paint=true)=>assets.push({id,name,category,w,h,layer,col,fn,description,paint});
function noise(x,y,w,h,col,seed,num=80){let r=rand(seed);for(let i=0;i<num;i++){let xx=x+Math.floor(r()*w),yy=y+Math.floor(r()*h);R(xx,yy,1+Math.floor(r()*3),1,shade(col,.86+r()*.27))}}
function wall(x,y,w,h,c,style,seed){const t=y-h;R(x+2,t+2,w+6,h+1,shade(c,.68));P([[x+w,t],[x+w+7,t-4],[x+w+7,y-4],[x+w,y]],shade(c,.72));R(x,t,w,h,c);R(x,t,w,2,shade(c,1.13));R(x,t+h-2,w,2,shade(c,.8));noise(x+2,t+3,w-4,h-6,c,seed,60);
if(style==='brick'){for(let yy=5;yy<h-2;yy+=6){R(x,t+yy,w,1,shade(c,.76));for(let xx=0;xx<w;xx+=9)R(x+xx+(yy%12?4:0),t+yy-5,1,5,shade(c,.80));}}
if(style==='wood'){for(let yy=6;yy<h;yy+=6){R(x,t+yy,w,1,shade(c,.69));R(x,t+yy+1,w,1,shade(c,1.08));}}
if(style==='stone'){for(let yy=7;yy<h;yy+=8){R(x,t+yy,w,1,shade(c,.73));for(let xx=0;xx<w;xx+=11)R(x+xx+(yy%2)*4,t+yy-7,1,7,shade(c,.75));}}
if(style==='tile'){for(let yy=5;yy<h;yy+=5)R(x,t+yy,w,1,shade(c,.82));for(let xx=5;xx<w;xx+=5)R(x+xx,t,1,h,shade(c,.86));}
if(style==='stucco'){R(x+1,t+2,2,h-4,shade(c,1.08));R(x+w-3,t+2,2,h-4,shade(c,.86));}
}
for(const [id,n,col,s] of [['plaster','灰泥外墙','#cbbda1','stucco'],['brick','红砖外墙','#b87864','brick'],['white','白色石灰墙','#e4dfc8','stucco'],['board','木板外墙','#a99172','wood'],['stone','石砌外墙','#a4aaa0','stone'],['tile','复古小方砖','#9bb8af','tile'],['blue','海蓝外墙','#829fae','wood'],['ochre','暖黄外墙','#d1ae72','stucco']])add(id,n,'wall',24,36,10,col,(x,y,c,o)=>wall(x,y,24,36,c,s,Math.abs(x*13+y*71)), '可逐格搭建');
add('column','石柱','wall',12,36,11,'#bcbaa5',(x,y,c)=>{R(x+1,y-36,10,36,shade(c,.8));R(x+3,y-34,6,32,c);R(x,y-36,12,3,shade(c,1.14));R(x,y-3,12,3,shade(c,.9))});
add('beam','横向梁','wall',24,8,20,'#aaa995',(x,y,c)=>{R(x,y-8,24,8,shade(c,.7));R(x,y-8,24,5,c);R(x,y-8,24,1,shade(c,1.17))});
function glass(x,y,w,h,c,style='normal',night=false){let t=y-h;R(x-1,t-1,w+2,h+2,shade(c,.7));R(x,t,w,h,c);R(x+2,t+2,w-4,h-4,night?'#e3b86d':'#4b7185');let gc=night?'#ffe0a3':'#82aec1';R(x+3,t+3,w-6,h-7,gc);P([[x+3,t+4],[x+w/2,t+4],[x+3,t+h-4]],night?'#f5cd80':'#b9d4d5');R(x+w/2-1,t+2,2,h-4,c);if(style!=='tall')R(x+2,t+h/2,w-4,2,c);R(x-2,y,w+4,2,shade(c,.75));}
add('window','木框小窗','window',16,21,30,'#d9d3b5',(x,y,c)=>glass(x,y,16,21,c,'normal',weather==='night'));
add('shutter','百叶窗','window',24,22,31,'#678b81',(x,y,c)=>{glass(x+5,y,14,20,'#e4d9b9','normal',weather==='night');for(let i=0;i<2;i++){let xx=x+i*19;R(xx,y-20,5,20,c);for(let j=0;j<5;j++)R(xx+1,y-19+j*4,3,1,shade(c,.7));}});
add('bay','凸出飘窗','window',24,26,30,'#e3d8bc',(x,y,c)=>{P([[x,y-25],[x+4,y-28],[x+23,y-28],[x+27,y-24],[x+27,y],[x+22,y+3],[x,y+1]],shade(c,.75));glass(x+2,y,20,26,c,'tall',weather==='night');glass(x+22,y-1,6,23,shade(c,.83),'tall',weather==='night');R(x,y,27,3,c)});
add('arch','拱形窗','window',20,25,30,'#e3d4b6',(x,y,c)=>{R(x+1,y-20,18,20,c);R(x+4,y-24,12,6,c);R(x+7,y-26,6,3,c);R(x+4,y-19,12,17,weather==='night'?'#e7c27c':'#799cae');R(x+9,y-21,2,21,c);R(x+2,y-10,16,2,c)});
add('round','圆形窗','window',18,18,30,'#d8d0b8',(x,y,c)=>{P([[x+5,y-18],[x+13,y-18],[x+18,y-13],[x+18,y-5],[x+13,y],[x+5,y],[x,y-5],[x,y-13]],c);P([[x+6,y-15],[x+12,y-15],[x+15,y-12],[x+15,y-6],[x+12,y-3],[x+6,y-3],[x+3,y-6],[x+3,y-12]],'#648b9d');R(x+8,y-15,2,12,c);R(x+3,y-10,12,2,c)});
add('glasswide','落地玻璃窗','window',24,31,30,'#ddd4bc',(x,y,c)=>glass(x,y,24,31,c,'tall',weather==='night'));
add('door','木门','door',16,30,30,'#776b56',(x,y,c)=>{R(x-2,y-31,20,31,'#dfd6bd');R(x,y-29,16,29,shade(c,.7));R(x+1,y-28,14,28,c);R(x+3,y-25,10,11,shade(c,.86));R(x+3,y-11,10,9,shade(c,.86));R(x+12,y-14,2,2,'#e6c67b');R(x-2,y,20,2,'#a7a89a')});
add('blueDoor','海蓝玻璃门','door',17,30,30,'#577f94',(x,y,c)=>{R(x-2,y-31,21,31,'#ddd6bc');R(x,y-29,17,29,c);glass(x+2,y-9,13,19,'#aac1bc','tall',weather==='night');R(x+12,y-10,2,2,'#e1cb85')});
add('doubleDoor','双开门','door',24,30,30,'#766b5b',(x,y,c)=>{R(x-1,y-31,26,31,'#d9d1b8');R(x,y-29,24,29,c);for(let j=0;j<2;j++){R(x+2+j*12,y-27,8,14,'#8baab6');R(x+2+j*12,y-10,8,8,shade(c,.78));R(x+8+j*6,y-12,2,2,'#e6be73')}R(x+11,y-29,2,29,shade(c,.67))});
add('shopfront','商店橱窗门','door',36,32,30,'#789089',(x,y,c)=>{R(x,y-32,36,32,'#d6d3b9');glass(x+2,y-6,20,24,c,'normal',weather==='night');R(x+24,y-30,11,30,c);glass(x+26,y-8,7,19,'#c5ccbb','tall',weather==='night');R(x+25,y-10,2,2,'#f2d18c');R(x,y-32,36,3,c)});
add('shoji','格栅拉门','door',24,30,30,'#a88765',(x,y,c)=>{R(x,y-30,24,30,c);R(x+2,y-28,20,26,'#ddd3b5');for(let i=0;i<5;i++)R(x+2+i*5,y-28,1,26,c);for(let i=0;i<6;i++)R(x+2,y-28+i*5,20,1,c)});
function awning(x,y,w,h,c,style){let t=y-h;P([[x+4,t],[x+w-4,t],[x+w+3,y-4],[x-3,y-4]],c);for(let i=0;i<w;i+=6){P([[x+i,t],[x+i+3,t],[x+i+5,y-4],[x+i-1,y-4]],style==='stripe'?'#e4dcc0':shade(c,1.12))}R(x-3,y-4,w+6,4,shade(c,.7));for(let i=0;i<w+6;i+=6)R(x-3+i,y-1,4,2,shade(c,.9));}
add('metalRoof','波纹铁皮檐','roof',24,11,50,'#718b83',(x,y,c)=>{P([[x+5,y-11],[x+25,y-11],[x+26,y-3],[x-2,y-3]],c);for(let i=0;i<6;i++)R(x+i*4,y-10,1,8,shade(c,.64));R(x-2,y-3,28,3,shade(c,.65));R(x-2,y-4,28,1,shade(c,1.15));});
add('tileRoof','陶瓦屋檐','roof',24,13,50,'#ae7860',(x,y,c)=>{P([[x+3,y-13],[x+23,y-13],[x+27,y-3],[x-3,y-3]],c);for(let yy=0;yy<3;yy++){for(let i=0;i<6;i++){R(x-1+i*4+(yy%2)*2,y-11+yy*3,3,2,shade(c,1.13));R(x-1+i*4,y-9+yy*3,4,1,shade(c,.67))}}R(x-3,y-3,30,3,shade(c,.65))});
add('gable','尖顶瓦屋','roof',48,22,50,'#9a6e59',(x,y,c)=>{P([[x-3,y],[x+24,y-25],[x+52,y]],shade(c,.82));P([[x+2,y-3],[x+24,y-22],[x+47,y-3]],'#d2b999');P([[x-5,y-2],[x+24,y-28],[x+54,y-2],[x+50,y+1],[x+24,y-23],[x-1,y+1]],c);for(let i=0;i<5;i++){R(x+i*5,y-3-i*4,3,1,shade(c,1.18));R(x+45-i*5,y-3-i*4,3,1,shade(c,.76))}});
add('flatRoof','水泥女儿墙','roof',24,10,50,'#aeb3a5',(x,y,c)=>{R(x-2,y-9,28,9,shade(c,.74));R(x-2,y-9,28,3,shade(c,1.09));R(x,y-5,24,4,c)});
add('canopy','条纹雨棚','roof',32,13,51,'#bf7e68',(x,y,c)=>awning(x,y,32,13,c,'stripe'));
add('blueCanopy','帆布雨棚','roof',32,13,51,'#668d9c',(x,y,c)=>awning(x,y,32,13,c,'plain'));
add('chimney','砖烟囱','roof',12,22,49,'#9a7863',(x,y,c)=>{wall(x,y,9,20,c,'brick',x+y);R(x-1,y-22,13,3,shade(c,.7));R(x+1,y-23,10,1,'#484c48')});
function rail(x,y,w,c){R(x,y-3,w,4,'#a8a892');R(x-1,y-21,w+2,2,c);for(let i=1;i<w;i+=5)R(x+i,y-19,2,16,c);R(x,y-6,w,2,c);R(x,y+1,w,2,shade(c,.6))}
add('balcony','铸铁阳台','detail',36,21,55,'#526d6d',(x,y,c)=>rail(x,y,36,c));
add('whiteRail','石柱栏杆','detail',36,19,55,'#e0d9bd',(x,y,c)=>{R(x-2,y-3,40,3,shade(c,.8));R(x,y-19,36,3,c);for(let i=0;i<6;i++){let xx=x+i*6;R(xx,y-16,3,13,c);R(xx-1,y-13,5,4,shade(c,1.08))}});
add('pipe','外墙排水管','detail',6,36,53,'#777c73',(x,y,c)=>{R(x+1,y-36,4,33,c);R(x+2,y-36,1,32,shade(c,1.3));R(x+1,y-5,6,4,c);R(x-1,y-18,7,2,shade(c,.65))});
add('ac','空调外机','detail',16,11,52,'#b2b5a8',(x,y,c)=>{R(x,y-11,16,11,c);R(x+2,y-9,9,7,'#6a7778');for(let i=0;i<3;i++)R(x+3,y-8+i*2,7,1,'#aab4ae');R(x+12,y-9,2,7,shade(c,.75));R(x-1,y,18,2,'#7a7970')});
add('steps','石板台阶','detail',24,12,55,'#bfc4b6',(x,y,c)=>{for(let i=0;i<4;i++){R(x+i*2,y-3-i*3,24-i*4,3,shade(c,1-i*.06));R(x+i*2,y-3-i*3,24-i*4,1,shade(c,1.1))}});
function sign(x,y,w,h,c,text){R(x-1,y-h-1,w+2,h+2,shade(c,.60));R(x,y-h,w,h,c);R(x+1,y-h+1,w-2,1,shade(c,1.3));g.font='bold '+Math.min(11,h-3)+'px monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f5e8bd';g.fillText(text,x+w/2,y-h/2+.2,w-3);g.textAlign='left'}
for(const [id,n,t,col,w,h] of [['cafe','咖啡馆招牌','CAFÉ','#a76d55',37,13],['inn','民宿招牌','INN','#657d9b',25,15],['tea','茶馆招牌','TEA','#668f82',28,13],['book','书店招牌','BOOKS','#8d8060',38,12],['market','杂货招牌','MART','#7b8864',36,13],['bakery','面包店招牌','BAKE','#b88857',36,13],['flowerSign','花店招牌','BLOOM','#b68589',38,13]])add(id,n,'sign',w,h,61,col,(x,y,c)=>sign(x,y,w,h,c,t));
add('verticalSign','竖式灯牌','sign',13,28,61,'#6b92a1',(x,y,c)=>{R(x,y-28,13,28,'#ddd6b5');R(x+2,y-26,9,24,c);g.font='bold 8px monospace';g.fillStyle='#e9deb5';g.fillText('I',x+4,y-18);g.fillText('N',x+3,y-11);g.fillText('N',x+3,y-4)});
add('lamp','壁挂路灯','detail',8,18,58,'#4c6362',(x,y,c)=>{R(x+3,y-18,2,6,c);R(x+1,y-13,6,2,c);R(x+1,y-11,6,8,weather==='night'?'#fbe09b':'#c8b889');R(x,y-4,8,2,c);});
add('vending','自动售货机','detail',18,30,60,'#7497aa',(x,y,c)=>{R(x,y-30,18,30,shade(c,.68));R(x+1,y-29,16,28,c);R(x+2,y-27,11,16,'#b8ccd0');for(let i=0;i<3;i++)for(let j=0;j<3;j++)R(x+3+i*3,y-26+j*5,2,3,['#b98277','#e2c27f','#6d9ca6'][(i+j)%3]);R(x+13,y-18,3,3,'#e1b46c');R(x+4,y-8,10,5,'#365c70')});
add('crate','果蔬木箱','detail',18,12,62,'#b39369',(x,y,c)=>{R(x,y-10,18,10,c);R(x,y-10,18,2,shade(c,1.2));R(x,y-3,18,3,shade(c,.72));for(let i=0;i<4;i++)R(x+1+i*4,y-12,3,3,['#d1a36b','#9caa70'][i%2])});
add('bench','长椅','detail',24,13,62,'#ab8565',(x,y,c)=>{R(x+2,y-3,2,5,'#5a6965');R(x+20,y-3,2,5,'#5a6965');R(x,y-7,24,3,c);R(x+1,y-13,22,4,c);R(x+3,y-10,2,4,'#6f6c55');R(x+19,y-10,2,4,'#6f6c55')});
add('mailbox','邮箱','detail',10,18,62,'#af7465',(x,y,c)=>{R(x+4,y-10,2,10,'#786c5b');R(x,y-18,10,9,c);R(x+2,y-16,6,1,'#4f6264')});
add('bicycle','自行车','detail',22,15,62,'#7f9283',(x,y,c)=>{for(let xx of [x+3,x+18]){P([[xx-3,y-8],[xx+3,y-8],[xx+5,y-5],[xx+5,y-2],[xx+3,y+1],[xx-3,y+1],[xx-5,y-2],[xx-5,y-5]],'#556765');R(xx-2,y-6,4,5,'#b5bea6')}P([[x+3,y-4],[x+9,y-10],[x+15,y-4],[x+8,y-4]],c);R(x+9,y-13,5,2,'#645b4e');R(x+17,y-13,2,9,'#68756e');R(x+17,y-14,4,2,c)});
function leaves(x,y,w,h,c,s=1){let r=rand(s);for(let i=0;i<60;i++){let xx=Math.round(x+r()*w),yy=Math.round(y-h+r()*h);let dx=(xx-x-w/2)/(w/2),dy=(yy-y+h/2)/(h/2);if(dx*dx+dy*dy>1.12)continue;let sz=2+Math.floor(r()*4);R(xx,yy,sz,sz,shade(c,.73+r()*.49))}}
function tree(x,y,c,kind,seed){R(x+11,y-34,5,34,'#8e7e64');R(x+12,y-34,2,34,'#ad9574');if(kind==='pine'){for(let i=0;i<4;i++)P([[x+13,y-57+i*10],[x-3+i*2,y-30+i*9],[x+29-i*2,y-30+i*9]],shade(c,.85+i*.05));noise(x+6,y-39,14,25,c,seed,25)}
else{P([[x+8,y-52],[x+19,y-55],[x+28,y-43],[x+30,y-28],[x+23,y-17],[x+5,y-20],[x-3,y-30],[x-2,y-42]],shade(c,.8));leaves(x-3,y-15,34,40,c,seed)}}
add('pine','松树','nature',28,58,66,'#668b70',(x,y,c)=>tree(x,y,c,'pine',x+y));
add('oak','榕树','nature',34,53,66,'#789b73',(x,y,c)=>tree(x,y,c,'oak',x+y));
add('cherry','樱花树','nature',34,53,66,'#ca9b9f',(x,y,c)=>tree(x,y,c,'oak',x+y));
add('ivy','外墙藤蔓','nature',15,36,63,'#739475',(x,y,c)=>{let r=rand(x*7+y);for(let i=0;i<48;i++){let yy=y-36+i*.72,xx=x+5+Math.sin(i*.6)*3+r()*5;R(xx,yy,2+Math.floor(r()*3),2,shade(c,.75+r()*.5));if(i%8===0)R(xx,yy,2,2,'#e2ca92')}});
add('flowerpot','窗台花盒','nature',18,10,60,'#b88668',(x,y,c)=>{R(x,y-4,18,4,c);R(x+1,y-5,16,2,shade(c,.7));for(let i=0;i<6;i++){R(x+2+i*2,y-10,2,5,'#6d9478');R(x+2+i*2,y-10,2,2,['#e6c19b','#e2a1a4','#f2dc9a'][i%3])}});
add('potted','大型盆栽','nature',12,17,62,'#a98267',(x,y,c)=>{R(x+2,y-7,8,7,c);R(x+1,y-8,10,2,shade(c,1.1));leaves(x-2,y-7,15,13,'#809b73',x+y)});
add('shrubs','灌木花丛','nature',22,13,66,'#79986d',(x,y,c)=>{P([[x,y],[x+2,y-7],[x+7,y-12],[x+15,y-11],[x+20,y-7],[x+22,y]],shade(c,.8));leaves(x,y,22,13,c,x+y);for(let i=0;i<3;i++)R(x+3+i*6,y-8+i%2*4,2,2,'#e9b8a1')});
add('fence','原木栅栏','nature',24,14,62,'#c1a47b',(x,y,c)=>{R(x,y-10,24,3,c);R(x,y-4,24,2,c);for(let i=0;i<4;i++)R(x+1+i*7,y-14,3,14,shade(c,1.1))});
add('cat','趴着的猫','detail',13,8,68,'#e3b385',(x,y,c)=>{R(x+2,y-5,8,5,c);R(x+8,y-7,5,5,c);R(x+8,y-8,2,2,c);R(x+11,y-8,2,2,c);R(x,y-4,3,2,c);R(x+10,y-5,1,1,'#4e625f');R(x+1,y-6,2,3,c)});
const crops={carrot:[2,'#dd986f'],tomato:[3,'#c77462'],wheat:[2,'#d7bc75'],berry:[3,'#bc7c76'],pumpkin:[3,'#dca062'],cabbage:[2,'#8ba46e'],corn:[3,'#e2c67c'],sunflower:[3,'#dfc36b']};
add('soil','开垦菜地','farm',24,8,65,'#9b7757',(x,y,c,o)=>{P([[x,y],[x+4,y-8],[x+24,y-8],[x+28,y]],shade(c,.8));for(let i=0;i<4;i++)P([[x+i*6,y],[x+4+i*6,y-8],[x+8+i*6,y-8],[x+4+i*6,y]],shade(c,1.05));});
for(const [id,n] of [['carrot','胡萝卜'],['tomato','番茄'],['wheat','小麦'],['berry','草莓'],['pumpkin','南瓜'],['cabbage','卷心菜'],['corn','玉米'],['sunflower','向日葵']])add(id,n,'farm',24,18,67,crops[id][1],(x,y,c,o)=>{const mature=(o.stage||0)>=crops[id][0],h=4+Math.floor((o.stage||0)/crops[id][0]*12);if(o.wet)R(x,y-2,24,2,'#805f4a');for(let i=0;i<4;i++){let xx=x+3+i*6;R(xx,y-h,1,h,'#66876c');R(xx-2,y-h+2,3,2,'#94ac75');R(xx+1,y-h+4,3,2,'#829c6f');if(mature){R(xx-2,y-h-1,5,4,c);R(xx-1,y-h-2,3,1,shade(c,1.15));if(id==='sunflower')R(xx,y-h,2,2,'#8c7956')}}},'浇水后 '+crops[id][0]+' 天成熟',false);
const A=new Map(assets.map(a=>[a.id,a]));
const cats=[['wall','墙','墙面'],['roof','檐','屋顶'],['door','门','门与店面'],['window','窗','各种窗户'],['detail','饰','生活摆设'],['sign','牌','街头招牌'],['nature','花','绿植庭院'],['farm','田','种植农场']];
const biomes={sea:{title:'海边小街',sub:'潮水、海风和窗边的花',sky:'#9bc9d1',sky2:'#d3dfc5',far:'#88b5b7',land:'#8fa79a',road:'#9dada8',water:'#6a9eaf',tree:'#668e82'},mountain:{title:'山间车站',sub:'雪峰下面慢悠悠的午后',sky:'#aec8c7',sky2:'#e6ddc3',far:'#8ca7af',land:'#7b9b88',road:'#aaa99d',water:'#668f9d',tree:'#5e8c78'},field:{title:'原野农庄',sub:'麦田、栅栏和小小的果园',sky:'#aad2cf',sky2:'#e5dec0',far:'#91b5a6',land:'#99b07d',road:'#bbb49a',water:'#8ba5a0',tree:'#759466'},city:{title:'老城巷弄',sub:'旧书店、咖啡与暖黄灯光',sky:'#a6b9c3',sky2:'#e4d1b7',far:'#8f9caa',land:'#91a49a',road:'#9d9c91',water:'#718e9e',tree:'#6c8f7e'},desert:{title:'落日绿洲',sub:'阳光从土色墙面慢慢流过',sky:'#b9caca',sky2:'#e8cc9f',far:'#bcb5a1',land:'#b7a67e',road:'#bcb194',water:'#82aeb3',tree:'#83986e'}};
let data={v:2,current:'sea',worlds:{}},cur='sea',state,weather='sun',category='wall',selected='plaster',paint=null,mode='build',grid=false,hover=null,uid=Date.now(),history={};
try{let v=JSON.parse(localStorage.getItem('sunlit-street-v2')||'null');if(v?.v===2&&v.worlds)data=v}catch{}
function item(id,x,y,c,extra={}){return {uid:++uid,id,x,y,c:c||A.get(id).col,stage:0,wet:false,...extra}}
function starter(key){const o=[],p=(...a)=>o.push(item(...a));
 const wallsets={sea:['white','blue','plaster','brick'],mountain:['stone','board','white','stone'],field:['brick','plaster','board','white'],city:['plaster','brick','white','tile'],desert:['ochre','plaster','white','stone']},set=wallsets[key];
 // A street of three original adjoining storefronts. Each block, door, window,
 // roof tile or decoration is a separately editable piece, not a baked image.
 for(let j=0;j<3;j++){for(let i=0;i<5;i++)p(set[0],188+i*24,G-j*36);for(let i=0;i<4;i++)p(set[1],308+i*24,G-j*36);for(let i=0;i<3;i++)if(j<2)p(set[2],404+i*24,G-j*36);}
 for(let i=0;i<3;i++)p(set[3],308+i*24,G-108);
 for(let i=0;i<5;i++)p('tileRoof',188+i*24,G-108,'#966955');
 for(let i=0;i<3;i++)p('metalRoof',308+i*24,G-144,'#6c827c');p('metalRoof',380,G-108);
 for(let i=0;i<3;i++)p('flatRoof',404+i*24,G-72);
 // doors, windows and roof extensions
 p('doubleDoor',224,G);p('shopfront',268,G,'#7a8f82');p('blueDoor',320,G);p('shopfront',356,G,'#6d8c9d');p('shopfront',416,G,'#729184');p('steps',224,G+1);p('steps',320,G+1);
 for(let x of [196,244,316,364,412,460])p('window',x,G-37);
 p('shutter',195,G-73);p('bay',232,G-73);p('arch',272,G-73);p('glasswide',321,G-73);p('shutter',366,G-73);p('arch',319,G-109);p('window',365,G-109);
 p('canopy',266,G-31,'#b67d69');p('blueCanopy',353,G-32);p('canopy',414,G-31,'#b1a177');p('whiteRail',191,G-37);p('balcony',260,G-37);p('balcony',312,G-73);p('balcony',360,G-73);p('balcony',410,G-37);
 p('cafe',260,G-43);p('book',349,G-43);p('tea',415,G-43);p('inn',322,G-112);p('verticalSign',300,G-46);p('verticalSign',471,G-43,'#a98e6e');p('ac',249,G-80);p('ac',385,G-50);p('pipe',305,G-73);p('pipe',402,G-35);p('chimney',226,G-121);p('chimney',356,G-150);
 for(let x of [193,241,315,364,412,458])p('flowerpot',x,G-37-(x===315||x===364?36:0));
 p('ivy',185,G-38);p('ivy',297,G-72);p('ivy',476,G-6);p('potted',181,G);p('potted',252,G);p('potted',400,G);p('potted',480,G);p('vending',480,G);p('crate',424,G);p('bench',507,G);p('bicycle',208,G);p('cat',375,G-37);p('lamp',220,G-26);p('lamp',393,G-27);p('mailbox',167,G);
 p('oak',126,G,'#779875');p('oak',538,G,'#779478');p(key==='mountain'?'pine':'cherry',504,G-1,key==='mountain'?'#76978a':'#b39391');p('shrubs',111,G);p('shrubs',561,G);p('fence',91,G+2);
 for(let i=0;i<3;i++){p('soil',74+i*24,G+8);p(['carrot','wheat','tomato'][i],74+i*24,G+8,null,{stage:i,wet:i===2})}
 return {objects:o,day:1,harvest:0,weather:'sun'}
}
function getWorld(key){return data.worlds[key]||(data.worlds[key]=starter(key))}
function note(t){$('hint').textContent=t}
function persist(){data.current=cur;state.weather=weather;try{localStorage.setItem('sunlit-street-v2',JSON.stringify(data))}catch{}}
function snapshot(){return JSON.stringify(state)}
function hist(){return history[cur]||(history[cur]={u:[],r:[]})}
function record(){let a=hist();a.u.push(snapshot());if(a.u.length>80)a.u.shift();a.r=[]}
function restore(v){data.worlds[cur]=state=JSON.parse(v);weather=state.weather;dirty=true;backDirty=true;update();persist()}
function undo(){let a=hist();if(!a.u.length)return;a.r.push(snapshot());restore(a.u.pop());note('已撤销')}
function redo(){let a=hist();if(!a.r.length)return;a.u.push(snapshot());restore(a.r.pop());note('已重做')}
let pan=0,zoom=1,dirty=true,backDirty=true;
function background(){const b=biomes[cur],r=rand(831+Object.keys(biomes).indexOf(cur)*73),isNight=weather==='night',rain=weather==='rain',dusk=weather==='dusk';
g=bg.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
let top=isNight?'#253f5c':rain?'#789faf':dusk?'#c6988f':b.sky,bot=isNight?'#647784':rain?'#b6c4bd':dusk?'#e8c199':b.sky2;
for(let y=0;y<244;y+=2)R(0,y,W,2,mix(top,bot,y/244));
if(isNight){for(let i=0;i<85;i++){const x=Math.floor(r()*W),y=Math.floor(r()*142);R(x,y,r()>.92?2:1,1,r()>.8?'#d6dbbd':'#a8b7b6')}P([[582,28],[598,28],[603,33],[603,49],[598,54],[583,54],[577,48],[577,34]],'#dedcc0');P([[588,27],[599,27],[605,34],[605,47],[598,54],[592,52],[598,48],[598,34]],top)}
else if(!rain){let sx=dusk?582:135,sy=dusk?95:44;P([[sx-17,sy-8],[sx-10,sy-17],[sx+10,sy-17],[sx+17,sy-8],[sx+17,sy+8],[sx+10,sy+17],[sx-10,sy+17],[sx-17,sy+8]],dusk?'#efbc8a':'#f4e7b8');}
for(let i=0;i<11;i++){let x=r()*W,y=22+r()*104,len=55+r()*100;for(let j=0;j<7;j++){const xx=x+j*len/8,yy=y-3*Math.sin(j*.9),ww=len/5;R(xx,yy,ww,5+r()*3,mix(bot,'#e4e2ce',isNight?.13:rain?.35:.6));if(j%2)R(xx+3,yy-3,ww-4,3,mix(bot,'#efead5',rain?.3:.65))}}
function ridge(base,amp,step,color,seed){let rr=rand(seed),pts=[[0,H],[0,base]];for(let x=0;x<=W+step;x+=step){let height=base-amp*(.2+.5*Math.sin(x*.012+seed)+.3*Math.sin(x*.03+seed*.2)+rr()*.23);pts.push([Math.round(x),Math.round(height)]);}pts.push([W,H]);P(pts,color)}
let f=mix(b.far,top,isNight?.6:rain?.32:.2);
if(cur==='mountain'||cur==='sea'){ridge(214,76,16,mix(f,bot,.10),5);let mx=cur==='sea'?534:435,my=cur==='sea'?76:48,mw=cur==='sea'?155:210;P([[mx-mw,my+140],[mx-58,my+82],[mx-31,my+37],[mx-13,my],[mx+9,my],[mx+35,my+47],[mx+70,my+70],[mx+mw,my+140]],mix(f,top,.22));P([[mx-43,my+60],[mx-23,my+20],[mx-13,my],[mx+9,my],[mx+34,my+44],[mx+53,my+66],[mx+31,my+63],[mx+16,my+46],[mx,my+57],[mx-16,my+38],[mx-29,my+65]],mix('#e5e5d4',top,isNight?.6:rain?.22:.08));P([[mx+9,my],[mx+35,my+47],[mx+70,my+70],[mx+mw,my+140],[mx+54,my+126],[mx+23,my+75]],mix(f,top,.1));}
else if(cur==='desert'){ridge(213,94,12,mix('#c6b091',top,.4),4);ridge(229,49,9,mix('#b0a389',top,.2),8)}
else if(cur==='city'){for(let x=0;x<W;x+=13+Math.floor(r()*18)){let h=20+r()*66,ww=15+r()*22,col=mix('#8d9eaa',top,.45);R(x,231-h,ww,h,col);if(r()>.45)R(x+4,228-h-7,ww-8,7,col);for(let yy=235-h;yy<222;yy+=8)for(let xx=x+3;xx<x+ww-3;xx+=7)R(xx,yy,3,4,isNight?'#b8aa81':mix(col,'#c5ccc3',.55))}}
else{ridge(222,76,18,mix('#9fb5a3',top,.2),2);ridge(235,51,16,mix('#a3b599',top,.14),9)}
ridge(247,19,9,mix(b.land,top,.40),18);
R(0,239,W,73,mix(b.land,top,isNight?.46:rain?.2:.08));
for(let i=0;i<900;i++){let x=Math.floor(r()*W),y=Math.floor(241+r()*61);R(x,y,1+Math.floor(r()*3),1,mix(b.land,top,.07+r()*.3));}
for(let i=0;i<30;i++){let x=i*27-8+r()*12,y=268+r()*28;tree(x,y,mix(b.tree,top,.36),i%3?'oak':'pine',i*200+cur.length)}
// pavement, curbs and irregular sidewalk pixels
R(0,G-2,W,18,mix('#d0d0b9',top,isNight?.54:rain?.23:.04));
for(let x=0;x<W;x+=48){R(x,G-1,1,15,mix('#a4aa9c',top,.2));R(x+1,G-2,45,1,'#d9d9c3')}
R(0,317,W,18,mix(b.road,top,.12));R(0,316,W,2,'#e1dfc6');R(0,335,W,3,mix('#768d91',top,.15));
for(let x=-20;x<W;x+=75)R(x,326,42,2,mix('#dfe1d1',top,.25));
if(cur==='field'||cur==='desert'){const land=mix(cur==='field'?'#83966e':'#b2a07b',top,isNight?.45:.18);R(0,338,W,H-338,land);for(let i=0;i<380;i++){let x=r()*W,y=338+r()*67;R(x,y,2+r()*4,1,shade(land,.8+r()*.3));}}
else{const water=mix(b.water,top,isNight?.35:rain?.15:.04);for(let y=338;y<H;y+=2)R(0,y,W,2,mix(water,shade(water,.7),(y-338)/67));}
}
function rebuild(){g=bld.getContext('2d');g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
const order=[...state.objects].sort((a,b)=>(A.get(a.id).layer-A.get(b.id).layer)||a.y-b.y||a.x-b.x);
for(const o of order){let a=A.get(o.id);a.fn(o.x,o.y,o.c,o)}
}
function compose(t){g=world.getContext('2d');g.clearRect(0,0,W,H);g.drawImage(bg,0,0);g.drawImage(bld,0,0);
if(!['field','desert'].includes(cur)){g.save();g.beginPath();g.rect(0,338,W,H-338);g.clip();g.globalAlpha=weather==='rain'?.39:.34;g.translate(0,338+G*.46);g.scale(1,-.46);g.drawImage(bld,0,0);g.restore();const rr=rand(22);for(let i=0;i<115;i++){let y=340+rr()*65,x=(rr()*W+Math.sin(t/1400+i)*4+W)%W;R(x,y,2+rr()*17,1,i%3?'rgba(207,226,218,.24)':'rgba(47,92,117,.18)');}}
// Foreground grasses and flowers add a second plane.
let rr=rand(743);for(let i=0;i<155;i++){let side=i%2,x=side?W-85+rr()*85:rr()*85,y=398+rr()*8,h=8+rr()*26;let c=weather==='night'?'#426764':i%4?'#567e72':'#8fa48a';P([[x,y],[x-3,y-h],[x+2,y-h+4],[x+3,y]],c);if(i%7===0)R(x-2,y-h+1,3,2,weather==='night'?'#94a899':'#e2d8ab');}
if(weather==='rain'){g.fillStyle='rgba(74,126,150,.15)';g.fillRect(0,0,W,H);let rr=rand(97);for(let i=0;i<140;i++){let x=(rr()*W+t*.022)%W,y=(rr()*H+t*(.07+rr()*.02))%H;R(x,y,1,6,'rgba(230,244,235,.30)');R(x-1,y+5,1,3,'rgba(200,228,230,.22)')}for(let i=0;i<22;i++){let x=(i*33.9)%W,y=341+(i*7)%61,w=3+((t/120+i)%7);R(x,y,w,1,'rgba(225,241,229,.6)')}}
if(weather==='dusk'){R(0,0,W,H,'rgba(198,136,98,.10)')}
if(weather==='night'){R(0,0,W,H,'rgba(10,29,58,.28)');g.globalCompositeOperation='screen';for(const o of state.objects){if(['window','shutter','arch','glasswide','lamp','bay'].includes(o.id)){let a=A.get(o.id);const x=o.x+a.w/2,y=o.y-a.h/2,gl=g.createRadialGradient(x,y,1,x,y,25);gl.addColorStop(0,'rgba(246,197,102,.23)');gl.addColorStop(1,'rgba(246,197,102,0)');g.fillStyle=gl;g.fillRect(x-25,y-25,50,50)}}g.globalCompositeOperation='source-over'}
g=ctx;g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.save();g.translate(W/2+pan,H*.6);g.scale(zoom,zoom);g.translate(-W/2,-H*.6);g.drawImage(world,0,0);
if(grid){g.strokeStyle='rgba(255,242,175,.27)';g.lineWidth=.5;for(let x=0;x<=W;x+=12){g.beginPath();g.moveTo(x,70);g.lineTo(x,315);g.stroke()}for(let y=74;y<=314;y+=12){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}}
if(hover&&mode==='build'){let a=A.get(selected);g.globalAlpha=.65;a.fn(hover.x,hover.y,paint||a.col,{stage:0,wet:false});g.globalAlpha=1;g.strokeStyle='#ffe7a5';g.lineWidth=1;g.strokeRect(hover.x-.5,hover.y-a.h+.5,a.w+1,a.h+1)}
g.restore()}
function switchScene(key){cur=key;state=getWorld(key);weather=state.weather||'sun';pan=0;zoom=1;hover=null;$('scene').value=key;$('location').textContent=biomes[key].title;$('subtitle').textContent=biomes[key].sub;backDirty=dirty=true;persist();update();note('已切换 '+biomes[key].title+' · 独立存档')}
function update(){let h=hist();$('undo').disabled=!h.u.length;$('redo').disabled=!h.r.length;$('stats').textContent='第 '+state.day+' 天 · 素材 '+state.objects.length+' · 收获 '+state.harvest;document.querySelectorAll('#weather button').forEach(b=>b.classList.toggle('active',b.dataset.weather===weather));}
function choose(id){selected=id;paint=null;mode='build';updateMode();document.querySelectorAll('.asset').forEach(b=>b.classList.toggle('active',b.dataset.id===selected));showColors();const a=A.get(id);$('pickTitle').textContent=a.description||'已选 '+a.name;note('已选 '+a.name+' · 点击放置')}
function showColors(){let a=A.get(selected),el=$('colors');el.innerHTML='';if(!a.paint){el.textContent='自然作物色';return}for(let c of [a.col,...palette.filter(x=>x!==a.col)].slice(0,7)){let b=document.createElement('button');b.className='swatch'+((paint||a.col)===c?' active':'');b.style.background=c;b.setAttribute('aria-label','配色 '+c);b.onclick=()=>{paint=c;showColors()};el.append(b)}}
function showCatalog(){let cat=$('catalog');cat.innerHTML='';$('categoryTitle').textContent=cats.find(c=>c[0]===category)[2]+' · '+assets.filter(a=>a.category===category).length;
for(let a of assets.filter(a=>a.category===category)){let b=document.createElement('button');b.className='asset'+(selected===a.id?' active':'');b.dataset.id=a.id;b.setAttribute('aria-label',a.name);let thumb=document.createElement('canvas');thumb.width=64;thumb.height=48;let thumbctx=thumb.getContext('2d');thumbctx.imageSmoothingEnabled=false;let old=g;g=thumbctx;let z=Math.min(1.4,50/a.w,40/a.h);g.translate((64-a.w*z)/2,44);g.scale(z,z);a.fn(0,0,a.col,{stage:crops[a.id]?.[0]||0,wet:false});g=old;let img=document.createElement('img');img.src=thumb.toDataURL();img.alt='';b.append(img,document.createTextNode(a.name));b.lastChild.replaceWith(Object.assign(document.createElement('span'),{textContent:a.name}));b.onclick=()=>choose(a.id);cat.append(b)}}
function showRail(){let rail=$('rail');rail.innerHTML='';for(let [id,ic,title] of cats){let b=document.createElement('button');b.className=category===id?'active':'';b.innerHTML=ic+'<small>'+title+'</small>';b.setAttribute('aria-label',title);b.onclick=()=>{category=id;showRail();showCatalog()};rail.append(b)}}
function showWeather(){let el=$('weather');for(let [id,ic,n] of [['sun','☀','晴天'],['rain','☂','雨天'],['dusk','◐','黄昏'],['night','☾','夜晚']]){let b=document.createElement('button');b.dataset.weather=id;b.title=n;b.setAttribute('aria-label',n);b.innerHTML=ic;b.onclick=()=>{weather=id;backDirty=dirty=true;persist();update();note('当前天气：'+n)};el.append(b)}}
function updateMode(){for(let n of ['delete','water','harvest'])$(n).classList.toggle('active',mode===n);hover=null}
function setMode(m){mode=mode===m?'build':m;updateMode();note(mode==='build'?'已回到建造模式':mode==='delete'?'点击物件拆除，可撤销':mode==='water'?'点击未成熟作物浇水':'点击成熟的作物收获')}
function coords(e){let b=cv.getBoundingClientRect();return {x:((e.clientX-b.left)*W/b.width-W/2-pan)/zoom+W/2,y:((e.clientY-b.top)*H/b.height-H*.6)/zoom+H*.6}}
function snapped(p){let a=A.get(selected);let x=Math.round((p.x-a.w/2)/6)*6,y=G+Math.round((p.y-G+a.h*.5)/6)*6;if(a.category==='farm')y=G+8;else y=Math.min(G+8,y);return{x:Math.max(8,Math.min(W-a.w-8,x)),y:Math.max(64,y)}}
function hit(p,filter){return [...state.objects].sort((a,b)=>A.get(b.id).layer-A.get(a.id).layer||b.uid-a.uid).find(o=>{let a=A.get(o.id);return (!filter||filter(o,a))&&p.x>=o.x-3&&p.x<=o.x+a.w+3&&p.y>=o.y-a.h-5&&p.y<=o.y+4})}
function nearSoil(p){return state.objects.find(o=>o.id==='soil'&&Math.abs(o.x+12-p.x)<19&&Math.abs(o.y-p.y)<18)}
function place(p){let a=A.get(selected),s=snapped(p);if(crops[a.id]){let soil=nearSoil(p)||state.objects.find(o=>o.id==='soil'&&Math.abs(o.x-s.x)<12);if(!soil){note('先铺菜地再播种');return}if(state.objects.some(o=>crops[o.id]&&o.x===soil.x&&o.y===soil.y)){note('这块菜地已经种植');return}s={x:soil.x,y:soil.y}}
if(a.id==='soil'){s.x=Math.round(s.x/24)*24;s.y=G+8}
record();state.objects=state.objects.filter(o=>!(o.x===s.x&&o.y===s.y&&A.get(o.id).layer===a.layer));state.objects.push(item(a.id,s.x,s.y,paint||a.col));dirty=true;update();persist();note('已放置 '+a.name)}
function action(p){if(mode==='build'){place(p);return}let o=hit(p,mode==='delete'?null:(o)=>!!crops[o.id]);if(!o&&mode!=='delete'){let soil=nearSoil(p);if(soil)o=state.objects.find(t=>!!crops[t.id]&&t.x===soil.x&&t.y===soil.y)}if(!o){note('这里没有可操作的物件');return}
if(mode==='delete'){record();state.objects=state.objects.filter(t=>t!==o&&!(o.id==='soil'&&crops[t.id]&&t.x===o.x&&t.y===o.y));note('已拆除 '+A.get(o.id).name);}
if(mode==='water'){if(o.stage>=crops[o.id][0]){note('已经成熟，可以收获');return}if(o.wet){note('今天已经浇过水');return}record();o.wet=true;note('已浇水 · 下一天成长')}
if(mode==='harvest'){if(o.stage<crops[o.id][0]){note('还需要成长 '+(crops[o.id][0]-o.stage)+' 天');return}record();state.objects=state.objects.filter(t=>t!==o);state.harvest+=3;note('收获 3 份 '+A.get(o.id).name)}
dirty=true;persist();update()}
function next(){record();let n=0;for(let o of state.objects){if(crops[o.id]){if((o.wet||weather==='rain')&&o.stage<crops[o.id][0]){o.stage++;n++}o.wet=false}}state.day++;dirty=true;update();persist();note('第 '+state.day+' 天 · '+n+' 株作物生长')}
let touches=new Map(),moved=false,multi=false,pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});if(touches.size===1){moved=false;multi=false;pinch=0}else{multi=true;hover=null}});
cv.addEventListener('pointermove',e=>{const p=touches.get(e.pointerId);if(!p){if(e.pointerType==='mouse'&&mode==='build')hover=snapped(coords(e));return}const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(touches.size>1){multi=true;const a=[...touches.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinch)zoom=Math.max(.8,Math.min(2.5,zoom*d/pinch));pinch=d;hover=null;return}if(Math.hypot(e.clientX-p.ox,e.clientY-p.oy)>6)moved=true;if(moved){pan=Math.max(-260,Math.min(260,pan+dx*W/cv.clientWidth));hover=null}});
function finish(e,cancel){if(!touches.has(e.pointerId))return;touches.delete(e.pointerId);if(!cancel&&!moved&&!multi){action(coords(e));if(mode==='build')hover=snapped(coords(e))}}
cv.addEventListener('pointerup',e=>finish(e,false));cv.addEventListener('pointercancel',e=>finish(e,true));cv.addEventListener('pointerleave',()=>{if(!touches.size)hover=null});cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.8,Math.min(2.5,zoom*Math.exp(-e.deltaY*.0012)))},{passive:false});
$('scene').onchange=e=>switchScene(e.target.value);$('next').onclick=next;$('undo').onclick=undo;$('redo').onclick=redo;$('delete').onclick=()=>setMode('delete');$('water').onclick=()=>setMode('water');$('harvest').onclick=()=>setMode('harvest');$('grid').onclick=()=>{grid=!grid;$('grid').classList.toggle('active',grid)};$('save').onclick=()=>{persist();note('场景已保存')};$('clear').onclick=()=>$('reset').hidden=false;$('cancel').onclick=()=>$('reset').hidden=true;
function reset(demo){record();state=data.worlds[cur]=demo?starter(cur):{objects:[],day:1,harvest:0,weather};weather=state.weather;dirty=backDirty=true;persist();update();$('reset').hidden=true}
$('blank').onclick=()=>reset(false);$('demo').onclick=()=>reset(true);$('help').onclick=()=>$('guide').hidden=false;$('closeHelp').onclick=()=>$('guide').hidden=true;
window.addEventListener('keydown',e=>{if(e.target.tagName==='SELECT')return;if(e.key==='z'||e.key==='Z'){if(e.shiftKey)redo();else undo()}if(e.key==='Escape'){mode='build';updateMode()}if(e.key==='g'){grid=!grid}});
showRail();showWeather();showCatalog();choose('plaster');switchScene(biomes[data.current]?data.current:'sea');let last=0;
function loop(t){requestAnimationFrame(loop);if(t-last<45)return;last=t;if(backDirty){background();backDirty=false}if(dirty){rebuild();dirty=false}compose(t)}requestAnimationFrame(loop);
window.SunlitStreet={version:'2.0-demo',get assets(){return assets.length},get state(){return JSON.parse(snapshot())}};
})();
