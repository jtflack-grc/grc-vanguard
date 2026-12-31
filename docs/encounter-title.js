// Black-screen encounter introductions are presentation-only. A committed
// battle is already saved when its title appears; skipping never changes it.
import {ENEMIES,FINAL_BOSS} from "./engine.js";
export const ENCOUNTER_INTRO_MS=5000;
export function battleTitleFor(previous,next){
 if(previous?.phase==="battle"||next?.phase!=="battle")return null;
 const id=next.combat?.enemy;
 return id&&id!==FINAL_BOSS&&Object.hasOwn(ENEMIES,id)?ENEMIES[id].name:null;
}
export function createEncounterTitle(dialog,{motion=()=>true,clock=globalThis,visibility=document,cue=()=>{}}={}){
 const title=dialog.querySelector("h2"),skip=dialog.querySelector("button");
 let current=null;
 function finish(){
  if(!current)return;
  const {resolve,timer,cueTimer}=current;current=null;
  clock.clearTimeout(timer);clock.clearTimeout(cueTimer);
  if(dialog.open)dialog.close();
  resolve();
 }
 skip.addEventListener("click",finish);
 dialog.addEventListener("cancel",event=>{event.preventDefault();finish();});
 dialog.addEventListener("close",()=>{if(!dialog.open)finish();});
 visibility.addEventListener("visibilitychange",()=>{if(visibility.hidden)finish();});
 function show(name,{variant="normal"}={}){
  if(current)return current.promise;
  if(typeof name!=="string"||!name.trim()||visibility.hidden)return Promise.resolve();
  const finale=variant==="finale";
  title.textContent=name;
  dialog.classList.toggle("encounter-title-finale",finale);
  dialog.classList.toggle("encounter-title-interlude",variant==="interlude");
  dialog.classList.toggle("encounter-title-motion",!!motion());
  let resolve;
  const promise=new Promise(done=>{resolve=done;});
  current={promise,resolve,timer:null,cueTimer:null};
  try{
   dialog.showModal();title.focus({preventScroll:true});
   current.cueTimer=clock.setTimeout(()=>{if(current&&!visibility.hidden)cue(finale?"finale":"normal");},finale?1600:ENCOUNTER_INTRO_MS-900);
   current.timer=clock.setTimeout(finish,ENCOUNTER_INTRO_MS);
  }catch{finish();}
  return promise;
 }
 return {show};
}
