import {clamp, fade, timeline, grown, advance, dissolve} from './timeline.js';
import {tree, drift, trunk, fir, branch, ornament, garland, crown, rotate} from './tree.js';
import {createRenderer} from './renderer.js';
import {animateValley, landscape} from './landscape.js';

const c=document.querySelector('#fir'),tau=2*Math.PI,{sin,cos,pow,min,max,abs}=Math;
const {gl, render, device}=createRenderer(c);
let W,H,S,F,T=0,age=0,theta=-.95,paused=false,zoom=1,last=0;
let state=timeline(0),mode=location.hash==='#code';
document.body.classList.toggle('engineer',mode);
function resize(){
 let d=min(2,devicePixelRatio||1,Math.sqrt(9000000/(innerWidth*innerHeight)));
 W=c.width=Math.round(c.clientWidth*d);H=c.height=Math.round(c.clientHeight*d);
 S=min(H*.734,W*1.054);F=S*.0185;
 document.getElementById('dedication').style.top=(50+S/H*50+(1-S/H)*25)+'%';
 if(!mode)landscape(W,H,S,T);else{
 const floor=document.getElementById('valley'),b=floor.getContext('2d');
 floor.width=W;floor.height=H;b.fillStyle='#080d15';b.fillRect(0,0,W,H);
 b.font=F*.75+'px monospace';b.fillStyle='#415168';b.textAlign='center';
 for(let i=0;i<17;i++){
 const r=S*(.13+i*.034);
 for(let k=0;k<r/F*8;k++){
 const a=tau*k/Math.ceil(r/F*8);
 b.globalAlpha=.32+.42*cos(i*.7)**2;
 b.fillText(k%4?'-':'.',W/2+r*cos(a),H*.5+S*.5+r*.184*sin(a))
 }} }
 if(gl)gl.viewport(0,0,W,H);
 document.body.style.backgroundPosition='center';
}
resize();
const info=document.createElement('output');document.body.append(info);

const el=id=>document.getElementById(id);
const gpu=device.split(' / ').pop().trim().replace(/^ANGLE \([^,]+,\s*/,'').replace(/\(R\)|\(TM\)/g,'').replace(/\s+\(0x.*$| Direct3D.*$|,.*$/,'').replace(/\s+/g,' ').trim();
info.hidden=true;info.title=device;
info.innerHTML='<strong></strong><span></span><small></small>';
function readout(){
 info.children[0].textContent=paused?'Paused':fps+' fps';
 info.children[1].textContent=W+' \u00d7 '+H;
 info.children[2].textContent=gl?'WebGL 2  \u00b7  '+gpu:device;
}
let fps='--',previous=-1;
const pre=document.querySelector('pre');
const bulbs=tree.filter(q=>q.flow===1);
const dedication=el('dedication');
dedication.setAttribute('aria-label',dedication.textContent);
dedication.replaceChildren(...Array.from(dedication.textContent,ch=>{
 const span=document.createElement('span');span.textContent=ch;return span
}));
function writeNames() {
  const brightness = fade(age,10.5,12.6);
  const light = mode ? 1-fade(age,14,15) : 1-fade(dissolve(age),0,1);
  const breathe = .79 + .115*cos(T*.68);
  dedication.style.opacity = brightness * light * breathe;
  const crest = ((T+5)%17)/6;
  for(let i=0;i<dedication.children.length;i++){
    const d = (i/13-crest+.24)*5;
    const glow = Math.exp(-d*d);
    const tone = Math.round(glow*50);
    if(dedication.children[i].tone===tone)continue;
    dedication.children[i].tone=tone;
    dedication.children[i].style.color =
      'rgb('+(124+tone*1.8)+','+(151+tone*1.1)+','+(174+tone*.28)+')';
  }
}
const parts=[drift,trunk,fir,branch,ornament,garland,writeNames,crown,rotate];
const times=[0,1,1.65,3,5.9,7,8.4,9.9,11.3,15];
const titles=['snow','trunk','whorls','needles','ornaments','garland','lettering','star','rotation'];
const blocks=[];
const lines=[];
parts.forEach(fn=>{
 const block=[];
 for(const line of (fn.toString()+'\n').split('\n')){
 const row=document.createElement('div'),txt=document.createElement('span');
 row.innerHTML='<i>'+(lines.length+1)+'</i>';
 txt.textContent=line;
 txt.innerHTML=txt.innerHTML.replace(/'[^']*'|\b(?:function|let|const|for|return|if)\b|\w+(?=\()|(?:\b\d+)?\.\d+|\b\d+\b/g,w=>{
 let tag=w[0]==="'"?'small':/^[.\d]/.test(w)?'u':/^(function|let|const|for|return|if)$/.test(w)?'em':'b';
 return '<'+tag+'>'+w+'</'+tag+'>';
 });
 row.append(txt);pre.append(row);lines.push(row);
 if(line.trim()&&!line.trim().startsWith('}'))block.push(row)
 }
 blocks.push(block)
});

