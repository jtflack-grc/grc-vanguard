// Narrative cinematics are presentation only: skipping cannot alter the run.
export const STORY_FILMS=Object.freeze({
 opening:{title:"The shape of the world",kicker:"Prologue · Design",poster:"title-citadel.webp",duration:126.5,captions:[
  [
    0.15,
    8.7,
    "Before the first stone was laid, I gave the world its shape. My sister, Disorder, gave it the freedom to change."
  ],
  [
    9,
    18.7,
    "Where I fashioned a boundary, she sent the tide against it. Where I set a law, she asked what would happen when it failed."
  ],
  [
    19.1,
    26.2,
    "Six realms rose between us, united by the Council and its three houses: Bastion, Oracle, and Tribunal."
  ],
  [
    26.5,
    30.6,
    "Bastion raised the walls and kept the great engines turning."
  ],
  [
    30.9,
    33.7,
    "Oracle taught us to reckon with uncertainty."
  ],
  [
    34,
    37,
    "Tribunal demanded proof, even from kings."
  ],
  [
    37.3,
    44.8,
    "In the Ember Foundry, the engines of civilization burned. In the Sable Archives, its memory was kept."
  ],
  [
    45.1,
    52.7,
    "The Covenant Coast wove a thousand nations together; the Glass Observatory studied the shape of loss."
  ],
  [
    53.7,
    60.8,
    "The Argent Dominion gave thought to machines. And the Crimson Citadel crowned the Council's great work."
  ],
  [
    61.1,
    70.4,
    "But walls were left untested. Records were forged. Promises replaced evidence, and risks no one owned began to gather in the dark."
  ],
  [
    70.7,
    77.7,
    "The Council mistook the silence of its enemies for peace, and the absence of proof for safety."
  ],
  [
    78,
    84,
    "In time, that silence found a voice. Now it calls from beyond the Citadel."
  ],
  [
    84.3,
    90.6,
    "That which rose from the Council's neglect has come between my sister and me."
  ],
  [
    91.1,
    96.65,
    "Where once we shaped the world together, we can no longer do so in harmony."
  ],
  [
    97.3,
    106,
    "You must journey through the six realms. Strengthen the controls, measure the uncertainty, and demand the truth from every authority."
  ],
  [
    106.3,
    113.5,
    "Remember: the purpose of governance is not to preserve a perfect order, but a living world."
  ],
  [
    114,
    120,
    "The fate of our world will be written in the decisions you make."
  ],
  [
    123,
    124.9,
    "Rise, Vanguard."
  ]

]},
 final:{title:"The Hollow Council",kicker:"Finale · The reckoning",poster:"final-chamber.webp",duration:109,captions:[
  [
    0,
    7,
    "You thought the war was over. You struck down the last guardian of the Citadel."
  ],
  [
    7,
    13.5,
    "Did you imagine that the doors of this chamber were locked against me? No, Vanguard."
  ],
  [
    13.5,
    19.9,
    "They were sealed by your Council. And for centuries, it has been feeding me."
  ],
  [
    19.9,
    29.8,
    "But I am not a guardian. I am every risk you accepted without an owner. Every failure you buried beneath a green ledger."
  ],
  [
    29.8,
    35.1,
    "Every exception granted to buy one afternoon of peace. Every warning dismissed as inconvenient."
  ],
  [
    35.1,
    40.9,
    "They called these things immaterial. How magnificently they misunderstood the word."
  ],
  [
    40.9,
    49.2,
    "And now, here you stand, brave little champion, with your immaculate ledger and your faith in the judgment of mortals."
  ],
  [
    49.2,
    56.2,
    "Bring me your controls, your models, your precious evidence. Let us see what they withstand."
  ],
  [
    56.2,
    63,
    "I shall weigh each promise against its consequence. And not even your Council shall escape the measure."
  ],
  [
    63,
    76.2,
    "And you dare to weigh me? I, to whom your Council surrendered its judgment? Look upon the throne you built for me!"
  ],
  [
    76.2,
    91.5,
    "Let the gates be opened! Let every buried liability rise! If this is to be my last hour, I shall not bow to thee, Vanguard!"
  ],
  [
    91.5,
    97.2,
    "To the last, I grapple with thee;"
  ],
  [
    97.2,
    103.1,
    "from hell’s heart I stab at thee;"
  ],
  [
    103.1,
    109,
    "for hate’s sake I spit my last breath at thee."
  ]
]},
 midpoint:{title:"The freedom to change",kicker:"Interlude · Disorder",poster:"rpg-116.webp",duration:20,captions:[[0, 6.2, "My sister remembers what the world was meant to be. I remember what it becomes."], [6.2, 12.1, "Nothing stays as it was made. A control that never changes becomes a ruin."], [12.1, 20, "I am Disorder, not your enemy. Test what you build. Adapt when it fails, and let the world live."]]},
 epilogue:{title:"Equilibrium",kicker:"Epilogue · The Twins",poster:"epilogue-twins.webp",duration:45,captions:[[0.0,6.928,"Design: Look around you, Vanguard. The world still stands. You made that possible."],[6.928,13.186,"Disorder: Not bad, is it? Though I wouldn't get too attached to the way things are."],[13.186,19.704,"Design: Of course, sister. What we build today must withstand the world of tomorrow."],[19.704,26.643,"Disorder: Exactly. When something stops working, don't be afraid to change it. That's how we learn."],[26.643,33.641,"Design: Remember what you have learned. Keep your promises, and ask others to keep theirs."],[33.641,40.489,"Disorder: You've earned a little rest, friend. Enjoy it. We'll see you again soon."],[40.489,45,"Together: The work begins again."]]},
 equilibrium:{title:"Equilibrium",kicker:"Legendary · The Axis",poster:"epilogue-twins.webp",duration:26,captions:[[0,4,"Design gives the world its purpose."],[4,8.1,"Disorder reminds it of its impermanence."],[8.1,11.2,"Neither may reign alone."],[11.2,18,"The purpose of governance is not the elimination of uncertainty."],[18,22,"It is the ability to endure it."],[22,26,"Let there be balance."]]},
 kitty:{title:"",kicker:"",poster:"kitty-library.webp",duration:10,captions:[],wordless:true}
});
export const STORY_LEAD_IN_MS=1250, FINALE_TITLE_MS=5000, STORY_PLAY_WATCHDOG_MS=4500, REPORT_FADE_MS=480;
export function createStoryFilm(dialog,audio,clock=globalThis){
 const video=dialog.querySelector("video"),caption=dialog.querySelector(".story-subtitle"),title=dialog.querySelector(".story-film-head h2"),kicker=dialog.querySelector(".story-kicker"),toggle=dialog.querySelector(".story-sound"),play=dialog.querySelector(".story-play"),skip=dialog.querySelector(".story-skip"),transcript=dialog.querySelector(".story-transcript"),poster=dialog.querySelector(".story-poster"),status=dialog.querySelector(".story-play-status");
 const finale=dialog.querySelector(".story-finale-title"),finaleHeading=dialog.querySelector(".story-finale-title h2"),finaleSkip=dialog.querySelector(".story-finale-skip");
 let active=null,onVisibility=null;
 function show(id,{sound=false,volume=.9,motion=true,still=false,lightweight=false,reportHandoff=false}={}){
  const spec=Object.hasOwn(STORY_FILMS,id)?STORY_FILMS[id]:null;if(!spec||active)return Promise.resolve();
  return new Promise(resolve=>{
   let done=false,failed=false,entering=false,titlePending=id==="final",cuePlayed=false,entranceTimer=null,titleTimer=null,cueTimer=null,playTimer=null,attemptId=0,lastTime=0,blockedSound=false,hasProgress=false;
   function clearTitleTimers(){clock.clearTimeout(titleTimer);clock.clearTimeout(cueTimer);titleTimer=cueTimer=null;}
   function clearPlayTimer(){clock.clearTimeout(playTimer);playTimer=null;}
   function setStatus(message=""){status.textContent=message;status.hidden=!message;}
   function resetSoundLabel(){toggle.textContent=video.muted?(spec.wordless?"Enable sound":"Enable narration"):(spec.wordless?"Mute sound":"Mute narration");}
   function showRetry(message){play.hidden=false;play.textContent=failed?"Retry cinematic":"Play cinematic";setStatus(message);}
   function monitorProgress(){
    clearPlayTimer();if(done||failed||titlePending||entering||document.hidden)return;
    playTimer=clock.setTimeout(()=>{playTimer=null;if(!done&&!failed&&!document.hidden)showRetry("Playback is waiting. Tap Play cinematic to retry, or skip to continue.");},STORY_PLAY_WATCHDOG_MS);
   }
   function finish(){
    if(done)return;done=true;onVisibility=null;entering=false;titlePending=false;
    clearTitleTimers();clearPlayTimer();clock.clearTimeout(entranceTimer);attemptId++;
    video.pause();video.ontimeupdate=video.onended=video.onerror=video.onwaiting=video.onstalled=null;
    const closeFilm=()=>{
     active=null;video.removeAttribute("src");video.load();
     finale.hidden=true;dialog.classList.remove("story-finale-intro-active");dialog.classList.remove("story-report-out");
     if(dialog.open)dialog.close();audio.duck(1);resolve();
    };
    // Hold the last frame while it fades to black. The report opens in the same
    // promise turn, without exposing the intervening expedition screen.
    if(id==="opening"&&reportHandoff&&motion&&!still&&!document.hidden&&dialog.open){
     dialog.classList.add("story-report-out");
     clock.setTimeout(closeFilm,REPORT_FADE_MS);
    }else closeFilm();
   }
   active=finish;audio.stopSpeech();audio.duck(spec.wordless?0:id==="epilogue"?.12:id==="final"?1:.24);
   dialog.setAttribute("data-film",id);title.textContent=spec.title;kicker.textContent=spec.kicker;poster.src="assets/"+spec.poster;video.poster=poster.src;
   dialog.classList.toggle("story-still",!!still);dialog.classList.remove("story-entrance");dialog.classList.toggle("story-after-title",id==="kitty"||id==="final");dialog.classList.toggle("story-wordless",!!spec.wordless);
   dialog.classList.toggle("story-finale-intro-active",titlePending);finale.hidden=!titlePending;
   const filmLabel=spec.wordless?"A quiet visit from a black cat":"Narrated campaign cinematic";
   dialog.setAttribute("aria-label",titlePending?"The Unaccountable":filmLabel);video.setAttribute("aria-label",spec.wordless?"A black cat sits in a library, makes several small sounds and winks":"Narrated illustrated cinematic");dialog.classList.remove("story-failed");
   transcript.replaceChildren(...spec.captions.map(c=>{const p=document.createElement("p");p.textContent=c[2];return p;}));transcript.parentElement.open=false;
   video.volume=Math.max(0,Math.min(1,volume));video.muted=!sound||!volume;caption.textContent=spec.captions[0]?.[2]||"";skip.textContent="Skip cinematic";
   resetSoundLabel();toggle.hidden=false;play.hidden=true;play.textContent="Play cinematic";setStatus();
   function attempt({gesture=false,retry=false}={}){
    if(done||titlePending||document.hidden)return;
    if(entering){if(!gesture)return;clock.clearTimeout(entranceTimer);entering=false;}
    if(failed&&!retry)return;
    const serial=++attemptId;
    if(retry&&(!hasProgress||failed)){
     failed=false;hasProgress=false;lastTime=0;dialog.classList.remove("story-failed");
     toggle.hidden=false;skip.textContent="Skip cinematic";video.load();
    }
    if(gesture){if(blockedSound&&sound&&volume){video.muted=false;resetSoundLabel();if(id==="final")audio.duck(.32);}blockedSound=false;setStatus();}
    if(!hasProgress)play.hidden=false;
    monitorProgress();
    // A delayed interlude is outside the original tap's user activation on
    // mobile. Retry muted once, then expose explicit gesture-based playback.
    let result;try{result=video.play();}catch(err){result=Promise.reject(err);}
    Promise.resolve(result).catch(err=>{
     if(done||serial!==attemptId||failed||document.hidden)return;
     if(!gesture&&!video.muted&&err?.name==="NotAllowedError"){
      blockedSound=true;video.muted=true;resetSoundLabel();if(id==="final")audio.duck(.65);
      setStatus(spec.wordless?"Tap Enable sound to hear Kitty.":"Tap Enable narration to hear the film.");
      attempt();return;
     }
     clearPlayTimer();showRetry("Tap Play cinematic to start, or skip to continue.");
    });
   }
   video.ontimeupdate=()=>{
    if(done||titlePending||failed)return;const t=video.currentTime;
    caption.textContent=spec.captions.find(c=>t>=c[0]&&t<c[1])?.[2]||"";
    if(t>lastTime){
     hasProgress=true;lastTime=t;play.hidden=true;play.textContent="Play cinematic";
     setStatus(blockedSound&&video.muted?(spec.wordless?"Tap Enable sound to hear Kitty.":"Tap Enable narration to hear the film."):"");
     monitorProgress();
    }
   };
   video.onwaiting=video.onstalled=()=>{if(playTimer===null)monitorProgress();};
   video.onended=()=>{if(!titlePending)finish();};
   video.onerror=()=>{
    if(done||titlePending)return;failed=true;entering=false;attemptId++;clearPlayTimer();clock.clearTimeout(entranceTimer);video.pause();
    dialog.classList.add("story-failed");caption.textContent=spec.wordless?"The film could not play.":"The film could not play. Read the narration below.";
    if(!spec.wordless)transcript.parentElement.open=true;
    skip.textContent="Continue";toggle.hidden=true;showRetry("The video couldn't load. Retry the cinematic, or continue.");
   };
   toggle.onclick=()=>{video.muted=!video.muted;if(id==="final")audio.duck(video.muted?.65:.32);blockedSound=false;if(!video.muted&&video.volume===0)video.volume=.9;resetSoundLabel();attempt({gesture:true});};
   play.onclick=()=>attempt({gesture:true,retry:true});skip.onclick=finish;
   function beginFilm(){
    if(done)return;
    clearTitleTimers();if(id==="final")audio.duck(video.muted?.65:.32);titlePending=false;finale.hidden=true;dialog.classList.remove("story-finale-intro-active");dialog.setAttribute("aria-label",filmLabel);
    entering=!!motion;dialog.classList.toggle("story-entrance",entering);
    dialog.scrollTop=0;video.src="assets/cinematics/story-"+id+(lightweight?"-mobile":"")+".mp4?v="+(id==="opening"?"03021":id==="kitty"?"02507":(id==="epilogue"?"03003":id==="equilibrium"?"03003":id==="midpoint"?"02422":"02420"));skip.focus();
    if(entering)entranceTimer=clock.setTimeout(()=>{entering=false;attempt();},STORY_LEAD_IN_MS);else attempt();
   }
   function runTitleClock(){
    if(done||!titlePending||document.hidden)return;
    clearTitleTimers();
    if(!cuePlayed)cueTimer=clock.setTimeout(()=>{if(titlePending&&!document.hidden){cuePlayed=true;if(sound)audio.effect("boss-thunder",.84);}},1600);
    titleTimer=clock.setTimeout(()=>{if(titlePending&&!document.hidden)beginFilm();},FINALE_TITLE_MS);
   }
   finaleSkip.onclick=()=>{if(titlePending)beginFilm();};
   dialog.oncancel=e=>{e.preventDefault();if(titlePending)beginFilm();else finish();};
   onVisibility=()=>{if(document.hidden){attemptId++;clearPlayTimer();video.pause();if(titlePending)clearTitleTimers();}else if(titlePending)runTitleClock();else if(!video.ended&&video.src)attempt();};
   try{dialog.showModal();dialog.scrollTop=0;}catch{finish();return;}
   if(titlePending){finaleHeading.focus({preventScroll:true});runTitleClock();}else beginFilm();
  });
 }
 document.addEventListener("visibilitychange",()=>onVisibility?.());
 return {show};
}
