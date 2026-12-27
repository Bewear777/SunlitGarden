/* Private browser-local wall art editor. No uploads or network requests. */
window.SunlitArtEditor=function(apply,remove){
 const $=id=>document.getElementById(id),dlg=$('art-dialog'),cv=$('art-canvas'),ctx=cv.getContext('2d',{willReadFrequently:true});
 let target=null,down=false,last=null,eraser=false,loading=false,revision=0;
 const clr=$('art-color'),size=$('art-brush');
 const setStatus=t=>$('art-status').textContent=t;
 function brush(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]}
 function paint(a,b){ctx.save();ctx.globalCompositeOperation=eraser?'destination-out':'source-over';ctx.strokeStyle=clr.value;ctx.lineWidth=Number(size.value);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0]+.01,b[1]+.01);ctx.stroke();ctx.restore()}
 cv.addEventListener('pointerdown',e=>{if(loading)return;down=true;last=brush(e);cv.setPointerCapture(e.pointerId);paint(last,last);e.preventDefault()});
 cv.addEventListener('pointermove',e=>{if(!down)return;let p=brush(e);paint(last,p);last=p;e.preventDefault()});
 for(let n of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,()=>{down=false;last=null});
 $('art-erase').onclick=()=>{eraser=!eraser;$('art-erase').setAttribute('aria-pressed',String(eraser));setStatus(eraser?'橡皮擦模式':'画笔模式')};
 $('art-clear').onclick=()=>{ctx.clearRect(0,0,cv.width,cv.height);setStatus('已清空画板，还未修改墙面')};
 $('art-close').onclick=()=>dlg.close();
 function updateSize(){for(let n of ['w','h','x','y'])$('art-'+n+'-val').textContent=Number($('art-'+n).value).toFixed(2)}
 for(let n of ['w','h','x','y'])$('art-'+n).addEventListener('input',updateSize);
 function busy(v){loading=v;$('art-apply').disabled=v}
 async function putImage(source,replace=true,rev=revision){
  busy(true);
  try{let img=new Image();img.onload=()=>{if(rev!==revision)return;if(replace)ctx.clearRect(0,0,cv.width,cv.height);
    let f=Math.min(cv.width/img.width,cv.height/img.height);ctx.drawImage(img,(cv.width-img.width*f)/2,(cv.height-img.height*f)/2,img.width*f,img.height*f);busy(false);setStatus('图片已放入画板，可继续手绘。')};
    img.onerror=()=>{if(rev===revision){busy(false);setStatus('无法读取这张图片，请选择 PNG、JPG 或 WebP。')}};img.src=source;
  }catch{busy(false);setStatus('图片读取失败。')}
 }
 $('art-upload').onchange=e=>{const file=e.target.files[0];e.target.value='';if(!file)return;
  if(!/^image\/(png|jpeg|webp|gif)$/i.test(file.type)||file.size>12*1024*1024){setStatus('请选 12 MB 内的 PNG、JPG、WebP 或 GIF（首帧）。');return}
  const reader=new FileReader(),rev=revision;busy(true);reader.onload=()=>putImage(String(reader.result),true,rev);reader.onerror=()=>{if(rev===revision){busy(false);setStatus('图片读取失败')}};reader.readAsDataURL(file)
 };
 function compress(){
  let out=document.createElement('canvas'),res=320,data='';
  for(let k=0;k<4;k++){out.width=out.height=res;out.getContext('2d').drawImage(cv,0,0,res,res);data=out.toDataURL('image/webp',.78-k*.09);if(data.length<=100000)return data;res=Math.round(res*.7)}
  if(data.length>120000)throw Error('图片过大，请简化图案或更换图片');return data
 }
 $('art-apply').onclick=()=>{if(!target||loading)return;try{const data=compress();apply(target,{data,w:+$('art-w').value,h:+$('art-h').value,x:+$('art-x').value,y:+$('art-y').value});dlg.close()}catch(e){setStatus(e.message)}};
 $('art-remove').onclick=()=>{if(target){remove(target);dlg.close()}};
 function open(o){
  target=o.uid;revision++;eraser=false;down=false;busy(false);$('art-erase').setAttribute('aria-pressed','false');ctx.clearRect(0,0,cv.width,cv.height);
  for(let [n,d] of [['w',.64],['h',.64],['x',0],['y',.86]])$('art-'+n).value=o.art?.[n]??d;updateSize();
  $('art-remove').disabled=!o.art;setStatus('直接用鼠标或触屏绘画，或选择本机图片。');dlg.showModal();
  if(o.art?.data)putImage(o.art.data,true,revision);
 }
 dlg.addEventListener('close',()=>{target=null;revision++;busy(false);down=false});
 return {open}
};
