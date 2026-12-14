'use strict';
const $=id=>document.getElementById(id);
const words={
 en:{byChris:'Made by Chris',creatorTitle:'Chris C',creatorAbout:'More tutorials, free travel guides, or photography tips…',creatorSite:'Looking for more',edition:'THECHRISXC · Trend Studio',tag:'PHOTO VIDEO MAKER',title:'Photos in Motion',intro:'Add your photos, put them in order, then download your own stop-motion recap.',add:'Add photos',uploadHint:'Drop photos here or choose from your camera roll.',roll:'PHOTO ROLL',useDemo:'Try the sample',clear:'Clear photos',sortHint:'Try 10–15 photos. Drag to reorder, or tap a photo to move it.',earlier:'Move earlier',later:'Move later',remove:'Remove photo',settings:'Size, quality and pacing',format:'Size',quality:'Quality',pace:'Pace',slow:'Relaxed',regular:'Regular',fast:'Fast',captions:'Text on video',left:'Left caption',right:'Right caption',preview:'LIVE PREVIEW',play:'Play preview',pause:'Pause preview',make:'Create video',download:'Download video',share:'Share / Save to Photos',privacy:'Your selected photos stay on this device. Nothing is uploaded.',sample:'sample photos',photos:'photos',empty:'Add photos to begin',encoding:'Creating video… keep this tab open.',done:'Your video is ready.',doneWebm:'Your video is ready as WebM. For an MP4 to post on Instagram, try Safari or a newer Chrome.',loading:'Opening your photos…',limit:'Up to 30 photos per video. Extra photos were not added.',demoLabel:'Previewing samples. Add your own photos to replace them.',seek:'Preview position',exportProgress:'Export progress',finishedVideo:'Finished video',unsupported:'Video export is not supported in this browser. Try opening the site in Safari or Chrome.',bad:'Some photos could not be opened. Try JPG, PNG or WebP.',fail:'Could not create the video. Try 720p or another browser.',leftDefault:'my life',rightDefault:'in pictures',clearConfirm:'Remove all selected photos?',shareFail:'Could not open sharing. You can still download the video.'},
 zh:{byChris:'關於 Chris',creatorTitle:'Chris C',creatorAbout:'更多教學、免費旅遊指南，或是拍照技巧…',creatorSite:'看更多',edition:'THECHRISXC · Trend Studio',tag:'照片影片製作工具',title:'照片變影片',intro:'選照片、排好順序，就能做成一支定格影片並下載。',add:'加入照片',uploadHint:'可以拖曳照片到這裡，也能直接從手機相簿選。',roll:'照片順序',useDemo:'試看範例',clear:'清空照片',sortHint:'建議選 10–15 張。拖曳排序，或點選照片後移動。',earlier:'往前移',later:'往後移',remove:'移除照片',settings:'尺寸、畫質與速度',format:'尺寸',quality:'畫質',pace:'速度',slow:'慢',regular:'標準',fast:'快',captions:'影片字幕',left:'左側文字',right:'右側文字',preview:'影片預覽',play:'播放預覽',pause:'暫停預覽',make:'製作影片',download:'下載影片',share:'分享／儲存到照片',privacy:'你選的照片只留在這台裝置，不會上傳。',sample:'張示範照',photos:'張照片',empty:'加入照片就能開始',encoding:'正在製作影片，請保持頁面開啟。',done:'影片做好了。',doneWebm:'影片已輸出為 WebM。想要能直接上傳 Instagram 的 MP4，請試用 Safari 或新版 Chrome。',loading:'正在讀取照片…',limit:'每支影片最多 30 張，超出的照片沒有加入。',demoLabel:'目前預覽的是示範照，加入自己的照片就會取代它們。',seek:'預覽進度',exportProgress:'輸出進度',finishedVideo:'完成的影片',unsupported:'這個瀏覽器無法輸出影片，請用 Safari 或 Chrome 開啟。',bad:'部分照片無法開啟，請試試 JPG、PNG 或 WebP。',fail:'影片未能輸出。請改用 720p 或換個瀏覽器試試。',leftDefault:'我的日常',rightDefault:'照片日記',clearConfirm:'要清空已選的照片嗎？',shareFail:'無法開啟分享，還是可以直接下載影片。'}
};
let lang=/^zh/i.test(navigator.language)?'zh':'en', photos=[],adding=false,sel=-1,dragged=-1,playing=false,progress=0,stamp=0,frame=0,restartPreview=false,exporting=false,result=null,pendingToken=0,message='';
const canvas=$('canvas'), context=canvas.getContext('2d',{alpha:false});
const w=k=>words[lang][k], dur=()=>photos.length?Math.max(1.4,photos.length*Number($('pace').value)+.48):0;
function time(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function status(k){message=k;$('status').textContent=k?w(k):''}
function langUI(){
 document.documentElement.lang=lang==='zh'?'zh-Hant':'en';
 $('creator-site').href='https://thechrisxc.github.io/thechrisxc/?lang='+document.documentElement.lang;
 document.querySelectorAll('[data-copy]').forEach(e=>{if(e.dataset.copy==='title')e.innerHTML=w('title');else e.textContent=w(e.dataset.copy)});
 $('language').textContent=lang==='en'?'繁中':'EN';
 $('language').setAttribute('aria-label',lang==='en'?'切換繁體中文':'Switch to English');
 for(const k of ['left','right']){if(['en','zh'].some(l=>$(k).value===words[l][k+'Default']))$(k).value=w(k+'Default')}
 for(const k of ['seek','exportProgress','finishedVideo'])$(k).setAttribute('aria-label',w(k));
 status(message);refresh();
}
function size(res){const [x,y]=$('format').value.split(':').map(Number),even=n=>Math.round(n/2)*2;return x>=y?[even(res*x/y),res]:[res,even(res*y/x)]}
function cover(ctx,im,x,y,wid,hei,zoom=1){const sc=Math.max(wid/im.width,hei/im.height)*zoom, iw=im.width*sc,ih=im.height*sc;
ctx.save();ctx.beginPath();ctx.rect(x,y,wid,hei);ctx.clip();ctx.drawImage(im,x+(wid-iw)/2,y+(hei-ih)/2,iw,ih);ctx.restore()}
function render(target,ctx,t){
 const W=target.width,H=target.height,S=Math.min(W,H);ctx.fillStyle='#67243a';ctx.fillRect(0,0,W,H);
 if(!photos.length){ctx.fillStyle='#f9f0e2';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='500 '+Math.round(S*.06)+'px Georgia, serif';ctx.fillText(w('empty'),W/2,H/2,W*.85);return}
 const pace=Number($('pace').value),last=photos.length-1;
 const stage=Math.min(Math.max(0,last-1),Math.floor(t/pace));
 const next=Math.min(last,stage+1);
 const steps=[[.63,.385],[.31,.62],[.60,.59],[.43,.41],[.62,.54],[.39,.64],[.55,.37],[.35,.41]];
 const image=(i,x,y,w,h)=>cover(ctx,photos[i].img,x,y,w,h);
 const stack=(index,x,y,ww,hh,depth=0)=>{
   image(index,x,y,ww,hh);
   if(index>0&&depth<8&&ww>2&&hh>2){
     const [px,py]=steps[(index-1)%steps.length],sc=.22;
     stack(index-1,x+(px-sc/2)*ww,y+(py-sc/2)*hh,ww*sc,hh*sc,depth+1);
   }
 };
 if(!last){image(0,0,0,W,H)}else{
   image(next,0,0,W,H);
   const [x,y]=steps[stage%steps.length];
   const step=Math.min(1,Math.floor(Math.max(0,t-stage*pace)/pace*15)/14);
   const f=1-Math.pow(1-step,2.05);
   const sc=1-(.82*f);
   const blend=f;
   const ix=(.5+(x-.5)*blend-sc/2)*W,iy=(.5+(y-.5)*blend-sc/2)*H;
   stack(stage,ix,iy,W*sc,H*sc);
 }
 const fs=Math.round(S*.055);
 ctx.font='400 '+fs+'px system-ui, -apple-system, sans-serif';ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.shadowColor='#1118';ctx.shadowBlur=S*.013;ctx.shadowOffsetY=1;
 ctx.textAlign='left';ctx.fillText($('left').value,W*.075,H*.5,W*.395);ctx.textAlign='right';ctx.fillText($('right').value,W*.925,H*.5,W*.395);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
}
function draw(){render(canvas,context,progress*dur());$('seek').value=progress;$('seek').setAttribute('aria-valuetext',time(progress*dur())+' / '+time(dur()));$('time').textContent=time(progress*dur())+' / '+time(dur())}
async function togglePlay(){
 if(exporting||adding)return;
 if(playing){stop();return}
 if(!photos.length){await sample();if(!photos.length)return}
 if(restartPreview||progress>=.999)progress=0;
 restartPreview=false;
 stamp=performance.now()-progress*dur()*1000;playing=true;controls();draw();
 frame=requestAnimationFrame(tick)
}
function tick(now){
 if(!playing)return;
 progress=Math.max(0,Math.min(1,(now-stamp)/(dur()*1000)));
 draw();
 if(progress>=1){stop();return}
 frame=requestAnimationFrame(tick)
}
function stop(){playing=false;cancelAnimationFrame(frame);frame=0;controls()}
function controls(){
 const have=!!photos.length, usingDemo=have&&photos.every(p=>p.demo);
 $('play').disabled=adding||exporting;$('play').textContent=w(playing?'pause':'play');$('make').disabled=!have||exporting;$('seek').disabled=!have||exporting;
 $('demo').disabled=adding||exporting;$('demo').hidden=have;$('clear').disabled=adding||exporting;$('clear').hidden=!have;
 $('sortHint').textContent=w(usingDemo?'demoLabel':'sortHint');
 for(const k of ['files','format','quality','pace','left','right','language'])$(k).disabled=exporting||(k==='files'&&adding);
 $('order').hidden=sel<0;
 $('earlier').disabled=exporting||sel<=0;$('later').disabled=exporting||sel>=photos.length-1;$('remove').disabled=exporting||sel<0;
 $('count').textContent=photos.length+(lang==='en'?' ':' ')+w(have&&photos.every(p=>p.demo)?'sample':'photos');
}
function invalidate(){if(!result)return;$('finishedVideo').pause();$('finishedVideo').removeAttribute('src');$('finishedVideo').load();URL.revokeObjectURL(result.url);result=null;$('finished').hidden=true;$('share').hidden=true;status('')}
function refresh(){
 const list=$('photos');list.replaceChildren();
 photos.forEach((p,i)=>{
 const li=document.createElement('li'),b=document.createElement('button'),im=document.createElement('img'),n=document.createElement('span');
 b.type='button';b.draggable=!exporting;b.setAttribute('aria-label',(i+1)+'. '+p.name);b.setAttribute('aria-pressed',String(i===sel));im.src=p.url;im.alt='';n.className='number';n.textContent=i+1;b.append(im,n);
 b.onclick=()=>{if(exporting)return;stop();restartPreview=true;sel=i;progress=Math.min(.99,i*Number($('pace').value)/Math.max(dur(),1));refresh();$('photos').children[i]?.firstElementChild.focus({preventScroll:true})};
 b.onkeydown=e=>{if(exporting)return;const delta=['ArrowLeft','ArrowUp'].includes(e.key)?-1:['ArrowRight','ArrowDown'].includes(e.key)?1:0;if(delta){e.preventDefault();move(i,i+delta,true)}if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();sel=i;remove()}};
 b.ondragstart=e=>{if(exporting)return;dragged=i;e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move'};
 b.ondragend=()=>dragged=-1;b.ondragover=e=>{if(dragged>=0)e.preventDefault()};b.ondrop=e=>{if(dragged>=0){e.preventDefault();move(dragged,i,true);dragged=-1}};
 li.append(b);list.append(li)
 });
 const [x,y]=size(360);canvas.width=x;canvas.height=y;$('spec').textContent=$('format').value+' · '+$('quality').value+'p';controls();draw()
}
function move(from,to,focus=false){if(exporting||from<0||to<0||to>=photos.length||from===to)return;stop();invalidate();photos.splice(to,0,photos.splice(from,1)[0]);restartPreview=true;sel=to;progress=Math.min(.99,to*Number($('pace').value)/dur());refresh();if(focus)$('photos').children[to]?.firstElementChild.focus()}
function remove(){if(sel<0||exporting)return;stop();invalidate();let [p]=photos.splice(sel,1);if(!p.demo)URL.revokeObjectURL(p.url);sel=Math.min(sel,photos.length-1);progress=0;refresh()}
function clear(confirmNeeded){if(confirmNeeded&&photos.some(p=>!p.demo)&&!confirm(w('clearConfirm')))return;stop();invalidate();photos.forEach(p=>{if(!p.demo)URL.revokeObjectURL(p.url)});photos=[];sel=-1;progress=0;status('');refresh()}
async function decode(url,name,demo=false){let img=new Image();img.src=url;try{await img.decode()}catch(e){if(!demo)URL.revokeObjectURL(url);throw e}return{img,url,name,demo}}
async function sample(auto=false){
 const token=++pendingToken;if(!auto){adding=true;controls()}
 try{const items=await Promise.all(Array.from({length:12},(_,i)=>decode('sample-'+i+'.webp','Sample '+(i+1),true)));if(token!==pendingToken)return;photos=items;progress=0;sel=-1;refresh()}catch(e){if(token===pendingToken)status('bad')}finally{if(!auto){adding=false;controls()}}
}
async function add(files){
 if(exporting||adding||!files.length)return;adding=true;pendingToken++;stop();controls();status('loading');
 const available=30-(photos.every(p=>p.demo)?0:photos.length);
 const input=Array.from(files).slice(0,available),ok=[];let bad=false;
 for(const f of input){
   try{
     const item=await decode(URL.createObjectURL(f),f.name);
     const im=item.img;
     const sc=Math.min(1,2048/Math.max(im.naturalWidth,im.naturalHeight));
     if(sc<1){const thumb=document.createElement('canvas');thumb.width=Math.max(1,Math.round(im.naturalWidth*sc));thumb.height=Math.max(1,Math.round(im.naturalHeight*sc));thumb.getContext('2d').drawImage(im,0,0,thumb.width,thumb.height);item.img=thumb;}
     ok.push(item);
   }catch{bad=true;}
 }
 if(ok.length){invalidate();if(photos.every(p=>p.demo))photos=[];photos.push(...ok);progress=0;sel=-1;refresh()}
 adding=false;status(bad?'bad':input.length<files.length?'limit':'');controls()
}
function recorder(stream){for(const m of ['video/mp4;codecs=avc1.420034','video/mp4','video/webm;codecs=vp8','video/webm']){try{if(MediaRecorder.isTypeSupported(m))return new MediaRecorder(stream,{mimeType:m,videoBitsPerSecond:Math.max(3500000,Number($('quality').value)*6000)})}catch(e){}}return new MediaRecorder(stream)}
async function create(){
 if(exporting||!photos.length)return;
 if(typeof MediaRecorder==='undefined'||!canvas.captureStream){status('unsupported');return}
 stop();invalidate();exporting=true;$('exportProgress').value=0;$('exportProgress').hidden=false;controls();status('encoding');
 let stream;
 try{
  const c=document.createElement('canvas'),ctx=c.getContext('2d',{alpha:false});[c.width,c.height]=size(Number($('quality').value));
  render(c,ctx,0);stream=c.captureStream(30);let rec=recorder(stream), chunks=[];
  let blob=await new Promise((resolve,reject)=>{
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   rec.onerror=e=>reject(e.error||new Error('recording'));
   rec.onstop=()=>resolve(new Blob(chunks,{type:rec.mimeType||chunks[0]?.type||'video/webm'}));
   rec.start(300);const start=performance.now(),length=dur();
   const record=()=>{if(rec.state!=='recording')return;let elapsed=(performance.now()-start)/1000;render(c,ctx,Math.min(elapsed,length));progress=Math.min(1,elapsed/length);$('exportProgress').value=progress;draw();if(elapsed>=length)rec.stop();else setTimeout(record,33)};
   record()
  });
  if(!blob.size)throw new Error('Empty video');
  const mp4=/mp4/i.test(blob.type),file=new File([blob],'photos-in-motion.'+(mp4?'mp4':'webm'),{type:mp4?'video/mp4':'video/webm'});
  result={file,url:URL.createObjectURL(blob)};$('download').href=result.url;$('download').download=file.name;$('finishedVideo').src=result.url;$('finished').hidden=false;
  try{$('share').hidden=!(navigator.share&&navigator.canShare?.({files:[file]}))}catch(e){$('share').hidden=true}
  status(mp4?'done':'doneWebm');
 }catch(e){status('fail')}finally{stream?.getTracks().forEach(x=>x.stop());exporting=false;$('exportProgress').hidden=true;controls()}
}
$('language').onclick=()=>{lang=lang==='en'?'zh':'en';invalidate();langUI()};
$('files').onchange=e=>{add(e.target.files);e.target.value=''};
$('demo').onclick=()=>sample();$('clear').onclick=()=>clear(true);
$('earlier').onclick=()=>move(sel,sel-1);$('later').onclick=()=>move(sel,sel+1);$('remove').onclick=remove;
$('play').onclick=togglePlay;$('make').onclick=create;
$('seek').oninput=e=>{stop();restartPreview=false;progress=Number(e.target.value);draw()};
for(const k of ['format','quality','pace','left','right'])$(k).addEventListener('input',()=>{invalidate();stop();if(['format','quality','pace'].includes(k))refresh();else draw()});
$('share').onclick=async()=>{if(!result)return;try{await navigator.share({files:[result.file]})}catch(e){if(e.name!=='AbortError')status('shareFail')}};
const drop=$('drop');drop.ondragover=e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();drop.classList.add('active')}};drop.ondragleave=()=>drop.classList.remove('active');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('active');add(e.dataTransfer.files)};
langUI();sample();
