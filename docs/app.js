import {createGameMenu} from "./game-menu.js?v=03022";
import {HELP,showGuide,talentMilestones} from "./field-guide.js?v=03018";
import {RESEARCH_REALMS,ADVERSARY_ANALOGUES,CARD_PRACTICE} from "./council-research.js?v=03008";
import {currentTrial,trialPassed} from "./trials.js";
import {initial,reduce,resumeCampaign,mainTotal,FINAL_BOSS,FINAL_PHASES,canonicalAction,canTap,canTapAll,canPlay,canRemove,enemyIntent,HEROES,HOUSES,CARDS,NORMAL,ENEMIES,MODES,ACTS,VARIANTS,rank,describe,cardEffect,bossPressure,skillDescription,ACTION_LIMIT,MIN_DECK,MAX_DECK,UPGRADE_COST,REST_COST,ARCHETYPES,DEFAULT_ARCHETYPE,RELICS,EXPEDITIONS,level,talentPoints,canLearn,canVisit,poolFor,modeRest,currentChampion,heroName,availableShop,relicOffers,rewardOptions,evolveLegal,actsFor,worldSites,sideRoute,mainCleared,preparationStep,isLegend} from "./engine.js?v=03018";
import {TWIN_COUNSEL} from "./world.js";
import {CHAMPION_ART,FIELD_REPORTS,SUPPLIER_COUNSEL} from "./art-direction.js";
import {forecastImpact} from "./combat-readout.js";
import {suggestCard as chooseSuggestedCard} from "./player-coach.js?v=03018";
import {createLivingTitle} from "./living-title.js?v=02421";
import {renderRealmReport,realmReportCallout} from "./realm-report.js?v=03025";
import {createFX} from "./fx.js?v=02421";
import {normalizeInterludes,pendingInterludes} from "./story-interludes.js";
import {createStoryFilm} from "./story-film.js?v=03025";
import {createAudio} from "./audio.js?v=03021";
import {NARRATIVE_BOSSES,REGIONAL_CHALLENGES,REGIONAL_CHALLENGE_VOICES,narrativeLine,narrativeAct,narrativeBoss,narrativeChampion,riskCrossed} from "./champion-narrative.js?v=03013";
import {createChampionDialogue} from "./champion-dialogue.js?v=03013";
import {CHAMPION_DECLARATIONS,CHAMPION_ORDER,CHAMPION_PROFILES,previousChampion,mayReview} from "./champions.js?v=02701";
import {createCinema} from "./cinema.js?v=03015";
import {battleTitleFor,createEncounterTitle} from "./encounter-title.js";
import {createSpectacle,CAST} from "./spectacle.js?v=03015";
import {attackVariant} from "./attack-voices.js?v=03001";
import {ARCHIVE_KEY,ACHIEVEMENTS,sanitizeArchive,blankArchive,recordArchive,archiveStats,dayKey,dailyChallenge,fulfilledDaily} from "./archive.js?v=03018";
import {CHAPTERS,chaptersFor,LENSES,THREATS,campaignResult,encounterResult} from "./lore.js?v=02707";
import {CASES,CHAMPION_LENSES,GUIDE,decisionCase,practitionerReview,unlockedCases} from "./practitioner.js?v=02600";
import {SYNERGIES,ROLE_PROMPTS,riskRule,synergyCandidates,partnerIds,readySynergies,counterCards,fieldCase,fieldRecord} from "./applied-grc.js?v=02700";
const $=id=>document.getElementById(id),screen=$("screen"),key="vanguard2.campaign.v2",pref="vanguard2.fx.v2",catKey="vanguard2.cat-stage.v2";
let state=null,actions=[],selected="b",selectedSpec="sentinel",mode="story",busy=false,sound=true,saved=null,welcome=true,deckFilter="all",deckScope="all",deckSort="house",scene="title",intro=false,aftermath=false,profile=blankArchive(),runId=null,dailyId=null,archiveFilter="all",hubView="quest",interludeSeen=[];
const gameMenu=createGameMenu({header:$("game-header"),strip:$("game-menu-strip"),trigger:$("game-menu-toggle"),close:$("game-menu-close"),screen});
let researchState=null;
let welcomeScreen="title",growthNotice="",barkTimer=null,finaleScoreStarted=false;
const narrativeSeen=new Set();
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),fx=createFX($("fx"),$("gpu-fx"),()=>{}),audio=createAudio(),cinema=createCinema($("cinema-layer"),fx,audio);
const livingTitle=createLivingTitle();
const storyFilms=createStoryFilm($("story-film"),audio);
const championDialogue=createChampionDialogue($("champion-dialogue"),audio);
const encounterTitle=createEncounterTitle($("encounter-title"),{motion:cinema.motion,cue:variant=>variant==="finale"?audio.effect("boss-thunder",.84):audio.effect("encounter-sting",.88)});
const spectacle=createSpectacle($("spectacle"),audio,cinema.motion);
const read=k=>{try{return localStorage.getItem(k);}catch{return null;}};
const write=(k,v)=>{try{localStorage.setItem(k,v);return true;}catch{return false;}};
try{const raw=read(ARCHIVE_KEY);if(raw&&raw.length<100000)profile=sanitizeArchive(JSON.parse(raw));}catch{}
const validRunId=v=>typeof v==="string"&&/^[a-z0-9-]{1,80}$/.test(v);
const newRunId=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(16).padStart(8,"0")).join("-");
function updateArchive(){if(!state||!runId)return;const updated=recordArchive(profile,state,runId,dailyId),json=JSON.stringify(updated);if(json!==JSON.stringify(profile)){profile=updated;write(ARCHIVE_KEY,json);}}
try{const raw=read(key);if(raw&&raw.length<200000){const parsed=JSON.parse(raw);saved=resumeCampaign(parsed);if(saved){saved.runId=validRunId(parsed.runId)?parsed.runId:"legacy-"+saved.state.version+"-"+saved.state.hero+"-"+saved.state.mode+"-"+saved.state.seed+"-"+saved.state.catPolicy;saved.interludes=normalizeInterludes(parsed.interludes);saved.daily=typeof parsed.daily==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(parsed.daily)?parsed.daily:null;}}}catch{}
sound=read("vanguard2.sound.v1")!=="off";
const guidePref="vanguard2.guide.v1";
$("guide-mode").value=["auto","always","off"].includes(read(guidePref))?read(guidePref):"auto";
$("guide-mode").onchange=()=>{write(guidePref,$("guide-mode").value);if(!busy)render();};
const quality=read(pref);$("quality").value=["auto","ultra","standard","lite"].includes(quality)?quality:"auto";
function setQuality(){const q=$("quality").value;document.body.dataset.quality=q;fx.setLevel(q);write(pref,q);}
setQuality();$("quality").onchange=()=>{resetTilt();setQuality();};
function musicOpponent(){return state?.combat?.enemy===FINAL_BOSS||(!welcome&&state?.phase==="camp"&&state.stage==="finale"&&finaleScoreStarted)?"unaccountable":!!state?.combat?.boss;}
function music(hard=false,restartEnded=false){audio.update(scene,musicOpponent(),{hard,restartEnded});}
function syncSoundButton(){$("audio").textContent=sound?"Sound on":"Sound off";$("audio").setAttribute("aria-pressed",String(sound));}
syncSoundButton();
$("audio").onclick=()=>{sound=!sound;write("vanguard2.sound.v1",sound?"on":"off");syncSoundButton();audio.toggle(sound,scene,musicOpponent());refreshSoundStatus();};
$("archive-open").onclick=()=>{if(!busy){archiveFilter="all";renderArchive();$("records").showModal();}};
$("manual").onclick=()=>$("rules").showModal();$("close").onclick=$("close2").onclick=()=>$("rules").close();
function refreshSoundStatus(){const info=audio.inspect(),name=info.name||"";const label=info.cue==="unaccountable"?"The Price of Dominion":info.cue==="boss"?"The Reckoning":info.cue==="finale"?"Dawn of the Council":info.cue==="defeat"?"The Unfinished Mandate":"The Council's March";$("sound-status").textContent=info.enabled?(name?label+" · "+(name.endsWith(".flac")?"Lossless FLAC":name.endsWith(".mp3")?"MP3":"Local audio")+((info.cue==="unaccountable"&&!name.startsWith("unaccountable-score"))||name.startsWith("vanguard-")||name==="victory.mp3"||name.startsWith("war-score")?" (fallback)":""):"No active cue"):"Sound is off";}
$("sound-settings").onclick=()=>{refreshSoundStatus();$("sound-dialog").showModal();};
$("sound-close").onclick=()=>$("sound-dialog").close();
const musicGain=$("music-volume"),sfxGain=$("sfx-volume"),voiceGain=$("voice-volume");
for(const [el,k] of [[musicGain,"music"],[sfxGain,"sfx"],[voiceGain,"voice"]]){const n=read("vanguard2."+k);if(n!==null&&Number.isFinite(Number(n)))el.value=String(Math.max(0,Math.min(100,Number(n))));}
function setMix(){audio.mix(Number(musicGain.value)/100,Number(sfxGain.value)/100,Number(voiceGain.value)/100);$("music-number").textContent=musicGain.value+"%";$("sfx-number").textContent=sfxGain.value+"%";$("voice-number").textContent=voiceGain.value+"%";write("vanguard2.voice",voiceGain.value);write("vanguard2.music",musicGain.value);write("vanguard2.sfx",sfxGain.value);}
musicGain.oninput=sfxGain.oninput=voiceGain.oninput=setMix;setMix();
function toTitle(){if(busy)return;finaleScoreStarted=false;clearNarrative();audio.reset();cinema.clear();intro=false;aftermath=false;welcome=true;welcomeScreen="title";render(true);music(true);}
$("exit").onclick=toTitle;
function save(){if(!state)return;const savedData={version:state.version,hero:state.hero,mode:state.mode,seed:state.seed,catPolicy:state.catPolicy,actions,runId,daily:dailyId,interludes:interludeSeen,...(state.version>=5?{archetype:state.archetype}:{}),...(state.version>=6?{newGamePlus:state.newGamePlus}:{})};if(!write(key,JSON.stringify(savedData)))$("announce").textContent="Local saving is unavailable; keep this tab open.";saved={state,actions:[...actions],runId,daily:dailyId,interludes:[...interludeSeen]};updateArchive();}
// In-game confirmation works even when an embedded browser suppresses window.confirm.
let pendingExpedition=null;
const restartDialog=$("restart-expedition");
restartDialog.addEventListener("close",()=>{pendingExpedition=null;});
$("restart-cancel").onclick=()=>{pendingExpedition=null;restartDialog.close();};
$("restart-accept").onclick=()=>{
 const pending=pendingExpedition;pendingExpedition=null;
 restartDialog.close();
 if(pending&&welcome&&welcomeScreen==="commission"&&!busy)start(pending.daily,pending.plus,true);
};
function start(daily=false,plus=false,confirmed=false){
 if(plus&&!profile.achievements.includes("six-realms"))return;
 if(!confirmed&&saved&&!(["victory","defeat"].includes(saved.state.phase))){
  pendingExpedition={daily,plus};
  if(!restartDialog.open)restartDialog.showModal();
  return;
 }
 hubView="quest";
 clearNarrative();audio.reset();cinema.clear();aftermath=false;const mandate=daily?dailyChallenge(dayKey()):null;
 const seed=mandate?mandate.seed:crypto.getRandomValues(new Uint32Array(1))[0]||1;const stage=read(catKey),policy=mandate?"off":stage==="1"?"guarantee":stage==="2"?"rare":"off";
 if(!mandate)write(catKey,stage==="1"||stage==="2"?"2":"1");
 runId=newRunId();dailyId=mandate?.date||null;interludeSeen=[];
 finaleScoreStarted=false;state=initial(mandate?.hero||selected,mandate?.mode||mode,seed,policy,16,mandate?DEFAULT_ARCHETYPE[mandate.hero]:selectedSpec,plus);$("announce").textContent="A new expedition begins.";actions=[];intro=true;welcome=false;save();render(true);music(true);void playStory("opening");
}
function openRealmReport(model,final=false,demonstration="",closeLabel=final?"Return to victory":"Continue to the expedition",fromPrologue=false){
 const modal=$("realm-report");if(modal.open)return Promise.resolve();
 $("realm-report-content").innerHTML=renderRealmReport(model,{final,demonstration});
 $("realm-report-close").textContent=closeLabel;$("realm-report-bottom").textContent=closeLabel;
 modal.classList.toggle("rr-from-prologue",fromPrologue&&cinema.motion());
 modal.showModal();modal.scrollTop=0;$("realm-report-title").focus({preventScroll:true});
 return new Promise(resolve=>modal.addEventListener("close",resolve,{once:true}));
}
$("realm-report-close").onclick=$("realm-report-bottom").onclick=()=>$("realm-report").close();
function narrativeID(){return welcome?selectedSpec:narrativeChampion(state);}
function clearBark(){clearTimeout(barkTimer);barkTimer=null;const el=$("champion-bark");if(el)el.hidden=true;}
function clearNarrative(){clearBark();narrativeSeen.clear();growthNotice="";championDialogue.clear();}
function onceNarrative(key){if(narrativeSeen.has(key))return false;narrativeSeen.add(key);return true;}
function voiceLine(key,id=narrativeID()){const line=narrativeLine(id,key);if(line?.voice)void audio.speech(line.voice);}
function speakArrival(){const n=narrativeAct(state);if(intro&&!welcome&&n!==null&&narrativeChampion(state)&&onceNarrative("arrival-"+n)){voiceLine("act-"+n);}}
function portraitReaction(kind){const el=$("progression").open?$("progression-content").querySelector(".champion-portrait"):screen.querySelector(".hero-stat .champion-portrait,.champion-perspective .champion-portrait");if(!el)return;el.classList.remove("reaction-skill","reaction-danger","reaction-growth");el.classList.add("reaction-"+kind);}
function showBark(key,{speak=true}={}){const id=narrativeChampion(state),line=narrativeLine(id,key),el=$("champion-bark");if(!line||!el||scene!=="battle")return;clearBark();el.className="champion-bark "+state.hero;el.innerHTML=championPortrait(id)+'<div><span>'+ARCHETYPES[id].name+'</span><p>“'+line.text+'”</p></div>';el.hidden=false;if(speak)voiceLine(key,id);barkTimer=setTimeout(clearBark,Math.max(4600,Math.min(7200,line.text.length*60)));}
function championPortrait(id){return '<div class="champion-portrait">'+championArt(id)+'</div>';}
function perspective(key,id=narrativeChampion(state),{replay=true}={}){
 const h=ARCHETYPES[id],line=narrativeLine(id,key);if(!h||!line)return "";
 return '<div class="champion-perspective '+h.hero+'">'+championPortrait(id)+'<div><strong>'+h.name+'</strong><p>“'+line.text+'”</p>'+(replay?'<button class="secondary champion-replay" data-do="championLine" data-value="'+key+'">Hear '+h.name.toLowerCase()+'</button>':'')+'</div></div>';
}
function dialogueSpec(key,id=narrativeID(),bossIndex=null){
 const h=ARCHETYPES[id];if(!h||!narrativeLine(id,key))return null;
 const boss=bossIndex===null?null:ENEMIES[NARRATIVE_BOSSES[bossIndex]];
 return {id,key,name:h.name,house:h.hero,place:boss?boss.place:key==="ending"?"The Council restored":"The champion’s perspective",opponent:boss?{name:boss.name,art:boss.art,line:REGIONAL_CHALLENGES[bossIndex],voice:REGIONAL_CHALLENGE_VOICES[bossIndex]}:null,motion:cinema.motion(),speak:sound&&Number(voiceGain.value)>0};
}
async function heroExchange(key,id=narrativeID(),bossIndex=null){const spec=dialogueSpec(key,id,bossIndex);if(spec)await championDialogue.show(spec);}
async function showFilm(id,{reportHandoff=false}={}){
 if(id==="final"){finaleScoreStarted=true;audio.update("final-intro","unaccountable");}
 if(id==="kitty")await encounterTitle.show("Meow.",{variant:"interlude"});
 if(id==="epilogue")await heroExchange("ending");
 await storyFilms.show(id,{reportHandoff,sound,volume:Number((id==="kitty"?sfxGain:voiceGain).value)/100,motion:cinema.motion(),still:reduced.matches,lightweight:fx.actual()==="lite"||navigator.connection?.saveData===true||matchMedia("(pointer: coarse), (max-width: 800px)").matches});
}
async function playStory(id){const reportHandoff=id==="opening"&&!welcome&&!!state;block("Cinematic…");try{await showFilm(id,{reportHandoff});}finally{unblock(true);if(id==="final")music();}if(reportHandoff&&!welcome&&state){await openRealmReport(state,false,"","Continue to the expedition",true);speakArrival();}}
async function showPendingInterludes(){
 const pending=pendingInterludes(state,interludeSeen);if(!pending.length)return;
 const ownsBlock=!busy;if(ownsBlock)block("Cinematic…");
 try{for(const id of pending){interludeSeen.push(id);save();await showFilm(id);}}finally{if(ownsBlock)unblock(true);}
}
function block(reason="Resolving…"){busy=true;screen.setAttribute("aria-busy","true");screen.querySelectorAll("button").forEach(x=>x.disabled=true);const btn=screen.querySelector(".end-turn");if(btn)btn.textContent=reason;}
function unblock(focus=false){busy=false;screen.removeAttribute("aria-busy");render(focus);if(scene!=="battle")screen.focus({preventScroll:true});}
async function commit(a,source=null){
 if(busy||!state||welcome||intro||aftermath)return false;
 if(actions.length>=ACTION_LIMIT){alert("This campaign reached its replay limit. Return to the title to begin again.");return false;}
 const clean=canonicalAction(a),next=clean&&reduce(state,clean);if(!next)return false;
 if(state.phase!=="battle"&&clean.type!=="learn")audio.stopSpeech();
 const old=state,wasBattle=old.phase==="battle",phaseChanged=old.phase!==next.phase,oldBoss=old.combat?.boss,kind=clean.type;
 const cardId=kind==="play"?old.combat.hand[clean.index]:null,cardDef=cardId?CARDS[cardId]:null;
 const spent=wasBattle?old.combat.mana.map((m,i)=>m.state==="charged"&&next.combat?.mana[i]?.state==="spent"?screen.querySelector('[data-do="tap"][data-value="'+i+'"]'):null).filter(Boolean):[];
 growthNotice="";if(narrativeChampion(next)){if(level(next)>level(old))growthNotice="Reached level "+level(next)+(talentPoints(next)>talentPoints(old)?" · New talent point available in camp":level(old)<7&&level(next)>=7?" · +5 starting guard":level(old)<11&&level(next)>=11?" · +1 starting insight and evidence":"");if(kind==="learn")growthNotice="Talent learned: "+ARCHETYPES[next.archetype].talents.find(t=>t.id===clean.id).name;}
 state=next;actions.push(clean);if(state.version>=7&&["prepare","visit"].includes(kind))hubView="quest";save();$("announce").textContent=state.log[0]||"";
 if(kind==="target"){render(false);return true;}
 if(kind==="tap"||kind==="tapAll"){
   render(false);const changed=state.combat.mana.map((m,i)=>m.state==="charged"&&old.combat.mana[i].state!=="charged"?screen.querySelector('[data-do="tap"][data-value="'+i+'"]'):null).filter(Boolean);
   if(changed.length)cinema.tapped(changed);else audio.effect("tap",.45);return true;
 }
 if(kind==="nextAct"){audio.stopSpeech();intro=next.stage!=="finale";}if(["nextAct","decision","reward","route","boss","side"].includes(kind))hubView="quest";
 if(!wasBattle&&next.phase==="battle"){
   clearBark();audio.stopSpeech();block();render(true);music();
   try{
     const title=battleTitleFor(old,next);
     if(title)await encounterTitle.show(title);
     else {cinema.ribbon("FINAL BOSS",ENEMIES[next.combat.enemy].name,"enemy",1300);audio.effect("windup",.43);}
     const n=narrativeBoss(next);if(n!==null)await heroExchange("boss-"+n,narrativeChampion(next),n);
     await cinema.wait(old.stage==="boss"?480:230);
     await cinema.draw([...$("hand").querySelectorAll(".playing-card")],true);
   }finally{unblock();}if(narrativeChampion(next)&&!next.combat.boss&&mainCleared(old)===0&&onceNarrative("ready"))showBark("ready");return true;
 }
 if(wasBattle){
   // State and replay have committed exactly once, even if a tab closes mid animation.
   let celebrated=false;if(kind==="skill")portraitReaction("skill");if(kind==="end"&&old.stability-next.stability>=5)portraitReaction("danger");block(kind==="end"?"Enemy turn…":"Resolving card…");const oldIntent=kind==="end"?enemyIntent(old):null;
   try{
     let playedCinematic=false;
     if(kind==="end"){
       const id=old.combat.enemy,variant=attackVariant(id,old.combat.round),speak=!!variant?.speak&&!oldIntent.negated,entry=variant?.entry,voice=entry?entry.voice:id,line=entry?.line||CAST[id]?.line;
       clearBark();audio.stopSpeech();
       if(!oldIntent.negated){playedCinematic=await spectacle.attack({id,boss:oldBoss,enemyName:ENEMIES[id].name,act:old.act,intent:oldIntent,damage:next.last?.damage??Math.max(0,old.stability-next.stability),blocked:next.last?.blocked??0,cancelled:next.last?.cancelled,prevented:next.last?.prevented,guard:old.combat.guard,speak,variant});}
       if(speak&&!playedCinematic){
         $("announce").textContent=line||oldIntent.description;
         const caption=document.createElement("p");caption.className="enemy-attack-caption";caption.textContent=line||oldIntent.description;screen.querySelector("#encounter")?.append(caption);
         // Lite and reduced-motion routes keep captions visible and allow the player to dismiss narration.
         if(voice)void audio.speech(voice);
       }
       await cinema.enemy(oldIntent,ENEMIES[id].name,oldBoss,old.act,playedCinematic);
       screen.querySelector(".enemy-attack-caption")?.remove();
     }
     else if(kind==="play"||kind==="skill"){if(cardId==="black-cat"||cardId==="receipts"||["design","disorder","equilibrium"].includes(cardId)){clearBark();audio.stopSpeech();}const definition=cardDef||{house:old.hero,effect:{damage:old.hero==="t"}};if(cardId==="black-cat")playedCinematic=await spectacle.cat({id:old.combat.enemy,enemyName:ENEMIES[old.combat.enemy].name,act:old.act});else if(["design","disorder"].includes(cardId))playedCinematic=await spectacle.twin({id:cardId,act:old.act,change:next.last.change});else if(cardId==="equilibrium"){await showFilm("equilibrium");playedCinematic=true;}else if(cardId==="receipts")playedCinematic=await spectacle.receipts({id:old.combat.enemy,act:old.act,verified:old.verified,damage:next.last.damage});if(!playedCinematic)await cinema.cast(source,definition,spent,!!oldBoss&&!!next.last?.won);}
     const last=next.last?.type==="defeat"?{type:"defeat",name:oldIntent?.name,damage:Math.max(0,old.stability-next.stability),blocked:Math.max(0,Math.min(old.combat.guard,oldIntent?.damage||0)),...next.last}:next.last;
     // Land the numerical hit on the visible stability meter before the next hand appears.
     if(kind==="end"){const hp=$("hero-panel")?.querySelector(".life progress");if(hp){hp.value=next.stability;hp.textContent=next.stability;const label=$("hero-panel")?.querySelector(".life b");if(label)label.textContent=next.stability+" / 100";if(cinema.motion()&&old.stability!==next.stability)hp.animate?.([{filter:"brightness(1.9)"},{filter:"brightness(1)"}],{duration:520,easing:"ease-out"});}}
     cinema.impact(last,cardDef?.house||old.hero,oldBoss,playedCinematic,cardDef,old.archetype);
     if(last?.combos?.length){cinema.ribbon("GRC SYNERGY",last.combos.join(" · "),"gold",1500);$("announce").textContent=last.combos.join(". ");}
     if(last?.phaseShift){cinema.ribbon("THE ADVERSARY ESCALATES",old.combat.enemy===FINAL_BOSS?FINAL_PHASES[next.combat.phaseLevel]:ENEMIES[old.combat.enemy].phase,"enemy",1200);cinema.phaseShift($("encounter"));}
     if(phaseChanged){
       clearBark();audio.stopSpeech();
       if(next.phase==="camp"&&next.stage==="finale"){
         await cinema.vanquish(ENEMIES[old.combat.enemy].name,true,false,last?.type==="cat");
         await showPendingInterludes();await showFilm("final");
       }else if(next.phase==="victory"||next.phase==="reward"||next.phase==="actEnd"){
         await cinema.vanquish(ENEMIES[old.combat.enemy].name,oldBoss,next.phase==="victory",last?.type==="cat");
         aftermath=next.phase==="reward";await showPendingInterludes();
         if(next.phase==="victory"&&old.combat.enemy===FINAL_BOSS){audio.update("victory",false,{hard:true});celebrated=true;await showFilm("epilogue");}
       }else await cinema.wait(850);
     }
     else{
       await cinema.wait(last?.phaseShift?850:kind==="end"&&oldBoss?1050:260);render(false);
       if(kind==="end"){cinema.refresh();await cinema.draw([...$("hand").querySelectorAll(".playing-card")],true);cinema.ribbon("ROUND "+state.combat.round,"Your turn","gold",740);}
       else if(kind==="play"||kind==="skill"){
         const retained=old.combat.hand.length-(kind==="play"?1:0),drawn=state.combat.hand.length-retained;
         if(drawn>0)await cinema.draw([...$("hand").querySelectorAll(".playing-card")].slice(-drawn));
       }
     }
   }finally{unblock(phaseChanged);if(phaseChanged)music(next.phase==="victory"&&!celebrated,celebrated);}
   if(!phaseChanged){if(kind==="skill")portraitReaction("skill");else if(kind==="end"&&old.stability-next.stability>=5)portraitReaction("danger");if(kind==="end"&&riskCrossed(old,next)&&onceNarrative("danger-"+old.act+"-"+old.combat.enemy))showBark("danger");}
   if(next.phase==="actEnd")playTrial();
   if(next.phase==="reward"&&oldBoss&&narrativeChampion(next)&&onceNarrative("first-boss-victory"))voiceLine("victory");
   return true;
 }
 render(phaseChanged||kind==="nextAct"||kind==="prepare"||kind==="visit");if($("collection").open)renderDeck();if($("progression").open)renderProgression();if(phaseChanged)music();
 if(phaseChanged||kind==="nextAct")await showPendingInterludes();
 if(kind==="nextAct"&&next.stage==="finale"){block("Cinematic…");try{await showFilm("final");}finally{unblock(true);}}else if(kind==="nextAct")speakArrival();
 if(phaseChanged&&next.phase==="actEnd")playTrial();
 if(growthNotice){portraitReaction("growth");if(kind==="learn"&&onceNarrative("growth"))voiceLine("growth");}
 return true;
}

