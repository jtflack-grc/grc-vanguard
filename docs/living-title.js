// Living title artwork. All coordinates refer to the original 1672 × 941 painting.
// Local, texture-preserving effects: the base painting is never replaced or regenerated.
// No external I/O, no persistent state, no requests or animation when Lite is selected.
const W=1672,H=941,TAU=Math.PI*2;
const BANNERS=Object.freeze([[1162,193,91,269],[1298,162,81,262],[1423,158,95,300]]);
const FALLS=Object.freeze([
 {box:[540,638,35,93],shape:[[544,643],[564,643],[574,729],[543,729]],speed:100},
 {box:[978,576,63,170],shape:[[1015,578],[1040,576],[1021,624],[1010,670],[1000,714],[978,746],[979,712],[991,655],[998,602]],speed:155},
 {box:[1246,651,96,111],shape:[[1254,654],[1341,652],[1321,696],[1309,735],[1285,758],[1246,755],[1255,706]],speed:150}
]);
const TORCHES=[[101,606],[1574,626]];
const lerp=(a,b,p)=>a+(b-a)*p,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const hash=(x,y)=>{const q=Math.sin(x*127.1+y*311.7)*43758.5453;return q-Math.floor(q);};
function noise(x,y){let X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y;a=a*a*(3-2*a);b=b*b*(3-2*b);return lerp(lerp(hash(X,Y),hash(X+1,Y),a),lerp(hash(X,Y+1),hash(X+1,Y+1),a),b);}
function textureCloud(doc,detail=1){
 const c=doc.createElement("canvas");c.width=Math.round(384*detail);c.height=Math.round(135*detail);const g=c.getContext("2d"),im=g.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const nx=x/c.width,ny=y/c.height,edge=Math.sin(Math.PI*nx)**1.3*Math.sin(Math.PI*ny)**1.7;
   const n=noise(nx*7,ny*3)*.54+noise(nx*17+30,ny*8)*.27+noise(nx*36,ny*17+60)*.13+noise(nx*80,ny*35)*.06;
   const a=clamp((n-.23)*1.9,0,1)*edge,i=(y*c.width+x)*4;
   im.data[i]=23+n*39;im.data[i+1]=29+n*35;im.data[i+2]=30+n*31;im.data[i+3]=Math.round(a*225);
 }g.putImageData(im,0,0);return c;
}
// Distinct wispy cloud silhouettes, baked once. The dense centers partially
// occult the eclipse while the warm, feathered fringes preserve its painted glow.
function textureEclipseCloud(doc,seed,detail=1){
 const c=doc.createElement("canvas");c.width=Math.round(512*detail);c.height=Math.round(128*detail);
 const g=c.getContext("2d"),im=g.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const u=x/(c.width-1),v=y/(c.height-1),edge=Math.sin(Math.PI*u)**.65;
   const center=.49+.25*(noise(u*5+seed,seed+4)-.5)+.095*Math.sin(u*12+seed);
   const thickness=.12+.29*noise(u*8+seed,seed+21);
   const n=.49*noise(u*9+seed,v*5)+.29*noise(u*22+seed,v*11)+.15*noise(u*49,v*23+seed)+.07*noise(u*96+seed,v*48);
   const base=clamp(1-Math.abs(v-center)/thickness,0,1);
   const a=clamp((base*(.60+n*.95)-.07)*1.65,0,1)*edge;
   const fringe=(1-base)*n,i=(y*c.width+x)*4;
   im.data[i]=26+n*31+fringe*27;im.data[i+1]=24+n*21+fringe*9;im.data[i+2]=25+n*19;
   im.data[i+3]=Math.round(a*247);
 }g.putImageData(im,0,0);return c;
}
export function createLivingTitle({document:doc=document,window:win=window,quality=()=>doc.body.dataset.renderer}={}){
 let canvas=null,ctx=null,art=null,cloud=null,eclipseClouds=null,raf=0,observer=null,resize=null,visible=true,last=0,slow=0,clock=0,start=0,textureDetail=0,prepare=0;
 const motion=win.matchMedia("(prefers-reduced-motion: reduce)");
 function eligible(){return canvas?.isConnected&&visible&&!doc.hidden&&!motion.matches&&quality()!=="lite"&&doc.body.dataset.quality!=="lite"&&!doc.body.classList.contains("spectacle-active")&&!doc.querySelector("dialog[open]");}
 function active(){return eligible()&&ctx&&art?.complete&&art.naturalWidth&&cloud&&eclipseClouds;}
 function suspend(){if(raf)win.cancelAnimationFrame(raf);if(prepare)win.cancelAnimationFrame(prepare);raf=prepare=0;last=0;}
 function request(){if(!raf&&active())raf=win.requestAnimationFrame(tick);}
 function sync(){
  if(!eligible()){suspend();if(canvas&&(motion.matches||quality()==="lite"||doc.body.dataset.quality==="lite")){canvas.removeAttribute("data-live");canvas.width=1;canvas.height=1;cloud=eclipseClouds=null;textureDetail=0;}return;}
  if(!ctx){ctx=canvas.getContext("2d",{alpha:false,desynchronized:true});if(!ctx)return;}
  if(!art){art=new Image();art.decoding="async";art.onload=sync;art.src="assets/title-citadel.webp";}
  // Yield the first title paint and do not generate any textures in Lite.
  const detail=quality()==="ultra"?1:.5;
  if((!cloud||textureDetail!==detail)&&!prepare){prepare=win.requestAnimationFrame(()=>{prepare=win.requestAnimationFrame(()=>{prepare=0;if(!eligible())return;cloud=textureCloud(doc,detail);eclipseClouds=[textureEclipseCloud(doc,7,detail),textureEclipseCloud(doc,29,detail)];textureDetail=detail;request();});});}
  request();
 }
 function detach(){suspend();observer?.disconnect();resize?.disconnect();observer=resize=null;if(canvas)canvas.removeAttribute("data-live");canvas=null;ctx=null;visible=true;}
 function mount(next){if(next===canvas){sync();return;}detach();if(!next)return;
   canvas=next;
   if(win.IntersectionObserver){observer=new win.IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;sync();},{threshold:.01});observer.observe(canvas);}
   if(win.ResizeObserver){resize=new win.ResizeObserver(()=>{last=0;sync();});resize.observe(canvas);}
   sync();
 }
 function beginPath(poly){ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
 function drawBanner(box,t,index,ultra){
   const [x,y,w,h]=box,step=ultra?3:5;
   // Preserve the original surface and emblem: adjacent rows of its painted texture
   // deform by a few pixels in a traveling wave, anchored firmly at the top.
   ctx.save();ctx.beginPath();ctx.rect(x-4,y,w+8,h);ctx.clip();
   for(let yy=0;yy<h;yy+=step){const q=yy/h,dx=(Math.sin(q*9-t*1.55+index*1.9)+.35*Math.sin(q*18-t*2.2))*q*(3.8+index*.55),hh=Math.min(step+1,h-yy);
     ctx.globalAlpha=.80;ctx.drawImage(art,x-5,y+yy,w+10,hh,x-5+dx,y+yy,w+10,hh);
     ctx.globalAlpha=.055*Math.abs(Math.sin(q*9-t*1.55+index*1.9))*q;ctx.fillStyle=dx>0?"#ffe0a0":"#080e0e";ctx.fillRect(x,y+yy,w,hh);
   }ctx.restore();
 }
 function drawFall(f,t,index,ultra){
   const [x,y,w,h]=f.box;ctx.save();beginPath(f.shape);ctx.clip();
   const drift=(t*f.speed)%h;ctx.globalAlpha=.40;
   // A moving texture, clipped precisely to the painted stream; the stationary
   // underpainting prevents seams, then short faint highlights follow gravity.
   ctx.drawImage(art,x,y,w,h,x,y+drift,w,h);
   ctx.drawImage(art,x,y,w,h,x,y+drift-h,w,h);
   const count=ultra?40:22;
   for(let i=0;i<count;i++){
     const v=hash(i,index+11),q=((t*(.7+v*.7)+hash(i,8))*h)%h,px=x+hash(i,index+30)*w+Math.sin(q/h*1.7)*3,py=y+q;
     const g=ctx.createLinearGradient(px,py-15,px-4,py+23);
     g.addColorStop(0,"transparent");g.addColorStop(.35,"rgba(224,242,222,.26)");g.addColorStop(1,"transparent");
     ctx.globalAlpha=.40+.45*v;ctx.strokeStyle=g;ctx.lineWidth=.65+v*1.2;ctx.beginPath();ctx.moveTo(px,py-12);ctx.quadraticCurveTo(px-2,py+6,px-4,py+23);ctx.stroke();
   }ctx.restore();
 }
 function glow(x,y,r,inner,outer,opacity){ctx.save();ctx.globalAlpha=opacity;let g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();}
 function drawTorch(t,x,y,i,ultra){
   let flick=.54+.25*Math.sin(t*11+i*2)+.20*Math.sin(t*17.3+i);
   ctx.save();ctx.globalCompositeOperation="screen";
   glow(x,y-3,67,"#e6a24c","transparent",.10+.12*flick);
   glow(x,y-14,18,"#ffda8b","transparent",.32+.13*flick);
   for(let n=0;n<(ultra?43:22);n++){
     const q=(t*(.22+hash(n,i+121)*.33)+hash(n,90))%1,a=(1-q)*(.5+hash(n,92)*.5),xx=x+(hash(n,88)-.5)*(21+q*77)+Math.sin(q*8+n)*q*10,yy=y-8-q*(100+hash(n,31)*70),r=.6+hash(n,88)*1.7;
     ctx.globalAlpha=a*.73;ctx.fillStyle=n%4===0?"#fff3ca":"#e7a14d";ctx.fillRect(xx,yy,r,r*1.45);
   }ctx.restore();
 }
 function tick(now){
   raf=0;if(!active())return;
   const q=quality(),ultra=q==="ultra"&&slow<120,interval=ultra?1000/40:1000/26;
   if(last&&now-last<interval-1){request();return;}
   if(last){const elapsed=Math.min(100,now-last);clock+=elapsed/1000;if(elapsed>55)slow=Math.min(180,slow+2);else slow=Math.max(0,slow-.5);}else if(!start)start=now;
   last=now;
   const b=canvas.getBoundingClientRect();if(!b.width||!b.height){request();return;}
   const cap=ultra?1664:Math.min(1100,b.width<=800?640:1100),scale=Math.min(ultra?1.45:1,cap/b.width,(ultra?940:720)/b.height),cw=Math.max(1,Math.round(b.width*scale)),ch=Math.max(1,Math.round(b.height*scale));
   if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
   const cover=Math.max(cw/W,ch/H),mobile=b.width/b.height<1.08,pan=.5+.17*(mobile?1:0),z=cover*(1.005+.006*Math.sin(clock*.095)),ox=(cw-W*z)*pan,oy=(ch-H*z)*.5;
   ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#080d0b";ctx.fillRect(0,0,cw,ch);ctx.setTransform(z,0,0,z,ox,oy);ctx.drawImage(art,0,0,W,H);
   // Cloud banks stay behind the silhouette of the castle: clip to the irregular sky line.
   ctx.save();beginPath([[0,0],[1170,0],[1116,137],[1080,186],[1062,262],[1013,300],[970,368],[927,379],[877,447],[800,472],[0,472]]);ctx.clip();
   for(let i=0;i<4;i++){const period=1800,dx=((clock*(15+i*4.2)+i*440+690)%period+period)%period;ctx.globalAlpha=.63-i*.075;ctx.drawImage(cloud,dx-610,12+i*40,710,200-i*11);ctx.drawImage(cloud,dx-610-period,12+i*40,710,200-i*11);}
   glow(1032,90,115,"rgba(170,56,25,.12)","transparent",.50+.15*Math.sin(clock*.65));
   // Two independently moving banks cross the actual moon, not merely the sky.
   // Start with one already approaching the eclipse so the movement is visible
   // immediately. The irregular sky clip still keeps them behind the towers.
   for(let i=0;i<2;i++){
     const period=1130,p=(clock*(i?21:31)+(i?90:305))%period;
     const x=450+p,y=(i?81:35)+5*Math.sin(clock*.19+i);
     const fade=Math.min(1,p/95,(period-p)/140);
     ctx.globalAlpha=(i?.73:.94)*fade;
     ctx.drawImage(eclipseClouds[i],x,y,i?500:485,i?92:102);
   }ctx.restore();
   BANNERS.forEach((b,i)=>drawBanner(b,clock,i,ultra));FALLS.forEach((f,i)=>drawFall(f,clock,i,ultra));
   // Soft drifting low mist, confined below the castle's architecture.
   ctx.save();beginPath([[0,542],[318,535],[530,602],[680,600],[840,515],[968,531],[1100,584],[1300,651],[1490,604],[1672,635],[1672,784],[0,784]]);ctx.clip();
   ctx.globalAlpha=.23;
   for(let i=0;i<(ultra?4:2);i++){const x=((clock*(8+2*i)+i*610)%2200)-550;ctx.drawImage(cloud,x,623-i*16,775,154);}
   ctx.restore();TORCHES.forEach(([x,y],i)=>drawTorch(clock,x,y,i,ultra));
   canvas.dataset.live="true";request();
 }
 doc.addEventListener("visibilitychange",sync);if(motion.addEventListener)motion.addEventListener("change",sync);else motion.addListener?.(sync);
 // Cinematics temporarily covers the title; restart only when it closes.
 const stateObserver=new MutationObserver(sync);stateObserver.observe(doc.body,{attributes:true,attributeFilter:["data-renderer","data-quality","class"]});for(const dialog of doc.querySelectorAll("dialog"))stateObserver.observe(dialog,{attributes:true,attributeFilter:["open"]});
 return {mount,sync,detach};
}
