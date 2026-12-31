import {narrativeLine} from "./champion-narrative.js?v=03013";

// The scene is optional presentation only. A timeout, failed decoder, Escape,
// a hidden tab or a skipped line must never delay the committed game state.
export function createChampionDialogue(dialog,audio,{clock=globalThis,visibility=document}={}){
 const portrait=dialog.querySelector(".champion-dialogue-portrait"),enemy=dialog.querySelector(".champion-dialogue-enemy");
 const context=dialog.querySelector(".champion-dialogue-context"),speaker=dialog.querySelector("h2"),quote=dialog.querySelector(".champion-dialogue-quote");
 const challenge=dialog.querySelector(".champion-dialogue-challenge"),challenger=dialog.querySelector(".champion-dialogue-challenger"),taunt=dialog.querySelector(".champion-dialogue-taunt");
 const skip=dialog.querySelector("button");
 let current=null;
 function finish(item=current){
  if(!item||item!==current)return;current=null;
  clock.clearTimeout(item.start);clock.clearTimeout(item.timer);clock.clearTimeout(item.end);clock.clearTimeout(item.watchdog);
  audio.stopSpeech();if(dialog.open)dialog.close();item.resolve();
 }
 skip.addEventListener("click",()=>finish());
 dialog.addEventListener("cancel",e=>{e.preventDefault();finish();});
 dialog.addEventListener("close",()=>{if(!dialog.open)finish();});
 visibility.addEventListener("visibilitychange",()=>{if(visibility.hidden)finish();});
 function show({id,key,name,house,place,opponent=null,motion=true,speak=true}){
  const line=narrativeLine(id,key);
  if(current)return current.promise;
  if(!line||visibility.hidden)return Promise.resolve();
  // All names/paths are selected from the local canonical content, never user input.
  portrait.src="assets/champion-"+id+".webp?v=02706";portrait.alt=name;
  context.textContent=place||"";speaker.textContent=name;quote.textContent="“"+line.text+"”";
  challenge.hidden=!opponent;
  // Keep the incoming reply visually quiet until the boss finishes speaking.
  speaker.hidden=quote.hidden=!!opponent;
  if(opponent){challenger.textContent=opponent.name;taunt.textContent="“"+opponent.line+"”";enemy.src="assets/"+opponent.art;enemy.alt="";}
  else{enemy.removeAttribute("src");challenger.textContent=taunt.textContent="";}
  dialog.dataset.house=house;dialog.classList.toggle("champion-dialogue-motion",!!motion);
  dialog.classList.toggle("champion-dialogue-final",key==="ending");
  let resolve;const promise=new Promise(done=>{resolve=done;});
  const item={resolve,promise,start:null,timer:null,end:null,watchdog:null};current=item;
  const delay=450;
  const minReading=Math.max(3000,Math.min(5900,line.text.split(/\s+/).length*230));
  try{
   dialog.showModal();(opponent?skip:speaker).focus({preventScroll:true});
   const begin=()=>{
    if(current!==item)return;
    item.start=null;speaker.hidden=quote.hidden=false;
    if(!speak||!line.voice){item.end=clock.setTimeout(()=>finish(item),minReading);return;}
    // Real speech resolves when the decoder ends, rejects playback or is stopped.
    // The watchdog also covers suspended/stalled media.
    Promise.resolve(audio.speech(line.voice)).then(completed=>{
     if(current===item)item.end=clock.setTimeout(()=>finish(item),completed?700:minReading);
    },()=>{if(current===item)item.end=clock.setTimeout(()=>finish(item),minReading);});
   };
   // The boss is heard first. On failure, retain a readable caption; if a
   // decoder stalls, stop it before starting the champion. No overlapping voices.
   if(opponent){
    const reading=Math.max(2800,Math.min(6500,opponent.line.split(/\s+/).length*260));
    let advanced=false;
    const advance=(wait)=>{
     if(current!==item||advanced)return;advanced=true;
     clock.clearTimeout(item.watchdog);
     item.start=clock.setTimeout(begin,wait);
    };
    item.start=clock.setTimeout(()=>{
     if(current!==item)return;
     if(!speak||!opponent.voice){advance(reading);return;}
     item.watchdog=clock.setTimeout(()=>{if(current===item&&!advanced){advance(550);audio.stopSpeech();}},11000);
     Promise.resolve(audio.speech(opponent.voice)).then(ok=>advance(ok?550:reading),()=>advance(reading));
    },delay);
    item.timer=clock.setTimeout(()=>finish(item),delay+11000+6500+11500);
   }else{
    item.start=clock.setTimeout(begin,delay);
    item.timer=clock.setTimeout(()=>finish(item),delay+11500);
   }
  }catch{finish(item);}
  return promise;
 }
 return {show,clear:()=>finish()};
}