const count=(xs,k)=>xs.filter(x=>x===k).length;
function art(index,extra=""){return ((index>=0&&index<=20)||(index>=36&&index<=41))?'<div class="art base-card-art base-card-art-'+index+' '+extra+'" aria-hidden="true"></div>':index>=43&&index<=117?'<div class="art rpg-art rpg-art-'+index+' '+extra+'" aria-hidden="true"></div>':index===42?'<div class="art receipts-art '+extra+'" aria-hidden="true"></div>':index===30?'<div class="art cat-art '+extra+'" aria-hidden="true"></div>':'<div class="art sheet'+Math.floor(index/6)+' cell'+index%6+' '+extra+'" aria-hidden="true"></div>';}
function livingArt(c,f){const role=f.wipe?"familiar":f.receipt||f.twin||f.equilibrium?"legend":f.damage?"offense":"ward";return '<div class="card-window '+role+'">'+art(c.art)+'<span class="art-energy" aria-hidden="true"></span><span class="art-glyph" aria-hidden="true">'+(HOUSES[c.house]?.symbol||(f.receipt?"✷":"✶"))+'</span><span class="art-light" aria-hidden="true"></span></div>';}
function suggestCard(){return chooseSuggestedCard(state);}
function unavailableReason(c){const b=state.combat,charged=b.mana.filter(m=>m.state==="charged");if(c.effect.receipt)return "Needs charged mana from all three Houses";if(charged.length<c.cost)return "Needs "+c.cost+" charged mana";if(HOUSES[c.house]&&!charged.some(m=>m.house===c.house))return "Needs "+HOUSES[c.house].name+" mana";return "Not currently playable";}
function comboHint(id,compact=false){
 if(state.version<10)return "";
 const ready=readySynergies(state,id),all=synergyCandidates(state,id).filter(([key])=>state.phase!=="battle"||!state.combat.practice.combos.includes(key));
 if(!all.length&&!counterCards(state,id))return "";
 const rows=all.map(([key,x])=>{const partners=partnerIds(x,id),inDeck=partners.filter(k=>state.deck.includes(k)),names=(inDeck.length?inDeck:partners).map(k=>CARDS[k].name).join(" / ");return x.name+": pair with "+names+". "+x.lesson;});
 const pair=state.phase==="battle"?all.find(([,x])=>partnerIds(x,id).some(k=>k!==id&&state.combat.hand.includes(k))):null;
 const counter=counterCards(state,id)&&!state.combat.practice.counter,title=(counter?"Counters "+riskRule(state).name+". ":"")+rows.join(" ");
 if(!all.length&&!counter)return "";
 return '<span class="combo-tag'+(ready.length?' combo-ready':'')+(counter?' risk-counter':'')+'" title="'+title+'">'+(ready.length?"◆ "+ready[0][1].name+" ready":counter?"◆ Risk counter":pair?"◇ Pair: "+CARDS[partnerIds(pair[1],id).find(k=>k!==id&&state.combat.hand.includes(k))].name:compact?all[0][1].name+" · "+(partnerIds(all[0][1],id).filter(k=>state.deck.includes(k)).map(k=>CARDS[k].name).join(" / ")||"partner not equipped"):"◇ "+all[0][1].name)+'</span>';
}
function card(id,index,reward=false){const c=CARDS[id],able=reward||canPlay(state,index),f=cardEffect(state,id),cls=c.house,up=state.upgrades.includes(id),house=HOUSES[cls],hint=!reward&&able&&coachStep()==="play"&&index===suggestCard()&&!busy;
 return '<button class="playing-card '+cls+(able?" playable":"")+(up?" upgraded":"")+(hint?" recommended":"")+'" data-do="'+(reward?"reward":"play")+'" data-value="'+(reward?id:index)+'" data-card="'+id+'" '+(!able||busy?"disabled":"")+'><div class="card-head"><span>'+(house?house.symbol+" "+house.name:f.receipt?"✷ Three houses":f.twin?"✧ Singular entity":f.equilibrium?"✧ Legendary axis":"✶ Unaligned")+'</span><b class="cost">'+c.cost+'</b></div>'+livingArt(c,f)+'<div class="card-copy"><strong>'+c.name+(up?" +":"")+'</strong><span class="card-type">'+(f.wipe||f.receipt||f.twin||f.equilibrium?"Legendary":(c.rarity==="rare"?"Rare · ":"")+(f.damage?"Attack":f.wardPerRound||f.forecast||f.monitoring?"Ongoing control":"Control"))+'</span><p class="card-mechanics">'+describe(state,id)+'</p>'+comboHint(id)+'<p class="card-lesson"><b>In practice</b> '+LENSES[id]+'</p>'+(hint?'<span class="recommended-note">Suggested play</span>':!reward&&!able&&!busy?'<span class="card-unavailable">'+unavailableReason(c)+'</span>':'')+'</div></button>';
}

