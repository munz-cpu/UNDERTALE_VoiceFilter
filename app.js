const $=id=>document.getElementById(id),canvas=$('wave'),ctx=canvas.getContext('2d'),audio=new Audio();
let index=0,frame=0,points=[];
function draw(){
 ctx.clearRect(0,0,1024,320);
 const fraction=audio.currentTime/(audio.duration||1);
 points.forEach((h,i)=>{ctx.fillStyle=i<points.length*fraction?'#fff':'#b9a8ff';ctx.fillRect(i*8,160-h,5,h*2)});
 if(!audio.paused)frame=requestAnimationFrame(draw);
}
async function choose(i){
 audio.pause();index=i;const v=voices[i],clip=v.Clips[0];
 $('voice').textContent=v.Name;$('count').textContent='샘플 미리 듣기  /  0'+(i+1)+'  of  07';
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
voices.slice(0,7).forEach((v,i)=>{let b=document.createElement('button');b.textContent=v.Name;b.onclick=()=>choose(i);$('tabs').append(b)});
$('play').onclick=()=>{audio.currentTime=0;audio.play().catch(()=>$('count').textContent='샘플을 재생할 수 없습니다')};
audio.onplay=()=>{cancelAnimationFrame(frame);draw()};audio.onended=()=>{audio.currentTime=0;draw()};choose(0);
const filename='VoxRelay-Setup-1.2.0-x64.exe';
$('digest').textContent=checksum;
$('download').onclick=async()=>{
 const a=document.createElement('a');a.download=filename;
 a.href=filename;a.click();};
