import {clamp, fade, timeline, grown, fadeStart, advance, dissolve} from './timeline.js';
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
const pen=dedication.getContext('2d');
let shiftX=0,aimX=0,lastHeld=false;
// Keep each particle's identity from arrival through the aurora and dispersal.
const dust=[];
function buildDust(){
 dust.length=0;
 const type={
  t:'M1 6H12 M5 1V14Q5 20 12 16',
  i:'M2 6H7V17 M2 17H12',
  f:'M1 6H12 M2 17H11 M6 17V4Q6 -1 13 1',
  a:'M2 7Q11 3 11 10V17H13 M11 10Q1 10 1 14Q1 20 11 15',
  n:'M0 6H3V17 M3 9Q11 2 11 10V17 M0 17H6 M9 17H14',
  y:'M0 6H5 M9 6H14 M2 6L7 17 M12 6L6 20Q5 24 1 22',
  h:'M0 0H3V17 M3 9Q11 2 11 10V17 M0 17H6 M9 17H14',
  k:'M0 0H3V17 M0 17H6 M3 13L11 6 M8 6H13 M6 11L12 17H14',
  '♡':'M7 17C5 14 -2 10 -2 5C-2 0 4 -1 7 4C10 -1 16 0 16 5C16 10 9 14 7 17Z'
 };
 let seed=853;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 for(const [i,ch] of Array.from('tiffany ♡ hank').entries()){
   if(ch===' ')continue;
   const warm=ch==='♡';
   const shapes=type[ch]+(ch==='i'?'M7 0L7 1':'');
   for(const segment of shapes.split('M').slice(1)){
     path.setAttribute('d','M'+segment);
     const length=path.getTotalLength(),n=Math.ceil(length/1.62);
     for(let j=0;j<=n;j++){
       const pos=path.getPointAtLength(j*length/n);
       const x=(i-6.5)*20+pos.x-7+(rand()-.5)*.34;
       const y=pos.y-9.5+.28*sin(i*23)+(rand()-.5)*.32;
       const a=rand(),b=rand(),phase=rand()*tau,level=rand()<.16?0:.18+.79*Math.sqrt(rand());
       dust.push({x,y,warm,i,phase,level,a,b,r:.79+.45*rand(),
         start:.06+1.34*level+.84*b,flight:3.42-1.81*level+.58*a,
         delay:.04+1.69*Math.pow(rand(),.67),life:.75+.43*rand(),side:rand()-.5})
     }
   }
 }
}
buildDust();
function writeNames(){
 const t=age-10.16,exit=age-fadeStart,held=t>5.4&&exit<0&&!mode;
 if(dedication.width!==W||dedication.height!==H){dedication.width=W;dedication.height=H}
 const w=min(W*.41,H*.212),unit=w/300,cx=W/2,cy=H*.75+S*.25;
 if(held&&lastHeld)pen.clearRect(0,cy-w*.23,W,w*.46);
 else pen.clearRect(0,0,W,H);
 lastHeld=held;
 if(t<=0||exit>=3)return;
 const life=mode?1-fade(age,grown,grown+1):1;
 const settled=fade(t,4.1,5.4)*(1-fade(exit,0,.42));
 pen.save();pen.globalCompositeOperation='lighter';
 pen.translate(1.45*W/c.clientWidth*shiftX,1.25*W/c.clientWidth*tilt/.07);
 const wave=sin(T*.91)+.58*cos(T*1.71+.8);
 const fronts=Array.from({length:14},(_,i)=>{
   const mist=.5+.5*cos(i*.57+T*.91+sin(T*1.75+i*.14));
   const aurora=mist**3*(.76+.24*sin(T*2.73-i*.81));
   return aurora
 });

 for(let j=0;j<dust.length;j++){
   const d=dust[j],glint=fronts[d.i];
   if(t<d.start)continue;
   const p=clamp((t-d.start)/d.flight),q=fade(p,0,1);
   const u=clamp((exit-d.delay)/d.life);
   if(u>=1)continue;
   const wind=sin(T*1.62+d.phase)+.54*cos(T*2.14+11*d.a);
   const motion=settled*.28;
   let x=cx+unit*(d.x+motion*wind),y=cy+unit*(d.y+motion*cos(d.phase+T*1.24));
   if(p<1){
     const side=Math.tanh(d.x*.018+1.6*(d.a-.5)+.55*sin(j*2.3));
     const sway=sin(Math.PI*p)**2;
     const eddy=sin(t*1.56-.8*d.level+side*.52)*.041+sin(5.1*p+tau*d.b)*.032;
     x=cx+(1-q)*side*d.level*(.11+.26*d.b)*S*zoom+q*(x-cx)+S*(side*(1-d.level)*(.088+.22*d.b)+eddy)*sway;
     y=(H*.5+(d.level-.5)*S*zoom)*(1-q)+y*q+S*.031*sin(t*2.1+tau*d.a)*sway
   }
   if(u>0){
     const lift=u*(.3+.7*u);
     x+=w*(d.side*.34*lift+.021*sin(d.phase+u*6)*u);
     y-=w*(.22+.36*(d.life-.75)/.43)*lift
   }
   const flutter=.5+.5*sin(T*(1.26+d.a*2)+d.phase+wave);
   const intensity=.62+.09*flutter+settled*(glint*.32-.14);
   const alpha=life*fade(p,0,.24)*(1-fade(u,.34,1));
   const near=fade(p,.81,1);
   const radius=unit*d.r*(1.02+.14*glint)*(1-.48*u);
   pen.globalAlpha=clamp(alpha*((1-near)*(.21+.48*d.b)+near*intensity));
   pen.fillStyle=d.warm?'#ffd099':glint>.4?'#acffed':d.a<.4?'#e3edfc':'#b6d5eb';
   pen.fillRect(x-radius,y-radius,2*radius,2*radius);
 }
 if(settled>0){
   for(let j=0;j<14;j++){
     if(j===7||j===9)continue;
     const x=cx+(j-6.5)*20*unit;
     pen.save();pen.translate(x,cy+sin(j*.61+T)*unit*4);pen.scale(unit*33,unit*17);
     const veil=pen.createRadialGradient(0,0,0,0,0,1);
     veil.addColorStop(0,j===8?'#ffc484':sin(T+j*.25)>0?'#68ebce':'#84abff');veil.addColorStop(1,'#7acbff00');
     pen.fillStyle=veil;pen.globalAlpha=.23*settled*fronts[j];pen.fillRect(-1,-1,2,2);pen.restore()
   }
 }
 pen.restore()
}
const parts=[drift,trunk,fir,branch,ornament,garland,crown,writeNames,rotate];
const times=[0,.65,1.25,3,5.8,6.7,9.9,10.16,grown,grown+1];
const titles=['snow','trunk','whorls','needles','ornaments','garland','star','lettering','rotation'];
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
const groups=Array.from({length:8},(_,k)=>tree.filter(q=>q.flow===k).map(q=>k===0?q.bud:k===4?0:1-q.y).sort((a,b)=>a-b));
function visibleCount(){
 const [ground,trunk,branch,balls,thread,lamps,star]=state;
 return [branch,lamps*1.13,balls*1.25,thread*1.1,ground*1.5,2,star>0?2:-1,trunk*1.11].reduce((n,v,i)=>{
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
function restart(){shiftX=aimX=0;tilt=targetTilt=0;state=timeline(0);age=T=0;theta=-.95;paused=false;zoom=1;previous=-1;keepAwake()}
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
   age=mode ? (age+dt>=grown+1 ? 0 : age+dt) : advance(age,dt,drag!==null);
   if(age===0){theta=-.95;previous=-1}
   state=timeline(age);
   if(drag===null)theta+=dt*(.151*fade(age,1.5,5))
 }
 if(shiftX!==aimX){
   shiftX+=(aimX-shiftX)*(1-Math.exp(-dt*(drag?14:7)));
   if(abs(aimX-shiftX)<.001)shiftX=aimX;
   refresh=true
 }
 if(tilt!==targetTilt){
   tilt+=(targetTilt-tilt)*(1-Math.exp(-dt*(drag ? 18 : 7)));
   if(abs(targetTilt-tilt)<.0001)tilt=targetTilt;
   refresh=true
 }
 if(!paused||refresh){

 render({W,H,S,F,T,theta,age,zoom,state,tilt,dissolve:dissolve(age)});if(!mode){
   animateValley(T);
   const presence=1-fade(dissolve(age),0,1);
   el('shade').style.opacity=presence*(.2*state[1]+.78*state[2]);
   el('gleam').style.opacity=presence*state[0]*(.94+.05*sin(T*1.6));
 }writeNames();refresh=false}
 frames++;
 if(ms-start>=1000){fps=Math.round(frames*1000/(ms-start));readout();frames=0;start=ms}
 if(mode){if(previous<0||frames%3===0)monitor();c.style.opacity=.88*(1-fade(age,grown,grown+1))}else c.style.opacity=1;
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
 drag={id:e.pointerId,x0:e.clientX,x:e.clientX,y:e.clientY};
 c.setPointerCapture(e.pointerId)
};
c.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 theta-=(e.clientX-drag.x)*.007;
 aimX=Math.tanh((e.clientX-drag.x0)/(c.clientWidth*.23));
 drag.x=e.clientX;
 // Ease into a four-degree limit, regardless of screen size.
 targetTilt=Math.tan(Math.PI/45)*Math.tanh((e.clientY-drag.y)/(c.clientHeight*.15));
 refresh=true
};
c.onlostpointercapture=e=>{
 if(drag?.id===e.pointerId){drag=null;targetTilt=aimX=0}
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