function guideLabel(label,id){return label+(showGuide(state,$("guide-mode").value)?' <button type="button" class="guide-mark" data-do="guide" data-value="'+id+'" aria-label="Help: '+HELP[id][0]+'" aria-haspopup="dialog">?</button>':'');}
function guideCue(text){return showGuide(state,$("guide-mode").value)?'<p class="guide-cue">'+text+'</p>':'';}
function hideGuide(){$("field-tooltip").hidden=true;}
function hoverGuide(el){
 if(!el||!Object.hasOwn(HELP,el.dataset.value))return;
 const tip=$("field-tooltip"),[title,body]=HELP[el.dataset.value];tip.textContent=title+": "+body;tip.hidden=false;
 const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
 tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+"px";
 tip.style.top=Math.max(8,Math.min(innerHeight-h-8,r.bottom+8+h<=innerHeight?r.bottom+8:r.top-h-8))+"px";
}
document.addEventListener("pointerover",e=>{const el=e.target.closest?.(".guide-mark");if(el&&e.pointerType!=="touch")hoverGuide(el);});
document.addEventListener("pointerout",e=>{if(e.target.closest?.(".guide-mark")&&!e.target.closest(".guide-mark").contains(e.relatedTarget))hideGuide();});
document.addEventListener("focusin",e=>{const el=e.target.closest?.(".guide-mark");if(el?.matches(":focus-visible"))hoverGuide(el);});
document.addEventListener("focusout",e=>{if(e.target.closest?.(".guide-mark"))hideGuide();});
document.addEventListener("scroll",hideGuide,{capture:true,passive:true});window.addEventListener("resize",hideGuide,{passive:true});
document.addEventListener("keydown",e=>{if(e.key==="Escape")hideGuide();});
$("field-close").onclick=()=>$("field-help").close();
function nextGrowth(){const n=level(state),next=talentMilestones(state).find(x=>x>n);return talentPoints(state)>0?talentPoints(state)+" unspent talent point"+(talentPoints(state)===1?"":"s"):next?"Next talent at level "+next:state.version>=16?"Talent path complete":"No more talent points";}
function progress(v,max,title,cls){return '<div class="meter '+cls+'"><div><span>'+title+'</span><b>'+v+' / '+max+'</b></div><progress value="'+v+'" max="'+max+'">'+v+'</progress></div>';}
function xpMeter(){
 const maximum=state.version>=6?15:9;
 return level(state)>=maximum?progress(90,90,guideLabel("Maximum level reached","xp"),"xp"):progress(state.xp%90,90,guideLabel("XP to level "+(level(state)+1),"xp"),"xp");
}
function talentButton(){
 if(state.version<5)return "";
 const points=talentPoints(state);
 return '<button class="'+(points?'gold':'secondary')+' talent-open" data-do="progression">Level '+level(state)+' · Talents &amp; relics'+(points?' · '+points+' point'+(points===1?'':'s')+' available':' · '+nextGrowth())+'</button>';
}
function stats(){const h=HEROES[state.hero],c=currentChampion(state);return '<aside class="stats"><div class="hero-stat '+state.hero+'">'+(state.version>=5?championPortrait(state.archetype):art(h.art))+'<div><b>'+c.name+'</b><small>'+(state.version>=5?'Level ':'Rank ')+rank(state)+' · '+h.title+'</small></div></div>'+(growthNotice&&state.phase!=="battle"?'<p class="champion-growth-note">'+growthNotice+'</p>':'')+(state.version>=5?xpMeter():'')+progress(state.stability,100,guideLabel("Council stability","stability"),"life")+'<div class="stat"><span>'+guideLabel("Deferred debt","debt")+'</span><b class="'+(state.debt?"danger":"")+'">'+state.debt+'</b></div><div class="stat"><span>'+guideLabel("Verified controls","verified")+'</span><b class="success">'+state.verified+'</b></div><div class="stat camp-stat"><span>'+guideLabel("Renown","renown")+'</span><b>'+state.renown+'</b></div><div class="stat camp-stat"><span>Active deck</span><b>'+state.deck.length+' cards</b></div>'+(state.version>=5?'<div class="stat camp-stat"><span>'+guideLabel("Relics","relics")+'</span><b>'+state.relics.length+'/3</b></div><div class="stat camp-stat"><span>'+guideLabel("Talent points","talents")+'</span><b>'+talentPoints(state)+'</b></div>':'')+'</aside>';}

function journal(){return '<h3>Field journal</h3><ol>'+state.log.slice(0,7).map(x=>'<li>'+x+'</li>').join("")+'</ol>';}
function championArt(id){const key=CHAMPION_ART[id];return key?'<div class="art champion-art champion-'+key+'" aria-hidden="true"></div>':art(0);}
function heroPick(){
 const review=welcomeScreen==="last";
 return CHAMPION_ORDER.map(id=>{const h=ARCHETYPES[id],on=selectedSpec===id;return '<button class="tarot-choice '+h.hero+(on?' selected':'')+'" data-do="hero" data-value="'+id+'" aria-pressed="'+on+'" '+(review&&!on?'disabled':'')+' aria-label="'+h.name+' · '+h.title+'" aria-describedby="champion-profile-'+id+'"><span class="tarot-picture"><img src="assets/champion-'+id+'.webp?v=02706" alt="" width="768" height="1152" decoding="async"></span><span class="tarot-caption"><small>'+HOUSES[h.hero].name+'</small><strong>'+h.name+'</strong><span>'+(id==="investigator"?"Threats & dependencies":h.title)+'</span></span><span hidden id="champion-profile-'+id+'">'+CHAMPION_PROFILES[id]+'</span></button>';}).join("");
}
function commissionDetails(){
 const h=ARCHETYPES[selectedSpec];
 return '<div class="commission-identity '+h.hero+'"><span class="commission-house">'+HOUSES[h.hero].symbol+' House '+HOUSES[h.hero].name+'</span><h2>'+h.name+'</h2><p>'+h.title+'</p></div><blockquote class="commission-declaration"><p>“'+CHAMPION_DECLARATIONS[h.id]+'”</p><button class="secondary voice-replay" data-do="hero" data-value="'+h.id+'">Hear declaration</button></blockquote><div class="commission-ability"><strong>'+h.skill+'</strong><p>'+h.trait+'</p><small>'+ROLE_PROMPTS[h.id][0]+'</small></div>';
}
function championProfileMarkup(id){
 const h=ARCHETYPES[id];
 return '<strong class="'+h.hero+'">'+h.name+' · In practice</strong><p>'+CHAMPION_PROFILES[id]+'</p>';
}
function showChampionProfile(id=selectedSpec){
 const panel=$("champion-practice");
 if(panel&&Object.hasOwn(CHAMPION_PROFILES,id)&&panel.dataset.champion!==id){
  panel.innerHTML=championProfileMarkup(id);panel.dataset.champion=id;
 }
}
function commission(){
 const review=welcomeScreen==="last";
 return '<section class="commission-scene"><header class="commission-heading"><button class="secondary commission-back" data-do="title">Back to title</button><div><h1>'+(review?'Your last champion':'Choose your champion')+'</h1><p>'+(review?'Revisit the outcome of your completed expedition.':'Hover or focus a portrait to explore its GRC role. Select to hear its declaration.')+'</p></div></header><div class="tarot-gallery" id="hero-grid" aria-label="Champion classes">'+heroPick()+'</div><p class="commission-browse">Swipe to view all six champions.</p><aside class="champion-practice" id="champion-practice" data-champion="'+selectedSpec+'" aria-label="Practitioner perspective">'+championProfileMarkup(selectedSpec)+'</aside><section class="commission-details" id="commission-details" aria-label="Selected champion" aria-live="polite">'+commissionDetails()+'</section><div class="commission-controls">'+(review?'<div class="commission-review"><button class="secondary" data-do="choose">New expedition</button><button class="gold launch" data-do="resume">Review last campaign</button></div>':'<div class="difficulty"><span id="difficulty-label">Difficulty</span><div class="mode-buttons" id="mode-buttons" role="group" aria-labelledby="difficulty-label">'+modePick()+'</div></div><div class="commission-launch"><button class="gold launch" data-do="start">Begin Expedition</button>'+(profile.achievements.includes("six-realms")?'<button class="secondary launch" data-do="plus">New Game +</button>':'')+'</div>')+'</div>'+(review?'':'<details class="commission-daily"><summary>Daily mandate</summary>'+dailyPanel()+'</details>')+'</section>';
}
function openCommission(review=false){
 audio.stopSpeech();welcomeScreen=review&&mayReview(saved)?"last":"commission";
 if(welcomeScreen==="last"){selectedSpec=previousChampion(saved,ARCHETYPES,DEFAULT_ARCHETYPE);selected=ARCHETYPES[selectedSpec].hero;mode=saved.state.mode;}
 render(true);music();
 if(welcomeScreen==="last"){$("hero-grid").querySelector(".selected")?.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});}
}
function selectChampion(id){
 if(welcomeScreen==="last"&&id!==selectedSpec)return;
 const changed=selectedSpec!==id;selectedSpec=id;selected=ARCHETYPES[id].hero;
 if(changed){for(const card of $("hero-grid").querySelectorAll(".tarot-choice")){const on=card.dataset.value===id;card.classList.toggle("selected",on);card.setAttribute("aria-pressed",String(on));}$("commission-details").innerHTML=commissionDetails();}
 showChampionProfile(id);audio.speech("champion-"+id);
}