let hot;
const groups=Array.from({length:8},(_,k)=>tree.filter(q=>q.flow===k).map(q=>k===0?1-q.y+.34*Math.hypot(q.x,q.z):k===4?Math.hypot(q.x,q.z):1-q.y).sort((a,b)=>a-b));
function visibleCount(){
 const [ground,trunk,branch,balls,thread,lamps,star]=state;
 return [branch*1.34,lamps*1.13,balls*1.25,thread*1.1,ground*1.5,2,star>0?2:-1,min(trunk*1.11,branch*1.34+.048)].reduce((n,v,i)=>{
 const list=groups[i];let lo=0,hi=list.length;
 while(lo<hi){const mid=(lo+hi)>>1;if(list[mid]<v)lo=mid+1;else hi=mid}
 return n+lo},0)
}
function monitor(){
 const i=min(8,times.filter(t=>t<=age).length-1);
 const group=blocks[i],pct=clamp((age-times[i])/(times[i+1]-times[i]));
 const row=group[min(group.length-1,Math.floor(pct*group.length))];
 if(row!==hot||previous<0){
 hot?.classList.remove('hot');hot=row;hot.classList.add('hot');
 pre.style.transition=previous<0?'none':'transform .31s ease-out';
 pre.style.transform='translateY('+min(0,max(el('viewport').clientHeight-pre.offsetHeight,el('viewport').clientHeight*.42-row.offsetTop))+'px)';
 previous=i
 }
 el('phase').textContent=titles[i]+'   '+((theta*360/tau%360+360)%360).toFixed(1)+'\u00b0';
 el('status').textContent=paused?'paused':'\u25cf running \u00b7 '+fps+' fps';
 const n=bulbs.filter(q=>1.13*state[5]>1-q.y).length;
 el('stats').textContent=n+' lights   '+visibleCount().toLocaleString('en-US')+' glyphs';
}
function restart(){tilt=targetTilt=0;state=timeline(0);age=T=0;theta=-.95;paused=false;zoom=1;previous=-1;keepAwake()}
function toggle(){
 mode=!mode;document.body.classList.toggle('engineer',mode);
 resize();previous=-1;refresh=true;
 if(mode)restart();else {age=grown;state=timeline(age)}
 readout()
}
el('mode').onclick=toggle;

let start=0,frames=0,drag=null,refresh=true;
let tilt=0,targetTilt=0;
function frame(ms){
 if(!last){last=ms;start=ms}
 let dt=min(.08,(ms-last)/1000);last=ms;
 if(!paused){
   T+=dt;
   // Keep the sky and snow on T while only the tree replays.
   age=mode ? (age+dt>=15 ? 0 : age+dt) : advance(age,dt,drag!==null);
   if(age===0){theta=-.95;previous=-1}
   state=timeline(age);
   if(drag===null)theta+=dt*(.151*fade(age,1.5,5))
 }
 if(tilt!==targetTilt){
   tilt+=(targetTilt-tilt)*(1-Math.exp(-dt*(drag ? 18 : 7)));
   if(abs(targetTilt-tilt)<.0001)tilt=targetTilt;
   refresh=true
 }
 if(!paused||refresh){

 render({W,H,S,F,T,theta,age,zoom,state,tilt,dissolve:dissolve(age)});if(!mode)animateValley(T);writeNames();refresh=false}
 frames++;
 if(ms-start>=1000){fps=Math.round(frames*1000/(ms-start));readout();frames=0;start=ms}
 if(mode){if(previous<0||frames%3===0)monitor();c.style.opacity=.88*(1-fade(age,14,15))}else c.style.opacity=1;
 requestAnimationFrame(frame)
}
let timer,lock;
const button=document.querySelector('button[title="Full screen (F)"]');
function show(){document.body.classList.remove('idle');clearTimeout(timer);timer=setTimeout(()=>document.body.classList.add('idle'),2300)}
async function keepAwake(){
 if(document.fullscreenElement&&!document.hidden&&!paused){try{lock=await navigator.wakeLock?.request('screen')}catch{}}
 else if(lock){await lock.release();lock=null}
}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{button.title='Full screen unavailable'}}
if(!document.fullscreenEnabled)button.hidden=true;
button.onclick=full;
document.onfullscreenchange=()=>{show();keepAwake();button.title=document.fullscreenElement?'Exit full screen (F)':'Full screen (F)'};
document.onvisibilitychange=()=>{last=performance.now();keepAwake()};
function interact(){
 show();
 if(!mode && !paused && age>grown){age=grown;refresh=true}
}
window.onpointermove=show;window.onpointerdown=interact;
c.onpointerdown=e=>{
 if(drag!==null)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 c.setPointerCapture(e.pointerId)
};
c.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 theta-=(e.clientX-drag.x)*.007;
 drag.x=e.clientX;
 // Ease into a four-degree limit, regardless of screen size.
 targetTilt=Math.tan(Math.PI/45)*Math.tanh((e.clientY-drag.y)/(c.clientHeight*.15));
 refresh=true
};
c.onlostpointercapture=e=>{
 if(drag?.id===e.pointerId){drag=null;targetTilt=0}
};
c.ondblclick=full;
c.onwheel=e=>{interact();zoom=max(.64,min(2.4,zoom*Math.exp(-e.deltaY*.0008)));refresh=true};
window.onkeydown=e=>{
 if(e.repeat)return;
 switch(e.key.toLowerCase()){
 case ' ':e.preventDefault();paused=!paused;keepAwake();break;
 case 'f':full();break;
 case 'r':restart();break;
 case 'e':toggle();break;
 case '0':interact();zoom=1;refresh=true;break;
 case 'i':info.hidden=!info.hidden;readout();break;
 }};
window.onresize=()=>{resize();previous=-1;refresh=true;readout()};
el('again').onclick=restart;
if(!mode){age=T=grown;theta=.28;state=timeline(age)}
show();requestAnimationFrame(frame);
