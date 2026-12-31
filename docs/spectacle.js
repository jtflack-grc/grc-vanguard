import {REGIONAL_CAST} from "./regional-voices.js";
import {WORLD_ENEMIES} from "./world.js";
// Original cinematic presentation. It owns only transient pixels/audio; never changes a campaign.
// Web Animation/CSS and a capped Canvas 2D stage work in both GPU and non-GPU browsers.
const CLASSIC_CAST=Object.freeze({
 mimic:{line:"The attestations are perfect. Don't look behind the paper!",seconds:4.8,color:"#d5b278",motif:"paper",act:0},
 banshee:{line:"You outsourced the service, not the risk!",seconds:5.76,color:"#80cfd1",motif:"chains",act:0},
 automaton:{line:"End of support? I have no such concept.",seconds:4.1,color:"#fd9a4b",motif:"forge",act:0,frames:4},
 djinn:{line:"Every control is green. Why insist on asking questions?",seconds:5.4,color:"#95f2a1",motif:"glass",act:1},
 wraith:{line:"Temporary waiver? I've been here for centuries!",seconds:5.1,color:"#b08bff",motif:"chains",act:1},
 override:{line:"I have accepted the risk. Close the finding!",seconds:5.2,color:"#e8a94c",motif:"decree",act:1,frames:4},
 outage:{line:"It's Friday evening. What could possibly go wrong?",seconds:6.67,color:"#ff9248",motif:"fire",act:2},
 singularity:{line:"I am every exception you ever approved. Your debt is due.",seconds:6,color:"#ff5d69",motif:"eclipse",act:2,frames:4}
});
export const CAST=Object.freeze({...CLASSIC_CAST,...REGIONAL_CAST});
// Pre-rendered, silent H.264 video. Dialogue and the result remain scene-owned.
export const FILMS=Object.freeze(Object.fromEntries([...Object.keys(CLASSIC_CAST),"cat","receipts","design","disorder"].map(id=>[id,"assets/cinematics/"+id+".mp4"])));
export function attackOutcome(spec){
 if(spec.intent.negated||spec.cancelled)return "ATTACK CANCELED";
 const parts=[spec.damage>0?"−"+spec.damage+" STABILITY":spec.blocked>0?"GUARDED":spec.prevented?"SPECIAL COUNTERED":"NO STABILITY LOST"];
 if(spec.blocked>0)parts.push(spec.blocked+" BLOCKED");
 if(spec.prevented&&parts[0]!=="SPECIAL COUNTERED")parts.push("SPECIAL COUNTERED");
 return parts.join(" · ");
}
export function attackHold(spec){return spec.kind==="attack"?(spec.boss?(spec.variant?.grand?1250:950):650):0;}
export function filmRate(duration,seconds){return Number.isFinite(duration)&&duration>0&&Number.isFinite(seconds)&&seconds>0?Math.min(2,Math.max(.55,duration/seconds)):1;}
export const RECEIPT_LINE="You are entitled to your opinion. You are not entitled to your own evidence.";
export const SPRITES=Object.freeze(["cat-0","cat-1","cat-2","cat-3","cat-4","cat-5","cat-6","cat-7","tome","auditor","logs","receipts",...Object.keys(CLASSIC_CAST),...["automaton","override","singularity"].flatMap(id=>Array.from({length:4},(_,i)=>id+"-"+i))]);
const spriteSet=new Set(SPRITES);
// Canonical portraits for antagonists whose older sprite interpretations do not match.
export const CANONICAL_ART=Object.freeze({mimic:"assets/adversary-mimic.webp",banshee:"assets/adversary-banshee.webp",automaton:"assets/adversary-automaton.webp",djinn:"assets/adversary-djinn.webp",wraith:"assets/adversary-malboro.webp",outage:"assets/adversary-outage.webp",override:"assets/adversary-override.webp",singularity:"assets/adversary-singularity.webp",design:"assets/rpg-115.webp",disorder:"assets/rpg-116.webp",unaccountable:"assets/world-enemy-unaccountable.webp",...Object.fromEntries(Object.entries(WORLD_ENEMIES).map(([id,e])=>[id,"assets/"+e.art]))});
const lerp=(a,b,p)=>a+(b-a)*p,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{const p=clamp(x);return p*p*(3-2*p);},tau=Math.PI*2;
const rand=(i,s=0)=>{const n=Math.sin(i*127.1+s*311.7)*43758.5453;return n-Math.floor(n);};
export function createSpectacle(dialog,audio,motion){
 const ctx=dialog.querySelector("canvas").getContext("2d"),canvas=dialog.querySelector("canvas"),title=dialog.querySelector(".spectacle-title"),kicker=dialog.querySelector(".spectacle-kicker"),subtitle=dialog.querySelector(".spectacle-subtitle"),status=dialog.querySelector(".spectacle-status"),skip=dialog.querySelector(".spectacle-skip");
 const film=dialog.querySelector("video"),cache=new Map();let finishCurrent=null,filmId=null;
 function cached(key){const value=cache.get(key);if(value){cache.delete(key);cache.set(key,value);}return value;}
 function remember(key,value){cache.set(key,value);const limit=document.body.dataset.renderer==="ultra"?28:18;while(cache.size>limit)cache.delete(cache.keys().next().value);return value;}
 function load(key){if(!spriteSet.has(key))return null;if(!cache.has(key)){const img=new Image();img.decoding="async";img.src="assets/sprites/"+key+".webp";remember(key,img);}return cached(key);}
 function portrait(id){
  if(!Object.hasOwn(CANONICAL_ART,id))return null;
  const key="canonical:"+id;
  if(!cache.has(key)){const img=new Image();img.decoding="async";img.src=CANONICAL_ART[id];remember(key,img);}
  const img=cached(key);return img.complete&&img.naturalWidth?img:null;
 }
 function feathered(id,img){
  const key="feather:"+id;if(cache.has(key))return cached(key);
  const c=document.createElement("canvas");const scale=Math.min(1,960/Math.max(img.naturalWidth,img.naturalHeight));c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const g=c.getContext("2d");if(!g)return img;g.drawImage(img,0,0,c.width,c.height);
  const x=g.createLinearGradient(0,0,c.width,0);x.addColorStop(0,"transparent");x.addColorStop(.055,"black");x.addColorStop(.945,"black");x.addColorStop(1,"transparent");
  g.globalCompositeOperation="destination-in";g.fillStyle=x;g.fillRect(0,0,c.width,c.height);
  const y=g.createLinearGradient(0,0,0,c.height);y.addColorStop(0,"transparent");y.addColorStop(.045,"black");y.addColorStop(.955,"black");y.addColorStop(1,"transparent");g.fillStyle=y;g.fillRect(0,0,c.width,c.height);return remember(key,c);
 }
 function ready(key){const img=load(key);return img?.complete&&img.naturalWidth?img:null;}
 function warm(id,prepareFilm=false){if(Object.hasOwn(CANONICAL_ART,id)){portrait(id);}else if(CAST[id]){load(id);if(CAST[id].frames)for(let i=0;i<4;i++)load(id+"-"+i);}
  if(prepareFilm&&film&&motion()&&Object.hasOwn(FILMS,id)&&(filmId!==id||film.error)){film.pause();filmId=id;film.preload="auto";film.src=FILMS[id];film.load();}
 }
 function warmLegends(id){const keys=id==="cat"?SPRITES.filter(x=>x.startsWith("cat-")):id==="receipts"?["tome","auditor","logs","receipts"]:[];for(const k of keys)load(k);}
 let w=1280,h=720;
 function size(){const b=canvas.getBoundingClientRect(),width=Math.max(320,b.width),height=Math.max(240,b.height);h=720;w=h*width/height;const max=document.body.dataset.renderer==="ultra"?1600:1250,scale=Math.min(1.5,max/width,1000/height),pw=Math.round(width*scale),ph=Math.round(height*scale);if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}ctx.setTransform(pw/w,0,0,ph/h,0,0);}
 function centered(img,x,y,width,height,angle=0,alpha=1,flip=false){if(!img)return;let scale=Math.min(width/img.naturalWidth,height/img.naturalHeight),iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;ctx.save();ctx.globalAlpha=clamp(alpha);ctx.translate(x,y);ctx.rotate(angle);if(flip)ctx.scale(-1,1);ctx.drawImage(img,-iw/2,-ih/2,iw,ih);ctx.restore();}
 function circle(x,y,r,color,alpha=1,width=2){if(r<=0)return;ctx.save();ctx.globalAlpha=clamp(alpha);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke();ctx.restore();}
 function halo(x,y,r,color,alpha=.24){const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r));g.addColorStop(0,color);g.addColorStop(.3,color);g.addColorStop(1,"transparent");ctx.save();ctx.globalAlpha=clamp(alpha);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();}
 function rune(x,y,r,angle,color,alpha=.65){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=clamp(alpha);ctx.strokeStyle=color;ctx.lineWidth=1.6;
  for(const radius of [r,r*.86]){ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.stroke();}
  ctx.beginPath();for(let j=0;j<=6;j++){let a=j*tau/3-Math.PI/2;ctx.lineTo(Math.cos(a)*r*.76,Math.sin(a)*r*.76);}ctx.stroke();
  for(let i=0;i<12;i++){let a=i*tau/12;ctx.save();ctx.rotate(a);ctx.strokeRect(-3,r*.9,6,6);ctx.restore();}ctx.restore();
 }
 function textAt(str,x,y,size,color,alpha=1,align="center"){ctx.save();ctx.globalAlpha=clamp(alpha);ctx.fillStyle=color;ctx.font="700 "+size+"px Lora, Georgia, serif";ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillText(str,x,y);ctx.restore();}
 function particles(x,y,color,p,count=42,spread=1){
  if(p<0||p>1)return;const n=document.body.dataset.renderer==="ultra"?count:Math.ceil(count*.52);
  for(let i=0;i<n;i++){const a=rand(i,3)*tau,dist=(30+rand(i,7)*360)*p*spread;const px=x+Math.cos(a)*dist,py=y+Math.sin(a)*dist+95*p*p;
   ctx.save();ctx.globalAlpha=(1-p)*(.36+rand(i,5)*.6);ctx.fillStyle=color;ctx.translate(px,py);ctx.rotate(a+p*4);const z=1+rand(i,6)*5;ctx.fillRect(-z,-z,z*(i%3===0?4:1),z);ctx.restore();}
 }
 function shake(x,y,p){const strength=Math.sin(Math.PI*clamp(p))*9;return {x:x+Math.sin(p*75)*strength,y:y+Math.cos(p*63)*strength*.54};}
 function beam(x,y,tx,ty,p,color,big=false){
  // An organic, tapered luminous discharge, never an outlined zigzag.
  const extent=ease(p*3),endX=lerp(x,tx,extent),endY=lerp(y,ty,extent),fade=clamp((1-p)*1.6),dx=endX-x,dy=endY-y,dist=Math.hypot(dx,dy);
  if(dist<2)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));ctx.globalCompositeOperation="lighter";
  const width=big?23:11,g=ctx.createLinearGradient(0,0,dist,0);g.addColorStop(0,"transparent");g.addColorStop(.13,color);g.addColorStop(.82,color);g.addColorStop(1,"#fff3db");
  for(const [size,alpha] of [[3.6,.08],[2,.16],[1,.42],[.33,.76]]){
   ctx.globalAlpha=fade*alpha;ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);
   ctx.quadraticCurveTo(dist*.28,-width*size,dist*.70,-width*size*.35);ctx.quadraticCurveTo(dist*.93,-width*size*.16,dist,0);ctx.quadraticCurveTo(dist*.35,width*size,0,0);ctx.fill();
  }
  ctx.globalAlpha=fade*.68;ctx.strokeStyle="#fff3db";ctx.lineWidth=big?2.4:1.6;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(dist*.63,width*.12*Math.sin(p*8),dist,0);ctx.stroke();
  ctx.restore();halo(endX,endY,big?78:45,color,fade*.65);
 }
 function detached(img,x,y,scale,p){
  if(!img)return;const rows=5,cols=5,iw=img.naturalWidth,ih=img.naturalHeight,drawW=scale,drawH=scale*ih/iw;
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const i=row*cols+col,ox=(col+.5)/cols*drawW-drawW/2,oy=(row+.5)/rows*drawH-drawH/2;ctx.save();ctx.globalAlpha=clamp(1-p*1.45);ctx.translate(x+ox+(rand(i,5)-.52)*430*p,y+oy+rand(i,8)*320*p*p);ctx.rotate((rand(i,2)-.5)*2.5*p);ctx.drawImage(img,Math.floor(col*iw/cols),Math.floor(row*ih/rows),Math.ceil(iw/cols),Math.ceil(ih/rows),-drawW/cols/2,-drawH/rows/2,drawW/cols+1,drawH/rows+1);ctx.restore();}
 }
 function bossImage(id,p){if(Object.hasOwn(CANONICAL_ART,id))return portrait(id);const prof=CAST[id];const n=p<.22?0:p<.50?1:p<.74?2:3;return prof?.frames?(ready(id+"-"+n)||ready(id)):ready(id);}
 function atmosphere(t,color){const n=document.body.dataset.renderer==="ultra"?44:22;ctx.save();for(let i=0;i<n;i++){let x=(rand(i,2)*w+Math.sin(t*.6+i)*31+w)%w,y=(rand(i,4)*h-t*(8+rand(i,8)*22)+h*3)%h;ctx.fillStyle=color;ctx.globalAlpha=.17+rand(i,9)*.30;ctx.beginPath();ctx.arc(x,y,1+rand(i,7)*1.8,0,tau);ctx.fill();}ctx.restore();}
 function motif(type,cx,cy,tx,ty,p,color,attack,negated=false){
   const travel=ease(p*1.5);
   if(negated){rune(tx,ty,98+45*p,p*2,"#a9f5c6",1-p*.4);circle(tx,ty,140*p,"#a9f5c6",1-p,4);return;}
   if(type==="chains"){
    // Linked metal loops visibly reach the target; no generic spell projectile.
    ctx.save();ctx.globalAlpha=1-p*.75;
    for(let chain=0;chain<3;chain++)for(let j=0;j<15;j++){const q=j/14*travel,x=lerp(cx,tx,q),y=lerp(cy,ty,q)+Math.sin(q*7+chain*2+p*6)*35+chain*14-14;ctx.save();ctx.translate(x,y);ctx.rotate(-.25+q+chain*.1);ctx.lineWidth=4;ctx.strokeStyle=color;ctx.strokeRect(-11,-5,22,10);ctx.restore();}
    ctx.restore();
   } else if(type==="paper"||type==="decree"||type==="glass"){
    const count=type==="decree"?12:26;for(let i=0;i<count;i++){let q=clamp(travel-(i%5)*.055),a=rand(i,8)*tau,d=(1-q)*110,px=lerp(cx,tx,q)+Math.cos(a)*d,py=lerp(cy,ty,q)+Math.sin(a)*d;ctx.save();ctx.globalAlpha=(1-p*.65)*(.5+rand(i,7)*.5);ctx.translate(px,py);ctx.rotate(a+p*3);ctx.fillStyle=type==="glass"?"#6de2a1":type==="decree"?"#ecbf72":"#e0c79b";ctx.fillRect(-12,-8,type==="decree"?37:25,type==="glass"?15:22);ctx.strokeStyle="#473822";ctx.lineWidth=1;for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(-8,-3+j*5);ctx.lineTo(8,-3+j*5);ctx.stroke();}ctx.restore();}
    if(type==="glass"&&p<.4){for(let j=0;j<5;j++){let x=cx+(j-2)*46;ctx.fillStyle="#276e46";ctx.fillRect(x-17,cy-80,34,28);textAt("✓",x,cy-65,18,"#cdffd8");}}
   } else if(type==="forge"){
    const q=shake(tx,ty,p);circle(q.x,q.y,40+p*220,color,1-p,6);for(let j=0;j<4;j++)beam(cx,cy,tx,ty+(j-1.5)*28,p,color,true);
    for(let i=0;i<8;i++){let a=i*tau/8;ctx.save();ctx.globalAlpha=1-p;ctx.strokeStyle=color;ctx.lineWidth=5;ctx.beginPath();ctx.arc(tx,ty,150*p,a,a+.4);ctx.stroke();ctx.restore();}
   } else if(type==="fire"){
    for(let j=0;j<5;j++)beam(cx,cy+(j-2)*26,tx+(j-2)*24,ty,p,color,true);
    for(let i=0;i<12;i++){let x=lerp(cx,tx,travel)+rand(i,7)*170-85,y=ty+30-rand(i,6)*150;halo(x,y,35+rand(i,9)*35,color,(1-p)*.2);}
   } else if(type==="eclipse"){
    rune(cx,cy,150+30*p,-p*2,color,1-p*.45);for(let j=0;j<7;j++)beam(cx+Math.cos(j)*100,cy+Math.sin(j)*80,tx,ty+(j-3)*19,p,color,true);circle(tx,ty,30+220*p,color,1-p,8);
   }
   particles(tx,ty,color,p,type==="eclipse"?80:52,1.25);halo(tx,ty,160+100*p,color,(1-p)*.30);
   if(attack==="lock"){for(let j=0;j<3;j++){const xx=tx+(j-1)*42;ctx.save();ctx.globalAlpha=(1-p*.63);ctx.strokeStyle=color;ctx.lineWidth=4;ctx.strokeRect(xx-14,ty+45,28,23);ctx.beginPath();ctx.arc(xx,ty+45,10,Math.PI,0);ctx.stroke();ctx.restore();}}
 }
 // Independent attack choreography. Bounded point counts and smooth envelopes keep
 // it usable on integrated graphics; no new textures, decoders or simulation state.
 function attackWeather(type,p,origin,target,color,grand=false){
  const ultra=document.body.dataset.renderer==="ultra",count=grand?(ultra?96:48):(ultra?34:18);
  const charge=ease(p/.37),release=ease((p-.42)/.38),fade=1-ease((p-.78)/.22),alpha=charge*fade;
  const {x:ox,y:oy}=origin,{x:tx,y:ty}=target,unit=Math.min(w,h);
  ctx.save();
  if(type==="storm"||type==="fire"){
   for(let i=0;i<count;i++){
    const q=(p*1.7+rand(i,9))%1,x=w*(.02+.80*rand(i,4))-q*unit*.16,y=-unit*.12+q*h*1.18;
    const tail=unit*(.05+.12*rand(i,2)),c=type==="fire"?(i%3===0?"#ffdc9a":color):color;
    luminousPath([[x+tail*.45,y-tail],[x,y]],c,type==="fire"?2.6:1.5,alpha*(.24+.63*rand(i,7)));
    if(type==="fire"&&i%3===0)halo(x,y,tail*.38,c,alpha*.17);
   }
  }else if(type==="vortex"||type==="abyss"||type==="annihilation"){
   const cx=lerp(ox,tx,release),cy=lerp(oy,ty,release),size=unit*(grand?.42:.26)*(1+.35*release);
   if(grand){halo(cx,cy,size*1.75,color,.25*alpha);ctx.fillStyle="#08030c";ctx.globalAlpha=alpha*.88;ctx.beginPath();ctx.arc(cx,cy,size*.32,0,tau);ctx.fill();}
   const arms=grand?8:4,pts=ultra?44:28;
   for(let j=0;j<arms;j++){
    const arr=[];for(let k=0;k<pts;k++){const q=k/(pts-1),a=j*tau/arms+q*4.4-p*7,r=size*(.10+q*.9);arr.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r*.77]);}
    luminousPath(arr,j%3===0?"#ffe3bb":color,grand?4.4:2.0,alpha*(.32+.45*release));
   }
   if(type==="annihilation")for(let i=0;i<6;i++){const a=i*tau/6+p;const q=clamp((p-.52-i*.025)/.31);if(q>0&&q<1)beam(cx+Math.cos(a)*size,cy+Math.sin(a)*size,tx,ty,q,color,true);}
  }else if(type==="judgment"||type==="decree"){
   const columns=grand?7:3;
   for(let j=0;j<columns;j++){
    const x=tx+(j-(columns-1)/2)*Math.min(unit*.14,w*.1),drop=ease((p-.35-j*.035)/.24);
    const y=lerp(-unit*.13,ty+unit*.10,drop);
    halo(x,y,unit*.13,color,.22*alpha);luminousPath([[x,-unit*.08],[x,y]],j%2?"#ffe4b3":color,grand?8:4,alpha*.72);
    if(drop>.90)circle(x,ty+unit*.10,unit*.13*release,color,alpha*.65,3);
   }
   for(let j=0;j<(grand?3:1);j++)rune(tx,ty,unit*(.09+j*.045+.09*release),p*(j%2?-2:2),color,alpha*.7);
  }else if(type==="fracture"||type==="shards"||type==="parchment"||type==="reckoning"){
   for(let i=0;i<count;i++){
    const a=rand(i,8)*tau,d=unit*(.12+.48*rand(i,3)),q=ease((p-.20-(i%5)*.035)/.65);
    const cx=lerp(ox+Math.cos(a)*d,tx+(rand(i,6)-.5)*unit*.48,q),cy=lerp(oy+Math.sin(a)*d*.7,ty+(rand(i,2)-.5)*unit*.40,q);
    const z=unit*(.009+.026*rand(i,7));ctx.save();ctx.translate(cx,cy);ctx.rotate(a+p*(i%2?3:-3));ctx.globalAlpha=alpha*(.28+.6*rand(i,9));ctx.fillStyle=i%4===0?"#ffe7b7":color;ctx.strokeStyle="#fff0d5";ctx.lineWidth=1.1;
    ctx.beginPath();ctx.moveTo(-z,-z*.5);ctx.lineTo(z*.9,-z);ctx.lineTo(z*.7,z);if(type==="parchment")ctx.lineTo(-z*.9,z);ctx.closePath();ctx.fill();ctx.stroke();
    if(type==="parchment"){ctx.beginPath();ctx.moveTo(-z*.6,-z*.2);ctx.lineTo(z*.4,-z*.2);ctx.moveTo(-z*.5,z*.15);ctx.lineTo(z*.35,z*.15);ctx.stroke();}ctx.restore();
   }
   if(type==="fracture"||type==="reckoning"){
    for(let i=0;i<(grand?10:5);i++){
     const a=i*tau/(grand?10:5)+.2,arr=[[tx,ty]];for(let j=1;j<9;j++){const r=unit*.07*j*release,angle=a+(rand(i*10+j,4)-.5)*.22;arr.push([tx+Math.cos(angle)*r,ty+Math.sin(angle)*r]);}
     luminousPath(arr,color,grand?3:1.8,alpha*.83);
    }
   }
  }else if(type==="chains"){
   for(let i=0;i<3;i++){const arr=[];for(let j=0;j<26;j++){const q=j/25*release;arr.push([lerp(ox,tx,q),lerp(oy,ty,q)+Math.sin(q*11-p*5+i*2)*unit*.071+(i-1)*15]);}luminousPath(arr,color,4,alpha*.7);
    for(let k=2;k<arr.length;k+=3){const [x,y]=arr[k];ctx.save();ctx.translate(x,y);ctx.rotate(p+i*.4);ctx.strokeStyle=color;ctx.globalAlpha=alpha*.8;ctx.lineWidth=4;ctx.strokeRect(-12,-5,24,10);ctx.restore();}}
  }else{
   for(let i=0;i<(grand?6:3);i++){const q=clamp((p-.35-i*.045)/.57);if(q>0&&q<1){circle(tx,ty,20+unit*q*.65,color,alpha*(1-q),grand?6:3);halo(tx,ty,unit*.28,color,.10*alpha);}}
   for(let i=0;i<(grand?7:3);i++)beam(ox,oy+(i-1)*15,tx,ty+(i-1)*22,clamp((p-.42)/.44),color,grand);
  }
  if(grand){
   const curtain=ctx.createLinearGradient(0,0,0,h);curtain.addColorStop(0,"#16060ccc");curtain.addColorStop(.5,"transparent");curtain.addColorStop(1,"#21070acc");ctx.globalAlpha=alpha*.6;ctx.fillStyle=curtain;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
   for(let i=0;i<5;i++){const q=ease((p-.57-i*.043)/.35);if(q>0&&q<1){circle(tx,ty,unit*(.08+q*.83),i%2?"#f7c89a":color,alpha*(1-q),6-3*q);}}
  }
  ctx.restore();
 }
 function attackFrame(spec,p){
  const base=CAST[spec.id]||{color:"#df9eeb",motif:"eclipse"},profile={...base,...spec.variant?.entry},color=profile.color,isBoss=spec.boss,grand=!!spec.variant?.grand;
  const cx=w*(w<780?.64:.69),cy=h*.48,tx=w*.18,ty=h*.64,scale=Math.min(w*.58,h*(isBoss?.78:.7));
  const hitAt=grand?.60:.47,strike=clamp((p-hitAt)/(1-hitAt-.06)),wind=ease(p/hitAt),impact=p>=hitAt;
  const a=impact?ease((p-hitAt)/.20):0,recoil=ease((p-.73)/.27),x=cx-w*.05*wind-w*.14*a+w*.18*recoil,y=cy+(Math.sin(p*8)*5)-12*wind+18*a-8*recoil;
  if(Object.hasOwn(CANONICAL_ART,spec.id)){
   // Regional portraits are vertical artwork. Preserve the face and full composition
   // instead of stretching a portrait across a 16:9 screen and cropping its head.
   const art=portrait(spec.id),right=w*(w<780?.59:.69),cy=h*.495;
   if(art){
    const fit=Math.max(w/art.naturalWidth,h/art.naturalHeight),iw=art.naturalWidth*fit,ih=art.naturalHeight*fit;
    ctx.save();ctx.globalAlpha=.25;ctx.drawImage(art,(w-iw)/2,(h-ih)*.16,iw,ih);ctx.restore();
    const shade=ctx.createLinearGradient(0,0,w,0);shade.addColorStop(0,"rgba(6,9,8,.92)");shade.addColorStop(.48,"rgba(6,9,8,.46)");shade.addColorStop(1,"rgba(6,9,8,.33)");ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
    const maxH=h*(.84+(grand?.075:.025)*wind),maxW=Math.min(w*(grand?.73:.62),h*(grand?.88:.75));
    halo(right,cy,Math.min(h*.65,w*.38),color,.17+.12*wind);
    const portraitLayer=feathered(spec.id,art),ratio=Math.min(maxW/art.naturalWidth,maxH/art.naturalHeight),pw=art.naturalWidth*ratio,ph=art.naturalHeight*ratio;
    ctx.drawImage(portraitLayer,right-w*.025*a-pw/2,cy-ph/2,pw,ph);
   }
   atmosphere(p*5,color);
   const ox=right-w*.08,oy=h*.50;
   if(spec.variant?.entry&&p>0)attackWeather(profile.motif,p,{x:ox,y:oy},{x:tx,y:ty},color,grand);
   if(impact){const q=ease(strike),r=40+strike*h*.70;
    circle(ox,oy,r,color,1-strike,4);
    halo(ox,oy,scale*.62,color,.4*(1-strike));
    // Preserve the distinctive portrait, but give each regional adversary a themed
    // energy discharge with a readable direction and an impact on the Council.
    if(!spec.variant?.entry&&(profile.motif==="forge"||profile.motif==="eclipse"||profile.motif==="fire")){
     for(let j=0;j<(isBoss?5:3);j++)beam(ox,oy+(j-1)*12,tx,ty+(j-1)*17,strike,color,isBoss);
    }else if(!spec.variant?.entry){beam(ox,oy,tx,ty,strike,color,isBoss);motif(profile.motif,ox,oy,tx,ty,strike,color,spec.intent.special,spec.intent.negated);}
    particles(tx,ty,color,strike,isBoss?85:46,1.25);
    if(q>.31)textAt(spec.cancelled?"ATTACK CANCELED":spec.damage===0?"GUARDED":"−"+(spec.damage??0)+" STABILITY",tx,ty-88,Math.min(24,w*.033),"#fff2d6",Math.min(1,(q-.31)*5));
   }
   return;
  }
  if(Object.hasOwn(CANONICAL_ART,spec.id)){
   const art=portrait(spec.id);
   if(art){
    const z=1.12+.12*wind-.08*recoil,fit=Math.max(w/art.naturalWidth,h/art.naturalHeight)*z;
    const iw=art.naturalWidth*fit,ih=art.naturalHeight*fit;
    const pan=spec.id==="override"?lerp(.22,.72,ease((p-.29)/.33)):.30;
    ctx.drawImage(art,(w-iw)/2,(h-ih)*pan,iw,ih);
    ctx.fillStyle="rgba(5,4,5,.16)";ctx.fillRect(0,0,w,h);
   }
   const ox=spec.id==="override"?w*.52:w*.55,oy=spec.id==="override"?h*.78:h*.30;
   atmosphere(p*7,color);halo(ox,oy,scale*.52,color,.15+wind*.30);
   if(impact){const r=40+strike*h*.95;circle(ox,oy,r,color,1-strike,5);halo(ox,oy,scale*.55,color,.4*(1-strike));particles(ox,oy,color,strike,60,1.5);}
   return;
  }
  atmosphere(p*7,color);halo(cx,cy,scale*.52,color,.13+wind*.22);
  if(profile.motif==="eclipse"){ctx.save();ctx.globalAlpha=.7;ctx.fillStyle="#090407";ctx.beginPath();ctx.arc(cx,cy-scale*.21,scale*.28,0,tau);ctx.fill();ctx.restore();circle(cx,cy-scale*.21,scale*.30,color,.85,5);}
  if(profile.motif==="forge"){for(let i=0;i<3;i++)rune(cx+(i-1)*scale*.18,cy+scale*.18,scale*.13,p*3*(i%2?1:-1),color,.49);}
  if(!impact)rune(cx,cy+scale*.28,scale*.30,wind*.8,color,.35+wind*.35);
  const targetHue=spec.guard>0?"#b4e6bf":"#d8be83";
  rune(tx,ty,Math.min(76,w*.10),p*.75,targetHue,impact?.65:.48);
  if(impact&&spec.guard>0){halo(tx,ty,88,targetHue,.20*(1-strike));circle(tx,ty,82+30*strike,targetHue,1-strike,4);}
  const actor=bossImage(spec.id,p);centered(actor,x,y,scale*(1+.15*a-.1*recoil),scale*(1+.15*a-.1*recoil),-.12*a+.1*recoil,1);
  if(impact)motif(profile.motif,x-scale*.22,y,tx,ty,strike,color,spec.intent.special,spec.intent.negated);
  if(impact&&strike>.2){const label=spec.intent.negated?"OBJECTION SUSTAINED":spec.cancelled?"ATTACK COUNTERED":spec.damage===0?"GUARDED":spec.damage!=null?"−"+spec.damage+" STABILITY":spec.intent.name.toUpperCase();textAt(label,tx,ty-85,Math.min(24,w*.033),spec.intent.negated?"#c2ffcd":"#fff2d6",Math.min(1,(strike-.2)*6));}
 }
 function catFrame(spec,p){
  const y=h*.65,scale=Math.min(230,w*.24),x=lerp(-scale*.62,w+scale*.62,p),enemyX=w*.69,enemyY=h*.48,enemyScale=Math.min(h*.73,w*.52),destroy=clamp((p-.66)/.29),actor=bossImage(spec.id,0);
  if(p<.66){centered(actor,enemyX,enemyY,enemyScale,enemyScale,0,.92);}
  else {detached(actor,enemyX,enemyY,enemyScale,destroy);particles(enemyX,enemyY,"#cfc6a0",destroy,90,1.7);circle(enemyX,enemyY,40+destroy*270,"#e4e3cd",.68*(1-destroy),3);}
  // The cat's feet are genuinely frame-animated, not a translating still.
  // A quiet, spreading trail of broken masonry follows the familiar.
  for(let i=0;i<19;i++){const fx=w*(.045+i*.05),age=clamp((x-fx)/Math.max(80,w*.16));if(age<=0)continue;ctx.save();ctx.globalAlpha=(1-age)*.66;ctx.strokeStyle="#c8f6c7";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(fx,y+scale*.30);ctx.lineTo(fx-12,y+scale*.36);ctx.lineTo(fx+8,y+scale*.42);ctx.lineTo(fx-25,y+scale*.48);ctx.stroke();ctx.restore();if(i%3===0)particles(fx,y+scale*.32,"#b8d7ae",age,12,.24);}
  const frame=Math.floor(p*64)%8;ctx.save();ctx.fillStyle="#0009";ctx.beginPath();ctx.ellipse(x,y+scale*.31,scale*.35,scale*.052,0,0,tau);ctx.fill();ctx.restore();
  centered(ready("cat-"+frame)||ready("cat-0"),x,y,scale,scale,0,1);
  if(p>.86)textAt("NO FURTHER QUESTIONS.",w*.5,h*.81,Math.min(26,w*.047),"#c4f6cc",ease((p-.86)*8));
 }
 function receiptsFrame(spec,p){
  const cx=w*.5,cy=h*.51,size=Math.min(188,w*.25),available=Math.min(10,Math.max(0,spec.verified||0)),merge=ease((p-.31)/.29);
  const keys=["tome","auditor","logs"],labels=["QUANTIFICATION","INDEPENDENT ASSURANCE","OPERATIONAL EVIDENCE"],colors=["#78e6ad","#f1d48e","#81c9ff"];
  const bookSize=Math.min(w*.70,h*.63),orbit=Math.min(w*.30,h*.24);
  atmosphere(p*8,"#e8bf75");
  if(p<.64){keys.forEach((k,i)=>{const angle=-Math.PI/2+i*tau/3+p*.32,x=cx+Math.cos(angle)*orbit*(1-merge),y=cy+Math.sin(angle)*orbit*.78*(1-merge);
   halo(x,y,size*.66,colors[i],.23*(1-merge));rune(x,y,size*.45,p*1.7,colors[i],.55*(1-merge));centered(ready(k),x,y,size,size,Math.sin(p*4+i)*.055,(1-merge*.97)*ease(p*8));
   if(p<.32)textAt(labels[i],x,y+size*.54,Math.min(15,w*.022),colors[i],ease(p*7));
  });}
  if(p>.44){const q=ease((p-.44)/.18),burst=clamp((p-.52)/.43);halo(cx,cy,bookSize*.65,"#f5d56d",.29*q);rune(cx,cy,bookSize*.42,p*2.6,"#f4d79c",q*.8);centered(ready("receipts"),cx,cy,bookSize*(.76+.24*q),bookSize,0,q);
   if(p>.56){for(let i=0;i<available;i++){const a=i/Math.max(1,available)*tau-p*2.2,x=cx+Math.cos(a)*bookSize*.45,y=cy+Math.sin(a)*bookSize*.31;circle(x,y,20,"#e8dc9b",.85,2);textAt("✓",x,y,22,"#d7ffe0");}particles(cx,cy,"#f9dd91",burst,100,1.4);}
   if(p>.71){const a=ease((p-.71)/.17);textAt("VERDICT: "+spec.damage+" PIERCING DAMAGE",cx,h*.75,Math.min(26,w*.044),"#ffebad",a);textAt(available+" VERIFIED CONTROLS • ARMOR REVOKED",cx,h*.79,Math.min(15,w*.024),"#d8f1ce",a);}
  }
 }
 // Singular forces use an independent, bounded particle and geometry renderer. They never
 // alter rules or game state. All energy envelopes are smooth; no strobing or full-white flashes.
 const pulse=(p,at,width)=>Math.exp(-Math.pow((p-at)/width,2));
 function luminousPath(points,color,width=2,alpha=.8,closed=false){
  if(points.length<2)return;ctx.save();ctx.lineJoin="round";ctx.lineCap="round";ctx.strokeStyle=color;
  ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let j=1;j<points.length;j++)ctx.lineTo(points[j][0],points[j][1]);if(closed)ctx.closePath();
  ctx.globalAlpha=clamp(alpha*.17);ctx.lineWidth=width*6;ctx.stroke();ctx.globalAlpha=clamp(alpha*.46);ctx.lineWidth=width*2.7;ctx.stroke();ctx.globalAlpha=clamp(alpha);ctx.lineWidth=width;ctx.stroke();ctx.restore();
 }
 function star(x,y,r,color,alpha){ctx.save();ctx.translate(x,y);ctx.globalAlpha=clamp(alpha);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,-r*2.1);ctx.lineTo(r*.28,-r*.32);ctx.lineTo(r,0);ctx.lineTo(r*.28,r*.32);ctx.lineTo(0,r*2.1);ctx.lineTo(-r*.28,r*.32);ctx.lineTo(-r,0);ctx.lineTo(-r*.28,-r*.32);ctx.closePath();ctx.fill();ctx.restore();}
 function twinFrame(spec,p,overlay=false){
  const design=spec.id==="design",img=portrait(spec.id),cx=w*.5,cy=h*.48,unit=h*.46,ultra=document.body.dataset.renderer==="ultra";
  const awaken=ease(p/.21),invoke=ease((p-.21)/.30),release=ease((p-.54)/.24),settle=ease((p-.82)/.18),strength=(.35+.65*awaken)*(1-.55*settle);
  const color=design?"#ffd895":"#d08aff",gold="#ffe7b5",spectrum=["#67e8ff","#c47bff","#fa76c5","#ffca6a","#85ffd4"];
  if(!overlay){ctx.fillStyle="#05030a";ctx.fillRect(0,0,w,h);}
  if(img&&!overlay){const z=(Math.max(w/img.naturalWidth,h/img.naturalHeight))*(1.035+p*.20),iw=img.naturalWidth*z,ih=img.naturalHeight*z;ctx.drawImage(img,(w-iw)/2,(h-ih)*.30,iw,ih);}
  // Soft vignetting separates the painted entity from the outer cosmic choreography.
  ctx.save();const vignette=ctx.createRadialGradient(cx,cy,unit*.43,cx,cy,Math.max(w,h)*.73);vignette.addColorStop(0,"transparent");vignette.addColorStop(.74,design?"#180d0760":"#16062775");vignette.addColorStop(1,"#05040bb0");ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);ctx.restore();
  ctx.save();ctx.globalCompositeOperation="screen";
  const corona=unit*(1.3+invoke*.48);halo(cx,cy,corona,color,.19*strength+.10*pulse(p,.59,.13));
  if(design){
   // The Origin assembles a celestial machine from symmetric geometry, then charges all three houses.
   const theta=p*.45;
   for(let i=0;i<12;i++){
    const a=i*tau/12+theta,r1=unit*.58,r2=unit*(1.55+invoke*.65),spread=.037+.028*invoke;
    const gx=cx+Math.cos(a)*r1,gy=cy+Math.sin(a)*r1;
    const grad=ctx.createLinearGradient(gx,gy,cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);grad.addColorStop(0,"#fff6d5aa");grad.addColorStop(.33,"#eac36d35");grad.addColorStop(1,"transparent");
    ctx.fillStyle=grad;ctx.globalAlpha=.32*strength;ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(cx+Math.cos(a-spread)*r2,cy+Math.sin(a-spread)*r2);ctx.lineTo(cx+Math.cos(a+spread)*r2,cy+Math.sin(a+spread)*r2);ctx.closePath();ctx.fill();
   }
   ctx.globalAlpha=1;
   for(let i=0;i<6;i++){const radius=unit*(.32+i*.205)*(.72+.28*awaken),angle=theta*(i%2?1:-1)+i*Math.PI/6;
    circle(cx,cy,radius,gold,.12+strength*.38,1.3+i*.24);
    const polygon=Array.from({length:i%2?6:12},(_,j)=>{const a=j*tau/(i%2?6:12)+angle;return [cx+Math.cos(a)*radius,cy+Math.sin(a)*radius]});
    luminousPath(polygon,gold,1.1+i*.14,(.16+.26*invoke)*strength,true);
    if(i%2===0)rune(cx,cy,radius,angle,gold,.35*strength);
   }
   const houseColors=["#81ed9f","#92cbff","#ffb7ad"];
   for(let j=0;j<3;j++){
    const a=-Math.PI/2+j*tau/3+p*.28,r=unit*(1.14+.20*invoke),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
    const active=ease((p-(.24+j*.09))/.19)*strength;
    halo(x,y,unit*.35,houseColors[j],.47*active);rune(x,y,unit*.20,-p*1.4,houseColors[j],active);star(x,y,unit*.055,houseColors[j],active);
    const flow=Array.from({length:15},(_,n)=>{const q=n/14;return [lerp(cx,x,q)+Math.sin(q*Math.PI)*Math.sin(p*10+j)*24,lerp(cy,y,q)]});
    luminousPath(flow,houseColors[j],2.8,active*.85);
   }
   // Formation: thousands of apparent motes represented by a capped set of glowing star trajectories.
   const n=ultra?260:140;
   for(let i=0;i<n;i++){const a=rand(i,41)*tau+theta*(.3+rand(i,42)),r=unit*(.2+rand(i,43)*1.6),travel=(1-invoke)*unit*.95,dist=r+travel,px=cx+Math.cos(a)*dist,py=cy+Math.sin(a)*dist;
    const f=(.22+.62*rand(i,44))*strength,sz=1.1+rand(i,45)*2.8;ctx.fillStyle=i%4===0?"#fff9e7":gold;ctx.globalAlpha=f;ctx.fillRect(px,py,sz,sz);
    if(i%9===0)star(px,py,sz*2,gold,f);
   }
   ctx.globalAlpha=1;
   if(p>.53)for(let j=0;j<3;j++){const q=ease((p-(.53+j*.073))/.34);if(q>0&&q<1){circle(cx,cy,unit*(.15+3.10*q),gold,(1-q)*.73,5+13*(1-q));circle(cx,cy,unit*(.12+3.10*q),houseColors[j],(1-q)*.5,2);}}
  }else{
   // Disorder tears a swirling, chromatic rift through the composition. Branching glass fractures
   // and space-warp trails travel outward rather than merely rotating the same gold sigil.
   const spin=-p*4.7,spread=unit*(.63+invoke*.43),ribbonCount=ultra?9:6;
   for(let arm=0;arm<ribbonCount;arm++){
    const hue=spectrum[arm%spectrum.length],points=[];
    for(let j=0;j<=45;j++){const q=j/45,a=arm*tau/ribbonCount+spin+q*5.3+Math.sin(p*9+q*12+arm)*.21,r=spread*(.16+q*2.15+release*.38);
     points.push([cx+Math.cos(a)*r*(1+.13*Math.sin(q*7+p*9)),cy+Math.sin(a)*r*.77]);}
    luminousPath(points,hue,2.6+3*invoke,.65*strength);
    if(arm%2===0)luminousPath(points.map(([x,y],j)=>[x+Math.sin(j*.45+p*12)*9,y+Math.cos(j*.3+p*8)*7]),"#fce7ff",.85,.54*strength);
   }
   // Multi-hued fluid arcs and chromatic lenses remain at the circumference of the face.
   for(let i=0;i<7;i++){const a=p*(i%2?3.6:-2.1)+i*.94,r=unit*(.64+i*.14)*(1+.045*Math.sin(p*8+i));ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.scale(1,.76);ctx.strokeStyle=spectrum[i%5];ctx.lineWidth=2.5+i*.45;ctx.globalAlpha=(.20+.17*invoke)*strength;ctx.beginPath();ctx.arc(0,0,r,.12,Math.PI*1.37);ctx.stroke();ctx.restore();}
   const fragments=ultra?75:42;
   if(p>.32)for(let j=0;j<fragments;j++){
    const a=rand(j,9)*tau+spin*.1,base=unit*(.45+rand(j,7)*.8),travel=ease((p-.32)/.52),r=base+travel*unit*(.4+rand(j,13)*1.65),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.87,sz=7+rand(j,21)*28;
    const alpha=(.20+.45*rand(j,11))*(1-settle*.7);ctx.save();ctx.translate(x,y);ctx.rotate(a+p*(rand(j,14)-.5)*6);ctx.globalAlpha=alpha;ctx.fillStyle=spectrum[j%5];ctx.strokeStyle="#f6dfff";ctx.beginPath();ctx.moveTo(-sz*.6,sz*.4);ctx.lineTo(sz*.95,-sz*.48);ctx.lineTo(sz*.31,sz*.66);ctx.closePath();ctx.fill();ctx.globalAlpha=alpha*.7;ctx.lineWidth=1;ctx.stroke();ctx.restore();
   }
   const n=ultra?320:170;
   for(let i=0;i<n;i++){const a=rand(i,31)*tau+spin*(.2+rand(i,33)),r=unit*(.22+rand(i,34)*2.2)*(1+.34*release),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.85,tail=.012+.045*rand(i,35);ctx.strokeStyle=spectrum[i%5];ctx.globalAlpha=(.20+.58*rand(i,36))*strength;ctx.lineWidth=.8+rand(i,37)*2.4;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(cx+Math.cos(a+tail)*r,cy+Math.sin(a+tail)*r*.85);ctx.stroke();}
   ctx.globalAlpha=1;
   if(p>.49)for(let i=0;i<7;i++){
    const q=ease((p-(.49+i*.032))/.38);if(q<=0||q>=1)continue;const r=unit*(.11+2.7*q),points=Array.from({length:60},(_,j)=>{const a=j*tau/60,dist=r*(1+.055*Math.sin(a*9+i+p*8)+.032*Math.cos(a*17-i));return [cx+Math.cos(a)*dist,cy+Math.sin(a)*dist*.87]});
    luminousPath(points,spectrum[i%5],4.8*(1-q)+1,(1-q)*.72,true);
   }
  }
  ctx.restore();
  // Slow, bounded crescendo, not a strobe. Fade the energy as the result remains readable.
  const wash=pulse(p,.65,.12)*.16;
  ctx.save();ctx.globalAlpha=wash;ctx.fillStyle=design?"#ffe4a3":"#d593ff";ctx.fillRect(0,0,w,h);ctx.restore();
 }
 function run(spec){
  const stillAttack=spec.kind==="attack"&&!motion()&&(!!spec.speak||!!spec.boss);
  if(!ctx||(!motion()&&!stillAttack)||document.hidden||finishCurrent)return Promise.resolve(false);
  const filmKey=spec.kind==="cat"?"cat":spec.kind==="receipt"?"receipts":spec.id;
  if(spec.kind==="attack")warm(spec.id,!spec.variant?.entry&&!stillAttack&&spec.speak);else{if(spec.id)warm(spec.id,false);warmLegends(filmKey);warm(filmKey,true);}
  const twin=spec.kind==="twin",base=CAST[spec.id]||{seconds:4.5,line:spec.intent?.description||"",motif:"eclipse"},profile={...base,...spec.variant?.entry},grand=!!spec.variant?.grand,speech=twin?spec.id:spec.kind==="receipt"?"receipts":spec.speak?(spec.variant?.entry?profile.voice:spec.id):null;
  const speaking=!!speech&&audio.inspect().enabled,seconds=twin?13.8:spec.kind==="cat"?8.5:spec.kind==="receipt"?9.4:(spec.speak?Math.max(profile.seconds+(grand?1.6:spec.boss?.8:.45),grand?12:spec.boss?4.5:3):grand?6.5:spec.boss?3.8:2.25);
  dialog.dataset.act=String(spec.act??profile?.act??0);dialog.dataset.regional=String(Object.hasOwn(REGIONAL_CAST,spec.id));dialog.dataset.kind=spec.kind;dialog.dataset.entity=spec.id;dialog.dataset.motif=profile?.motif||"legend";dialog.dataset.grand=String(grand);dialog.dataset.still=String(stillAttack);
  dialog.dataset.impact="false";
  kicker.textContent=twin?"SINGULAR ENTITY · THE RULE OF THE TWINS":spec.kind==="cat"?"":spec.kind==="receipt"?"LEGENDARY • THE THREE HOUSES":grand?"THE UNACCOUNTABLE • FINAL RECKONING":(spec.enemyName||"ADVERSARY")+" · "+(spec.boss?"BOSS ATTACK":"ENEMY ATTACK");
  title.textContent=twin?(spec.id==="design"?"Design · The Origin":"Disorder · The Forgotten Shape"):spec.kind==="cat"?"":spec.kind==="receipt"?"The Receipts":spec.intent.name;
  subtitle.textContent=twin?(spec.id==="design"?"I remember what the system was meant to be. Let what was lost return.":"I remember what the system became. Let the unexpected unfold."):spec.kind==="cat"?"":spec.kind==="receipt"?RECEIPT_LINE:spec.speak?profile.line:spec.intent.description;
  status.textContent=twin?"The laws of the realm yield.":spec.kind==="receipt"?"Risk analysis · Independent assurance · Operational evidence":spec.kind==="cat"?"":spec.intent.negated?"The Receipts cancels the attack":spec.enemyName;
  const wantsFilm=!stillAttack&&(spec.kind!=="attack"||spec.speak)&&!spec.variant?.entry&&film&&Object.hasOwn(FILMS,filmKey)&&filmId===filmKey,expected=twin?10:spec.kind==="cat"?7.5:spec.kind==="receipt"?8.5:4.5;
  dialog.dataset.media="canvas";
  dialog.dataset.entrance=spec.kind==="attack"&&!grand?"short":"legend";
  try{dialog.showModal();}catch{return Promise.resolve(false);}
  document.body.classList.add("spectacle-active");size();skip.focus({preventScroll:true});
  let start=null,raf=0,timer=0,loadTimer=0,entranceTimer=0,done=false,fired=false,meowed=false,usingFilm=false,secondBeat=false,thirdBeat=false,stillDrawn=false,stillResult=false;
  const result=()=>attackOutcome(spec),hold=attackHold(spec);
  return new Promise(resolve=>{
   const begin=asFilm=>{
    if(done||start!==null)return;clearTimeout(loadTimer);usingFilm=asFilm;dialog.dataset.media=usingFilm?"film":"canvas";
    if(!asFilm&&film)film.pause();
    start=performance.now();audio.duck(twin?.20:spec.kind==="cat"?0:spec.kind==="receipt"?.30:.64);
    if(speaking)audio.speech(speech);
    if(twin)audio.effect("phase-surge",.75);else if(spec.kind==="receipt")audio.effect("mana-conduit",.83);
    else if(spec.kind==="attack")audio.effect("windup",spec.boss?.72:.48);
    timer=setTimeout(end,seconds*1000+hold+450);raf=requestAnimationFrame(frame);
   };
   const mediaError=()=>{if(start===null)begin(false);else if(usingFilm){usingFilm=false;dialog.dataset.media="canvas";film.pause();}};
   const endedMedia=()=>{if(usingFilm){film.pause();}};
   const end=()=>{if(done)return;done=true;cancelAnimationFrame(raf);clearTimeout(timer);clearTimeout(loadTimer);clearTimeout(entranceTimer);dialog.removeEventListener("cancel",cancel);dialog.removeEventListener("close",end);skip.removeEventListener("click",end);document.removeEventListener("visibilitychange",visibility);window.removeEventListener("resize",size);if(film){film.removeEventListener("error",mediaError);film.removeEventListener("ended",endedMedia);film.pause();film.removeAttribute("src");film.load();filmId=null;}audio.stopSpeech();audio.duck(1);if(dialog.open)dialog.close();document.body.classList.remove("spectacle-active");ctx.clearRect(0,0,w,h);dialog.dataset.media="canvas";finishCurrent=null;resolve(true);};
   const cancel=e=>{e.preventDefault();end();},visibility=()=>{if(document.hidden)end();};
   finishCurrent=end;dialog.addEventListener("cancel",cancel);dialog.addEventListener("close",end);skip.addEventListener("click",end);document.addEventListener("visibilitychange",visibility);window.addEventListener("resize",size);
   function frame(now){if(done)return;const elapsed=now-start,p=clamp(elapsed/(seconds*1000));if(p>=1&&hold&&fired&&elapsed<seconds*1000+hold){if(usingFilm&&film&&!film.paused)film.pause();dialog.dataset.impact="true";status.textContent=result();raf=requestAnimationFrame(frame);return;}if(!usingFilm&&!stillAttack)ctx.clearRect(0,0,w,h);
    try{if(twin){
     if(usingFilm)ctx.clearRect(0,0,w,h);twinFrame(spec,p,usingFilm);
     if(p>.24&&!fired){fired=true;audio.effect(spec.id==="design"?"mana-conduit":"armor-crack",.88);status.textContent=spec.id==="design"?"The original pattern assembles.":"The old pattern fractures.";}
     if(p>.52&&!secondBeat){secondBeat=true;audio.effect("phase-surge",.86);audio.effect("boss-thunder",.75);status.textContent=spec.id==="design"?"The three Houses answer.":"The realm yields to entropy.";}
     if(p>.75&&!thirdBeat){thirdBeat=true;audio.effect(spec.id==="design"?"mana-conduit":"armor-crack",.68);status.textContent=spec.change||"The battlefield is transformed.";}
    }else if(spec.kind==="cat"){
     if(!usingFilm)catFrame(spec,p);
     if(p>.40&&!secondBeat){secondBeat=true;audio.effect("armor-crack",.62);}
     if(p>.65&&!fired){fired=true;audio.effect("boss-thunder",.84);}
     if(p>.86&&!meowed){meowed=true;audio.effect("cat-meow",1);audio.effect("cat-victory",.65);}
     if(usingFilm&&p>.82){title.textContent="No further questions.";status.textContent=(spec.enemyName||"The adversary")+" · resolve erased";}
    }
    else if(spec.kind==="receipt"){
     if(!usingFilm)receiptsFrame(spec,p);
     if(p>.48&&!fired){fired=true;audio.effect("phase-surge",.90);audio.effect("mana-conduit",.65);}
     if(p>.75&&!secondBeat){secondBeat=true;audio.effect("victory-hit",.80);audio.effect("armor-crack",.65);}
     if(usingFilm){if(p<.35)status.textContent="Risk analysis · Independent assurance · Operational evidence";else if(p<.70)status.textContent="The evidence converges";else status.textContent="VERDICT: "+spec.damage+" PIERCING DAMAGE · "+(spec.verified||0)+" VERIFIED CONTROLS · ARMOR REVOKED";}
    }
    else{
     if(!usingFilm){if(!stillAttack)attackFrame(spec,p);else if(!stillDrawn||p>.76&&!stillResult){ctx.clearRect(0,0,w,h);attackFrame(spec,p>.76?.90:0);stillDrawn=true;if(p>.76)stillResult=true;}}
     const hit=usingFilm?.70:grand?.60:.47;
     if(p>hit&&!fired){fired=true;
      const guarded=spec.intent.negated||spec.cancelled||spec.damage===0;
      audio.effect(guarded?"guard":spec.boss?"boss-thunder":"villain-impact",guarded?.86:spec.boss?1:.83);
      if(!guarded&&spec.boss)audio.effect("villain-impact",.78,.88);
      dialog.dataset.impact="true";status.textContent=result();
     }
     if(grand&&p>.27&&!secondBeat){secondBeat=true;audio.effect("phase-surge",.72);}if(grand&&p>.76&&!thirdBeat){thirdBeat=true;audio.effect("armor-crack",.76);}if(p>.76)status.textContent=result();
    }
    }catch{end();return;}
    if(elapsed>=seconds*1000+hold||(!motion()&&!stillAttack)){end();return;}raf=requestAnimationFrame(frame);
   }
   // Hold the first composed frame while the cinematic stage glides into view.
   try{if(twin)twinFrame(spec,0);else if(spec.kind==="cat")catFrame(spec,0);else if(spec.kind==="receipt")receiptsFrame(spec,0);else attackFrame(spec,0);}catch{}
   audio.duck(twin?.20:spec.kind==="cat"?0:spec.kind==="receipt"?.30:.64);
   entranceTimer=setTimeout(()=>{if(done)return;
   if(wantsFilm){
    // Display the original character illustration while the first decoded frame loads.
    // Start speech only when playback has begun; all paths have a bounded timeout.
    try{film.addEventListener("error",mediaError);film.addEventListener("ended",endedMedia);film.muted=true;film.currentTime=0;film.playbackRate=filmRate(film.duration||expected,seconds);
    loadTimer=setTimeout(()=>begin(false),4200);
    Promise.resolve(film.play()).then(()=>{if(done)return;if(start!==null){if(!usingFilm)film.pause();return;}film.playbackRate=filmRate(film.duration||expected,seconds);begin(true);}).catch(mediaError);}catch{mediaError();}
   }else begin(false);
   },stillAttack?10:spec.kind==="attack"&&!grand?650:950);
  });
 }
 return{warm,warmLegends,attack:spec=>run({...spec,kind:"attack"}),cat:spec=>run({...spec,kind:"cat"}),receipts:spec=>run({...spec,kind:"receipt"}),twin:spec=>run({...spec,kind:"twin"}),cancel:()=>finishCurrent?.()};
}