function dailyPanel(){const d=dailyChallenge(dayKey());return '<section class="daily-mandate"><div class="daily-icon" aria-hidden="true">✧</div><div><p class="eyebrow">Daily mandate · '+d.date+'</p><h3>'+ARCHETYPES[DEFAULT_ARCHETYPE[d.hero]].name+' · Standard</h3><p>'+d.objective+' Same seed and champion for this date. Daily expeditions don’t advance regular expedition unlocks.</p></div><button class="secondary" data-do="daily">Begin daily expedition</button></section>';}
function title(){
 const continuing=saved&&!["victory","defeat"].includes(saved.state.phase);
 return '<section class="title-scene"><div class="title-backdrop" aria-hidden="true"></div><canvas id="living-citadel" class="living-citadel" aria-hidden="true"></canvas><div class="title-content"><div class="game-mark"><div class="logo-cat" aria-hidden="true"><img src="assets/logo-cat.webp" alt=""><span class="cat-tail"></span></div><div class="brand-title"><span>GRC:</span> VANGUARD</div><div class="title-rule"></div></div><h1>The Governance Wars</h1><p class="lede">Every control has a cost. Every exception has a consequence. Every deferred decision is coming due.</p><div class="title-actions">'+(continuing?'<button class="gold" data-do="resume">Continue expedition</button>':"")+'<button class="'+(continuing?"secondary":"gold")+'" data-do="choose">New expedition</button>'+(saved&&!continuing?'<button class="secondary" data-do="lastCampaign">Last campaign</button>':"")+'</div></div></section>';
}
const DIFFICULTY_HELP=Object.freeze({
 story:"For your first expedition. Weaker enemies, faster opening mana growth, generous recovery and one emergency rescue per battle.",
 standard:"A tactical challenge. One new mana source per round, stronger enemies and less recovery. Plan your deck and defend against enemy intents.",
 veteran:"For experienced players. One new mana source per round, the strongest enemies and scarce recovery. Every decision matters."
});
function modePick(){return Object.entries(MODES).map(([id,m])=>'<div class="mode-choice'+(mode===id?' current':'')+'"><button data-do="mode" data-value="'+id+'" aria-pressed="'+(mode===id)+'" aria-describedby="difficulty-'+id+'" class="'+(mode===id?"selected":"")+'">'+m.label+(id==='story'?' · Recommended':'')+'</button><span class="difficulty-tip" id="difficulty-'+id+'" role="tooltip">'+DIFFICULTY_HELP[id]+'</span></div>').join("");}
function actProgress(){return '<div class="act-progress" aria-label="Campaign progression">'+actsFor(state).map((a,i)=>'<div class="'+(state.act>i||state.act===i&&state.phase==="actEnd"?"done":state.act===i?"current":"future")+'" '+(state.act===i?'aria-current="step"':'')+'><span class="act-number">'+chaptersFor(state)[i].roman+'</span><div><b>'+a.name+'</b><small>'+chaptersFor(state)[i].theme+'</small></div><span class="act-check">'+(state.act>i||state.act===i&&state.phase==="actEnd"?"✓":state.act===i?"●":"○")+'</span></div>').join("")+'</div>';}
function actIntro(){
 const a=actsFor(state)[state.act],ch=chaptersFor(state)[state.act];return '<section class="act-intro '+(state.version>=6?"world-campaign ":"")+'act-'+state.act+'"><div class="act-intro-art"></div><div class="act-intro-content"><p class="eyebrow">The Governance Wars · Campaign</p><span class="roman-seal">'+ch.roman+'</span><p class="eyebrow">Act '+ch.roman+' · '+ch.setting+'</p><h1>'+a.name+'</h1><p class="act-theme">'+ch.theme+'</p><p class="lede">'+a.story+'</p><div class="mission"><b>Mandate</b><p>'+ch.mission+'</p></div>'+perspective('act-'+state.act)+'<button class="gold" data-do="enterAct">Enter Act '+ch.roman+'</button>'+actProgress()+'</div></section>';
}
function worldMap(){return '<div class="world-map '+(state.version>=6?"six-map":"")+'" aria-label="World map and chapter progression"><div class="map-shade"></div><div class="map-nodes">'+actsFor(state).map((a,id)=>'<div class="map-node node-'+id+(state.act===id?" current":state.act>id?" done":" future")+'"><span class="map-pin">'+(state.act>id?"✓":String(id+1))+'</span><div><b>'+a.region+'</b><small>'+(state.routes[id]?ENEMIES[state.routes[id]].place:a.name)+'</small></div></div>').join("")+'</div></div>';}
function path(){const a=actsFor(state)[state.act],r=state.routes[state.act],decision=state.decisions.find(x=>x.act===state.act);return '<ol class="campaign-path"><li class="'+(state.stage==="route"&&state.phase==="camp"?"current":r?"done":"")+'"><span>Ⅰ</span><div><b>Intervene</b><small>'+(r?ENEMIES[r].place:"Choose your route")+'</small></div></li><li class="'+(state.phase==="decision"||state.phase==="reward"&&state.combat&&!state.combat.boss?"current":decision?"done":"")+'"><span>Ⅱ</span><div><b>Decide</b><small>'+(decision?a.choices.find(x=>x.id===decision.id).name:a.decision)+'</small></div></li><li class="'+(state.stage==="boss"&&state.phase==="camp"?"current":state.phase==="actEnd"?"done":"")+'"><span>Ⅲ</span><div><b>Reckon</b><small>'+ENEMIES[a.boss].name+'</small></div></li></ol>';}
function chapter(content,showMap=false){const a=actsFor(state)[state.act];return '<section class="campaign '+(state.version>=6?"world-campaign ":"")+'act-'+state.act+'"><div class="chapter-header"><p class="eyebrow">Act '+(state.act+1)+' of '+actsFor(state).length+' · '+a.region+'</p><h1>'+a.name+'</h1><p class="act-theme">'+chaptersFor(state)[state.act].theme+'</p>'+(dailyId?'<p class="daily-active">Daily mandate · '+dailyChallenge(dailyId).objective+'</p>':'')+'</div>'+actProgress()+'<div class="campaign-layout">'+stats()+'<div class="campaign-main">'+path()+content+(showMap?'<details class="campaign-map"><summary>World map · '+a.region+'</summary>'+worldMap()+'</details>':'')+'</div><aside class="journal">'+journal()+'</aside></div></section>';}
function routeCard(id){const e=ENEMIES[id];return '<button class="route-card" data-do="'+(state.version>=6&&state.stage==="boss"?"side":"route")+'" data-value="'+id+'"><img src="assets/'+e.art+'" alt=""><div><span class="eyebrow">'+e.place+'</span><h3>'+e.name+'</h3><p>'+e.description+'</p><p class="grc-topic">'+THREATS[id]+'</p><span class="text-link">Investigate</span></div></button>';}
function optionalSites(){if(state.version<5)return "";const chosen=state.visits.find(v=>v.act===state.act&&(state.version<6||v.stage===state.stage)),sites=state.version>=6?worldSites(state):EXPEDITIONS[state.act];return '<section class="optional-sites"><div class="scene-heading"><h2>Explore the region</h2><p>'+(chosen?'Site visited. Your decision is recorded in the chronicle.':(state.version>=7?'Choose one site to prepare for the next main encounter. Its consequences become part of the campaign.':'Optional: choose one site before the next main encounter. Costs and consequences are shown.'))+'</p></div><div class="site-grid">'+sites.map(v=>'<button class="site-card" data-do="visit" data-value="'+v.id+'" '+(!canVisit(state,v.id)?'disabled':'')+'>'+art(v.art)+'<div><span class="eyebrow">'+v.type+'</span><strong>'+v.name+'</strong><p>'+v.description+'</p><small>'+v.effect+(state.version>=6?' · +'+v.xp+' XP':'')+'</small>'+(chosen?.id===v.id?'<b class="success">Visited</b>':'')+'</div></button>').join("")+'</div></section>';}
function quartermaster(){if(state.version<5)return "";const offers=availableShop(state);return '<section class="quartermaster"><div class="scene-heading"><h2>Quartermaster</h2><p>'+(offers.length?'One purchase per preparation stage · 2 renown. Bought cards join your collection and automatically equip if there is room in your deck.':'No offers remain for this preparation stage.')+'</p></div>'+guideCue('Renown is your spending currency. Buy a card here or save it for an upgrade or recovery in the workshop.')+(offers.length?'<div class="shop-grid">'+offers.map(id=>{const c=CARDS[id];return '<button class="shop-card '+c.house+'" data-do="buy" data-value="'+id+'" '+(state.renown<2?'disabled':'')+'>'+art(c.art)+'<span><b>'+c.name+'</b><small>'+HOUSES[c.house].name+' · '+c.cost+' mana · 2 renown</small><small>'+describe(state,id)+'</small></span></button>';}).join("")+'</div>':'')+'</section>';}
function camp(){if(state.stage==="finale")return finalCamp();if(state.version>=6)return worldCamp();const a=actsFor(state)[state.act],e=ENEMIES[a.boss],pressure=bossPressure(state);
 const controls='<div class="camp-controls"><button data-do="deck" class="gold">Deck workshop <span>'+state.deck.length+'/'+MAX_DECK+'</span></button><button data-do="rest" '+(state.renown<REST_COST||state.stability===100?"disabled":"")+'>Rest · '+REST_COST+' renown</button><span>Restore up to 20 stability</span>'+(state.version>=5?'<button class="secondary talent-open" data-do="progression">Talents &amp; relics'+(talentPoints(state)?' · '+talentPoints(state)+' available':'')+'</button>':'')+'</div>';
 return chapter('<div class="scene-heading"><p>'+a.story+'</p></div>'+controls+(state.stage==="route"?'<div class="scene-heading"><h2>Where will you intervene?</h2><p>Choose an encounter, or explore an optional site below first. Your decisions will follow you.</p></div><div class="route-grid '+(a.routes.length===1?"single-route":"")+'">'+a.routes.map(routeCard).join("")+'</div>':'<div class="boss-preview"><img src="assets/'+e.art+'" alt=""><div><p class="eyebrow">Act boss</p><h2>'+e.name+'</h2><p>'+e.description+'</p><p class="grc-topic">'+THREATS[a.boss]+'</p><p>Audit consequence: <b>'+pressure.armor+' starting armor</b> · <b>+'+pressure.damage+' base attack pressure</b> before difficulty scaling.</p><button class="gold" data-do="boss">Enter the encounter</button></div></div>')+optionalSites()+quartermaster(),true);
}

function fieldScene(){
 const c=fieldCase(state);if(!c)return "";
 const r=fieldRecord(state),lens=ROLE_PROMPTS[state.archetype][state.stage==="boss"?1:0];
 return '<section class="field-case"><h3>Field decision</h3><p>'+c.scene+'</p><small>'+lens+'</small>'+(r?'<p class="success"><b>'+c.choices[r.id].name+'</b> · '+c.choices[r.id].benefit+'</p><p>'+c.choices[r.id].result+'</p>':'<div class="field-options">'+Object.entries(c.choices).map(([id,x])=>'<button class="secondary" data-do="field" data-value="'+id+'" title="'+x.result+'"><b>'+x.name+'</b><small>'+x.benefit+'</small></button>').join("")+'</div>')+'</section>';
}
function pilgrimage(){
 const step=preparationStep(state),a=actsFor(state)[state.act],arrival=state.stage==="route",ch=chaptersFor(state)[state.act],patron=state.legendPlan.patron,oracle=state.act%2===0?patron:state.legendPlan.other,line=TWIN_COUNSEL[state.act];
 const sequence=(arrival?["briefing","explore","report","shop","deck","ready"]:["explore","report","shop","ready"]),labels={briefing:"Council counsel",explore:"Regional expedition",report:"Field report",shop:"Quartermaster",deck:"Champion workshop",ready:arrival?"Depart":"Face the boss"},idx=sequence.indexOf(step);
 const rail='<ol class="pilgrimage-rail" aria-label="Required preparations">'+sequence.map((k,i)=>'<li class="'+(i<idx?"done":i===idx?"current":"upcoming")+'" '+(i===idx?'aria-current="step"':'')+'><span>'+(i<idx?"✓":i===idx?"◆":"◇")+'</span><b>'+labels[k]+'</b></li>').join("")+'</ol>';
 const heading='<div class="pilgrimage-head"><div><p class="eyebrow">'+(arrival?"Arrival at":"Prepare to confront")+' '+a.region+'</p><h2>'+labels[step]+'</h2></div><span>Step '+(idx+1)+' of '+sequence.length+' · '+state.renown+' renown</span></div>';
 const onward=(id,title)=>'<div class="pilgrimage-onward"><button class="gold" data-do="prepare" data-value="'+id+'">'+title+'</button></div>';
 let content="";
 if(step==="briefing"){
  const first=state.act===0;
  content='<section class="counsel-scene '+oracle+'"><div class="counsel-art"><img src="assets/rpg-'+(oracle==="design"?"115":"116")+'.webp" alt="'+(oracle==="design"?"Design, the Origin":"Disorder, the Forgotten Shape")+'"></div><div class="counsel-text"><p class="eyebrow">The Rule of the Twins · '+ch.theme+'</p><h2>'+CARDS[oracle].name+'</h2><blockquote>“'+line[oracle]+'”</blockquote><div class="counsel-question"><b>The Council’s question</b><p>'+line.question+'</p></div>'+practitionerBrief()+(first?'<p class="omen-promise">A singular power has marked your Council. When the first act reaches its reckoning, '+CARDS[patron].name+' will answer your call.</p>':'<p>Both forces endure. The Council must govern the space between them.</p>')+onward("briefing","Accept the mandate")+'</div></section>';
 }else if(step==="explore"){
  content='<div class="briefing-note"><b>'+(arrival?"Speak to the region’s people":"Secure a final advantage")+'</b><p>Choose one site. Its findings are permanent for this stage; optional combat remains your choice.</p></div>'+optionalSites();
 }else if(step==="report"){
  const v=state.visits.find(v=>v.act===state.act&&v.stage===state.stage),site=worldSites(state).find(x=>x.id===v.id);
  const result=site.legend&&state.legendSpent.includes(site.legend)?"The shrine remembers your earlier invocation. The control is verified, but a singular entity cannot be called twice.":site.effect;
  content='<section class="expedition-report"><div class="expedition-art">'+art(site.art)+'</div><div><p class="eyebrow">'+site.type+' · Expedition concluded</p><h2>'+site.name+'</h2><p>'+(FIELD_REPORTS[site.id]||site.description)+'</p><div class="counsel-question"><b>Finding recorded</b><p>'+result+' · +'+site.xp+' XP</p></div><p>Regional reputation '+state.reputation[state.act]+' · '+state.verified+' verified controls · '+state.debt+' accepted debt</p>'+fieldScene()+onward("report",state.version>=10&&!fieldRecord(state)?"Continue without field decision":"Record the findings")+'</div></section>';
 }else if(step==="shop"){
  content='<div class="briefing-note"><b>The quartermaster awaits</b><p>'+SUPPLIER_COUNSEL[state.act]+'</p><p>Buy one card for 2 renown, save your funds, or upgrade a card in the deck workshop. Buying is optional.</p></div>'+quartermaster()+onward("shop","Confirm supplies");
 }else if(step==="deck"){
  const attacks=state.deck.filter(id=>CARDS[id].effect.damage).length;
  content='<section class="workshop-review"><div class="briefing-note"><b>Set your strategy</b><p>Review your attacks, remaining stability, and the available talent or relic options. Changes are optional, but confirm the Council is ready.</p></div><div class="readiness-stats"><div><b>'+state.deck.length+'</b><small>Cards equipped</small></div><div><b>'+attacks+'</b><small>Direct attack cards</small></div><div><b>'+talentPoints(state)+'</b><small>Talent points available</small></div><div><b>'+state.relics.length+'/3</b><small>Relics</small></div></div><div class="camp-controls"><button class="gold" data-do="deck">Open deck workshop</button>'+talentButton()+'<button data-do="rest" '+(state.renown<REST_COST||state.stability===100?"disabled":"")+'>Rest · 2 renown</button></div>'+onward("deck","Confirm champion readiness")+'</section>';
 }
 return chapter('<section class="pilgrimage">'+rail+heading+(step==="briefing"?guideCue("New to Vanguard? Select the question marks beside campaign and battle statistics for a short explanation. Guidance retires after the first boss; restore it in Settings."):"")+(step!=="deck"&&talentPoints(state)?'<div class="camp-controls">'+talentButton()+'</div>':'')+content+'</section>',false);
}
// The briefing is shown before the encounter, not as a blocking modal.
function manaBrief(mode){
 return '<section class="briefing-note mana-brief"><b>Mana is limited each round</b><p>'+ (mode==="story"?"You cannot tap every source on your first turn. Tap available activates half your starting pool (rounded down), then one new source per round.":"You cannot tap every source at once. Click one dormant source to activate it each round. Tap available recharges only previously activated sources.")+'</p><p>Each card spends tapped mana. Previously activated sources recharge next round; choose at least one source matching the card’s House. Build capacity before playing expensive cards.</p></section>';
}
function worldCamp(){
 if(state.version>=7&&preparationStep(state)!=="ready")return pilgrimage();
 const a=actsFor(state)[state.act],e=ENEMIES[a.boss],pressure=bossPressure(state),side=sideRoute(state),reputation=state.reputation[state.act];
 const tabs=[["quest","Main quest",state.stage==="route"?"Choose a route":"Face the boss"],["explore","Explore","Sites & optional encounters"],["shop","Quartermaster","Buy cards · 2 renown"],["journal","Quest journal","Reputation & decisions"]];
 const realm='<section class="realm-hub"><img src="assets/world-region-'+state.act+'.webp" alt=""><div><p class="eyebrow">'+(state.stage==="route"?"Arrival":"Regional reckoning")+'</p><h2>'+a.region+'</h2><p>'+a.story+'</p><p>Regional reputation <b>'+reputation+'</b> · '+mainCleared(state)+' / '+mainTotal(state)+' main encounters · '+state.sideCleared.length+' optional victories</p></div></section>';
 const hub='<div class="hub-tabs" role="group" aria-label="Regional activities">'+tabs.map(([id,title,detail])=>'<button data-do="hub" data-value="'+id+'" class="'+(hubView===id?"selected":"")+'" aria-pressed="'+(hubView===id)+'"><b>'+title+'</b><small>'+detail+'</small></button>').join("")+'</div><div class="camp-controls"><button data-do="deck" class="gold">Deck workshop '+state.deck.length+'/'+MAX_DECK+'</button>'+talentButton()+'<button data-do="rest" '+(state.renown<REST_COST||state.stability===100?"disabled":"")+'>Rest · 2 renown</button></div>';
 const quest=state.stage==="route"?(state.version>=12&&state.act===0?manaBrief(state.mode):'')+'<div class="scene-heading"><h2>Choose your intervention</h2><p>Both routes advance the main quest. After your field battle and Council decision, complete the boss preparations to unlock an optional investigation for extra XP, renown and a reward.</p></div><div class="route-grid">'+a.routes.map(routeCard).join("")+'</div>':'<div class="boss-preview"><img src="assets/'+e.art+'" alt=""><div><p class="eyebrow">Regional boss</p><h2>'+e.name+'</h2><p>'+e.description+'</p><p class="grc-topic">'+THREATS[a.boss]+'</p><p>Residual risk: <b>'+pressure.armor+' starting armor</b> · <b>+'+pressure.damage+' attack pressure</b></p><button class="gold" data-do="boss">Face the boss</button></div></div>';
 const sideNotice=side?'<section class="briefing-note side-quest"><b>Optional investigation available · '+ENEMIES[side].name+'</b><p>Win an extra battle for 80 XP, 2 renown, regional reputation and a choice of reward. Return here before facing the boss.</p><button class="secondary" data-do="side" data-value="'+side+'">Investigate '+ENEMIES[side].name+'</button></section>':state.stage==="boss"&&state.sideCleared.includes(state.act)?'<p class="success">Optional investigation completed in this realm.</p>':'';
 const explore=optionalSites()+(side?'<section class="side-quest"><div class="scene-heading"><h2>Optional investigation</h2><p>Earn XP, reputation and a reward. Return to this hub afterward.</p></div>'+routeCard(side)+'</section>':state.stage==="route"?'<p class="subtle">An optional combat investigation unlocks after the main field encounter.</p>':'<p class="success">Regional side investigation complete.</p>');
 const quests='<section class="quest-journal"><h2>The Council’s record</h2>'+actsFor(state).map((a,i)=>'<article><strong>'+a.region+'</strong><small>Reputation '+state.reputation[i]+' · '+(state.cleared.includes(a.boss)?"Liberated":i===state.act?"Current region":"Awaiting mandate")+'</small><p>'+a.theme+'</p></article>').join("")+'<p>Decisions: '+state.decisions.length+' · Verified controls: '+state.verified+' · Deferred debt: '+state.debt+'</p></section>';
 return chapter(hub+(hubView==="explore"?explore:hubView==="shop"?quartermaster():hubView==="journal"?quests:sideNotice+quest)+realm,true);
}
function finalCamp(){const e=ENEMIES[FINAL_BOSS];return '<section class="finale-gate"><img class="finale-gate-art" src="assets/'+e.art+'" alt="The Unaccountable"><div class="finale-gate-copy"><p class="eyebrow">Final encounter · Beyond the Crimson Citadel</p><h1>The Unaccountable</h1><p class="lede">The six realms are liberated. Yet the consequences of every unowned risk have taken a single form. Enter the Hollow Council and bring the war to its conclusion.</p><div class="final-gate-stats"><span><b>'+state.verified+'</b>Verified controls</span><span><b>'+state.debt+'</b>Deferred debt</span><span><b>'+state.stability+'%</b>Stability</span></div><p>Your verified controls curtail the adversary’s defenses. Outstanding debt strengthens its attacks. Prepare your deck and confront the source of systemic failure.</p><ol class="final-phase-list">'+FINAL_PHASES.map((x,i)=>'<li>'+["I","II","III"][i]+' · '+x+'</li>').join("")+'</ol><div class="final-gate-actions"><button class="gold" data-do="boss">Enter the Hollow Council</button><button data-do="deck">Deck workshop</button><button data-do="progression">Champion readiness</button><button data-do="storyFinal">Replay the omen</button></div></div></section>';}
function battleHeader(){const b=state.combat,e=ENEMIES[b.enemy],ch=chaptersFor(state)[state.act];return '<div class="battle-heading-text"><p class="eyebrow">'+(b.enemy===FINAL_BOSS?"Final confrontation · "+FINAL_PHASES[b.phaseLevel]:"Act "+ch.roman+" · "+actsFor(state)[state.act].name+" · "+e.place)+'</p><h1>'+e.name+'</h1><p class="grc-topic">'+THREATS[b.enemy]+'</p></div><div class="round-readout"><div class="encounter-track" aria-label="'+mainCleared(state)+' main encounters cleared out of '+mainTotal(state)+'">'+Array.from({length:mainTotal(state)},(_,i)=>'<span class="'+(i<mainCleared(state)?"done":i===mainCleared(state)?"now":"")+'">'+(i<mainCleared(state)?"✓":i%2===1?"◆":"◇")+'</span>').join("")+'</div><span class="round">'+(b.enemy===FINAL_BOSS?"FINAL BOSS · ":b.boss?"ACT BOSS · ":"FIELD ENCOUNTER · ")+'Round '+b.round+' / '+(state.version>=12?16:12)+'</span><button class="battle-menu secondary" data-do="battleMenu" aria-controls="game-header" aria-expanded="'+gameMenu.isOpen()+'">Menu</button></div>'; }
function heroPanel(){const b=state.combat;return stats()+'<div class="tokens"><div><span>'+guideLabel("Guard","guard")+'</span><b>'+b.guard+(b.reserveGuard||b.wardPerRound?' <small>(+'+(b.reserveGuard+(b.wardPerRound||0))+' next)</small>':'')+'</b></div><div><span>'+guideLabel("Insight","insight")+'</span><b>'+b.insight+'</b></div><div><span>'+guideLabel("Evidence","evidence")+'</span><b>'+b.evidence+'</b></div></div><button class="hero-skill '+state.hero+(coachStep()==="skill"?" coach-action":"")+'" data-do="skill" '+(busy||b.heroUsed?"disabled":"")+'><b>'+currentChampion(state).skill+'</b><small>'+(b.heroUsed?(state.version>=5&&state.mode==="story"?"Recharges periodically in Story":state.version>=12?"Recharges on round "+(b.round+3-(b.round-1)%3):"Used this encounter"):skillDescription(state))+'</small></button>'+(state.version>=5?'<div class="ongoing-status">'+(b.wardPerRound?'Ward +'+b.wardPerRound+'/round · ':'')+(b.forecast?'Insight +'+b.forecast+'/round · ':'')+(b.monitoring?'Evidence +'+b.monitoring+'/round · ':'')+(b.counterSpecial?'Special counter ready':'')+'</div>':'');}

