// Visual adapter. Rules never depend on this module, timing, hardware or frame rate.
// Device hints are advisory; missing APIs must not select Lite by themselves.
export function autoEffects({width=Infinity,coarse=false,cores=0,memory=0,saveData=false,down=0}={}){
 if(saveData||down>=2||(memory>0&&memory<=2)||(cores>0&&cores<=2))return "lite";
 if(down===1||coarse||width<=900||(memory>0&&memory<=4)||cores<6)return "standard";
 return "ultra";
}
export function createFX(canvas,gpu,onChange){
 const mq=matchMedia("(prefers-reduced-motion: reduce)");
 let ctx=null,gl=null,program=null,buffer=null,attrs=null,uniforms=null,gpuFailed=false,requested="auto",actual="lite",particles=[],raf=0,w=0,h=0,dpr=1,last=0,avg=16,frames=0,scene="title",act=0,down=0,atmos=null,atmosBuffer=null,atmosLoc=null,enemy=null,phase=0,pulse=0,arenaRect=null,arenaSample=0,modalOpen=false;
 const data=new Float32Array(384*7);
 const hues={mimic:[.91,.65,.27],banshee:[.45,.9,1],automaton:[1,.44,.15],djinn:[.36,.93,.48],wraith:[.65,.35,1],override:[1,.71,.31],outage:[1,.28,.08],singularity:[1,.13,.31]};
 // Bounded, arena-only second GPU pass. Low-octave fog and volumetric-style
 // light are additive; a failure leaves the original particle renderer intact.
 function makeAtmos(g){
  try{const v=compile(g,g.VERTEX_SHADER,"attribute vec2 q; varying vec2 uv;void main(){uv=q*.5+.5;gl_Position=vec4(q,0.,1.);}");
  const f=compile(g,g.FRAGMENT_SHADER,`precision mediump float;
   varying vec2 uv;uniform vec3 hue;uniform float sec,pulse,phase;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
   void main(){vec2 p=uv;float fog=.56*n(p*5.+vec2(sec*.10,-sec*.08))+.30*n(p*12.+vec2(-sec*.07,sec*.04))+.14*n(p*25.+sec*.08);
    float floorMist=pow(1.-p.y,3.)*smoothstep(.32,.77,fog);
    vec2 q=(p-vec2(.72,.53))*vec2(1.6,1.);float v=exp(-dot(q,q)*6.);
    float light=v*(.035+.030*sin(sec*1.2)+phase*.025+pulse*.13);
    float ray=pow(max(0.,sin(atan(q.y,q.x)*7.+sec*.15+fog*3.)),8.)*v*.06;
    float edge=smoothstep(0.,.10,p.x)*(1.-smoothstep(.9,1.,p.x))*smoothstep(0.,.10,p.y)*(1.-smoothstep(.9,1.,p.y));
    gl_FragColor=vec4(hue,clamp((floorMist*.105+light+ray)*edge,0.,.28));}`);
  const a=g.createProgram();g.attachShader(a,v);g.attachShader(a,f);g.linkProgram(a);g.deleteShader(v);g.deleteShader(f);
  if(!g.getProgramParameter(a,g.LINK_STATUS)){g.deleteProgram(a);return;}
  atmos=a;atmosBuffer=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,atmosBuffer);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
  atmosLoc={q:g.getAttribLocation(a,"q"),hue:g.getUniformLocation(a,"hue"),sec:g.getUniformLocation(a,"sec"),pulse:g.getUniformLocation(a,"pulse"),phase:g.getUniformLocation(a,"phase")};
  }catch{atmos=null;}
 }
 function paintAtmos(g,t){
  if(!atmos||scene!=="battle"||!enemy||document.body.classList.contains("spectacle-active"))return;
  if(!arenaRect||t-arenaSample>350){arenaRect=document.getElementById("encounter")?.getBoundingClientRect();arenaSample=t;}
  if(!arenaRect||arenaRect.width<2||arenaRect.height<2)return;
  const r=arenaRect,x=Math.max(0,Math.round(r.left*dpr)),y=Math.max(0,Math.round((h-r.bottom)*dpr)),ww=Math.min(gpu.width-x,Math.round(r.width*dpr)),hh=Math.min(gpu.height-y,Math.round(r.height*dpr));
  if(ww<=0||hh<=0)return;
  g.viewport(x,y,ww,hh);g.useProgram(atmos);g.bindBuffer(g.ARRAY_BUFFER,atmosBuffer);g.enableVertexAttribArray(atmosLoc.q);g.vertexAttribPointer(atmosLoc.q,2,g.FLOAT,false,0,0);
  g.uniform3fv(atmosLoc.hue,hues[enemy]||hues.mimic);g.uniform1f(atmosLoc.sec,(t%240000)/1000);g.uniform1f(atmosLoc.pulse,pulse);g.uniform1f(atmosLoc.phase,phase);g.drawArrays(g.TRIANGLE_STRIP,0,4);
  g.viewport(0,0,gpu.width,gpu.height);
 }

 function compile(g,type,src){const shader=g.createShader(type);g.shaderSource(shader,src);g.compileShader(shader);if(!g.getShaderParameter(shader,g.COMPILE_STATUS)){g.deleteShader(shader);throw Error("shader");}return shader;}
 function initGPU(){
  if(gpuFailed)return false;if(gl&&program)return true;
  try{
   const g=gpu.getContext("webgl",{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:"high-performance"});if(!g)throw Error("WebGL unavailable");
   const vertex=compile(g,g.VERTEX_SHADER,"attribute vec2 p;attribute vec4 c;attribute float z;uniform vec2 res;varying vec4 color;void main(){gl_Position=vec4(p.x/res.x*2.0-1.0,1.0-p.y/res.y*2.0,0.0,1.0);gl_PointSize=z;color=c;}");
   const fragment=compile(g,g.FRAGMENT_SHADER,"precision mediump float;varying vec4 color;void main(){float d=length(gl_PointCoord-vec2(0.5));float halo=pow(max(0.0,1.0-d*2.0),2.3);float core=1.0-smoothstep(0.0,0.16,d);gl_FragColor=vec4(color.rgb*(0.65+0.35*core),color.a*halo);}");
   const p=g.createProgram();g.attachShader(p,vertex);g.attachShader(p,fragment);g.linkProgram(p);g.deleteShader(vertex);g.deleteShader(fragment);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error("program");
   gl=g;program=p;buffer=g.createBuffer();attrs={p:g.getAttribLocation(p,"p"),c:g.getAttribLocation(p,"c"),z:g.getAttribLocation(p,"z")};uniforms={res:g.getUniformLocation(p,"res")};
   g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE);g.disable(g.DEPTH_TEST);makeAtmos(g);return true;
  }catch{gpuFailed=true;return false;}
 }
 gpu.addEventListener("webglcontextlost",e=>{e.preventDefault();gpuFailed=true;gl=null;program=null;atmos=null;configure();});
 function target(){
  if(mq.matches||requested==="lite")return"lite";
  if(requested==="standard")return"standard";
  if(requested==="ultra")return scene==="title"?"ultra":initGPU()?"ultra":"standard";
  if(down>=2)return"lite";if(down===1)return"standard";
  const tier=autoEffects({width:innerWidth,coarse:matchMedia("(pointer: coarse)").matches,cores:navigator.hardwareConcurrency||0,memory:navigator.deviceMemory||0,saveData:navigator.connection?.saveData===true,down});
  return tier==="ultra"?(scene==="title"?"standard":initGPU()?"ultra":"standard"):tier;
 }
 function clear(){if(ctx)ctx.clearRect(0,0,w,h);if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);}}
 function painting(){return scene!=="title"&&!document.hidden&&!modalOpen;}
 function release(){if(canvas.width!==1||canvas.height!==1){canvas.width=1;canvas.height=1;}if(gpu.width!==1||gpu.height!==1){gpu.width=1;gpu.height=1;if(gl)gl.viewport(0,0,1,1);}}
 function size(){arenaRect=null;w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,actual==="ultra"?1.5:1,Math.sqrt(2200000/Math.max(1,w*h)));
  if(!painting()||actual==="lite"){release();return;}
  if(actual==="ultra"&&gl){gpu.width=Math.round(w*dpr);gpu.height=Math.round(h*dpr);gl.viewport(0,0,gpu.width,gpu.height);}
  else if(actual==="standard"){ctx=ctx||canvas.getContext("2d",{alpha:true});canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx?.setTransform(dpr,0,0,dpr,0,0);}
 }
 function configure(){
  modalOpen=!!document.querySelector("dialog[open]");const old=actual;actual=target();if(actual==="standard"&&!ctx){ctx=canvas.getContext("2d",{alpha:true});if(!ctx)actual="lite";}
  canvas.hidden=actual!=="standard";gpu.hidden=actual!=="ultra";
  document.body.dataset.renderer=actual;onChange?.(actual==="ultra"?"WebGL":actual==="standard"?"Canvas":"Lite");
  if(old!==actual){clear();particles=[];release();size();}
  if(actual==="lite"||!painting()){cancelAnimationFrame(raf);raf=0;particles=[];clear();release();return;}
  if(!raf){size();last=0;raf=requestAnimationFrame(frame);}
 }
 function addAmbient(){const c=act===0?[.92,.66,.29]:act===1?[.36,.80,.9]:[1,.34,.2];particles.push({x:Math.random()*w,y:h+14,vx:(Math.random()-.5)*.38,vy:-.3-Math.random()*.65,life:180+Math.random()*180,max:360,r:1+Math.random()*2,color:c});}
 function paintGPU(t){const g=gl;if(!g||!program)return;g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);paintAtmos(g,t);g.useProgram(program);g.bindBuffer(g.ARRAY_BUFFER,buffer);let n=0;for(const p of particles){if(n+7>data.length)break;data[n++]=p.x*dpr;data[n++]=p.y*dpr;data[n++]=p.color[0];data[n++]=p.color[1];data[n++]=p.color[2];data[n++]=Math.max(0,Math.min(1,p.life/p.max));data[n++]=Math.max(3,p.r*7*dpr);}
  g.bufferData(g.ARRAY_BUFFER,data.subarray(0,n),g.DYNAMIC_DRAW);g.enableVertexAttribArray(attrs.p);g.vertexAttribPointer(attrs.p,2,g.FLOAT,false,28,0);g.enableVertexAttribArray(attrs.c);g.vertexAttribPointer(attrs.c,4,g.FLOAT,false,28,8);g.enableVertexAttribArray(attrs.z);g.vertexAttribPointer(attrs.z,1,g.FLOAT,false,28,24);g.uniform2f(uniforms.res,gpu.width,gpu.height);g.drawArrays(g.POINTS,0,n/7);
 }
 function paint2D(){if(!ctx)return;ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation="lighter";for(const p of particles){ctx.globalAlpha=Math.max(0,Math.min(.85,p.life/p.max));ctx.fillStyle="rgb("+p.color.map(x=>Math.round(x*255)).join(",")+")";if(Math.abs(p.vx)+Math.abs(p.vy)>3){ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=Math.max(1,p.r*.8);ctx.beginPath();ctx.moveTo(p.x-p.vx*2.1,p.y-p.vy*2.1);ctx.lineTo(p.x,p.y);ctx.stroke();}ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";}
 function frame(t){raf=0;if(!painting()||actual==="lite")return;const dt=last?Math.min(t-last,100):16;last=t;avg=avg*.97+dt*.03;frames++;pulse*=Math.pow(.88,dt/16);
  if(requested==="auto"&&frames>60&&((actual==="ultra"&&avg>24)||(actual==="standard"&&avg>32))){down=actual==="ultra"?1:2;frames=0;avg=16;configure();return;}
  const isBattle=scene==="battle",limit=actual==="ultra"?(isBattle?150:75):(isBattle?35:20);if(particles.length<limit&&Math.random()<.75)addAmbient();
  for(const p of particles){p.x+=p.vx*dt/16;p.y+=p.vy*dt/16;p.life-=dt/16;p.vx*=.998;p.vy*=.998;}particles=particles.filter(p=>p.life>0&&p.y>-60);
  if(actual==="ultra")paintGPU(t);else paint2D();raf=requestAnimationFrame(frame);
 }
 function burst(x,y,color=[.92,.66,.29],scale=1){if(actual==="lite"||document.hidden)return;pulse=Math.min(1,pulse+.4*scale);const n=Math.round((actual==="ultra"?135:42)*scale);for(let j=0;j<n;j++){const angle=Math.random()*Math.PI*2,speed=.6+Math.random()*6*scale,life=22+Math.random()*40;particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life,max:62,r:1+Math.random()*2.8*scale,color});}particles=particles.slice(-384);}
 addEventListener("resize",()=>{configure();size();},{passive:true});document.addEventListener("visibilitychange",configure);
 if(mq.addEventListener)mq.addEventListener("change",configure);else mq.addListener?.(configure);
 // Do not render the underlying battlefield while a native modal covers it.
 if(typeof MutationObserver!=="undefined"){const observer=new MutationObserver(configure);for(const dialog of document.querySelectorAll("dialog"))observer.observe(dialog,{attributes:true,attributeFilter:["open"]});}
 return {setLevel(q){requested=["auto","ultra","standard","lite"].includes(q)?q:"auto";down=0;avg=16;frames=0;configure();},setScene(s,a){const changed=s!==scene;scene=s;act=a;if(changed)configure();},setBattle(id,p){if(enemy!==id)arenaRect=null;enemy=id;phase=p||0;},actual:()=>actual,burst};
}
