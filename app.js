const $=id=>document.getElementById(id),canvas=$('wave'),ctx=canvas.getContext('2d'),audio=new Audio();
let index=0,frame=0,points=[];
function draw(){
 ctx.clearRect(0,0,1024,320);
 const ink=getComputedStyle(document.body).color;const fraction=audio.currentTime/(audio.duration||1);
 points.forEach((h,i)=>{ctx.fillStyle=ink;ctx.globalAlpha=i<points.length*fraction?1:.55;ctx.fillRect(i*8,160-h,5,h*2)});
 if(!audio.paused)frame=requestAnimationFrame(draw);
}
async function choose(i){
 audio.pause();points=[];draw();index=i;const v=voices[i],clip=v.Clips[0];
 $('voice').textContent=v.Name;$('count').textContent='0'+(i+1)+' / 07';
 [...$('tabs').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 audio.src=clip.Label;audio.volume=.55;
 try{
 const raw=await (await fetch(inlineAudio[clip.Label])).arrayBuffer();
 const ac=new OfflineAudioContext(1,48000,48000);
 const samples=(await ac.decodeAudioData(raw)).getChannelData(0);
 if(index!==i)return;
 const bins=Array.from({length:128},(_,j)=>Math.max(0,...samples.slice(j*samples.length/128,(j+1)*samples.length/128).map(Math.abs)));
 const max=Math.max(...bins,.001);points=bins.map(n=>Math.max(2,132*n/max));draw()
 }catch{ctx.clearRect(0,0,1024,320)}
}
voices.slice(0,7).forEach((v,i)=>{let b=document.createElement('button');b.textContent=v.Name;b.onclick=()=>{choose(i);play()};$('tabs').append(b)});
function play(){audio.currentTime=0;audio.play().catch(()=>$('count').textContent='샘플을 재생할 수 없습니다')};
function state(on){
 $('demo').classList.toggle('playing',on);
 $('play').textContent=on?'■':'▶';
 $('play').setAttribute('aria-label',on?'재생 정지':'샘플 듣기');
}
$('play').onclick=()=>{if(audio.paused)play();else{audio.pause();audio.currentTime=0;draw()}};
audio.onpause=()=>{cancelAnimationFrame(frame);state(false)};
$('theme').onclick=()=>{
 const light=document.body.classList.toggle('light');
 $('theme').textContent=light?'☾':'☼';
 $('theme').setAttribute('aria-label',light?'다크 모드':'라이트 모드');
 cancelAnimationFrame(frame);draw();
};
audio.onplay=()=>{state(true);cancelAnimationFrame(frame);draw()};audio.onended=()=>{audio.currentTime=0;draw()};choose(0);
$('digest').textContent=checksum;
if(location.protocol==='file:'){
 const link=$('download'),panel=$('local'),field=$('folder');
 const folder=new URL('.',location.href);
 field.value=decodeURIComponent(folder.pathname).replace(/^\/(?=[a-z]:)/i,'').replaceAll('/','\\');
 link.removeAttribute('download');
 link.href='#local';
 link.setAttribute('aria-controls','local');
 link.setAttribute('aria-expanded','false');
 $('cta').textContent='설치 파일 위치 보기';
 $('arrow').textContent='＋';
 link.onclick=e=>{
   e.preventDefault();
   panel.hidden=!panel.hidden;
   link.setAttribute('aria-expanded',String(!panel.hidden));
   $('arrow').textContent=panel.hidden?'＋':'−';
   if(!panel.hidden)panel.scrollIntoView({block:'nearest'});
 };
 field.onclick=()=>field.select();
 $('copyPath').onclick=async()=>{
   field.select();
   try{
     await navigator.clipboard.writeText(field.value);
     $('copyPath').textContent='복사 완료 · 탐색기 주소창에 붙여넣기';
   }catch{
     field.focus();field.select();
     $('copyPath').textContent='Ctrl+C로 경로 복사';
   }
 };
}