function enemyStatus(){const b=state.combat;return (b.adds?.length?'<div class="target-row"><button data-do="target" data-value="main" aria-pressed="'+(b.target==="main")+'">Main enemy</button>'+b.adds.map(x=>'<button data-do="target" data-value="'+x.id+'" aria-pressed="'+(b.target===x.id)+'">Dependency '+x.hp+'/'+x.maxHp+' · +'+x.pressure+' pressure</button>').join("")+'</div>':"")+progress(b.hp,b.maxHp,"Enemy resolve","enemy")+'<span class="armor">Armor '+b.armor+(b.weakpoints?' · Weakpoints '+b.weakpoints:'')+(b.phaseLevel===2?" · Critical phase":b.phaseLevel?" · Enraged":"")+(b.variant&&b.variant!=="normal"?" · "+VARIANTS[b.variant].name:"")+'</span>';}
function intentPanel(){
 const a=enemyIntent(state);
 if(a.negated)return '<strong>Enemy attack cancelled</strong><h3>Objection sustained</h3><p>0 projected damage</p><small>The Receipts cancels the entire next attack.</small>';
 const impact=forecastImpact(state,a);
 return '<strong>'+(busy?"Resolving action":"Next enemy action")+'</strong><h3>'+a.name+'</h3><p class="impact-readout"><span>'+impact.incoming+' incoming</span><span>'+impact.guarded+' guarded</span><b class="'+(impact.loss?"impact-loss":"impact-safe")+'">'+impact.loss+' stability loss</b></p><small>'+a.description+'</small>'+(a.tactic?'<small class="tactic-reason">'+a.tactic+'</small>':'')+(a.countered?'<small class="success">Special effect countered</small>':'')+(a.risk?'<small class="risk-intent '+(a.riskCountered?"success":"")+'" title="'+riskRule(state).lesson+'">'+a.risk+' · '+(a.riskCountered?"countered · +1 evidence after attack":a.riskDamage?"+"+a.riskDamage+" incoming":a.riskArmor?"+"+a.riskArmor+" armor next turn":"respond for +1 evidence")+'</small>':'');
}
function controls(){const b=state.combat,charged=b.mana.filter(m=>m.state==="charged").length,ready=canTapAll(state),growth=Math.min(b.growthRemaining||0,b.mana.filter(m=>m.state==="dormant").length);
 return '<div class="mana"><span>'+guideLabel("Mana","mana")+' <b>'+charged+' tapped</b>'+(state.version>=12?'<small class="mana-growth">'+growth+' new source'+(growth===1?'':'s')+' available</small>':'')+(b.resonance?'<span class="resonance-track" aria-label="House resonance">'+["b","o","t"].map(h=>'<span class="'+h+(b.resonance[h]===2?' active':'')+'" title="'+HOUSES[h].name+' resonance: '+b.resonance[h]+'/2">'+HOUSES[h].symbol+' '+b.resonance[h]+'/2</span>').join("")+'</span>':'')+'</span><div class="mana-sources">'+b.mana.map((m,i)=>'<button data-do="tap" data-value="'+i+'" class="source '+m.house+' '+m.state+'" title="'+HOUSES[m.house].name+' · '+(m.state==="dormant"?(canTap(state,i)?"Activate this source now":"Not yet available: attune on a later round"):m.state==="spent"?"Spent until next round":m.state)+'" aria-label="'+HOUSES[m.house].name+' mana '+(i+1)+': '+m.state+'" '+(busy||!canTap(state,i)?"disabled":"")+'>'+'<span class="mana-rune">'+HOUSES[m.house].symbol+'</span><small>'+(m.state==="dormant"&&canTap(state,i)?"attune":m.state)+'</small></button>').join("")+'</div><button class="secondary '+(coachStep()==="tap"?"coach-action":"")+'" data-do="tapAll" '+(busy||!ready?"disabled":"")+'>'+(state.version>=12?'Tap available':'Tap all')+'</button></div><button class="gold end-turn '+(coachStep()==="end"?"coach-action":"")+'" data-do="end" '+(busy?"disabled":"")+'>'+(busy?"Resolving…":"End turn")+'</button>';
}
function coachStep(){if(state?.mode!=="story"||state.phase!=="battle"||busy)return "";const b=state.combat;if(canTapAll(state))return "tap";if(suggestCard()>=0)return "play";if(!b.heroUsed)return "skill";return "end";}
function storyHint(){if(!busy&&state.last?.prevented&&showGuide(state,$("guide-mode").value))return "A special effect was prevented. Evidence or a countering control protects against disruption; Guard absorbs damage.";if(!busy&&state.version>=10){const b=state.combat;if(state.mode==="story"&&coachStep()==="play"){const i=suggestCard(),c=b.hand[i],ready=readySynergies(state,c);if(ready.length)return "Suggested: "+CARDS[c].name+" completes "+ready[0][1].name+".";if(counterCards(state,c)&&!b.practice.counter)return "Suggested: "+CARDS[c].name+" counters "+riskRule(state).name+".";}}
 if(busy)return "Resolving the encounter. Watch the enemy’s action.";if(state.mode!=="story")return state.version>=12?"Only one new source per round. Click an available dormant source; Tap available recharges activated sources. Match at least one House.":"Match mana to the card’s house. Review incoming loss, guard and evidence before ending your turn.";const b=state.combat,i=suggestCard(),step=coachStep();if(step==="tap")return state.version>=12?"1 · Mana is limited: Tap available activates only your permitted sources. Recharge and unlock more each round.":"1 · Charge your resources: select Tap all. Charged mana pays for cards of matching houses.";if(step==="play")return "2 · Cast controls: "+CARDS[b.hand[i]].name+" is suggested. Attacks reduce resolve; controls build guard or evidence.";if(step==="skill")return "3 · Use your free champion ability before ending the turn.";return "4 · End turn when ready. Read the enemy’s projected stability loss first; mana and cards refresh next round.";}
function handHeader(){const b=state.combat;return '<div class="hand-title"><h2>Your hand</h2><span>'+b.hand.length+' cards</span>'+(state.version>=7&&b.hand.some(isLegend)?'<b class="legend-ready">Legendary power available · carries forward until played</b>':'')+(b.practice?.combos.length?'<span class="combo-count" title="Completed combinations this encounter">◆ '+b.practice.combos.length+' synergies · '+SYNERGIES[b.practice.combos.at(-1)].name+'</span>':'')+'</div><div><span class="pile-count">'+b.draw.length+' draw · '+b.discard.length+' discard · '+b.played.length+' played</span></div>';}
function hand(){return state.combat.hand.map((id,i)=>card(id,i)).join("")||'<p class="empty">No cards in hand. End your turn to draw again.</p>';}
function battle(){const id=state.combat.enemy,e=ENEMIES[id];return '<section class="battle '+(state.version>=6?"world-campaign ":"")+'act-'+state.act+'"><div class="battle-heading" id="battle-heading">'+battleHeader()+'</div><div class="battle-layout"><div id="hero-panel" class="player-panel">'+heroPanel()+'</div><div class="encounter encounter-'+id+(state.combat.boss?" boss-arena":"")+'" id="encounter"><div class="arena-landscape" aria-hidden="true"></div><div class="arena-mist" aria-hidden="true"></div><img class="enemy-art battle-actor" src="assets/'+e.art+'" alt="'+e.name+'"><div class="arena-glow"></div><div class="arena-sigil"></div><div class="arena-foreground" aria-hidden="true"></div><div class="enemy-info" id="enemy-info">'+enemyStatus()+'</div><div class="enemy-intent" id="intent">'+intentPanel()+'</div><div class="feedback" id="hit-feedback" aria-hidden="true"></div><div id="champion-bark" class="champion-bark" role="status" hidden></div></div></div><div class="combat-controls" id="combat-controls">'+controls()+'</div><div class="hand-header" id="hand-header">'+handHeader()+'</div><p class="hand-hint" role="status">'+storyHint()+'</p><div class="hand-table"><div id="draw-stack" class="draw-stack" aria-hidden="true"><div>✦</div><small>DECK</small></div><div class="hand" id="hand">'+hand()+'</div></div></section>';}

