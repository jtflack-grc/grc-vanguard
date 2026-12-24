"use strict";
const G=window.Vanguard,root=document.getElementById("app"),fx=document.getElementById("fx");
const music=document.getElementById("battleMusic"),victoryMusic=document.getElementById("victoryMusic");
const E=(s)=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Local storage is optional and untrusted. Bound parse effort; accept only
// typed preferences. Path namespacing prevents accidental Pages collisions
// (it is not an origin-level security boundary).
const STORAGE_PATH=location.pathname.replace(/index\.html$/,"");
const STORAGE_PREFIX="grc-vanguard:"+STORAGE_PATH+":";
const get=(k,f)=>{try{const x=localStorage.getItem(STORAGE_PREFIX+k)??(STORAGE_PATH==="/"?localStorage.getItem(k):null);return x===null||x.length>131072?f:JSON.parse(x)}catch{return f}};
const put=(k,v)=>{try{localStorage.setItem(STORAGE_PREFIX+k,JSON.stringify(v))}catch{}};
const getBool=(k,f)=>{const v=get(k,f);return typeof v==="boolean"?v:f};
const getVolume=()=>{const v=get("grc-vanguard-volume",45);return Number.isFinite(v)&&v>=0&&v<=100?v:45};
let saved=G.restore(get("grc-vanguard-duel-v2",null)),state=saved,view="lobby",opponent=state?.enemy.id||"djinn",mode=state?.mode||"story",selected=null,selectedWhere="hand",busy=false,dragging=null,showResult=false,filter="all",muted=getBool("grc-vanguard-muted",false),volume=getVolume(),musicStarted=false,activeTrack="battle",victoryPrimed=false,victoryFinished=false,duckGain=1,duckTimer=0,enemyActing=false,enemyStage="",enemyReport=null,fullEffects=getBool("grc-vanguard-full-effects",false);
let catStage=G.catStage(get("grc-vanguard-cat-stage",null),getBool("grc-vanguard-cat-dealt",false),!!saved);
const effects={"cat-meow":"assets/cat-meow.mp3","cat-victory":"assets/cat-victory.mp3",play:"assets/play.mp3",tap:"assets/tap.mp3",cast:"assets/cast.mp3",hit:"assets/strike.mp3",guard:"assets/guard.mp3",draw:"assets/draw.mp3","laugh-deep":"assets/laugh-deep.mp3","laugh-wraith":"assets/laugh-wraith.mp3","laugh-iron":"assets/laugh-iron.mp3",windup:"assets/windup.mp3","villain-impact":"assets/villain-impact.mp3","armor-crack":"assets/armor-crack.mp3","mana-refresh":"assets/mana-refresh.mp3","victory-hit":"assets/victory-hit.mp3"};
const sounds=Object.fromEntries(Object.entries(effects).map(([key,url])=>[key,Array.from({length:key==="tap"?3:["play","cast","hit","guard","draw"].includes(key)?2:1},()=>{const a=new Audio(url);a.preload="auto";return a})]));
const safePlay=a=>{try{return Promise.resolve(a.play())}catch{return Promise.resolve()}};
function sound(name,gain=1){if(muted||!sounds[name])return;try{const pool=sounds[name],a=pool.find(x=>x.paused||x.ended)||pool[0];a.currentTime=0;a.effectGain=gain*(name==="tap"?.64:.92);a.volume=Math.min(1,volume/100*a.effectGain);safePlay(a).catch(()=>{});return a}catch{}}
function setMusicGains(){music.volume=muted||activeTrack!=="battle"?0:volume/100*.70*duckGain;victoryMusic.volume=muted||activeTrack!=="victory"?0:volume/100*.85}
function duckMusic(gain,ms){clearTimeout(duckTimer);duckGain=gain;setMusicGains();duckTimer=setTimeout(()=>{duckGain=1;setMusicGains()},ms)}
function syncAudio(){setMusicGains();document.getElementById("sound").setAttribute("aria-pressed",String(!muted));document.getElementById("sound").setAttribute("aria-label","Sound "+(muted?"off":"on"));document.getElementById("sound").innerHTML="♪ <span>Sound "+(muted?"off":"on")+"</span>";document.getElementById("volume").value=volume;Object.values(sounds).flat().forEach(a=>{a.volume=muted?0:Math.min(1,volume/100*(a.effectGain??.85));if(muted)a.pause()});if(muted){music.pause();victoryMusic.pause();return}if(!musicStarted)return;if(activeTrack==="victory"){music.pause();if(!victoryFinished&&victoryMusic.paused)safePlay(victoryMusic).catch(()=>{})}else{victoryMusic.pause();if(music.paused)safePlay(music).catch(()=>{})}}
function setTrack(track,restart=false){if(track===activeTrack&&!restart)return;activeTrack=track;duckGain=1;clearTimeout(duckTimer);if(track==="victory"){victoryFinished=false;try{victoryMusic.currentTime=0}catch{}}else{victoryMusic.pause();victoryFinished=false}syncAudio()}
function startMusic(){musicStarted=true;syncAudio();if(!muted&&!victoryPrimed&&activeTrack==="battle"){victoryPrimed=true;victoryMusic.volume=0;safePlay(victoryMusic).then(()=>{if(activeTrack!=="victory"){victoryMusic.pause();victoryMusic.currentTime=0}}).catch(()=>{victoryPrimed=false})}}
victoryMusic.addEventListener("ended",()=>{victoryFinished=true});
const laughFor=id=>({djinn:"laugh-deep",banshee:"laugh-wraith",mimic:"laugh-wraith",automaton:"laugh-iron",malboro:"laugh-wraith",override:"laugh-deep",outage:"laugh-iron",singularity:"laugh-iron"})[id]||"laugh-deep";
function syncEffects(){document.body.dataset.effects=fullEffects?"full":"smooth";let b=document.getElementById("effects");b.textContent="FX: "+(fullEffects?"Full":"Smooth");b.setAttribute("aria-pressed",String(fullEffects))}
function art(n,extra=""){if(n===30)return '<div class="art catArt '+extra+'" aria-hidden="true"></div>';n=Number.isInteger(n)&&n>=0&&n<30?n:29;let sheet=Math.floor(n/6),cell=n%6;return '<div class="art sheet-'+sheet+' cell-'+cell+' '+extra+'" aria-hidden="true"></div>'}
const houseName=h=>h==="k"?"Black":G.H[h].name;
const sym=h=>G.H[h]?.symbol||"✹";
const cost=c=>c.wipe?'<span class="manaCost k">FREE</span>':'<span class="manaCost '+c.h+'">'+sym(c.h)+(c.cost>1?'<b>+'+(c.cost-1)+'</b>':'')+'</span>';
function stats(c){if(c.wipe)return '<span class="ico dmg">✶ ALL RESOLVE</span>';const a=[];if(c.dmg)a.push('<span class="ico dmg">⚔ '+c.dmg+' <small>DMG</small>'+(c.pierce?" †":"")+'</span>');if(c.guard)a.push('<span class="ico guard">⬡ '+c.guard+'</span>');if(c.heal)a.push('<span class="ico heal">−'+c.heal+' E</span>');if(c.trust)a.push('<span class="ico trust">+'+c.trust+' T</span>');if(c.mark)a.push('<span class="ico insight">✧ '+c.mark+'</span>');if(c.evidence)a.push('<span class="ico evidence">✦ '+c.evidence+'</span>');if(c.draw)a.push('<span class="ico">◫ '+c.draw+'</span>');return a.join("")}
function card(c,where="hand",extra=""){
 const hand=where==="hand",board=where==="board",gallery=where==="gallery",can=hand?G.canPlay(state,c):board?G.canActivate(state,c):false;
 const cls=["playingCard",c.h,c.type.toLowerCase(),c.dmg?"attackCard":"supportCard",can?"playable":"",board&&c.used?"exhausted":"",board&&c.stun?"stunned":"",selected===c.uid&&selectedWhere===where?"selected":"",extra].join(" ");
 return '<button class="'+cls+'" '+(gallery?'data-act="gallery-card" data-id="'+c.id+'"': 'data-act="inspect" data-id="'+c.uid+'" data-where="'+where+'" '+(hand?'draggable="true"':''))+' aria-label="'+E(c.name+" — "+G.description(c)+(hand?" Cost "+c.cost+" "+houseName(c.h):""))+'"><div class="cardTop"><span>'+houseName(c.h)+'</span>'+cost(c)+'</div>'+art(c.art,"cardArt")+'<div class="cardBottom"><div class="cardType">'+(c.wipe?'<span class="attackTag">✶ SECRET</span>':c.dmg?'<span class="attackTag">⚔ ATTACK</span>':'')+'<span class="typeLabel">'+(c.wipe?"BLACK CARD":c.type)+'</span></div><h3>'+E(c.name)+'</h3><div class="cardStats">'+stats(c)+'</div><p class="cardAbility">'+E(G.description(c))+'</p></div>'+(board?'<span class="stateRibbon">'+(c.stun?"STUNNED":c.used?"EXHAUSTED":can?(c.dmg?"ATTACK READY":"READY TO ACT"):"READY")+'</span>':"")+'</button>'
}
function encounterRow(v,chosen){return '<button class="encounterRow '+(chosen?"chosen":"")+'" data-act="choose" data-id="'+v.id+'" aria-pressed="'+chosen+'">'+art(v.art,"encounterPortrait")+'<span class="encounterName"><strong>'+E(v.name)+'</strong><small>'+E(v.difficulty)+'</small></span>'+(chosen?'<span class="encounterMark" aria-hidden="true">◆</span>':'<span class="encounterMark" aria-hidden="true"></span>')+'</button>'}
function save(){if(state?.phase==="player")put("grc-vanguard-duel-v2",state)}
function lobby(){
 document.body.dataset.view="lobby";const v=G.V.find(x=>x.id===opponent)||G.V[0],modeDesc={story:"6 attack cards · 4 mana sources · 7 turns",standard:"Balanced encounters · 6 turns",veteran:"Stronger Villains · 6 turns"}[mode];
 const markup='<section class="encounterScreen"><div class="encounterLandscape" aria-hidden="true"></div><div class="encounterVeil" aria-hidden="true"></div><div class="encounterLayout"><aside class="encounterRail"><div class="encounterHeading"><h2>Choose your<br> adversary</h2><p>Select a Villain to challenge.</p></div><div class="encounterList" role="group" aria-label="Select a Villain">'+G.V.map(x=>encounterRow(x,v.id===x.id)).join("")+'</div></aside><section class="encounterStage" aria-label="Selected Villain"><div class="portraitField">'+art(v.art,"stagePortrait")+'</div><div class="stageShade"></div><div class="stageDetails"><div class="stageThreat">'+E(v.difficulty)+' adversary</div><h2>'+E(v.name)+'</h2><p class="stageSub">'+E(v.sub)+'</p><p class="stageFlavor">'+E(v.flavor)+'</p><div class="stageStats"><div><span>Resolve</span><strong>'+G.resolveFor(v,mode)+'</strong></div><div><span>Weakness</span><strong class="'+(v.weak||"")+'">'+(v.weak?sym(v.weak)+" "+G.H[v.weak].name:"None")+'</strong></div></div><div class="stageActions"><div class="modeLabel">Difficulty</div><div class="modeOptions" role="group" aria-label="Difficulty">'+["story","standard","veteran"].map(m=>'<button data-act="mode" data-id="'+m+'" aria-pressed="'+(mode===m)+'" class="'+(mode===m?"active":"")+'">'+m[0].toUpperCase()+m.slice(1)+'</button>').join("")+'</div><p class="modeDescription">'+E(modeDesc)+'</p><button class="enterDuel" data-act="begin">Enter duel <span aria-hidden="true">⚔</span></button>'+(state&&!state.outcome?'<button class="resumeDuel" data-act="resume">Resume '+E(state.enemy.name)+' · Turn '+state.round+'</button>':"")+'</div></div></section></div></section>';
 const current=root.firstElementChild;if(current?.classList.contains("encounterScreen")){const template=document.createElement("template");template.innerHTML=markup;patchNode(current,template.content.firstElementChild)}else root.innerHTML=markup;
 document.getElementById("topStatus").textContent="GRC: VANGUARD · THE GOVERNANCE WARS";
}
function meter(label,n,color,unit="/100"){return '<div class="hudMeter '+color+'"><div><span>'+label+'</span><b>'+n+'<small>'+unit+'</small></b></div><div class="bar"><i data-scale="'+n/100+'"></i></div></div>'}
function handFan(){let n=state.hand.length;return state.hand.map((c,i)=>'<div class="handSlot" data-key="hand-'+c.uid+'" data-index="'+i+'" data-total="'+n+'">'+card(c,"hand")+'</div>').join("")}
function board(){return Array.from({length:4},(_,i)=>{let c=state.board[i];return '<div class="boardSlot '+(c?"hasCard":"emptySlot")+'">'+(c?card(c,"board"):'<span>◇</span>')+'</div>'}).join("")}
function mana(){let a=G.available(state);return '<div class="manaCounts">'+Object.keys(G.H).map(h=>'<span class="'+h+'" title="'+G.H[h].name+' mana">'+sym(h)+' <b>'+a.filter(m=>m.h===h).length+'</b></span>').join("")+'</div><div class="manaCards">'+state.mana.map((m,i)=>'<button class="manaSource '+m.h+' '+m.state+'" data-act="tap" data-id="'+i+'" '+(busy||state.outcome||m.state==="spent"||m.state==="locked"?"disabled":"")+' aria-label="'+G.H[m.h].name+' mana, '+m.state+'" title="'+G.H[m.h].name+' mana · '+m.state+'"><span>'+sym(m.h)+'</span><small>'+m.state.toUpperCase()+'</small></button>').join("")+'<button class="tapAll" data-act="tapAll" '+(busy||state.outcome||!state.mana.some(m=>m.state==="ready")?"disabled":"")+'>Tap all</button></div><div class="addMana"><small>'+(state.added?"Mana source added":"Add one mana source")+'</small><div>'+Object.keys(G.H).map(h=>'<button class="houseButton '+h+'" data-act="addMana" data-id="'+h+'" '+(busy||state.outcome||state.added?"disabled":"")+'>'+sym(h)+' '+G.H[h].name+'</button>').join("")+'</div></div>'}
function inspector(){
 const c=(selectedWhere==="board"?state.board:state.hand).find(c=>c.uid===selected);
 if(!c)return "";
 const deployed=selectedWhere==="board",can=deployed?G.canActivate(state,c):G.canPlay(state,c);
 const reason=state.outcome?"Duel over":busy?"Resolving action…":deployed?(c.stun?"Stunned this turn":c.used?"Exhausted this turn":"Tap one "+houseName(c.h)+" mana"):c.type!=="Tactic"&&state.board.length>=4?"Council full — retire a card":"Tap enough matching mana";
 return '<aside class="inspector '+c.h+'"><div class="inspectTitle"><span class="kicker">'+houseName(c.h).toUpperCase()+' · '+(c.wipe?"SECRET CARD":c.type.toUpperCase())+'</span><button class="close" data-act="closeInspect" aria-label="Close card inspector">×</button></div>'+art(c.art,"inspectArt")+'<div class="inspectBody"><h2>'+E(c.name)+'</h2><p class="flavor">'+E(c.sub)+'</p><div class="abilityTitle">'+E(c.ability)+'</div><p>'+E(G.description(c))+'</p>'+(c.dmg?'<div class="attackPreview"><span>⚔ PROJECTED ATTACK</span><strong>−'+G.previewDamage(state,c)+' resolve</strong>'+(state.enemy.armor&&!c.pierce&&!c.breakArmor?'<small>'+(G.previewDamage(state,c)===0?'Blocked by armor — use a piercing or armor-breaking attack.':'After enemy armor')+'</small>':'')+'</div>':'')+'<div class="cardStats largeStats">'+stats(c)+'</div>'+(deployed?'<p class="hint">Activate once per turn for '+sym(c.h)+' one '+houseName(c.h)+' mana.</p>':c.type==="Tactic"?'<p class="hint">Resolves once, then goes to the discard pile.</p>':'<p class="hint">Resolves on deployment; activate again on later turns.</p>')+'<button class="playAction" data-act="'+(deployed?"activate":"play")+'" data-id="'+c.uid+'" '+(!can||busy?"disabled":"")+'>'+(c.dmg?(deployed?"Attack again":"Attack"):(deployed?"Activate":"Play card"))+' '+(deployed?'<span>'+sym(c.h)+'</span>':cost(c))+'</button>'+(!can?'<small class="warning">'+E(reason)+'</small>':"")+(deployed?'<button class="retire" data-act="retire" data-id="'+c.uid+'" '+(busy?"disabled":"")+'>Retire from council</button>':"")+'</div></aside>'
}
// Preserve DOM identity across state updates, including each hand card and mana source.
function nodeKey(n){if(n.nodeType!==1)return null;return n.dataset.key||n.id||(n.dataset.act&&n.dataset.id!==undefined?n.dataset.act+"|"+n.dataset.id+"|"+(n.dataset.where||""):null)}
function sameKind(a,b){return a&&b&&a.nodeType===b.nodeType&&(a.nodeType!==1||(a.tagName===b.tagName&&nodeKey(a)===nodeKey(b)))}
function patchNode(a,b){
 if(a.nodeType===3||a.nodeType===8){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}
 if(a.nodeType!==1)return;
 if(a.classList.contains("arenaBack")||a.classList.contains("vignette")||a.classList.contains("dust"))return;
 for(const attr of [...a.attributes])if(attr.name!=="style"&&!b.hasAttribute(attr.name))a.removeAttribute(attr.name);
 for(const attr of [...b.attributes])if(a.getAttribute(attr.name)!==attr.value)a.setAttribute(attr.name,attr.value);
 patchChildren(a,b)
}
function patchChildren(parent,desired){
 const old=[...parent.childNodes],next=[...desired.childNodes],used=new Set(),keyed=new Map(old.filter(n=>nodeKey(n)).map(n=>[nodeKey(n),n]));
 for(let i=0;i<next.length;i++){const want=next[i],key=nodeKey(want);let cur=key?keyed.get(key):old[i];
  if(!sameKind(cur,want)||used.has(cur))cur=key?null:old.find(n=>!used.has(n)&&!nodeKey(n)&&sameKind(n,want));
  if(!cur)cur=want.cloneNode(true);else{used.add(cur);patchNode(cur,want)}
  const at=parent.childNodes[i];if(at!==cur)parent.insertBefore(cur,at||null)
 }
 for(const n of old)if(!used.has(n)&&n.parentNode===parent)n.remove()
}
function patchBattle(markup){const current=root.firstElementChild;if(!current?.classList.contains("duel")){root.innerHTML=markup;return}const template=document.createElement("template");template.innerHTML=markup;patchNode(current,template.content.firstElementChild)}
function applyBattleStyles(){
 root.querySelectorAll("[data-scale]").forEach(n=>{const v=Number(n.dataset.scale);n.style.transform="scaleX("+Math.min(1,Math.max(0,Number.isFinite(v)?v:0))+")"});
 const fan=root.querySelector(".handFan");if(fan){const slots=[...fan.querySelectorAll(".handSlot")],count=slots.length;fan.style.setProperty("--count",count);
  slots.forEach((n,i)=>{n.style.setProperty("--i",i);n.style.setProperty("--n",count);n.style.setProperty("--tilt",((i-(count-1)/2)*2.5)+"deg");n.style.setProperty("--lift",(Math.abs(i-(count-1)/2)*3)+"px");n.style.setProperty("--z",i+1)})}
 root.querySelectorAll(".dust i").forEach((n,i)=>{n.style.setProperty("--x",((i*37+13)%100)+"%");n.style.setProperty("--y",((i*61+7)%100)+"%");n.style.setProperty("--delay",(-i*.4)+"s");n.style.setProperty("--duration",(5+i%6)+"s")});
}
function battleHint(){if(enemyActing){if(enemyStage==="taunt")return "<b>"+E(state.enemy.name)+"</b> prepares an attack.";if(enemyStage==="charge")return "<b>"+E(G.currentIntent(state).name)+"</b> — gathering power…";if(enemyStage==="impact"&&enemyReport)return "<b>Attack resolved:</b> "+E(enemyReport.text);return "Villain turn — your mana will refresh after the attack.";}
 if(state.mode!=="story")return state.board.length?"Click a deployed card to use its ability.":"Drag a card here to play it, or select it from your hand.";

 if(busy)return "Resolving action…";
 const ready=state.hand.filter(c=>c.dmg&&G.canPlay(state,c)).length+state.board.filter(c=>c.dmg&&G.canActivate(state,c)).length;
 if(state.hand.some(c=>c.wipe&&G.canPlay(state,c)))return "<b>A mysterious card is ready.</b> Inspect it to discover its power.";
 if(ready)return '<b>'+ready+' attack option'+(ready===1?'':'s')+' available.</b> Select a card marked ⚔ ATTACK to strike the Villain.';
 if(state.mana.some(m=>m.state==="ready"))return '<b>Tap all</b> to charge your mana, then select a card marked ⚔ ATTACK.';
 if(!state.added)return '<b>Add one mana source</b> for another action.';
 return "No attacks ready. Play a support card, or end your turn to refresh mana.";
}
function intentMarkup(intent){
 const v=state.enemy,hit=enemyActing&&enemyStage==="impact"&&enemyReport;
 return '<aside class="intentPanel '+(hit?"resolvedIntent":enemyActing?"activeIntent":"")+'"><div class="intentBadge"><span class="kicker">'+(hit?"ATTACK RESOLVED":enemyActing&&enemyStage==="charge"?"INCOMING ATTACK":"ENEMY INTENT")+'</span><span class="redText">'+(hit?"⚔":enemyActing?"◈":"◉")+'</span></div><h2>'+E(hit?enemyReport.ability:intent.name)+'</h2><div class="intentNumbers"><span><strong>+'+(hit?enemyReport.damage:intent.ex)+'</strong><small>Exposure</small></span><span><strong>−'+(hit?enemyReport.trust:intent.trust)+'</strong><small>Trust</small></span>'+(!hit&&intent.armor?'<span><strong>+'+intent.armor+'</strong><small>Armor</small></span>':"")+(hit&&enemyReport.guard?'<span><strong>'+enemyReport.guard+'</strong><small>Guarded</small></span>':"")+'</div><p>'+E(hit?enemyReport.text:intent.detail)+'</p>'+(hit?'<p class="forecast"><b>'+(enemyReport.blockedSpecial?"Evidence countered the special effect.":enemyReport.locked?"Mana source locked next turn.":enemyReport.stunned?"Council card stunned next turn.":"Mana refreshes after this attack.")+'</b></p>':'<p class="forecast">After guard: <b>+'+Math.max(0,intent.ex-state.guard)+' exposure</b>'+(intent.special&&state.evidence?' · special counter ready':'')+'</p>')+'<div class="weakness '+(v.weak||"")+'">Weakness: <b>'+(v.weak?sym(v.weak)+" "+G.H[v.weak].name:"None")+'</b></div><button class="ledgerBtn" data-act="ledger">Battle log <span>'+state.log.length+'</span></button></aside>'
}
function renderBattle(){
 if(!state)return lobby();
 document.body.dataset.view="battle";
 const v=state.enemy,intent=G.currentIntent(state);let a=G.available(state);
 const markup='<section class="duel '+(busy?"resolving ":"")+(enemyActing?"enemyActing enemy-"+enemyStage:"")+(state.outcome==="victory"?" enemy-defeated":"")+'"><div class="arenaBack">'+art(29)+'</div><div class="vignette"></div><div class="dust">'+Array.from({length:12},(_,i)=>'<i class="dust-'+i+'"></i>').join("")+'</div><div class="combatTop"><aside class="playerPanel"><div class="playerIdentity">'+art(29,"avatar")+'<div><span class="kicker">YOU</span><h2>The Council</h2></div></div>'+meter("Actual exposure",state.exposure,"exposure")+meter("Trust",state.trust,"trust")+meter("Reported compliance",state.reported,"reported","%")+'<div class="buffs"><div title="Guard absorbs the next exposure attack"><span class="guard">⬡</span><b>'+state.guard+'</b><small>Guard</small></div><div title="Insight adds two damage per stack to your next hit"><span class="insight">✧</span><b>'+state.marks+'</b><small>Insight</small></div><div title="Evidence cancels the next special enemy effect"><span class="evidence">✦</span><b>'+state.evidence+'</b><small>Evidence</small></div></div></aside><section class="opponent" id="opponent"><div class="bossAura"></div><div class="bossFrame">'+art(v.art,"bossArt")+'<div class="bossVeil"></div><span class="bossTag">VILLAIN</span><div class="bossName"><h1>'+E(v.name)+'</h1><p>'+E(v.sub)+'</p></div></div><div class="bossResolve"><div class="resolveLabels"><span>RESOLVE</span><strong>'+v.resolve+' <small>/ '+v.hp+'</small></strong>'+(v.armor?'<span class="armor">⬡ '+v.armor+' armor</span>':'<span></span>')+'</div><div class="bossHP"><i data-scale="'+v.resolve/v.hp+'"></i></div></div></section>'+intentMarkup(intent)+'</div><div class="table" id="dropzone"><div class="tableLine"><span>YOUR COUNCIL</span><span class="phase '+(enemyActing||state.phase==="enemy"?"enemyPhase":"")+'">'+(enemyActing||state.phase==="enemy"?(enemyStage==="taunt"?"VILLAIN TURN · TAUNT":enemyStage==="charge"?"VILLAIN TURN · CHARGE":enemyStage==="impact"?"VILLAIN TURN · RESOLVED":"VILLAIN TURN"):"YOUR TURN")+'</span><span>'+state.board.length+' / 4 DEPLOYED</span></div><div class="board">'+board()+'</div><div class="tableMessage">'+battleHint()+'</div></div><div class="manaBar"><div class="manaLabel"><span>MANA</span><b>'+a.length+' charged</b></div>'+mana()+'</div><div class="handArea"><div class="handSide"><div class="cardBack" aria-label="Cards left in deck"><span>◇</span><strong>'+state.deck.length+'</strong><small>DECK</small></div><div class="discard"><strong>'+state.discard.length+'</strong><span>DISCARD</span></div></div><div class="handFan" data-count="'+state.hand.length+'">'+handFan()+'</div><div class="turnControl"><div class="turnDots">'+Array.from({length:state.maxRounds},(_,i)=>'<i class="'+(i+1<=state.round?"on":"")+'"></i>').join("")+'</div><span>TURN '+state.round+' / '+state.maxRounds+'</span><button class="endTurn" data-act="end" '+(busy||state.outcome||state.phase!=="player"?"disabled":"")+'>'+(busy?"Resolving…":"End turn")+'</button></div></div>'+inspector()+(showResult?resultHTML():"")+'</section>';
 patchBattle(markup);applyBattleStyles();
 document.getElementById("topStatus").textContent="DUEL · "+state.mode.toUpperCase()+" · TURN "+state.round+"/"+state.maxRounds;
 save()
}
function resultHTML(){
 const won=state.outcome==="victory",reason=state.outcome==="timeout"?"The Villain survived the final turn.":"The enterprise could no longer withstand the pressure.";
 return '<section class="resultOverlay '+(won?"victoryOverlay":"defeatOverlay")+'" aria-label="'+(won?"Victory results":"Defeat results")+'"><div class="resultScene">'+(!won?art(state.enemy.art,"defeatPortrait"):"")+'</div><div class="resultShade"></div><div class="resultFinal"><span class="resultVerdict">'+(won?"VICTORY":"DEFEAT")+'</span><h2>'+(won?"The enterprise<br>endures.":state.outcome==="timeout"?"Time ran out.":"Governance has fallen.")+'</h2><p class="resultSummary">'+(won?E(state.enemy.name)+" has been vanquished.":E(reason))+'</p><div class="resultStats"><div><span>Exposure</span><strong>'+state.exposure+'</strong></div><div><span>Trust</span><strong>'+state.trust+'</strong></div><div><span>Turns</span><strong>'+state.round+'</strong></div></div><div class="resultActions"><button class="enterDuel" data-act="rematch">Rematch</button><button class="resumeDuel" data-act="home">Choose another Villain</button></div>'+(won?'<button class="replayFanfare" data-act="replayVictory">♪ Replay victory fanfare</button>':"")+'</div></section>'
}
function render(){view==="lobby"?lobby():renderBattle()}
function choose(id){if(!G.V.some(v=>v.id===id))return;const changed=opponent!==id;opponent=id;startMusic();if(changed)sound("tap");render();if(changed)motion(document.querySelector(".stagePortrait"),[{opacity:.50,transform:"translateX(10px)"},{opacity:1,transform:"none"}],{duration:270,easing:"ease-out"})}
function begin(){if(busy)return;root.replaceChildren();fx.replaceChildren();const next=G.nextCatSchedule(Math.max(catStage,G.catStage(get("grc-vanguard-cat-stage",null),getBool("grc-vanguard-cat-dealt",false))));state=G.create(opponent,Math.random,mode,next.policy);catStage=next.stage;put("grc-vanguard-cat-stage",catStage);view="battle";selected=null;busy=false;dragging=null;showResult=false;enemyActing=false;enemyStage="";enemyReport=null;setTrack("battle");startMusic();render();sound(state.hand.some(c=>c.wipe)?"cat-meow":"draw");banner("DUEL BEGINS",state.enemy.name,"gold",1100)}
function resume(){if(busy||!state||state.outcome)return;view="battle";selected=null;busy=false;showResult=false;enemyActing=false;enemyStage="";enemyReport=null;setTrack("battle");startMusic();render()}
function home(){if(view==="battle"&&busy)return;view="lobby";selected=null;showResult=false;enemyActing=false;enemyStage="";enemyReport=null;setTrack("battle");render()}
function banner(title,detail,style="gold",time=1000){fx.querySelectorAll(".battleBanner").forEach(n=>n.remove());let el=document.createElement("div");el.className="battleBanner "+style;el.style.setProperty("--banner-duration",time+"ms");el.innerHTML="<strong>"+E(title)+"</strong><small>"+E(detail||"")+"</small>";fx.append(el);setTimeout(()=>el.remove(),time)}
const reducedMotion=()=>typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const delay=ms=>new Promise(r=>setTimeout(r,reducedMotion()?Math.min(ms,100):ms));
const beat=ms=>new Promise(r=>setTimeout(r,ms));
function motion(node,frames,options){if(!node||reducedMotion()||typeof node.animate!=="function")return Promise.resolve();try{const a=node.animate(frames,options);return Promise.resolve(a.finished).catch(()=>{})}catch{return Promise.resolve()}}
function center(target){const r=document.querySelector(target)?.getBoundingClientRect();return r?{x:r.left+r.width*.5,y:r.top+r.height*.48}:null}
function sparkAt(target,effect,enemy=false){
 const node=document.querySelector(target),p=center(target);if(!node||!p)return;
 motion(node,[{transform:"translateX(0)"},{transform:"translateX(-5px)",offset:.18},{transform:"translateX(4px)",offset:.35},{transform:"translateX(-2px)",offset:.56},{transform:"translateX(0)"}],{duration:380,easing:"ease-out"});
 let layer=document.createElement("div");layer.className="burst "+(enemy?"redBurst":effect.house||"t");layer.style.left=p.x+"px";layer.style.top=p.y+"px";
 const count=reducedMotion()?0:fullEffects?16:7;for(let i=0;i<count;i++){let a=i*Math.PI*2/count,len=50+Math.random()*65,particle=document.createElement("i");particle.style.setProperty("--dx",Math.cos(a)*len+"px");particle.style.setProperty("--dy",Math.sin(a)*len+"px");particle.style.setProperty("--r",i*360/count+"deg");layer.append(particle)}fx.append(layer);setTimeout(()=>layer.remove(),740)
}
function bolt(from,to,house,enemy=false){if(reducedMotion())return;let a=typeof from==="string"?center(from):from,b=center(to);if(!a||!b)return;const x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y);if(d<10)return;let el=document.createElement("div");el.className="spellBolt "+(enemy?"redBurst":house||"t");el.style.left=a.x+"px";el.style.top=a.y+"px";el.style.width=d+"px";el.style.setProperty("--angle",Math.atan2(y,x)+"rad");fx.append(el);setTimeout(()=>el.remove(),420)}
function floatText(target,txt,cls){let p=center(target);if(!p)return;let el=document.createElement("div");el.className="floating "+cls;el.textContent=txt;el.style.left=p.x+"px";el.style.top=(p.y-18)+"px";fx.append(el);setTimeout(()=>el.remove(),1050)}
function animatePlay(c,where){
 const node=document.querySelector('.playingCard[data-id="'+c.uid+'"][data-where="'+where+'"]'),r=node?.getBoundingClientRect(),el=document.createElement("div");
 if(reducedMotion())return Promise.resolve();
 el.className="flyingCard "+c.h;el.setAttribute("aria-hidden","true");el.inert=true;el.innerHTML=card(c,"gallery");const x=r?r.left+r.width/2:innerWidth*.5,y=r?r.top+r.height/2:innerHeight*.8;el.style.left=x+"px";el.style.top=y+"px";fx.append(el);const dst=center("#dropzone")||{x:innerWidth*.5,y:innerHeight*.45},dx=dst.x-x,dy=dst.y-y;
 return motion(el,[{transform:"translate3d(-50%,-50%,0) scale(.80) rotate(-5deg)",opacity:.92},{transform:"translate3d(calc(-50% + "+dx*.65+"px),calc(-50% + "+(dy*.65-36)+"px),0) scale(1.09) rotate(2deg)",opacity:1,offset:.52},{transform:"translate3d(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px),0) scale(.92) rotate(0deg)",opacity:1,offset:.80},{transform:"translate3d(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px),0) scale(.72)",opacity:0}],{duration:430,easing:"cubic-bezier(.22,.7,.23,1)",fill:"forwards"}).then(()=>el.remove())
}
function animateDraw(previous){const fresh=[...document.querySelectorAll(".handSlot")].filter(n=>!previous.has(n.dataset.key));if(!fresh.length)return;sound(fresh.some(n=>n.querySelector(".playingCard.k"))?"cat-meow":"draw");fresh.forEach((n,i)=>motion(n,[{translate:"-55px 32px",opacity:0,scale:.88},{translate:"0 0",opacity:1,scale:1}],{duration:360,delay:i*105,easing:"cubic-bezier(.15,.76,.3,1)",fill:"backwards"}))}
function flashScreen(house){const el=document.createElement("div");el.className="screenFlash "+(house||"t");fx.append(el);setTimeout(()=>el.remove(),500)}
function effectVisual(e){if(e.secret){duckMusic(.20,1300);sound("cat-victory",1.18);banner("THE FINAL EXCEPTION","All resolve and armor erased","k",1650);flashScreen("k");bolt("#dropzone","#opponent","k");sparkAt("#opponent",e);floatText("#opponent","−"+e.damage+" RESOLVE","damageFloat");return}banner(e.ability,e.text,e.house,1050);const castPoint=center("#dropzone");
 if(e.damage||e.blocked||e.broken){sound(e.broken?"armor-crack":e.damage?"hit":"guard");bolt(castPoint,"#opponent",e.house);sparkAt("#opponent",e);floatText("#opponent",e.damage?"−"+e.damage+" RESOLVE":e.blocked?"BLOCKED":"ARMOR BROKEN","damageFloat");if(e.weakness||e.insight)flashScreen(e.house)}
 if(e.guard||e.heal||e.trust||e.evidence||e.marks){sound("guard");bolt(castPoint,".playerPanel",e.house);sparkAt(".playerPanel",e);if(e.guard)floatText(".playerPanel","+"+e.guard+" GUARD","buffFloat");else if(e.heal)floatText(".playerPanel","−"+e.heal+" EXPOSURE","buffFloat");else if(e.evidence)floatText(".playerPanel","+"+e.evidence+" EVIDENCE","buffFloat");else if(e.marks)floatText(".playerPanel","+"+e.marks+" INSIGHT","buffFloat");else if(e.trust)floatText(".playerPanel","+"+e.trust+" TRUST","buffFloat")}
}
const handKeys=()=>new Set(state.hand.map(c=>"hand-"+c.uid));
async function finishVictory(){
 sound("victory-hit",.92);flashScreen("t");const frame=document.querySelector(".bossFrame");
 motion(frame,[{opacity:1,transform:"scale(1)"},{opacity:.65,transform:"scale(1.06) translateY(-5px)",offset:.26},{opacity:0,transform:"scale(.82) translateY(20px)"}],{duration:920,easing:"ease-out",fill:"forwards"});
 banner("VILLAIN VANQUISHED",state.enemy.name,"gold",1550);await delay(260);setTrack("victory",true);await delay(750);busy=false;showResult=true;renderBattle();document.querySelector(".resultFinal .enterDuel")?.focus({preventScroll:true});
}
async function playAction(id,where){if(busy||!state||state.outcome||view!=="battle"||!Number.isSafeInteger(id)||!["hand","board"].includes(where))return;const c=(where==="board"?state.board:state.hand).find(x=>x.uid===id);if(!c||!(where==="board"?G.canActivate(state,c):G.canPlay(state,c)))return;
 const before=handKeys();busy=true;selected=null;sound("play");renderBattle();await animatePlay(c,where);sound("cast",.82);
 const e=where==="board"?G.activate(state,id):G.play(state,id);renderBattle();if(e){effectVisual(e);animateDraw(before);if(where==="hand"&&c.type!=="Tactic")motion(document.querySelector('.boardSlot .playingCard[data-id="'+id+'"]'),[{opacity:0,transform:"translateY(-12px) scale(.85)"},{opacity:1,transform:"none"}],{duration:340,easing:"ease-out"})}
 await delay(c.wipe?1500:640);if(state.outcome==="victory"){await finishVictory();return}busy=false;if(state.outcome)showResult=true;renderBattle()
}
async function endTurn(){if(busy||!state||state.outcome||view!=="battle"||state.phase!=="player")return;busy=true;enemyActing=true;enemyStage="taunt";enemyReport=null;selected=null;const intent=G.currentIntent(state);renderBattle();banner("VILLAIN TURN",state.enemy.name,"redBanner",1700);
 duckMusic(.40,2900);sound(laughFor(state.enemy.id),1.12);
 let frame=document.querySelector(".bossFrame");motion(frame,[{transform:"scale(1)"},{transform:"scale(1.035) translateY(-3px)",offset:.25},{transform:"scale(1.015) translateY(1px)",offset:.56},{transform:"scale(1.045) translateY(-4px)",offset:.85},{transform:"scale(1)"}],{duration:2350,easing:"ease-in-out"});
 await beat(2600);
 enemyStage="charge";renderBattle();duckMusic(.48,1500);sound("windup",1.05);banner(intent.name,"Incoming: +"+Math.max(0,intent.ex-state.guard)+" exposure · −"+intent.trust+" trust","redBanner",1500);
 frame=document.querySelector(".bossFrame");motion(frame,[{transform:"scale(1)"},{transform:"scale(1.055) translateY(-8px)",offset:.65},{transform:"scale(1.16) translateY(16px)",offset:.89},{transform:"scale(1.04) translateY(6px)"}],{duration:1420,easing:"cubic-bezier(.3,.25,.35,1)"});
 await beat(1430);
 enemyReport=G.enemyAttack(state);enemyStage="impact";renderBattle();const e=enemyReport;if(e){duckMusic(.62,1150);sound("villain-impact",e.guard?.78:1.08);if(e.guard||e.blockedSpecial)sound("guard",.98);bolt("#opponent",".playerPanel",null,true);sparkAt(".playerPanel",e,true);flashScreen("redBurst");floatText(".playerPanel",e.damage?"+"+e.damage+" EXPOSURE":"GUARDED",e.damage?"damageFloat":"buffFloat");banner(e.ability,e.text,"redBanner",2120)}
 await beat(2200);busy=false;enemyActing=false;enemyStage="";enemyReport=null;
 if(state.outcome){showResult=true;renderBattle();document.querySelector(".resultFinal .enterDuel")?.focus({preventScroll:true})}else{const prior=handKeys();G.nextTurn(state);renderBattle();sound("mana-refresh",1.05);animateDraw(prior);banner("YOUR TURN "+state.round,"Mana refreshed · cards drawn","gold",1200)}
}
function runAction(promise){
 Promise.resolve(promise).catch(()=>{
  busy=false;enemyActing=false;enemyStage="";enemyReport=null;selected=null;dragging=null;
  if(!state)return;
  if(state.phase==="enemy"&&!state.outcome)G.nextTurn(state);
  showResult=!!state.outcome;
  render();banner("Action recovered","You can continue the duel.","gold",1800);
 });
}
root.addEventListener("click",e=>{const el=e.target.closest("[data-act]");if(!el||el.disabled)return;let a=el.dataset.act,id=el.dataset.id;
 if(a==="choose")choose(id);else if(a==="mode"&&["story","standard","veteran"].includes(id)){mode=id;startMusic();sound("tap");render()}else if(a==="begin")begin();else if(a==="resume")resume();else if(a==="home")home();else if(a==="rematch"){opponent=state.enemy.id;mode=state.mode;begin()}else if(a==="replayVictory"){setTrack("victory",true)}
 else if(a==="inspect"&&!busy){selected=selected===+id&&selectedWhere===el.dataset.where?null:+id;selectedWhere=el.dataset.where;renderBattle()}
 else if(a==="closeInspect"){selected=null;renderBattle()}else if(a==="tap"&&!busy){if(G.tap(state,+id))sound("tap");renderBattle()}
 else if(a==="tapAll"&&!busy){G.chargeAll(state);sound("mana-refresh",.95);renderBattle()}else if(a==="addMana"&&!busy){G.addMana(state,id);sound("tap");renderBattle()}else if(a==="play")runAction(playAction(+id,"hand"));else if(a==="activate")runAction(playAction(+id,"board"));else if(a==="retire"&&!busy){G.retire(state,+id);selected=null;renderBattle()}
 else if(a==="end")runAction(endTurn());else if(a==="ledger"){const el=document.createElement("dialog");el.className="battleLog";el.innerHTML='<div class="modalHeader"><h2>Battle log</h2><button class="navBtn">Close</button></div><ol>'+state.log.map(x=>"<li>"+E(x)+"</li>").join("")+"</ol>";document.body.append(el);el.querySelector("button").onclick=()=>closeDialog(el);el.addEventListener("close",()=>el.remove());openDialog(el)}
});
root.addEventListener("dblclick",e=>{let c=e.target.closest('.playingCard[data-where="hand"]');if(c&&!busy)runAction(playAction(+c.dataset.id,"hand"))});
root.addEventListener("dragstart",e=>{let c=e.target.closest('.playingCard[data-where="hand"]');if(!c||busy||!G.canPlay(state,state.hand.find(x=>x.uid===+c.dataset.id))){e.preventDefault();return}dragging=+c.dataset.id;e.dataTransfer.setData("text/plain",c.dataset.id);e.dataTransfer.effectAllowed="move";document.getElementById("dropzone")?.classList.add("dropReady")});
root.addEventListener("dragover",e=>{if(dragging&&e.target.closest("#dropzone")){e.preventDefault();e.dataTransfer.dropEffect="move";document.getElementById("dropzone")?.classList.add("dropHover")}});
root.addEventListener("dragleave",e=>{if(e.target.closest("#dropzone")&&!e.relatedTarget?.closest?.("#dropzone"))document.getElementById("dropzone")?.classList.remove("dropHover")});
root.addEventListener("dragend",()=>{dragging=null;document.getElementById("dropzone")?.classList.remove("dropReady","dropHover")});
root.addEventListener("drop",e=>{if(dragging&&e.target.closest("#dropzone")){e.preventDefault();let id=dragging;dragging=null;document.getElementById("dropzone")?.classList.remove("dropReady","dropHover");runAction(playAction(id,"hand"))}});
document.addEventListener("dragover",e=>e.preventDefault());
document.addEventListener("drop",e=>e.preventDefault());
function openDialog(el){if(!el||el.hasAttribute("open"))return;if(typeof el.showModal==="function"){try{el.showModal();return}catch{}}el.setAttribute("open","");el.classList.add("dialogFallback");el.querySelector("button")?.focus()}
function closeDialog(el){if(!el||!el.hasAttribute("open"))return;if(typeof el.close==="function"&&!el.classList.contains("dialogFallback")){el.close();return}el.removeAttribute("open");el.classList.remove("dialogFallback");el.dispatchEvent(new Event("close"))}
function collection(){let filters=document.getElementById("collectionFilters");filters.innerHTML=[["all","All cards"],["b","◈ Bastion"],["o","✧ Oracle"],["t","✦ Tribunal"],["villain","Villains"]].map(([v,l])=>'<button class="navBtn '+(filter===v?"selectedFilter":"")+'" data-filter="'+v+'">'+l+'</button>').join("");let grid=document.getElementById("collectionGrid");grid.innerHTML=(filter==="villain"?"":G.C.filter(c=>filter==="all"||c.h===filter).map(c=>'<article class="archiveCard '+c.h+'">'+art(c.art)+'<div><span>'+houseName(c.h)+' · '+c.type+' · '+c.cost+' mana</span><h3>'+E(c.name)+'</h3><p class="flavor">'+E(c.sub)+'</p><p>'+E(G.description(c))+'</p></div></article>').join(""))+((filter==="all"||filter==="villain")?G.V.map(v=>'<article class="archiveCard villainArchive">'+art(v.art)+'<div><span>Villain · '+v.difficulty+'</span><h3>'+E(v.name)+'</h3><p class="flavor">'+E(v.sub)+'</p><p>'+E(v.flavor)+'</p></div></article>').join(""):"")}
document.getElementById("collectionFilters").addEventListener("click",e=>{let b=e.target.closest("[data-filter]");if(b&&["all","b","o","t","villain"].includes(b.dataset.filter)){filter=b.dataset.filter;collection()}});
document.getElementById("collection").onclick=()=>{filter="all";collection();openDialog(document.getElementById("collectionDialog"))};
const rulesDialog=document.getElementById("rulesDialog");
document.getElementById("rules").onclick=()=>openDialog(rulesDialog);
// Show the existing field manual once per browser/path. Persist only a typed
// acknowledgement on dismissal, never count it as a new duel.
rulesDialog.addEventListener("close",()=>put("grc-vanguard-rules-seen",true));
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeDialog(document.getElementById(b.dataset.close)));
document.getElementById("home").onclick=home;
document.getElementById("effects").onclick=()=>{fullEffects=!fullEffects;put("grc-vanguard-full-effects",fullEffects);syncEffects()};
document.getElementById("sound").onclick=()=>{muted=!muted;put("grc-vanguard-muted",muted);if(!muted)startMusic();syncAudio()};
document.getElementById("volume").oninput=e=>{volume=Math.max(0,Math.min(100,Number(e.target.value)||0));put("grc-vanguard-volume",volume);syncAudio()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.querySelector(".dialogFallback[open]")){closeDialog(document.querySelector(".dialogFallback[open]"));return}if(e.key==="Escape"&&view==="battle"&&selected!==null&&!busy&&!document.querySelector("dialog[open]")){selected=null;renderBattle()}});
syncAudio();syncEffects();render();
if(!getBool("grc-vanguard-rules-seen",false))openDialog(rulesDialog);
