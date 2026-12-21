import {clamp, fade} from './timeline.js';
import {tree, glyphs, rotate, drift} from './tree.js';
const tau=2*Math.PI, {sin,cos,pow,min,max,abs}=Math;

export function createRenderer(c){
let render, device='Canvas 2D';
const colors=['#0c705b','#21ab79','#75ebad','#d6ffff','#ff3249','#ffae37','#fff0a1','#fffbe8','#bf6027','#ffb856','#ffdf96','#616ded','#61bcfa','#86fffd','#e0faff','#c5a0ff'];
const atlas=document.createElement('canvas'),a=atlas.getContext('2d');
atlas.width=40*(glyphs.length+1);atlas.height=40*colors.length;
a.font='bold 33px Consolas,monospace';a.textAlign='center';a.textBaseline='middle';
colors.forEach((col,i)=>{a.fillStyle=col;[...glyphs].forEach((ch,k)=>a.fillText(ch,k*40+20,i*40+20));let x=atlas.width-20,y=i*40+20,b=a.createRadialGradient(x,y,0,x,y,20);[1,.45,.13,.032,0].forEach((v,k)=>b.addColorStop(k/4,col+Math.round(v*255).toString(16).padStart(2,'0')));a.fillStyle=b;a.fillRect(x-20,y-20,40,40)});
const gl=c.getContext('webgl2',{powerPreference:'high-performance',alpha:true,antialias:false,depth:false});
if(gl){
 let ext=gl.getExtension('WEBGL_debug_renderer_info');
 device='WebGL 2  /  '+gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER);
 const prog=gl.createProgram();
 function shader(type,source){
 let sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+source);
 gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(prog,sh)}
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec4 pos;
 layout(location=1) in vec4 mat;
 layout(location=2) in vec3 fx;
 uniform vec4 screen;
 uniform vec4 clock;
 uniform vec4 growth,lights;
 out vec2 uv;out float alpha;
 // Fairy lights
 float sparkle(float t, float phase) {
   float pulse = sin(2.13*t + phase);
   return 0.87 + 0.36*pulse;
 }

 // Golden thread
 float ribbon(float y, float t) {
   float wave = cos(35.0*y + 2.3*t);
   return 0.97 + 0.55*wave;
 }

 void main(){
 vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1);
 float t=clock.x,A=clock.y,u=clock.z,h=screen.z,f=screen.w;
 float x=pos.x*cos(A)-pos.z*sin(A),z=pos.x*sin(A)+pos.z*cos(A),y=pos.y;
 float depth=1./(1.-z*.24),size=f*pos.w*depth;
 vec2 p=vec2(x*depth,(y-.57)*depth+.07+z*(.085+clock.w))*h;
 float kind=fx.x,phase=fx.y;
 alpha=mat.z*clamp(.50+z*1.65,.075,1.12);
 if(kind==5.){
 p=(vec2(fract(pos.x+.032*sin(t*.45+phase)),fract(y+t*(.009+.033*pos.z)))-.5)*screen.xy;
 size=f*pos.w*(.54+.68*pos.z);
 alpha=mat.z*(.55+.21*cos(t+phase));
 }else if(kind==6.){
 p=(pos.xy*(1.+.072*sin(t*2.))-vec2(0,.5))*h;
 alpha=mat.z*lights.z;
 size*=lights.z*(1.+.4*sin(3.14159*lights.z));
 }else if(kind==4.){
 p=vec2(pos.x,y-.50+pos.z*(.115+clock.w))*h;
 alpha=mat.z*smoothstep(0.,.45,growth.x*1.5-length(pos.xz));
 }else{
 float height=clamp(1.-y,0.,1.);
 float radius=length(pos.xz);
 float open=smoothstep(0.,.32,1.34*growth.z-height-radius*.34);
 if(kind==0.){
   p.x*=open;
   p.y+=(1.-open)*h*.035;
   alpha*=open;
 }else if(kind==7.)alpha*=smoothstep(0.,.10,min(1.11*growth.y,1.34*growth.z+.048)-height);
 else if(kind==1.)alpha*=sparkle(t,phase)*smoothstep(0.,.12,1.13*lights.y-height);
 else if(kind==2.){
   float pop=smoothstep(0.,.24,1.25*growth.w-height-phase*.012);
   size*=pop*(1.+.21*sin(pop*3.14159));alpha*=pop;
 }else if(kind==3.)alpha*=ribbon(y,t)*smoothstep(0.,.09,1.1*lights.x-height);
 }
 
 // Share each glyph's random phase with its halo. Snow stays visible.
 if(kind!=5. && u>0.)alpha*=1.-smoothstep(0.,.3,u-.7*phase/6.2831853);
 float color=mat.y;
 if(fx.z>0.){size*=mat.w;alpha*=.39;}
 uv=(vec2(mat.x,color)+mix(vec2(.021),vec2(.979),corner))/vec2(${glyphs.length+1}.,16.);
 gl_Position=vec4((p+(corner-.5)*size)*vec2(2.,-2.)/screen.xy,0.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 uniform sampler2D atlas;in vec2 uv;in float alpha;out vec4 color;
 void main(){color=texture(atlas,uv)*clamp(alpha,0.,1.);}`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 let data=[];
 for(let q of tree)for(let halo=0;halo<=(q.gl?1:0);halo++)
 data.push(q.x,q.y,q.z,q.s,halo?glyphs.length:q.k,q.col,q.v,q.gl,q.flow,q.p,halo);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?3:4,gl.FLOAT,false,44,16*i);gl.vertexAttribDivisor(i,1)}
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 const screen=gl.getUniformLocation(prog,'screen'),clock=gl.getUniformLocation(prog,'clock');
 const grow=gl.getUniformLocation(prog,'growth'),lit=gl.getUniformLocation(prog,'lights');
 render=({W,H,S,F,T,theta,dissolve,tilt,zoom,state})=>{gl.uniform4fv(grow,state.slice(0,4));gl.uniform4fv(lit,state.slice(4));gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform4f(screen,W,H,S*zoom,F*zoom);gl.uniform4f(clock,T,theta,dissolve,tilt);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,data.length/11)}
 c.onwebglcontextlost=e=>e.preventDefault();c.onwebglcontextrestored=()=>location.reload();
}else{
 const g=c.getContext('2d');
 render=({W,H,S,F,T,theta,dissolve,tilt,zoom,state})=>{
 g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
 let cs=cos(theta),sn=sin(theta);
 for(let q of tree){
 let [x,z]=rotate(q.x,q.z,theta),y=q.y,d=1/(1-.24*z);
 let px=x*d,py=(y-.57)*d+.07+z*(.085+tilt),size=q.s*F*zoom*d,v=q.v*max(.075,.5+1.65*z);
 if(q.flow===5){px=((q.x+1+.032*sin(T*.45+q.p))%1-.5)*W/S/zoom;py=(drift(q.z,q.y,T)-.5)*H/S/zoom;v=q.v*.65}
 if(q.flow===6){px=q.x;py=y-.5;v=q.v*state[6];size*=state[6]}
 if(q.flow===4){px=q.x;py=y-.5+q.z*(.115+tilt);v=q.v*fade(state[0]*1.5-Math.hypot(q.x,q.z),0,.45)}
 let b=1-y;
 if(q.flow===0){let bloom=fade(state[2]*1.34-b-Math.hypot(x,z)*.34,0,.32);px*=bloom;py+=.035*(1-bloom);v*=bloom}
 if(q.flow===7)v*=fade(min(state[1]*1.11,state[2]*1.34+.048)-b,0,.1);
 if(q.flow===1)v*=fade(state[5]*1.13-b,0,.12)*(.87+.36*sin(T*2.13+q.p));
 if(q.flow===2){let pop=fade(state[3]*1.25-b-q.p*.012,0,.24);size*=pop;v*=pop}
 if(q.flow===3)v*=fade(state[4]*1.1-b,0,.09)*(.97+.55*cos(y*35+T*2.3));
 if(q.flow!==5 && dissolve>0)v*=1-fade(dissolve-.7*q.p/tau,0,.3);
 let col=q.col;
 if(v<=0)continue;
 px=W/2+px*S*zoom;py=H*.5+py*S*zoom;
 g.globalAlpha=clamp(v);g.drawImage(atlas,q.k*40,col*40,40,40,px-size/2,py-size/2,size,size);
 if(q.gl){size*=q.gl;g.globalAlpha=clamp(v*.39);g.drawImage(atlas,glyphs.length*40,col*40,40,40,px-size/2,py-size/2,size,size)}
 }}
}

return {gl,render,device};
}