function updateBattle(){const prevScroll=$("hand").scrollLeft;const oldHP=$("enemy-info").querySelector("progress")?.value,oldLife=$("hero-panel").querySelector("progress")?.value;const active=document.activeElement,action=active?.dataset?.do,value=active?.dataset?.value;
 $("battle-heading").innerHTML=battleHeader();$("hero-panel").innerHTML=heroPanel();$("enemy-info").innerHTML=enemyStatus();$("intent").innerHTML=intentPanel();$("combat-controls").innerHTML=controls();$("hand-header").innerHTML=handHeader();$("hand").innerHTML=hand();$("hand").scrollLeft=prevScroll;const hint=screen.querySelector(".hand-hint");if(hint)hint.textContent=storyHint();
 if(cinema.motion()){for(const [el,prev] of [[$("enemy-info").querySelector("progress"),oldHP],[$("hero-panel").querySelector("progress"),oldLife]]){if(el&&prev!==undefined&&el.value!==prev)el.animate?.([{filter:"brightness(1.8)"},{filter:"brightness(1)"}],{duration:450,easing:"ease-out"});}}
 if(action==="play"||action==="tapAll"){(screen.querySelector(".playing-card:not(:disabled)")||screen.querySelector(".end-turn:not(:disabled)"))?.focus({preventScroll:true});}else if(action&&["tap","skill","end"].includes(action)){const match=[...screen.querySelectorAll("button[data-do]")].find(el=>el.dataset.do===action&&el.dataset.value===value&&!el.disabled);match?.focus({preventScroll:true});}
}
function caseMarkup(c,heading="GRC in practice"){
 if(!c)return "";
 return '<section class="practitioner"><h3>'+heading+'</h3><p>'+c.scenario+'</p>'+(c.id&&ADVERSARY_ANALOGUES[c.id]?'<p class="practice-analogue"><b>In the profession:</b> '+ADVERSARY_ANALOGUES[c.id]+'</p>':'')+'<p><b>Evidence to seek:</b> '+c.test+'</p><details><summary>'+c.question+'</summary><p>'+c.answer+'</p></details></section>';
}
function practitionerBrief(){
 const c=decisionCase(state);return c?'<div class="practitioner"><h3>Practitioner brief</h3><p>'+c.context+'</p><p><b>Your champion’s lens:</b> '+(CHAMPION_LENSES[state.archetype]||"Identify evidence and accountable ownership.")+'</p></div>':"";
}
function practitionerRecord(){
 const r=practitionerReview(state);
 return '<section class="practitioner practitioner-record"><h3>Practitioner review</h3><p>'+r.recorded+' of '+r.rows.length+' regional decisions recorded · '+r.verification+' verification choices · '+r.deferral+' immediate-relief choices</p><p><b>Next steps through your champion’s lens:</b> '+r.lens+'</p>'+(state.practice?'<p><b>Applied practice:</b> '+state.practice.combos.length+' distinct synergies · '+state.practice.counters+' risk responses · '+state.practice.field.length+' field decisions</p>':'')+'<p>These are decisions made within the simulation, not proof of real control effectiveness or a professional competency rating.</p><details><summary>Review your decisions and follow-up actions</summary><div class="practitioner-rows">'+r.rows.map(x=>'<article><h4>'+x.act+'</h4><p><b>'+x.choice+'</b></p><p>'+x.next+'</p></article>').join("")+'</div></details>'+(state.practice?.field.length?'<details><summary>Review field decisions</summary><div class="practitioner-rows">'+state.practice.field.map(x=>{const c=fieldCase({...state,act:x.act,stage:x.stage}).choices[x.id];return '<article><h4>'+actsFor(state)[x.act].name+' · '+(x.stage==="boss"?"Boss preparation":"Arrival")+'</h4><p>'+c.name+'</p><p>'+c.result+'</p></article>';}).join('')+'</div></details>':'')+'</section>';
}
function researchReading(index){return $("research-"+index)?.innerHTML||"";}
function openCouncilReading(){
 const modal=$("council-reading");
 if(welcome||state?.phase!=="victory"||modal.open)return;
 $("council-reading-content").innerHTML=researchReading("final");
 modal.showModal();$("council-reading-title").focus({preventScroll:true});
}
function researchScene(){
 const index=state.act,a=actsFor(state)[index],ch=chaptersFor(state)[index],final=index===5;
 return '<section class="council-research"><article class="research-parchment"><header><p class="research-kicker">Act '+ch.roman+' · '+a.region+' liberated</p><h1>For Further Council Research</h1><p class="research-seal" aria-hidden="true">✦</p></header>'+researchReading(index)+'<p class="research-note">Optional reading beyond the game. References open in a new tab and remain in the Hall of Records.</p><footer class="research-footer"><button class="gold" data-do="nextAct">'+(final?'Enter the Hollow Council':'Visit the next realm')+'</button>'+(final?'':'<span>'+actsFor(state)[index+1].region+'</span>')+'</footer></article></section>';
}
function practitionerGuide(p){
 const cases=unlockedCases(p);
 return '<section class="practitioner practitioner-guide"><h3>GRC field guide</h3><p>Real-world concepts behind the campaign. Encounter case files unlock as adversaries are defeated.</p><details><summary>Core concepts</summary><dl>'+GUIDE.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join("")+'</dl></details><details><summary>Card synergies &amp; practice</summary><p>Play both sides of a combination in the same encounter, in either order. Each activates once per encounter. No extra mana or mandatory combo.</p><dl>'+Object.values(SYNERGIES).map(x=>'<dt>'+x.name+'</dt><dd>'+x.a.map(k=>CARDS[k].name).join(' / ')+' + '+x.b.map(k=>CARDS[k].name).join(' / ')+'<p>'+x.lesson+'</p></dd>').join('')+'</dl></details><details><summary>Field cases · '+cases.length+' unlocked</summary>'+(cases.map(c=>caseMarkup(c,c.name)).join("")||'<p>Complete an encounter in a regular expedition to unlock its case.</p>')+'</details><details class="research-archive"><summary>For Further Council Research</summary>'+RESEARCH_REALMS.map((r,i)=>'<details><summary>'+r+'</summary>'+researchReading(i)+'</details>').join("")+'<p>Original learning scenarios; not a framework certification or compliance assessment.</p></details><details class="research-archive"><summary>For Further Council Reading</summary>'+researchReading("final")+'</details></section>';
}
function encounterAftermath(){
 const r=encounterResult(state);if(!r)return reward();
 return '<section class="aftermath-scene '+(state.version>=6?'world-campaign ':'')+'act-'+state.act+(r.boss?' boss-victory':'')+'"><div class="aftermath-landscape" aria-hidden="true"></div><div class="aftermath-halo" aria-hidden="true"></div><div class="aftermath-layout"><div class="aftermath-portrait"><img src="assets/'+r.art+'" alt="'+r.name+'"><div class="victory-medallion" aria-hidden="true"><span>✦</span></div><p class="portrait-caption">Threat contained</p></div><div class="aftermath-content"><p class="eyebrow">Act '+chaptersFor(state)[state.act].roman+' · '+r.place+'</p><p class="aftermath-banner">'+(r.boss?"ACT BOSS DEFEATED":"ENCOUNTER VICTORY")+'</p><h1>'+r.name+' falls</h1><p class="aftermath-resolution">'+r.resolution+'</p><div class="aftermath-evidence"><b>Risk in focus</b><p>'+r.threat+'</p></div>'+(r.cat?'<p class="cat-verdict">The independent examiner has claws. No further questions.</p>':'')+caseMarkup(CASES[state.combat.enemy])+'<div class="aftermath-receipt"><div><b>+'+r.award+'</b><span>Renown earned</span></div><div><b>'+state.stability+'%</b><span>Council stability</span></div><div><b>'+mainCleared(state)+'/'+mainTotal(state)+'</b><span>Encounters cleared</span></div></div>'+(growthNotice?'<p class="champion-growth-note">'+growthNotice+'</p>':'')+(r.boss?perspective("victory"):growthNotice?perspective("growth"):'')+'<button class="gold aftermath-continue" data-do="claim">Claim your reward</button><p class="aftermath-next">'+(r.boss?"The next act awaits after recruitment.":state.combat.side?"Choose your reward, then return to the regional hub before the boss.":"Choose your reward, then decide how the Council addresses the remaining risk.")+'</p></div></div></section>';
}
function reward(){const items=state.rewardChoices,offers=relicOffers(state),equipped=state.relics||[];
 const intro='<div class="scene-heading"><p class="eyebrow">Encounter won · +2 renown'+(state.version>=5?' · +'+(state.combat.boss?120:80)+' XP':'')+'</p><h2>Choose one reward</h2><p>'+(state.version>=5?"Choose a lasting control, recruit a card, replenish resources or restore stability.":"Recruit one card into your collection and active deck, or skip the reward.")+'</p>'+(state.version>=5?'<button class="secondary reward-jump" data-do="cardRewards">Browse card rewards</button>':'')+'</div>';
 const relicSection='<section class="reward-category"><h3>Permanent relics '+guideLabel(equipped.length+'/3',"relics")+'</h3><p>'+(offers.length?"Choose one to equip it immediately for the rest of the expedition.":"All three relic slots are equipped.")+'</p><div class="reward-options">'+offers.map(id=>{const r=RELICS[id];return '<button class="reward-choice relic-choice" data-do="reward" data-value="relic-'+id+'">'+art(r.art)+'<span>'+r.lore+'</span><b>'+r.name+'</b><small>'+r.description+'</small><strong>Equip relic</strong></button>';}).join("")+'</div>'+(equipped.length?'<p class="equipped-summary">Equipped: '+equipped.map(id=>RELICS[id].name).join(" · ")+'</p>':"")+'</section>';
 const resources='<section class="reward-category"><h3>Recovery &amp; resources</h3><p>Address immediate exposure or invest in future controls.</p><div class="reward-options"><button data-do="reward" data-value="recover" class="reward-choice"><span>Restore</span><b>+22 stability</b><small>Invest in resilience</small></button><button data-do="reward" data-value="renown" class="reward-choice"><span>Resources</span><b>+2 renown</b><small>Invest in upgrades</small></button></div></section>';
 return chapter(intro+(state.version>=5?'<div class="reward-priorities">'+relicSection+resources+'</div>':'')+'<section class="reward-category card-rewards" id="card-rewards"><h3>Recruit a card</h3><p>Add a control to your collection; it joins the deck if space permits.</p><div class="reward-grid">'+items.map(id=>card(id,0,true)).join("")+'</div></section><button class="secondary skip" data-do="reward" data-value="skip">Decline reward</button>');
}

function decision(){const a=actsFor(state)[state.act],p=decisionCase(state);return chapter('<div class="decision-scene"><div class="scene-heading"><h2>'+a.decision+'</h2><p>'+a.brief+'</p></div>'+(p?'<div class="practitioner"><h3>Decision brief</h3><p>'+p.context+'</p><p>Choose the tradeoff that fits your situation. Neither action alone establishes real-world assurance.</p></div>':'')+'<div class="decision-options">'+a.choices.map((c,i)=>'<button class="decision-card '+(i?"t":"b")+'" data-do="decision" data-value="'+c.id+'"><span class="decision-icon">'+c.icon+'</span><h3>'+c.name+'</h3><p>'+c.description+'</p>'+(p?'<span class="practitioner-tradeoff"><strong>In practice</strong> '+(c.verified>0?p.verify:p.defer)+'</span>':'')+'<b>'+(c.heal>=0?"+":"")+c.heal+' stability · '+(c.debt>=0?"+":"")+c.debt+' debt · +'+c.verified+' verified</b></button>').join("")+'</div></div>');}
const escapeHTML=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
function playTrial(){const t=currentTrial(state);if(t&&!trialPassed(state))void audio.speech("trial-"+state.act);}
function trialScene(){
 const t=currentTrial(state),passed=trialPassed(state),a=actsFor(state)[state.act];const offset=((state.seed>>>0)+state.act)%3,choices=[...t.choices.slice(offset),...t.choices.slice(0,offset)];
 return '<section class="twin-trial '+t.speaker+'"><div class="trial-art"><img src="assets/rpg-'+(t.speaker==="design"?"115":"116")+'.webp" alt="'+CARDS[t.speaker].name+'"></div><div class="trial-content"><p class="eyebrow">Act '+chaptersFor(state)[state.act].roman+' · '+a.region+' liberated</p><h1>Trials of the Twins</h1><div class="trial-speaker"><h2>'+CARDS[t.speaker].name+'</h2><button class="secondary" data-do="trialVoice">Hear the challenge</button><button class="secondary" data-do="trialStop">Stop voice</button></div><p class="trial-topic">'+t.title+'</p><blockquote>'+escapeHTML(t.prompt)+'</blockquote><div class="trial-choices" role="group" aria-label="Choose your response">'+choices.map(c=>'<button class="trial-choice '+(passed&&c.id===t.correct?'chosen':'')+'" data-do="realmAnswer" data-value="'+c.id+'" '+(passed?'disabled':'')+'>'+escapeHTML(c.text)+(passed&&c.id===t.correct?' · Accepted':'')+'</button>').join("")+'</div><p id="trial-feedback" role="status" class="trial-feedback">'+(passed?escapeHTML(t.explanation):'Consider the situation. Your choice opens the way; you may reconsider without penalty.')+'</p>'+(passed?'<details class="trial-reflection"><summary>Reflect on the realm</summary><p>'+escapeHTML(a.epilogue)+'</p><p>'+escapeHTML(chaptersFor(state)[state.act].lesson)+'</p></details>':'')+'<button class="gold" data-do="research" '+(!passed?'disabled':'')+'>Continue</button></div></section>';
}
function actEnd(){if(currentTrial(state))return researchState===state&&trialPassed(state)?researchScene():trialScene();const a=actsFor(state)[state.act],ch=chaptersFor(state)[state.act];return '<section class="act-complete '+(state.version>=6?"world-campaign ":"")+'act-'+state.act+'"><div class="complete-art"></div><div class="complete-content"><p class="eyebrow">Act '+ch.roman+' complete</p><span class="roman-seal">✓</span><h1>'+a.name+'</h1><p class="act-theme">The Council endures</p><p class="lede">'+a.epilogue+'</p><div class="mission"><b>Lessons from the field</b><p>'+ch.lesson+'</p></div>'+caseMarkup({scenario:practitionerReview(state).rows[state.act].choice+". "+decisionCase(state).context,test:practitionerReview(state).rows[state.act].next,question:'What does this choice establish?',answer:'A recorded decision in the game, not real assurance. The actual exposure and effectiveness of treatments would need evidence.'},'Your governance decision')+'<div class="outcome-summary"><span>Champion rank '+rank(state)+'</span><span>+'+modeRest(state)+' stability available entering the next act</span></div><button class="gold" data-do="nextAct">Continue to Act '+chaptersFor(state)[state.act+1].roman+'</button>'+actProgress()+'</div></section>';}
function finalChampionRecord(won){
 const id=narrativeChampion(state);if(!id)return "";const h=ARCHETYPES[id],line=narrativeLine(id,"ending");
 return '<div class="final-champion-record '+h.hero+'"><img src="assets/champion-'+id+'.webp?v=02706" alt="'+h.name+'"><div><h2>'+h.name+'</h2><p class="final-champion-title">House '+HOUSES[h.hero].name+' · Level '+level(state)+' · '+state.talents.length+' talents learned</p>'+(won?'<p>“'+line.text+'”</p><button class="secondary champion-replay" data-do="championLine" data-value="ending">Hear closing words</button>':'<p>The record of your expedition is preserved in the Hall of Records.</p>')+'</div></div>';
}
function finish(){
 const r=campaignResult(state),won=r.won;
 return '<section class="finale '+(won?"won":"lost")+'"><div class="finale-bg"></div><div class="finale-content"><div class="finale-mark">'+(won?"✧":"◇")+'</div><p class="eyebrow">The Governance Wars · '+(won?"Campaign complete":"Expedition ended")+'</p><h1>'+(won?(state.version>=8?"The Unaccountable Falls":"The Council Prevails"):"The Council has fallen")+'</h1>'+(won&&state.version>=10?realmReportCallout(state):'')+'<h2>'+r.grade+'</h2><p class="lede">'+r.narrative+'</p>'+(won&&state.version>=8?'<p class="closing-pledge">The six realms stand together again. Design remembers their purpose. Disorder reminds them that no system is ever finished.</p>':"")+'<div class="final-stats"><div><b>'+mainCleared(state)+'/'+mainTotal(state)+'</b><span>Encounters cleared</span></div><div><b>'+state.stability+'</b><span>Stability</span></div><div><b>'+state.debt+'</b><span>'+guideLabel("Deferred debt","debt")+'</span></div><div><b>'+state.verified+'</b><span>'+guideLabel("Verified controls","verified")+'</span></div><div><b>'+state.upgrades.length+'</b><span>Cards upgraded</span></div>'+(state.version>=5?'<div><b>'+level(state)+'</b><span>Champion level</span></div><div><b>'+state.relics.length+'/3</b><span>Relics equipped</span></div><div><b>'+state.visits.length+'/'+(state.version>=6?12:3)+'</b><span>Sites explored</span></div>':'')+'</div>'+(won?caseMarkup(CASES[state.combat?.enemy],"Final encounter · GRC in practice"):"")+practitionerRecord()+finalChampionRecord(won)+(dailyId?'<p class="daily-active">'+(fulfilledDaily({daily:dailyId,seed:state.seed,hero:state.hero,mode:state.mode,phase:state.phase,debt:state.debt,verified:state.verified,stability:state.stability})?"Daily mandate fulfilled.":"Daily objective not fulfilled.")+'</p>':'')+'<div class="final-actions"><button class="gold" data-do="chronicle">Read the campaign chronicle</button>'+(won?'<button class="secondary" data-do="councilReading" aria-haspopup="dialog">For Further Council Reading</button>':"")+'<button class="secondary" data-do="title">Return to title</button></div><p class="end-credit">A game by John Flack · i on GRC</p></div></section>';
}
function openChronicle(){const r=campaignResult(state);$("chronicle-content").innerHTML='<p class="eyebrow">After-action review</p><h2>'+r.grade+'</h2><p>'+r.narrative+'</p>'+practitionerRecord()+'<div class="chronicle-list">'+r.ledger.map(x=>'<article class="chronicle-row"><span class="roman-seal">'+x.roman+'</span><div><h3>'+x.act+'</h3><p>'+x.route+' · '+(x.cleared?"Act cleared":"Incomplete")+'</p><b>'+x.choice+'</b><small>'+x.result+'</small>'+(x.visit?'<p>Side expedition: '+x.visit+' · '+x.visitEffect+'</p>':'')+'</div></article>').join("")+'</div><p class="subtle">Game outcomes are fictional. Real assurance requires evidence, accountable risk acceptance and ongoing evaluation.</p><button class="gold" data-do="closeChronicle">Return to the ending</button>';$("chronicle").showModal();}
function inspectCard(id){if(!state||!Object.hasOwn(CARDS,id))return;const c=CARDS[id];const f=cardEffect(state,id),h=HOUSES[c.house];$("inspect-content").innerHTML='<button class="close" data-do="closeInspect" aria-label="Close card inspection">×</button><div class="inspect-layout '+c.house+'">'+art(c.art)+'<div><p class="eyebrow">'+(h?h.name:"Legendary")+' · '+c.cost+' mana</p><h2>'+c.name+(state.upgrades.includes(id)?" +":"")+'</h2><p class="inspect-mechanics">'+describe(state,id)+'</p><p class="inspect-flavor">'+c.desc+'</p><div class="mission"><b>GRC in practice</b><p>'+LENSES[id]+'</p></div>'+(state.version>=10?'<div class="inspect-combos">'+synergyCandidates(state,id).map(([,x])=>'<p><b>'+x.name+'</b> · '+partnerIds(x,id).map(k=>CARDS[k].name).join(' / ')+'<small>'+x.lesson+'</small></p>').join('')+'</div>':'')+'<button class="gold" data-do="closeInspect">Return to hand</button></div></div>';$("inspect-card").showModal();}

