import {combatSound} from "./combat-sound.js";
// Bounded, cancellable presentation layer. Animation never mutates game state.
export function createCinema(layer,fx,audio){
 const colors={b:[.24,.98,.61],o:[.30,.75,1],t:[1,.76,.29],k:[.43,1,.62],enemy:[1,.28,.17],gold:[1,.82,.40]};
 const center=(el)=>{if(!el)return{x:innerWidth/2,y:innerHeight*.45};const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};};
 const q=id=>document.getElementById(id),motion=()=>fx.actual()!=="lite"&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!document.hidden;
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,motion()?ms:Math.min(ms,65)));
 const nodes=new Set();
 function animate(el,frames,opts){if(!el||!motion()||!el.animate)return Promise.resolve();try{return el.animate(frames,{fill:"backwards",...opts}).finished.catch(()=>{});}catch{return Promise.resolve();}}
 function spawn(cls,content){while(nodes.size>=48)remove(nodes.values().next().value);const el=document.createElement("div");el.className=cls;el.setAttribute("aria-hidden","true");if(content)el.textContent=content;layer.append(el);nodes.add(el);return el;}
 function remove(el){nodes.delete(el);el.remove();}
 function transient(el,frames,opts){animate(el,frames,opts).finally(()=>remove(el));}
 function clear(){for(const el of nodes)el.remove();nodes.clear();}
 function ring(p,house="gold",big=false){
  if(!motion())return;const r=spawn("cinema-ring "+house+(big?" grand":""));
  const at=n=>"translate("+p.x+"px,"+p.y+"px) translate(-50%,-50%) scale("+n+")";
  transient(r,[{transform:at(.18),opacity:0},{transform:at(.7),opacity:.9,offset:.15},{transform:at(big?2.8:2),opacity:0}],{duration:big?850:490,easing:"cubic-bezier(.18,.65,.25,1)"});
  fx.burst(p.x,p.y,colors[house]||colors.gold,big?1.75:.8);
 }
 function sigil(p,house="gold",big=false){
  if(!motion())return;const el=spawn("magic-sigil "+house+(big?" grand":"")),symbol=document.createElement("span");symbol.textContent=house==="b"?"◈":house==="o"?"✧":house==="t"?"✦":house==="enemy"?"◆":"✷";el.append(symbol);
  const t=(scale,rot)=>"translate("+p.x+"px,"+p.y+"px) translate(-50%,-50%) scale("+scale+") rotate("+rot+"deg)";
  transient(el,[{transform:t(.2,-50),opacity:0},{transform:t(.74,-8),opacity:.85,offset:.22},{transform:t(1.15,22),opacity:.82,offset:.62},{transform:t(1.6,55),opacity:0}],{duration:big?1050:680,easing:"ease-out"});
 }
 function edgePulse(house="enemy",big=false){
  if(!motion())return;const el=spawn("edge-pulse "+house);transient(el,[{opacity:0},{opacity:big?.85:.38,offset:.26},{opacity:0}],{duration:big?850:520,easing:"ease-out"});
 }
 function streaks(p,house="enemy",big=false){
  if(!motion())return;const amount=big?8:4;for(let i=0;i<amount;i++){const a=i*Math.PI*2/amount+Math.random()*.2,dist=(big?120:60)+Math.random()*75;
   const to={x:p.x+Math.cos(a)*dist,y:p.y+Math.sin(a)*dist};bolt(p,to,house,big&&i%3===0);}
 }
 function phaseShift(target){audio.effect("phase-surge",.91);const p=center(target);if(!motion())return;edgePulse("enemy",true);sigil(p,"enemy",true);ring(p,"enemy",true);streaks(p,"enemy",true);shock(target,true);}
 function bolt(from,to,house="gold",big=false){
  if(!motion())return;
  const dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy);
  if(d<4)return;
  const theta=Math.atan2(dy,dx),orb=spawn("cinema-bolt "+house+(big?" grand":""));
  const pose=(x,y,scale)=>"translate("+x+"px,"+y+"px) rotate("+theta+"rad) translate(-89%,-50%) scale("+scale+")";
  // A moving energy head with a tapered luminous wake, rather than a stretched line.
  transient(orb,[{transform:pose(from.x,from.y,.34),opacity:0},{transform:pose(from.x+dx*.11,from.y+dy*.11,.8),opacity:.94,offset:.20},{transform:pose(to.x,to.y,1.03),opacity:1,offset:.86},{transform:pose(to.x,to.y,1.20),opacity:0}],{duration:big?440:290,easing:"cubic-bezier(.23,.64,.35,1)"});
 }
 function impactBloom(p,house,big=false){
  if(!motion())return;const el=spawn("cinema-bloom "+house+(big?" grand":""));
  const at=n=>"translate("+p.x+"px,"+p.y+"px) translate(-50%,-50%) scale("+n+")";
  transient(el,[{transform:at(.32),opacity:.12},{transform:at(.86),opacity:.85,offset:.17},{transform:at(1.45),opacity:0}],{duration:big?620:410,easing:"cubic-bezier(.13,.66,.25,1)"});
 }
 function ribbon(kicker,title,theme="gold",duration=1050){
  if(!motion())return;const r=spawn("cinema-ribbon "+theme),a=document.createElement("small"),b=document.createElement("strong");a.textContent=kicker;b.textContent=title;r.append(a,b);
  transient(r,[{transform:"translate(-50%,-18px) scale(.96)",opacity:0},{transform:"translate(-50%,0) scale(1)",opacity:1,offset:.14},{transform:"translate(-50%,0) scale(1)",opacity:1,offset:.82},{transform:"translate(-50%,8px) scale(1.025)",opacity:0}],{duration,easing:"ease-out"});
 }
 function shock(el,strong=false){if(!motion()||!el)return;animate(el,[{transform:"translate(0,0)"},{transform:"translate("+(strong?8:3)+"px,-1px)",offset:.20},{transform:"translate("+(-1*(strong?7:2))+"px,2px)",offset:.40},{transform:"translate(3px,-1px)",offset:.65},{transform:"translate(0,0)"}],{duration:strong?380:240});}
 function flash(el,house="gold"){if(!motion()||!el)return;const p=center(el);ring(p,house,true);shock(el,house==="enemy");}
 function cardClone(source){const clone=source.cloneNode(true);clone.classList.add("cinema-card");clone.classList.remove("tilted");clone.removeAttribute("style");clone.removeAttribute("data-do");clone.removeAttribute("data-value");clone.removeAttribute("disabled");clone.tabIndex=-1;clone.inert=true;clone.setAttribute("aria-hidden","true");layer.append(clone);nodes.add(clone);return clone;}
 const translate=(x,y,scale=1,angle=0)=>"translate("+x+"px,"+y+"px) translate(-50%,-50%) scale("+scale+") rotate("+angle+"deg)";
 async function cast(source,card,spent,big=false){
  if(!motion())return;
  const from=center(source),arena=q("encounter"),r=arena?.getBoundingClientRect(),to=r?{x:r.left+r.width*.35,y:r.top+r.height*.49}:center(arena),house=card?.house||"gold";
  const clone=source?.classList.contains("playing-card")?cardClone(source):null;
  for(const el of spent)bolt(center(el),to,el.classList.contains("o")?"o":el.classList.contains("t")?"t":"b");
  sigil(to,house,big);if(clone){
   await animate(clone,[{transform:translate(from.x,from.y,.68,-9),opacity:1},{transform:translate(to.x,to.y,1.1,0),opacity:1,offset:.73},{transform:translate(to.x,to.y,1.05),opacity:.98}],{duration:330,easing:"cubic-bezier(.17,.8,.24,1)"});
   const out=card?.effect?.damage||card?.effect?.wipe?center(q("encounter")):center(q("hero-panel"));bolt(to,out,house,big);ring(to,house,big);sigil(out,house,big);if(card?.effect?.wipe||big)streaks(out,house,true);
   transient(clone,[{transform:translate(to.x,to.y,1.05),opacity:1},{transform:translate(to.x,to.y-.04*innerHeight,.7),opacity:0}],{duration:240,easing:"ease-in"});
  }else{ring(to,house,big);bolt(from,center(q("encounter")),house,big);await wait(180);}
 }
 async function draw(cards,round=false){
  if(!cards.length)return;audio.effect("draw",.58);if(!motion())return;
  const p=center(q("draw-stack")),hand=q("hand"),bounds=hand?.getBoundingClientRect();
  const visible=cards.filter(el=>{const b=el.getBoundingClientRect();return !bounds||b.right>bounds.left+12&&b.left<bounds.right-12;});
  visible.forEach((el,i)=>{const dest=center(el),clone=cardClone(el);clone.classList.add("draw-flying");const back=document.createElement("div");back.className="draw-back";back.textContent="✦";clone.append(back);el.classList.add("drawing-card");animate(back,[{opacity:1,transform:"rotateY(0deg)"},{opacity:1,transform:"rotateY(0deg)",offset:.30},{opacity:0,transform:"rotateY(90deg)",offset:.58},{opacity:0,transform:"rotateY(90deg)"}],{duration:390,delay:i*75,easing:"ease-in-out"});
   animate(clone,[{transform:translate(p.x,p.y,.36,-35),opacity:0},{transform:translate(p.x+18,p.y-30,.60,-18),opacity:1,offset:.21},{transform:translate(dest.x,dest.y,.87,0),opacity:1,offset:.84},{transform:translate(dest.x,dest.y,.86,0),opacity:0}],{duration:370,delay:i*75,easing:"cubic-bezier(.20,.65,.25,1)"}).finally(()=>{remove(clone);el.classList.remove("drawing-card");});
  });if(round)ring(p,"gold");await wait(visible.length?300+visible.length*65:80);
 }
 function tapped(elements){if(!elements.length)return;audio.effect("mana-conduit",.74);for(const el of elements){const p=center(el),h=el.classList.contains("o")?"o":el.classList.contains("t")?"t":"b";ring(p,h);sigil(p,h);animate(el.querySelector(".mana-rune")||el,[{transform:"rotate(-55deg) scale(.7)"},{transform:"rotate(110deg) scale(1.19)",offset:.70},{transform:"rotate(90deg) scale(1)"}],{duration:330,easing:"ease-out"});}}
 function refresh(){audio.effect("mana-refresh",.54);for(const el of document.querySelectorAll(".source.ready"))ring(center(el),el.classList.contains("o")?"o":el.classList.contains("t")?"t":"b");}
 async function enemy(intent,enemyName,boss,act,cinematic=false){
  if(intent.negated){ribbon("THE RECEIPTS","Objection sustained","gold",1050);sigil(center(q("hero-panel")),"b",true);audio.effect("guard",.75);await wait(420);return;}
  const arena=q("encounter");arena?.classList.add("enemy-windup");
  if(!cinematic){audio.effect(act===0?"laugh-iron":act===1?"laugh-wraith":"laugh-deep",boss?.78:.48);audio.effect("windup",boss?.80:.52);
  ribbon(enemyName,intent.name,"enemy",boss?2050:1150);
  if(motion()){
   const p=center(arena);ring(p,"enemy",boss);sigil(p,"enemy",boss);if(boss)edgePulse("enemy",true);const img=arena?.querySelector(".enemy-art");
   animate(img,[{transform:"scale(1)"},{transform:"scale(1.065)",filter:"brightness(1.20) saturate(1.25)",offset:.72},{transform:"scale(1.035)"}],{duration:boss?1050:650,easing:"ease-in-out"});
  }
  await wait(boss?1550:660);}
  const origin=center(arena),hero=center(q("hero-panel"));if(!cinematic)bolt(origin,hero,"enemy",boss);
  if(boss&&!cinematic){const r=q("hero-panel")?.getBoundingClientRect();if(r){bolt(origin,{x:r.left+r.width*.5,y:r.top+r.height*.25},"enemy",true);bolt(origin,{x:r.left+r.width*.5,y:r.bottom-r.height*.15},"enemy",true);}sigil(hero,"enemy",true);}
  if(intent.special==="lock"){const dest=center(q("combat-controls"));bolt(origin,dest,"enemy",boss);sigil(dest,"enemy",boss);}
  else if(intent.special==="armor"){sigil(origin,"enemy",true);}
  else if(intent.special==="insight"){const dest=center(q("hero-panel"));sigil(dest,"o",boss);}
  else if(intent.special==="discard"){const dest=center(q("hand"));bolt(origin,dest,"enemy",boss);}

  await wait(boss?650:200);arena?.classList.remove("enemy-windup");
 }
 // Hold on the old battlefield while the enemy actually falls. The new scene is rendered only after this resolves.
 async function vanquish(name,boss,final,cat){
  const arena=q("encounter"),portrait=arena?.querySelector(".enemy-art");
  const meter=q("enemy-info")?.querySelector("progress");if(meter)meter.value=0;
  if(q("enemy-info"))q("enemy-info").innerHTML='<strong class="fallen-status">0 resolve · Defeated</strong>';
  if(!motion()){await wait(65);return;}
  arena?.classList.add("vanquished");const p=center(arena),theme=cat?"k":"gold";
  ribbon(final?"THE FINAL SEAL":boss?"ACT BOSS DEFEATED":"ENCOUNTER WON",name+" falls",theme,boss?1900:1500);
  ring(p,theme,true);sigil(p,theme,true);edgePulse(theme,true);streaks(p,theme,true);
  audio.effect("armor-crack",boss?.76:.46);
  await animate(portrait,[{transform:"scale(1.035)",opacity:1,filter:"brightness(1.2) saturate(1.1)"},{transform:"scale(1.10)",opacity:1,filter:"brightness(1.65) saturate(.3)",offset:.2},{transform:"translateY(6%) scale(.94)",opacity:.92,filter:"brightness(.82) saturate(.1)",offset:.48},{transform:"translateY(23%) scale(.86)",opacity:0,filter:"brightness(.3) saturate(0)"}],{duration:boss?1350:1000,easing:"cubic-bezier(.36,.1,.45,1)",fill:"forwards"});
  if(motion()){ring(p,theme,true);audio.effect("victory-hit",boss?.82:.56);}
  await wait(boss?360:240);
 }
 function impact(last,house="gold",boss=false,cinematic=false,definition=null,archetype=null){
  if(!last)return;const isEnemy=last.type==="enemy"||last.type==="defeat",isCat=last.type==="cat",isReceipt=last.type==="receipts",target=isEnemy?q("hero-panel"):last.damage||last.won||isCat?q("encounter"):q("hero-panel"),p=center(target);
  const result=isCat?"NO FURTHER QUESTIONS":last.cancelled?"OBJECTION SUSTAINED":isReceipt?"−"+last.damage+" RESOLVE · ARMOR REVOKED":isEnemy?(last.damage?"−"+last.damage+" STABILITY":last.prevented?"EVIDENCE VERIFIED":"GUARDED"):last.won?"ENCOUNTER ENDED":last.damage?"−"+last.damage+" RESOLVE":last.heal?"+"+last.heal+" STABILITY":"CONTROL ACTIVE";
  if(isCat){if(!cinematic){audio.effect("cat-meow",.88);audio.effect("cat-victory",.75);}}else if(isReceipt){if(!cinematic)audio.effect("phase-surge",.83);}else if(last.type==="equilibrium"){if(!cinematic)audio.effect("phase-surge",.83);}else if(last.type==="twin"){if(!cinematic)audio.effect(last.id==="design"?"mana-conduit":"phase-surge",.83);}else if(isEnemy&&!cinematic&&!last.cancelled){audio.effect(last.blocked&&!last.damage||last.prevented&&!last.damage?"guard":boss?"boss-thunder":"villain-impact",boss?.91:.73);if(last.lock)audio.effect("armor-crack",.72);}else if(last.type==="card"||last.type==="skill"){const cue=combatSound(last,definition,archetype,house);if(cue)audio.effect(cue.name,cue.volume,cue.rate);if(last.phaseShift)audio.effect("armor-crack",.65);}
  if((last.won||isCat)&&!cinematic)audio.effect("victory-hit",.63);
  if(!motion())return;
  const theme=isEnemy?((last.cancelled||!last.damage&&(last.prevented||last.blocked))?"b":"enemy"):isCat?"k":house;impactBloom(p,theme,boss||isCat||last.won);ring(p,theme,boss||isCat||last.won);sigil(p,theme,boss||isCat||last.won);if(boss||isCat||last.won||isEnemy&&last.damage){edgePulse(theme,boss||isCat||last.won);streaks(p,theme,boss||isCat||last.won);}shock(target,boss||isEnemy);
  const label=spawn("cinema-impact "+theme,result),t=(y,s)=>"translate("+p.x+"px,"+y+"px) translate(-50%,-50%) scale("+s+")";
  transient(label,[{opacity:0,transform:t(p.y+15,.7)},{opacity:1,transform:t(p.y,1.12),offset:.18},{opacity:1,transform:t(p.y-16,1),offset:.65},{opacity:0,transform:t(p.y-35,1)}],{duration:950,easing:"ease-out"});
  const details=[last.prevented&&"SPECIAL COUNTERED",last.blocked&&(last.blocked+(isEnemy?" GUARDED":" ARMOR ABSORBED")),last.lock&&"MANA LOCKED"].filter(Boolean).join(" · ");if(details){const sub=spawn("cinema-impact sub gold",details);transient(sub,[{opacity:0,transform:t(p.y+35,.85)},{opacity:1,transform:t(p.y+42,1),offset:.25},{opacity:0,transform:t(p.y+14,1)}],{duration:1000});}
 }
 return {motion,wait,clear,ring,ribbon,flash,cast,draw,tapped,refresh,enemy,impact,phaseShift,vanquish};
}
