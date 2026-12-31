import {ATTACK_VOICES} from "./attack-voices.js?v=03001";
import {COMBAT_FX} from "./combat-sound.js";
import {REGIONAL_CAST} from "./regional-voices.js";
import {CHAMPION_VOICES} from "./champions.js";
import {NARRATIVE_VOICES} from "./champion-narrative-media.js?v=02505";
import {REGIONAL_CHALLENGE_VOICES} from "./champion-narrative.js?v=03013";
// Scene-owned local audio. All long cues and short effects have explicit lifetimes.
export const CUES=Object.freeze({
 campaign:{files:["council-score.flac","council-score.mp3","vanguard-organ.mp3"],loop:true,gain:.88},
 boss:{files:["reckoning-score.flac","reckoning-score.mp3","war-score.flac","war-score.mp3","vanguard-organ.mp3"],loop:true,gain:.92},
 unaccountable:{files:["unaccountable-score-choral.flac","unaccountable-score-choral.mp3","reckoning-score.flac","reckoning-score.mp3","war-score.flac","war-score.mp3","vanguard-organ.mp3"],loop:true,gain:.92},
 finale:{files:["dawn-score.flac","dawn-score.mp3","victory.mp3"],loop:false,gain:.94},
 defeat:{files:["council-score.flac","council-score.mp3","vanguard-organ.mp3"],loop:true,gain:.50}
});
export function cueFor(scene,boss=false){return scene==="victory"?"finale":scene==="defeat"?"defeat":(scene==="battle"||scene==="camp"||scene==="final-intro")&&boss==="unaccountable"?"unaccountable":scene==="battle"&&boss?"boss":"campaign";}
export function createAudio(env={}){
 const compressed=env.compressed||(()=>typeof globalThis.matchMedia==="function"&&(matchMedia("(max-width: 800px), (pointer: coarse)").matches||globalThis.navigator?.connection?.saveData===true)&&globalThis.document?.body?.dataset?.quality!=="ultra");
 const newAudio=env.newAudio||(()=>new Audio()),request=env.request||requestAnimationFrame,cancel=env.cancel||cancelAnimationFrame,now=env.now||(()=>performance.now()),hidden=env.hidden||(()=>document.hidden),lite=env.lite||(()=>document.body.dataset.renderer==="lite");
 let enabled=false,gesturePending=false,lastBoss=false,current=null,frame=0,active=new Set(),effects=new Set(),generation=0,musicVolume=.78,effectVolume=.76,lastScene="title",voiceTrack=null,voiceDone=null,voiceVolume=.9,duckFactor=1,impactDuck=1,impactTimer=0;
 const VOICES=new Set([...ATTACK_VOICES,"trial-0","trial-1","trial-2","trial-3","trial-4","trial-5","design","disorder","receipts","mimic","banshee","automaton","djinn","wraith","override","outage","singularity",...Object.keys(REGIONAL_CAST),...CHAMPION_VOICES,...NARRATIVE_VOICES,...REGIONAL_CHALLENGE_VOICES]);
 const EFFECTS=new Set(["cast","draw","guard","strike","tap","laugh-iron","laugh-wraith","laugh-deep","mana-refresh","armor-crack","windup","victory-hit","cat-meow","cat-victory","villain-impact","phase-surge","boss-thunder","mana-conduit","encounter-sting",...COMBAT_FX]);
 const failed=new Set();
 function make(name,loop){const a=newAudio();a.preload="auto";a.src="assets/"+name;a.loop=loop;a.volume=0;return a;}
 function dispose(a){a.onerror=null;a.onended=null;try{a.pause();a.currentTime=0;a.removeAttribute("src");a.load();}catch{}active.delete(a);effects.delete(a);}
 function clearEffects(){for(const a of [...effects])dispose(a);}
 function musicGain(){return musicVolume*Math.min(duckFactor,voiceTrack?.50:1,impactDuck);}
 function applyGain(){if(current&&!frame)current.a.volume=musicGain()*CUES[current.cue].gain;}
 function duck(value){duckFactor=Math.max(0,Math.min(1,Number(value)||0));applyGain();}
 function stopSpeech(completed=false){const a=voiceTrack,done=voiceDone;voiceTrack=null;voiceDone=null;if(a)dispose(a);applyGain();if(done)done(completed===true);}
 function speech(name){stopSpeech();if(!enabled||hidden()||!voiceVolume||!VOICES.has(name))return Promise.resolve(false);const a=make("voice-"+name+".mp3"+(name==="champion-engineer-ending"?"?v=03020":/^hallucination(?:-attack-[12])?$/.test(name)?"?v=03021":/^champion-arbiter(?:-|$)/.test(name)?"?v=03017":name==="disorder"?"?v=02422":name.startsWith("trial-")?"?v=02901":/^unaccountable-attack-[123]$/.test(name)?"?v=03001":""),false);voiceTrack=a;a.volume=voiceVolume;applyGain();const promise=new Promise(resolve=>{voiceDone=resolve;});const end=ok=>{if(voiceTrack===a)stopSpeech(ok);};a.onerror=()=>end(false);a.onended=()=>end(true);try{a.play()?.catch(()=>end(false));}catch{end(false);}return promise;}
 function reset(){generation++;cancel(frame);frame=0;for(const a of [...active])dispose(a);clearEffects();current=null;duckFactor=1;impactDuck=1;clearTimeout(impactTimer);impactTimer=0;stopSpeech();}
 function mediaFor(cue){const flac=!lite()&&!compressed()&&!!newAudio().canPlayType("audio/flac");return CUES[cue].files.find(name=>!failed.has(name)&&(!name.endsWith(".flac")||flac));}
 function update(scene,boss=false,options={}){
  const desired=cueFor(scene,boss);const hard=options.hard||options.restartEnded&&current?.cue===desired&&current.finished||lastScene==="victory"&&scene!=="victory"||lastScene==="defeat"&&scene!=="defeat";lastScene=scene;lastBoss=boss;
  if(hard)reset();
  if(!enabled||gesturePending)return;
  if(current?.cue===desired)return;
  const name=mediaFor(desired);if(!name){reset();return;}
  const old=[...active],id=++generation;cancel(frame);
  const next=make(name,CUES[desired].loop);active.add(next);current={name,a:next,cue:desired,finished:false};
  // Dispose old music immediately on a hard transition; a boss entrance may crossfade.
  const fail=()=>{if(id!==generation)return;failed.add(name);dispose(next);current=null;const previousDuck=duckFactor;update(lastScene,lastBoss,{hard:true});duck(previousDuck);};
  next.onerror=fail;
  next.onended=()=>{if(id===generation&&!CUES[desired].loop){if(current?.a===next)current.finished=true;next.pause();}};
  const target=()=>musicGain()*CUES[desired].gain;
  try{const p=next.play();p?.catch(()=>{if(id===generation&&next.error)fail();});}catch{fail();return;}
  if(hard||old.length===0){next.volume=target();return;}
  const start=now(),volumes=old.map(a=>a.volume);
  function tick(t){if(id!==generation)return;const p=Math.max(0,Math.min(1,(t-start)/450));next.volume=p*target();old.forEach((a,j)=>{a.volume=volumes[j]*(1-p);});if(p<1){frame=request(tick);return;}old.forEach(dispose);frame=0;}
  frame=request(tick);
 }
 function resume(){
  if(!enabled||hidden())return;
  if(gesturePending){gesturePending=false;update(lastScene,lastBoss,{hard:true});return;}
  if(!current||current.finished||!current.a.paused)return;
  try{current.a.play()?.catch(()=>{});}catch{}
 }
 function effect(name,volume=.55,rate=1){
  if(!enabled||hidden()||!EFFECTS.has(name))return;
  // A bounded polyphonic pool; dropping oldest prevents rapid tapping from accumulating decoders.
  while(effects.size>=(lite()||compressed()?5:12))dispose(effects.values().next().value);
  if(effectVolume&&COMBAT_FX.includes(name)){impactDuck=COMBAT_FX.indexOf(name)<6?.39:.67;applyGain();clearTimeout(impactTimer);impactTimer=setTimeout(()=>{impactDuck=1;impactTimer=0;applyGain();},480);}
  const a=make(name+".mp3",false);effects.add(a);a.volume=Math.max(0,Math.min(1,volume*effectVolume));a.playbackRate=Math.max(.8,Math.min(1.2,Number(rate)||1));
  a.onended=a.onerror=()=>dispose(a);
  try{a.play()?.catch(()=>dispose(a));}catch{dispose(a);}
 }
 function mix(m,s,v=voiceVolume){musicVolume=Math.max(0,Math.min(1,Number(m)||0));effectVolume=Math.max(0,Math.min(1,Number(s)||0));voiceVolume=Math.max(0,Math.min(1,Number(v)||0));if(voiceTrack)voiceTrack.volume=voiceVolume;applyGain();}
 return {toggle(value,scene,boss,{defer=false}={}){enabled=value;gesturePending=enabled&&defer;lastScene=scene;lastBoss=boss;if(!enabled)reset();else update(scene,boss,{hard:true});},update,resume,effect,speech,stopSpeech,duck,reset,mix,inspect:()=>({enabled,cue:current?.cue||null,name:current?.name||null,tracks:active.size,effects:effects.size})};
}