function renderDeck(){
 const container=$("collection-content"),focused=document.activeElement?.dataset,current=focused?.do,nextId=focused?.value;
 const visible=poolFor(state).filter(id=>state.owned.includes(id)&&(deckFilter==="all"||deckFilter===CARDS[id].house)&&(deckScope==="all"||state.deck.includes(id)));
 if(deckSort==="cost")visible.sort((a,b)=>CARDS[a].cost-CARDS[b].cost||CARDS[a].name.localeCompare(CARDS[b].name));else if(deckSort==="name")visible.sort((a,b)=>CARDS[a].name.localeCompare(CARDS[b].name));
 const items=visible.map(id=>{
 const c=CARDS[id],owned=count(state.owned,id),active=count(state.deck,id),up=state.upgrades.includes(id);
 return '<div class="deck-entry '+c.house+'">'+art(c.art)+'<div class="deck-details"><strong>'+c.name+(up?" +":"")+'</strong><small>'+HOUSES[c.house].name+' · '+c.cost+' mana'+(c.rarity==="rare"?' · Rare':'')+'</small><p>'+describe(state,id)+'</p>'+comboHint(id,true)+'<small>'+active+' active / '+owned+' owned'+(state.evolutions?.[id]?' · '+state.evolutions[id]:'')+'</small></div><div class="deck-actions"><button data-do="remove" data-value="'+id+'" aria-label="Remove '+c.name+'" '+(!canRemove(state,id)?"disabled":"")+'>−</button><button data-do="add" data-value="'+id+'" aria-label="Add '+c.name+'" '+(active>=owned||state.deck.length>=MAX_DECK?"disabled":"")+'>+</button><button data-do="upgrade" data-value="'+id+'" '+(!owned||up||state.renown<UPGRADE_COST?"disabled":"")+'>'+(up?"Upgraded":"Upgrade · "+UPGRADE_COST)+'</button>'+(state.version>=5&&!up?'<button data-do="evolve" data-value="'+id+'" data-path="focus" '+(!evolveLegal(state,id,"focus")?'disabled':'')+' title="Base upgrade plus focused potency">Focus · 2</button><button data-do="evolve" data-value="'+id+'" data-path="ward" '+(!evolveLegal(state,id,"ward")?'disabled':'')+' title="Base upgrade plus 5 guard">Ward · 2</button>':'')+'</div></div>';}).join("");
 const attacks=state.deck.filter(id=>CARDS[id].effect.damage).length,avg=(state.deck.reduce((n,id)=>n+CARDS[id].cost,0)/state.deck.length).toFixed(1),curve=[1,2,3].map(n=>({n,count:state.deck.filter(id=>CARDS[id].cost===n).length})),houses=Object.keys(HOUSES).map(h=>({h,count:state.deck.filter(id=>CARDS[id].house===h).length}));
 const analysis='<div class="deck-analysis"><div><b>'+attacks+'/'+state.deck.length+'</b><small>Attacks in deck</small></div><div><b>'+avg+'</b><small>Average mana</small></div><div class="mana-curve">'+curve.map(x=>'<span><b>'+x.n+' mana</b><progress value="'+x.count+'" max="'+state.deck.length+'"></progress><small>'+x.count+'</small></span>').join("")+'</div><div class="house-distribution">'+houses.map(x=>'<span class="'+x.h+'">'+HOUSES[x.h].symbol+' '+x.count+' '+HOUSES[x.h].name+'</span>').join("")+'</div></div>';
 const oldScroll=container.querySelector(".deck-list")?.scrollTop||0;
 container.innerHTML='<button class="close" data-do="closeDeck" aria-label="Close collection">×</button><p class="eyebrow">The Council workshop</p><h2>Deck workshop</h2><p class="deck-summary"><b>'+state.deck.length+'/'+MAX_DECK+' active</b> · '+state.owned.length+' owned · '+state.renown+' renown · '+MIN_DECK+' card minimum. Upgrades affect all copies.'+(state.version>=5?' Choose standard Upgrade, Focus (extra potency), or Ward (+5 guard). Each costs 2 renown and is permanent for that card name.':'')+'</p>'+analysis+'<div class="deck-filters">'+["all","b","o","t"].map(id=>'<button data-do="filter" data-value="'+id+'" aria-pressed="'+(id===deckFilter)+'" class="'+(id===deckFilter?"selected":"")+'">'+(id==="all"?"Your collection":HOUSES[id].name)+'</button>').join("")+'</div><div class="deck-view-tools"><div role="group" aria-label="Collection scope">'+[["all","Owned"],["active","Equipped"]].map(([id,label])=>'<button data-do="scope" data-value="'+id+'" aria-pressed="'+(deckScope===id)+'" class="'+(deckScope===id?'selected':'')+'">'+label+'</button>').join("")+'</div><div role="group" aria-label="Sort collection">'+[["house","Default"],["cost","Mana"],["name","Name"]].map(([id,label])=>'<button data-do="sortDeck" data-value="'+id+'" aria-pressed="'+(deckSort===id)+'" class="'+(deckSort===id?'selected':'')+'">'+label+'</button>').join("")+'</div><small>'+visible.length+' shown</small></div><div class="deck-list">'+(items||'<p>No cards match this view.</p>')+'</div><button class="gold" data-do="closeDeck">Return to camp</button>';
 container.querySelector(".deck-list").scrollTop=oldScroll;if(current&&nextId){const m=[...container.querySelectorAll("button[data-do]")].find(x=>x.dataset.do===current&&x.dataset.value===nextId&&!x.disabled);m?.focus({preventScroll:true});}
}
function renderProgression(){if(state.version<5)return;const spec=ARCHETYPES[state.archetype],points=talentPoints(state),talents=spec.talents.filter(t=>state.version>=16||t.level<=4).map(t=>'<button class="talent-node '+(state.talents.includes(t.id)?'earned':'')+'" data-do="learn" data-value="'+t.id+'" '+(!canLearn(state,t.id)?'disabled':'')+'><span class="eyebrow">Level '+t.level+(t.requires?' · Requires '+spec.talents.find(x=>x.id===t.requires).name:'')+'</span><strong>'+t.name+'</strong><small>'+t.desc+'</small><b>'+(state.talents.includes(t.id)?'Learned':canLearn(state,t.id)?'Learn · 1 point':spec.talents.some(x=>x.branch===t.branch&&state.talents.includes(x.id))?'Other branch chosen':level(state)<t.level?'Unlocks at Level '+t.level:t.requires&&!state.talents.includes(t.requires)?'Requires '+spec.talents.find(x=>x.id===t.requires).name:'Unavailable')+'</b></button>').join("");
 const relics=state.relics.map(id=>{const r=RELICS[id];return '<article class="equipped-relic">'+art(r.art)+'<div><b>'+r.name+'</b><small>'+r.description+'</small></div></article>';}).join("");
 $("progression-content").innerHTML='<button class="close" data-do="closeProgression" aria-label="Close talents">×</button><p class="eyebrow">'+HOUSES[state.hero].name+' · Champion progression</p><div class="progression-champion '+state.hero+'">'+championPortrait(state.archetype)+'<div><h2>'+spec.name+' · Level '+level(state)+'</h2><p>'+spec.trait+'</p>'+(growthNotice?'<p class="champion-growth-note">'+growthNotice+'</p>':'')+'</div></div>'+(growthNotice?perspective("growth"):'')+xpMeter()+'<p class="progression-resources">Renown '+state.renown+' · Upgraded cards '+state.upgrades.length+' · '+nextGrowth()+'</p><h3>Talent paths · '+points+' point'+(points===1?'':'s')+' available</h3><p>Spend one point at Levels '+talentMilestones(state).join(', ')+'. Follow one specialization path through its matching continuations. Choices are permanent for this expedition.</p><div class="talent-grid">'+talents+'</div><h3>Automatic progression</h3><p>Every 90 XP grants a level. Signature abilities with scaling improve through Level 6. '+(state.version>=6?'At Level 7, start battles with +5 guard. At Level 11, start with +1 insight and +1 evidence. Maximum Level 15.':'Maximum Level 9.')+'</p><p><b>Current ability:</b> '+skillDescription(state)+'</p><h3>Equipped relics · '+state.relics.length+'/3</h3><p>Relics are permanent during this expedition. Choose one from the relic reward section; it equips immediately. You may hold up to three.</p><div class="equipped-grid">'+(relics||'<p>No relics equipped yet.</p>')+'</div><button class="gold" data-do="closeProgression">Return to camp</button>';
}

