import {clamp, fade} from './timeline.js';
const tau=2*Math.PI, {sin,cos,pow,min,max,abs}=Math;
// The valley is a stable character field. Rebuild only on a viewport change.
let animateValley=()=>{};
function landscape(W,H,S,T){
 const sheet=document.getElementById('valley'),g=sheet.getContext('2d');
 sheet.width=W; sheet.height=H;
 const unit=max(6,min(H/95,W/93)), dx=unit*.64, dy=unit*.9;
 const cols=Math.ceil(W/dx),rows=Math.ceil(H/dy),base=.5*H+.5*S;
 const field=new Array(cols*rows);
 let rng=5707;
 const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 const pick=s=>s[Math.floor(rand()*s.length)];
 const compact=W/H<1.15, portrait=W/H<.8;
 const night=g.createLinearGradient(0,0,0,H);
 night.addColorStop(0,'#020611');night.addColorStop(.65,'#071324');
 night.addColorStop(.84,'#040d19');night.addColorStop(1,'#020711');
 g.fillStyle=night;g.fillRect(0,0,W,H);
 function mark(x,y,ch,col,a=1){
  let i=Math.round(x/dx),j=Math.round(y/dy);
  if(i>=0&&i<cols&&j>=0&&j<rows)field[i+j*cols]=ch===' '?[' ',col,0]:[ch,col,clamp(a)]
 }
 function mist(x,y,sx,sy,col){
  g.save();g.translate(x,y);g.scale(sx,sy);
  const v=g.createRadialGradient(0,0,0,0,0,1);
  v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00');
  g.fillStyle=v;g.fillRect(-1,-1,2,2);g.restore()
 }
 mist(W/2,H*.52,S*.57,S*.59,'#143b5520');
 // Orthographic mountain relief. March each column from the far ridge
 // towards the viewer, so nearer slopes occlude earlier glyphs.
 const drift=(t,k)=>base-H*(.049+.064*k+.025*cos(t*7+2*k)+.012*sin(17*t-k)+.004*cos(24*t+k));
 const hills=portrait?[[.025,.272],[.24,.194],[.59,.166],[.905,.228],[1.08,.286]]:compact?[[.05,.31],[.2,.39],[.37,.24],[.68,.27],[.85,.36],[.99,.29]]:
 [[-.04,.36],[.09,.39],[.157,.46],[.24,.365],[.294,.39],[.43,.205],[.61,.24],[.738,.395],[.81,.345],[.884,.45],[1.03,.33]];
 const lattice=Float32Array.from({length:65536},()=>rand()-.5);
 function noise(x,z){
  const ix=Math.floor(x),iz=Math.floor(z);
  let u=x-ix,v=z-iz;u*=u*(3-2*u);v*=v*(3-2*v);
  const p=(ix+257*iz)&65535;
  return (1-v)*(lattice[p]*(1-u)+lattice[(p+1)&65535]*u)+v*(lattice[(p+257)&65535]*(1-u)+lattice[(p+258)&65535]*u)
 }
 function rock(t,z){
  const x=t*W/H;
  let elevation=0;
  for(const [crest,alt] of hills){
   const d=(t-crest)*W/H+z*sin(crest*87)*.42;
   elevation=max(elevation,alt-Math.sqrt(d*d*.59+z*z*.56))
  }
  const r=x+.17*z+.012*noise(12*x,11*z);
  return elevation+.061*noise(11*r,8*z)+.031*noise(27*r,14*z)+.017*noise(55*r,27*z)+.007*noise(115*r,53*z)
 }
 const slices=Math.ceil(.45*H/(dy*.5)),terrain=new Float32Array((cols+2)*slices);
 for(let i=0;i<cols+2;i++)for(let j=0;j<slices;j++)
   terrain[i*slices+j]=rock((i-1)*dx/W,.45*j/slices);
 for(let i=0;i<cols;i++){
  const x=i*dx,t=x/W;
  let lastY=H, summit=H;
  for(let j=0;j<slices;j++){
   const p=(i+1)*slices+j,alt=terrain[p],y=base-alt*H;
   const slope=(terrain[p+slices]-terrain[p-slices])*H/(2*dx);
   const pitch=j? (terrain[p]-terrain[p-1])*slices/.45 : 0;
   const sun=clamp((.34+.86*slope+.12*pitch)/Math.hypot(1,slope,pitch));
   summit=min(summit,y);
   for(let row=Math.round(y/dy);row<=Math.round(lastY/dy);row++){
    const a=row*dy;
    if(a>drift(t,2)||a<y-dy)continue;
    const haze=clamp(1-(a-summit)/(.23*H));
    const snow=clamp((alt-.21)*4)*(.32+sun*.94);
    const shine=(.25+sun*.43+snow*.14)*haze;
    const crest=a<y+dy&&j<3;
    const ch=crest?(slope>.1?'/':slope<-.1?'\\':'-'):rand()>.55+snow*.54?' ':sun>.6?pick('+*^/x:'):sun>.28?pick('::/v;-'):pick('..,\\:');
    mark(x,a,ch,snow>.66?'#75a8ce':'#386997',shine*(.79+.35*rand()))
   }
   lastY=y;
   if(y>drift(t,2)+.04*H&&j>6)break;
  }
 }
 // Spaced groups leave open snow between the trees. Each fir clears
 // the glyphs behind its silhouette before adding its own branches.
 function pine(x,y,h,k){
  const n=max(5,Math.round(h/dy)),lean=(rand()-.5)*.044;
  const half=h*(.188+rand()*.073),tiers=max(3,Math.round(n/4.4));
  const strength=[.58,.82,.96][k],tone=['#1e4667','#26587b','#306288'][k];
  for(let b=0;b<=n;b++){
   const u=b/n,mid=x+lean*(b-n)*dy;
   const lobe=(u*tiers)%1;
   const r=half*Math.pow(u,.83)*(.59+.48*lobe);
   const steps=b?max(1,Math.round(r/dx)):0;
   for(let m=-steps-1;m<=steps+1;m++){

     const edge=abs(m)===steps;
     const cap=m<0&&edge&&lobe>.39;
     let ch=abs(m)>steps?' ':!b?'+':!m?'|':edge?(m<0?'/':'\\'):rand()<.26?' ':pick('x.:+');
     if(u>.93)ch=m?' ':'|';
     if(b===0&&m!==0)ch=' ';
     mark(mid+m*dx,y+(b-n)*dy,ch,cap?'#76a1ba':tone,strength*(.53+rand()*.43)*(edge?1:.72))
   }
  }
 }
 const scenes=portrait?[]:compact?[[.081,4],[.92,4]]:W/H<1.65?[[.171,6],[.82,6]]:[[.176,7],[.774,6],[.851,5]];
 for(let k=2;k>=0;k--){
  for(let i=0;i<cols;i++){
   const x=i*dx,t=x/W,h=drift(t,k);
   for(let j=0;j<6;j++)if(rand()<.71-j*.102)
    mark(x,h+j*dy,pick('..,:-_-'),j?'#245378':'#5881a5',(.32+rand()*.45)*(1-k*.22))
  }
  let x=rand()*dx*6;
  while(x<W){
    const t=x/W,ht=H*(compact?.68:1)*(.071+.091*rand())*(1-.24*k);
    const room=scenes.every(([pos,size])=>abs(t-pos)*W>size*dx+ht*.22+dx*3);
    if(room && abs(x-W/2)>S*(.335-.045*k) && x>.055*W && x<.948*W && rand()>.22)
      pine(x,drift(t,k),ht,2-k);
    x+=max(dx*9,ht*(.60+rand()*.50))
  }
 }
 const glints=[],stacks=[];
 function cabin(t,size){
  const w=dx*size,x=t*W,y=drift(t,1),roof=y-w*.53;
  for(let i=-size-3;i<=size+3;i++)mark(x+i*dx,y+dy,pick('..--_'),'#7299b7',.54);
  for(let i=-size;i<=size;i++){
   const u=abs(i)/size,top=roof-w*(1-u)*.83;
   for(let j=0;top+j*dy<=y;j++){
    const edge=j===0||j===1&&u<.74;
    mark(x+i*dx,top+j*dy,edge?(i<0?'/':'\\'):pick(' ii:|. '),edge?'#9ab4cb':'#614a39',edge?.78:.54)
   }
   mark(x+i*dx,y,'-','#7597af',.6)
  }
  for(let j=0;j<4;j++)mark(x+w*.48,roof-w*.43-j*dy,'|','#7e7871',.65);
  stacks.push([x+w*.48,roof-w*.43-3.4*dy]);
  for(let side of [-1,1]){
   const ax=x+side*w*.39,ay=y-w*.29;
   glints.push([ax,ay,w,stacks.length]);
  }
 }
 for(const [t,size] of scenes)cabin(t,size);
 if(portrait){pine(W*.972,drift(.972,1),W*.134,1)}else if(compact){
  for(const [x,h] of [[.008,.285],[.123,.115],[.89,.147],[.994,.25]])
    pine(x*W,drift(x,2),h*min(W,H*.68),1)
 }else{
  for(const [x,h] of [[.008,.385],[.084,.19],[.925,.17],[.989,.418]])
   pine(x*W,drift(x,0)+H*.025,h*min(H,W*.57),2);
 }
 const gleam=document.getElementById('gleam'),light=gleam.getContext('2d');
 const shade=document.getElementById('shade');
 gleam.width=W;gleam.height=Math.ceil(H*.26);
 shade.style.top=gleam.style.top=(100*base/H)+'%';gleam.style.height=(100*gleam.height/H)+'%';
 shade.style.width=100*S*.95/W+'%';shade.style.height=100*S*.14/H+'%';
 light.translate(0,gleam.height/2-base);
 light.textAlign='center';light.textBaseline='middle';light.font=unit+'px Consolas,monospace';
 light.save();light.translate(W/2,base);light.scale(S*.41,S*.063);
 const pool=light.createRadialGradient(0,0,0,0,0,1);
 pool.addColorStop(0,'#ffcd712b');pool.addColorStop(.45,'#6fd6b915');pool.addColorStop(1,'#6fd6b900');
 light.fillStyle=pool;light.fillRect(-1,-1,2,2);light.restore();
 // Broken horizontal runs of snow around the tree.
 for(let j=0;j<rows;j++){
  const y=j*dy;
  if(y<base-H*.093)continue;
  for(let i=0;i<cols;i++){
   const x=i*dx,u=(x-W/2)/S,z=(y-base)/H;
   if(abs(x-W/2)<min(W*.27,H*.2)&&z>(1-S/H)*.19)continue;
   if(z<-.055+.012*sin(x/H*9)+.008*cos(x/H*17))continue;
   const power=Math.exp(-abs(z)*23);
   const band=sin(65*z+3*u+sin(7*u))+cos(115*z-5*u);
   if(rand()>(.38+.14*band)*power)continue;
   const gold=Math.exp(-u*u*11-z*z*1300);
   const token=pick('..--_.:,'),warm=rand()<gold*.84,alpha=(.45+.53*rand())*(.55+power*.4);
   mark(x,y,token,'#477da2',alpha*.47);
   if(warm){light.globalAlpha=alpha;light.fillStyle='#ffcf75';light.fillText(token,x,y)}
  }
 }
 g.font=unit+'px Consolas,monospace';g.textAlign='center';g.textBaseline='middle';
 field.forEach(([ch,col,a],j)=>{g.globalAlpha=a;g.fillStyle=col;g.fillText(ch,(j%cols)*dx,Math.floor(j/cols)*dy)});
 g.globalAlpha=1;
 for(let k=0;k<145;k++){
  const off=(rand()+rand()-1)*S*.55, depth=(rand()+rand()-1)*S*.058;
  const n=1+Math.floor(rand()*6);
  light.fillStyle=rand()<.55?'#ffdb90':'#70c3b1';
  light.globalAlpha=(.21+rand()*.52)*(1-abs(off)/(S*.55));
  for(let i=0;i<n;i++)light.fillText(pick('..--_:'),W/2+off+dx*i,base+depth)
 }
 g.globalAlpha=1;
 const sky=document.getElementById('shimmer'),p=sky.getContext('2d');
 sky.width=W;sky.height=H;
 p.font=unit+'px Consolas,monospace';p.textAlign='center';p.textBaseline='middle';
 const lights=[[.16,.175,4],[.213,.134,1],[.115,.226,1],[.847,.22,2.7],[.774,.127,1.4]];
 for(let n=0;n<Math.round(W/H*18);n++){
   const x=rand(),y=.035+rand()*.28;
   if(abs(x-.5)*W>S*.2)lights.push([x,y,.38+rand()*.44])
 }
 const boxes=[];
 for(const [u,v,n] of lights)boxes.push([u*W,v*H,(n+2)*unit,(n+2)*unit]);
 for(const [x,y,w] of glints)boxes.push([x,y,2*w,2*w]);
 for(const [x,y] of stacks)boxes.push([x,y,dx*7,dy*13]);
 function halo(x,y,w,h,tint){
   p.save();p.translate(x,y);p.scale(w,h);
   let gradient=p.createRadialGradient(0,0,0,0,0,1);
   gradient.addColorStop(0,tint);gradient.addColorStop(1,tint.slice(0,7)+'00');
   p.fillStyle=gradient;p.fillRect(-1,-1,2,2);p.restore()
 }
 let tick=-10;
 animateValley=function(t){
   if(t>=tick&&t-tick<1/30)return;
   tick=t;
   for(const [x,y,w,h] of boxes)p.clearRect(Math.floor(x-w),Math.floor(y-h),Math.ceil(w*2)+2,Math.ceil(h*2)+2);
   lights.forEach(([u,v,n],i)=>{
     const x=u*W,y=v*H,phase=t*(1.02+.53*sin(i*4))+i*13.59;
     const twinkle=.46+.21*sin(phase)+.13*cos(phase*2.7)+.27*Math.pow(.5+.5*sin(phase*1.57),7);
     p.globalAlpha=clamp(twinkle+.16);p.fillStyle='#f9f2e6';p.fillText(n>1?'*':'+',x,y);
     if(n<1)return;
     halo(x,y,n*dx,n*dy,'#e7d9bb25');
     const reach=n*(.5+.78*twinkle);
     for(let j=1;j<reach+1;j++)for(let k=0;k<8;k++){
       const a=k*tau/8;
       p.globalAlpha=clamp((1-j/((reach+1)*(k%2?.49:1)))*twinkle);
       p.fillText(k%2?'.':k%4?'|':'-',x+dx*j*cos(a),y+dy*j*sin(a))
     }
   });
   glints.forEach(([x,y,w,seed],i)=>{
    const phase=seed*4.33;
    const pulse=.65+.17*sin((.83+seed*.06)*t+phase)+.09*sin(t*2.23+phase+i)+.036*sin(5.2*t+3*i);
    p.globalAlpha=pulse;halo(x+dx*.5,y+dy*.5,w*.94,w*.71,'#ffa02f67');
    p.fillStyle='#ffd08a';
    for(let j=0;j<2;j++)for(let m=0;m<2;m++)
     p.fillText(j===m?'#':'x',x+dx*m,y+dy*j);
    p.globalAlpha=pulse*.54;halo(x,y+w*.62,w*1.14,w*.19,'#ffa32f42');
   });
   stacks.forEach(([x,y],i)=>{
     for(let j=0;j<10;j++){
       const u=(t*.094+i*.28+j/10)%1;
       const xx=x+dx*(u*3.4+sin(7*u+t*.58+i)*u*1.5);
       p.globalAlpha=(1-u)*.52*fade(u,0,.12);p.fillStyle='#8daac0';
       p.fillText('.,:~'[j%4],xx,y-u*10*dy);
     }
   })
   p.globalAlpha=1
 };
 animateValley(T);
}

export {animateValley,landscape};