function renderArchive(){
 const a=archiveStats(profile),p=profile,locked=ACHIEVEMENTS.filter(x=>!x.hidden||p.achievements.includes(x.id)),filters=["all","b","o","t","legend"];
 const items=[...NORMAL,...["black-cat","receipts","design","disorder","equilibrium"].filter(id=>p.discovered.includes(id))].filter(id=>archiveFilter==="all"||archiveFilter==="legend"&&["k","r","d","x","q"].includes(CARDS[id].house)||CARDS[id].house===archiveFilter);
 const tiles=items.map(id=>{const c=CARDS[id],known=p.discovered.includes(id);
  return '<article class="archive-card '+c.house+(known?' discovered':' unknown')+'">'+(known?art(c.art):'<div class="archive-card-back" aria-hidden="true">◇</div>')+'<div><h3>'+(known?c.name:"Undiscovered card")+'</h3><small>'+(known?(HOUSES[c.house]?.name||"Legendary")+' · '+c.cost+' mana':HOUSES[c.house]?.name||"Legendary")+'</small>'+(known?'<p>'+LENSES[id]+'</p><details class="card-practice"><summary>Practitioner insight</summary><p>'+CARD_PRACTICE[id]+'</p></details>':'<p>Recruit or encounter this card to reveal its lore.</p>')+'</div></article>';
 }).join("");
 const history=p.runs.slice(0,12).map(r=>'<article class="archive-run '+r.phase+'"><div class="record-champion">'+(r.archetype?'<img src="assets/champion-'+r.archetype+'.webp?v=02706" alt="" loading="lazy">':'')+'<div><b>'+(r.archetype?ARCHETYPES[r.archetype].name:HEROES[r.hero].name)+'</b><small>'+MODES[r.mode].label+(r.daily?' · Daily '+r.daily:'')+'</small></div></div><div><b>'+({victory:"Victory",defeat:"Defeat",active:"In progress"}[r.phase])+'</b><small>'+r.cleared+(r.world?' total':'/6')+' encounters · '+r.stability+' stability · '+r.verified+' verified</small></div>'+(fulfilledDaily(r)?'<span class="success">Mandate fulfilled</span>':'')+'</article>').join("");
 $("records-content").innerHTML='<button class="close" data-do="closeRecords" aria-label="Close Hall of Records">×</button><p class="eyebrow">The Council archive</p><h2>Hall of Records</h2><p class="subtle">Your discoveries, achievements and recent expeditions stay on this browser.</p><div class="archive-stats"><div><strong>'+a.wins+'</strong><span>Recent victories</span></div><div><strong>'+a.discovered+'/'+NORMAL.length+'</strong><span>Cards discovered</span></div><div><strong>'+a.defeated+'/'+Object.keys(ENEMIES).length+'</strong><span>Adversaries defeated</span></div><div><strong>'+a.achievements+'</strong><span>Achievements</span></div></div>'+practitionerGuide(p)+'<h3>Achievements</h3><div class="archive-badges">'+locked.map(x=>'<div class="archive-badge '+(p.achievements.includes(x.id)?'earned':'locked')+'"><span aria-hidden="true">'+(p.achievements.includes(x.id)?'✦':'◇')+'</span><div><b>'+x.title+'</b><small>'+x.description+'</small></div></div>').join("")+'</div><h3>Card compendium</h3><div class="deck-filters">'+filters.map(f=>'<button data-do="archiveFilter" data-value="'+f+'" aria-pressed="'+(f===archiveFilter)+'" class="'+(f===archiveFilter?'selected':'')+'">'+(f==="all"?"All cards":f==="legend"?"Legendary":HOUSES[f].name)+'</button>').join("")+'</div><div class="archive-cards">'+(tiles||'<p class="subtle">No legendary cards discovered yet.</p>')+'</div><h3>Recent expeditions</h3><div class="archive-history">'+(history||'<p class="subtle">Begin an expedition to start the record.</p>')+'</div><button class="gold" data-do="closeRecords">Return to game</button>';
}
function render(focus=false){
 hideChampionTooltip();
 resetTilt();
 hideGuide();
 const next=welcome?welcomeScreen:intro?"intro":aftermath?"aftermath":state.phase;$("exit").hidden=welcome;$("exit").textContent="Title";
 gameMenu.setScene(next);
 document.body.dataset.scene=next;document.body.dataset.act=String(state?.act||0);fx.setScene?.(next,state?.act||0);
 if(next==="battle"&&scene==="battle"&&$("encounter")&&$("encounter").classList.contains("encounter-"+state.combat.enemy)){updateBattle();}
 else screen.innerHTML=next==="title"?title():next==="commission"||next==="last"?commission():({intro:actIntro,camp,battle,reward,aftermath:encounterAftermath,decision,actEnd,victory:finish,defeat:finish}[next])();
 gameMenu.sync();
 livingTitle.mount(next==="title"?$("living-citadel"):null);
 scene=next;if(next==="battle"){$("encounter").dataset.phase=state.combat.phaseLevel===2?"critical":state.combat.phaseLevel?"enraged":"normal";fx.setBattle?.(state.combat.enemy,state.combat.phaseLevel);}else fx.setBattle?.(null,0);if(next==="battle"&&cinema.motion()){spectacle.warm(state.combat.enemy,false);}if(focus){screen.focus({preventScroll:true});scrollTo({top:0,behavior:"instant"});}
}
function handle(e){
 const el=e.target.closest("button[data-do]");if(!el||el.disabled||busy)return;const a=el.dataset.do,v=el.dataset.value;
 if(a==="cardRewards"&&state?.phase==="reward"){$("card-rewards")?.scrollIntoView({behavior:"instant",block:"start"});$("card-rewards")?.querySelector("button")?.focus({preventScroll:true});return;}
 if(a==="guide"&&Object.hasOwn(HELP,v)){hideGuide();$("field-help-title").textContent=HELP[v][0];$("field-help-text").textContent=HELP[v][1];$("field-help").showModal();return;}
 if(a==="battleMenu"&&scene==="battle"){gameMenu.toggle(el);return;}
 if(a==="realmReportFinal"&&!welcome&&state?.phase==="victory"&&state.version>=10){void openRealmReport(state,true);return;}
 if(a==="storyFinal"&&state?.phase==="camp"&&state.stage==="finale"){void playStory("final");return;}
 if(a==="championLine"&&!welcome&&narrativeLine(narrativeChampion(state),v)){voiceLine(v);return;}
 if(a==="hero"&&welcome&&welcomeScreen!=="title"&&Object.hasOwn(ARCHETYPES,v)){selectChampion(v);return;}
 if(a==="mode"&&welcomeScreen==="commission"&&Object.hasOwn(MODES,v)){mode=v;$("mode-buttons").innerHTML=modePick();screen.querySelector('[data-do="mode"][data-value="'+v+'"]')?.focus({preventScroll:true});return;}
 if(a==="choose"&&welcome){openCommission();return;}
 if(a==="lastCampaign"&&welcome&&mayReview(saved)){openCommission(true);return;}
 if(a==="start"&&welcome&&welcomeScreen==="commission"){start();return;}
 if(a==="plus"&&welcome&&welcomeScreen==="commission"){start(false,true);return;}
 if(a==="hub"&&state?.phase==="camp"&&["quest","explore","shop","journal"].includes(v)){hubView=v;render(false);screen.querySelector('[data-do="hub"][data-value="'+v+'"]')?.focus({preventScroll:true});return;}
 if(a==="daily"&&welcome&&welcomeScreen==="commission"){start(true);return;}
 if(a==="closeRecords"){$("records").close();$("archive-open").focus();return;}
 if(a==="archiveFilter"&&["all","b","o","t","legend"].includes(v)){archiveFilter=v;renderArchive();$("records-content").querySelector('[data-do="archiveFilter"][data-value="'+v+'"]')?.focus();return;}
 if(a==="resume"&&saved){clearNarrative();audio.reset();state=saved.state;researchState=currentTrial(state)&&trialPassed(state)?state:null;finaleScoreStarted=state.phase==="camp"&&state.stage==="finale";actions=[...saved.actions];runId=saved.runId;dailyId=saved.daily;interludeSeen=normalizeInterludes(saved.interludes);updateArchive();welcome=false;intro=false;aftermath=!!encounterResult(state)&&state.phase==="reward";render(true);music(true);if(state.version>=10&&actions.length===0)void openRealmReport(state);else void showPendingInterludes();return;}
 if(a==="title"){toTitle();return;}
 if(a==="claim"&&aftermath&&state.phase==="reward"){audio.stopSpeech();aftermath=false;render(true);music();return;}
 if(a==="enterAct"){audio.stopSpeech();intro=false;render(true);music();return;}
 if(a==="chronicle"){openChronicle();return;}
 if(a==="closeChronicle"){$("chronicle").close();return;}
 if(a==="councilReading"){openCouncilReading();return;}
 if(a==="closeCouncilReading"){$("council-reading").close();return;}
 if(a==="closeInspect"){$("inspect-card").close();return;}
 if(a==="progression"&&state?.version>=5){renderProgression();$("progression").showModal();return;}
 if(a==="closeProgression"){audio.stopSpeech();$("progression").close();screen.querySelector('[data-do="progression"]')?.focus();return;}
 if(a==="deck"){deckFilter="all";deckScope="all";deckSort="house";renderDeck();$("collection").showModal();return;}
 if(a==="closeDeck"){$("collection").close();screen.querySelector('[data-do="deck"]')?.focus();return;}
 if(a==="filter"&&["all","b","o","t"].includes(v)){deckFilter=v;renderDeck();return;}
 if(a==="scope"&&["all","active"].includes(v)){deckScope=v;renderDeck();return;}
 if(a==="sortDeck"&&["house","cost","name"].includes(v)){deckSort=v;renderDeck();return;}
 if(a==="research"&&!welcome&&currentTrial(state)&&trialPassed(state)){audio.stopSpeech();researchState=state;render(true);screen.querySelector('[data-do="nextAct"]')?.focus({preventScroll:true});return;}
 if(a==="trialStop"&&currentTrial(state)){audio.stopSpeech();return;}
 if(a==="trialVoice"&&currentTrial(state)){void audio.speech("trial-"+state.act);return;}
 if(a==="realmAnswer"){
  const t=currentTrial(state),choice=t?.choices.find(c=>c.id===v);if(!choice||trialPassed(state))return;
  if(v===t.correct){void commit({type:"realmAnswer",id:t.id,answer:v},el).then(ok=>{if(ok)screen.querySelector('[data-do="research"]')?.focus();});}
  else{$("trial-feedback").textContent=choice.hint+" Consider the question again.";el.classList.add("reconsider");}
  return;
 }
 if(a==="play"||a==="tap"){void commit({type:a,index:Number(v)},el);return;}
 if(a==="evolve"){void commit({type:a,id:v,path:el.dataset.path},el);return;}
 if(["field","prepare","target","side","route","reward","decision","add","remove","upgrade","learn","visit","buy"].includes(a)){void commit({type:a,id:v},el);return;}
 if(["tapAll","skill","boss","rest","nextAct","end"].includes(a)){void commit({type:a},el);}
}
// A viewport-clamped tooltip remains readable even when the tarot gallery scrolls.
let activeChampionTooltip=null;
function hideChampionTooltip(){
 activeChampionTooltip=null;const tip=$("champion-tooltip");if(tip)tip.hidden=true;
}
function openChampionTooltip(card){
 if(!card||card.disabled||!Object.hasOwn(CHAMPION_PROFILES,card.dataset.value))return;
 const id=card.dataset.value,tip=$("champion-tooltip");if(!tip)return;
 showChampionProfile(id);
 if(activeChampionTooltip===card&&!tip.hidden)return;
 activeChampionTooltip=card;tip.innerHTML=championProfileMarkup(id);tip.hidden=false;
 const r=card.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,pad=12,gap=9;
 // Prefer beside the actual portrait. Flip at the right edge and clamp on small screens.
 const left=r.right+w+gap<=innerWidth-pad?r.right+gap:r.left-w-gap>=pad?r.left-w-gap:r.left+(r.width-w)/2;
 const top=r.top+(r.height-h)/2;
 tip.style.left=Math.max(pad,Math.min(innerWidth-w-pad,left))+"px";
 tip.style.top=Math.max(pad,Math.min(innerHeight-h-pad,top))+"px";
}
// A rare, quiet title-screen greeting, never a continuous hover loop.
let nextCatHover=0;
screen.addEventListener("pointerover",e=>{
 const cat=e.target.closest(".logo-cat");
 if(cat&&scene==="title"&&e.pointerType==="mouse"&&!cat.contains(e.relatedTarget)&&sound&&Number(sfxGain.value)>0&&audio.inspect().cue&&!document.hidden){
  const now=performance.now();
  if(now>=nextCatHover){
   nextCatHover=now+2000;
   if(Math.random()<.35){nextCatHover=now+14000;audio.effect("cat-meow",.58);}
  }
 }
 const card=e.target.closest(".tarot-choice");
 if(card&&!card.disabled&&e.pointerType!=="touch")openChampionTooltip(card);
});
screen.addEventListener("pointerout",e=>{
 const card=e.target.closest(".tarot-choice");
 if(card&&!card.contains(e.relatedTarget)){hideChampionTooltip();if(!e.relatedTarget?.closest?.(".tarot-choice"))showChampionProfile();}
});
screen.addEventListener("focusin",e=>{
 const card=e.target.closest(".tarot-choice");if(card&&!card.disabled){showChampionProfile(card.dataset.value);if(card.matches(":focus-visible"))openChampionTooltip(card);}
});
screen.addEventListener("focusout",e=>{
 if(e.target.closest(".tarot-choice")){hideChampionTooltip();if(!e.relatedTarget?.closest?.(".tarot-choice"))showChampionProfile();}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&activeChampionTooltip)hideChampionTooltip();});
document.addEventListener("scroll",hideChampionTooltip,{capture:true,passive:true});
window.addEventListener("resize",hideChampionTooltip,{passive:true});
screen.addEventListener("contextmenu",e=>{const card=e.target.closest(".playing-card[data-card]");if(card&&state?.phase==="battle"&&!busy){e.preventDefault();inspectCard(card.dataset.card);}});
let tilted=null,tiltFrame=0,tiltPoint=null;
function resetTilt(){if(tiltFrame)cancelAnimationFrame(tiltFrame);tiltFrame=0;tiltPoint=null;if(tilted){tilted.classList.remove("tilted");tilted.removeAttribute("style");tilted=null;}}
screen.addEventListener("pointermove",e=>{
 const el=e.target.closest(".playing-card[data-card]");
 if(!el||e.pointerType==="touch"||!cinema.motion()||busy){resetTilt();return;}
 if(tilted!==el){resetTilt();tilted=el;}
 tiltPoint={x:e.clientX,y:e.clientY};if(tiltFrame)return;
 tiltFrame=requestAnimationFrame(()=>{tiltFrame=0;if(!tilted?.isConnected||!tiltPoint||!cinema.motion()){resetTilt();return;}
 const b=tilted.getBoundingClientRect(),x=Math.max(-1,Math.min(1,(tiltPoint.x-b.left)/b.width*2-1)),y=Math.max(-1,Math.min(1,(tiltPoint.y-b.top)/b.height*2-1));
 tilted.style.setProperty("--rx",(-y*9).toFixed(1)+"deg");tilted.style.setProperty("--ry",(x*12).toFixed(1)+"deg");
 tilted.style.setProperty("--pan-x",(x*-3.3).toFixed(1)+"%");tilted.style.setProperty("--pan-y",(y*-3.3).toFixed(1)+"%");
 tilted.style.setProperty("--light-x",((x+1)*50).toFixed(1)+"%");tilted.style.setProperty("--light-y",((y+1)*50).toFixed(1)+"%");tilted.classList.add("tilted");
 });
});
screen.addEventListener("pointerleave",resetTilt);
screen.addEventListener("pointerout",e=>{if(tilted&&!tilted.contains(e.relatedTarget))resetTilt();});
document.addEventListener("visibilitychange",()=>{document.body.classList.toggle("page-hidden",document.hidden);resetTilt();if(document.hidden){clearBark();audio.stopSpeech();}});
$("progression").addEventListener("click",handle);$("records").addEventListener("click",handle);$("inspect-card").addEventListener("click",handle);$("chronicle").addEventListener("click",handle);$("council-reading").addEventListener("click",handle);$("council-reading").addEventListener("close",()=>screen.querySelector('[data-do="councilReading"]')?.focus({preventScroll:true}));

screen.addEventListener("click",handle);$("collection").addEventListener("click",handle);render();
// The browser may reject title-screen autoplay until the first trusted gesture.
// Retry the current paused music element, never restart a completed victory cue.
for(const type of ["pointerup","click","keydown"])document.addEventListener(type,event=>{if(sound&&event.isTrusted&&!event.target.closest?.("#audio"))audio.resume();},{capture:true});
audio.toggle(sound,scene,musicOpponent(),{defer:true});
