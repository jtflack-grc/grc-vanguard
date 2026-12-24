(function(global){
"use strict";
const H={b:{name:"Bastion",symbol:"◈",role:"Engineering & resilience",color:"#61d39d"},o:{name:"Oracle",symbol:"✧",role:"Risk & foresight",color:"#75baff"},t:{name:"Tribunal",symbol:"✦",role:"Assurance & accountability",color:"#f4c978"}};
const mk=(id,name,sub,h,cost,type,ability,art,effect)=>({id,name,sub,h,cost,type,ability,art,...effect});
const C=[
mk("architect","The Architect","She Who Designs the Boundary","b",2,"Vanguard","Boundary Ward",0,{dmg:4,guard:3}),
mk("enforcer","The Enforcer","She Who Denies the Exception","b",2,"Vanguard","Containment",1,{dmg:5}),
mk("custodian","The Custodian","She Who Keeps the Lights On","b",2,"Vanguard","Restore Service",2,{heal:7,guard:3}),
mk("segmentation","Boundary Sigil","Divide the hostile domain","b",1,"Control","Isolate",3,{dmg:2,guard:5}),
mk("recovery","Recovery Covenant","A restoration, proven","b",1,"Control","Recover",4,{heal:6,trust:2}),
mk("patch","Emergency Patch","No more deferred maintenance","b",1,"Tactic","Patch",5,{dmg:7,pierce:true}),
mk("mfa","Seal of Identity","Two keys. One boundary.","b",2,"Tactic","Seal",6,{dmg:8,guard:4}),
mk("quant","The Quant","She Who Measures Uncertainty","o",2,"Vanguard","Quantify",7,{mark:1,draw:1,heal:3}),
mk("inquisitor","The Inquisitor","She Who Questions Assumptions","o",2,"Vanguard","Interrogate",8,{dmg:4,mark:1}),
mk("seer","The Seer","She Who Finds the Dependency","o",2,"Vanguard","Foresight",9,{guard:4,mark:2}),
mk("calibration","Calibration Lens","Judgment, sharpened","o",1,"Control","Recalibrate",10,{mark:1,heal:3}),
mk("scenario","Scenario Decomposition","A better question","o",1,"Tactic","Decompose",11,{dmg:5,mark:1,draw:1}),
mk("sensitivity","Sensitivity Analysis","Find the real driver","o",2,"Tactic","Analyze",12,{dmg:6,mark:2,draw:1}),
mk("falsify","Assumption Challenge","Challenge the convenient number","o",1,"Tactic","Challenge",13,{dmg:5,pierce:true,rep:-5}),
mk("auditor","The Auditor","She Who Demands Evidence","t",2,"Vanguard","Test of Reality",14,{dmg:4,evidence:1,rep:-3}),
mk("arbiter","The Arbiter","She Who Holds Authority","t",2,"Vanguard","Accountability",15,{dmg:3,trust:5,evidence:1}),
mk("automata","The Automata","She Who Remembers the Controls","t",2,"Vanguard","Continuous Assurance",16,{dmg:3,evidence:1,guard:2}),
mk("ledger","Evidence Ledger","Proof survives the story","t",1,"Control","Verify",17,{evidence:2,trust:3}),
mk("cab","Change Advisory Council","Review before release","t",1,"Control","Govern",18,{dmg:2,guard:3,evidence:1}),
mk("audit","Independent Examination","Test beyond the document","t",2,"Tactic","Examine",19,{dmg:8,pierce:true,evidence:1}),
mk("exception","Revoke the Exception","Every waiver must end","t",1,"Tactic","Revoke",20,{dmg:4,breakArmor:true,heal:3})
];
// An unaligned, single-copy secret, deliberately excluded from the collection.
const CAT=Object.freeze(mk("black-cat","The Black Cat","The evidence has claws","k",0,"Tactic","The Final Exception",30,{dmg:1,pierce:true,wipe:true}));
const intent=(name,ex,trust,detail,opts={})=>({name,ex,trust,detail,...opts});
const V=[
{id:"djinn",name:"The Compliance Djinn",sub:"Keeper of the Green Dashboard",hp:55,weak:"t",art:21,difficulty:"Standard",flavor:"A perfect report conceals a crumbling enterprise.",intents:[
 intent("Illusion of Assurance",10,4,"Raises reported compliance and shields itself. Evidence cancels the illusion.",{armor:5,rep:8,special:"illusion"}),
 intent("Paper Fortress",8,3,"Wraps itself in layers of false documentation.",{armor:8}),
 intent("Empty Attestation",13,6,"The audit fails when it matters.",{rep:5,special:"illusion"})]},
{id:"banshee",name:"The Vendor Banshee",sub:"The Screaming Chain",hp:58,weak:"o",art:22,difficulty:"Standard",flavor:"Every forgotten dependency has a voice.",intents:[
 intent("Inherited Exposure",13,3,"Your vendor's problem is now your problem."),
 intent("Chain of Dependency",10,5,"Locks one mana source next turn. Evidence prevents the lock.",{special:"lock"}),
 intent("Screaming Contract",14,5,"Here comes the fourth party nobody checked.") ]},
{id:"mimic",name:"The Evidence Mimic",sub:"It Looks Like Evidence",hp:56,weak:"t",art:23,difficulty:"Standard",flavor:"It feeds on screenshots, stale attestations and unchecked claims.",intents:[
 intent("Forged Evidence",9,7,"False evidence inflates reported compliance and grants armor.",{armor:5,rep:9,special:"illusion"}),
 intent("False Positive",11,4,"Stuns your leftmost deployed card next turn.",{special:"stun"}),
 intent("Audit Ambush",13,8,"A material finding shatters trust.") ]},
{id:"automaton",name:"The Legacy Revenant",sub:"It's Always Worked",hp:67,weak:"b",art:24,difficulty:"Hard",flavor:"Something ancient still powers the city. It's starting to fail.",intents:[
 intent("Deferred Maintenance",15,2,"All that deferred maintenance finally catches up with you."),
 intent("Unsupported Dependency",10,4,"A hardened old system raises armor and may lock a source.",{armor:6,special:"lock"}),
 intent("Critical Failure",18,4,"One thing breaks, and everything that depends on it goes down.") ]},
{id:"malboro",name:"The Exception Wraith",sub:"Just This Once",hp:65,weak:"t",art:25,difficulty:"Hard",flavor:"Temporary exceptions have outlived their owners.",intents:[
 intent("Expired Waiver",12,6,"An exception becomes a permanent gap."),
 intent("Unchecked Authority",9,7,"Stuns one deployed card unless you have Evidence.",{special:"stun"}),
 intent("Permanent Exception",15,7,"That temporary exception isn't so temporary anymore.") ]},
{id:"override",name:"The Executive Override",sub:"Approved Above Your Pay Grade",hp:70,weak:"o",art:26,difficulty:"Hard",flavor:"The deadline's the only control that matters.",intents:[
 intent("Ignore the Finding",11,8,"Trust erodes while reported compliance improves.",{rep:8,special:"illusion"}),
 intent("Emergency Approval",14,5,"Locks one mana source unless you've got Evidence.",{special:"lock"}),
 intent("No Accountability",15,9,"Just get it done. We'll sort out the controls later.") ]},
{id:"outage",name:"The Friday Release",sub:"What Could Possibly Go Wrong?",hp:72,weak:"b",art:27,difficulty:"Hard",flavor:"The change window closes. The incident bridge opens.",intents:[
 intent("Unreviewed Change",15,4,"An unexpected production fault."),
 intent("Blast Radius",17,3,"The fault cascades and stuns one deployed card.",{special:"stun"}),
 intent("Failed Rollback",19,5,"Nobody tested the rollback.") ]},
{id:"singularity",name:"The Uncontrolled Enterprise",sub:"Final Reckoning",hp:83,weak:null,art:28,difficulty:"Expert",flavor:"Budget, pressure, legacy debt and false assurance converge.",intents:[
 intent("Systemic Shock",16,6,"A cascade of interconnected failures.",{armor:5}),
 intent("Governance Breakdown",13,8,"Evidence can prevent a mana lock.",{special:"lock",rep:5}),
 intent("Irreversible Cascade",20,8,"Everything's breaking at once.",{special:"stun"})]}
];
// Local playthrough progression is intentionally only three states (0, 1, 2).
// An old profile that has already received its one guaranteed secret skips
// that guarantee; resuming an existing duel never advances the schedule.
function catStage(value,legacyDealt=false,hasSavedDuel=false){
 if(legacyDealt===true)return 2;
 const stage=Number.isInteger(value)&&value>=0&&value<=2?value:0;
 return Math.max(stage,hasSavedDuel===true?1:0);
}
function nextCatSchedule(value){
 const stage=catStage(value);
 return {policy:stage===0?"off":stage===1?"guarantee":"rare",stage:Math.min(2,stage+1)};
}
const LIMIT=6;
const STORY_LIMIT=7;
const resolveFor=(villain,mode)=>Math.round(villain.hp*(mode==="veteran"?1.22:mode==="story"?.60:1));
const clamp=(n,min=0,max=100)=>Math.min(max,Math.max(min,n));let uid=0;
function shuffle(a,rng){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function draw(s,n=1){let result=[];while(n--&&s.deck.length&&s.hand.length<9){let c={...s.deck.shift(),uid:++uid};s.hand.push(c);result.push(c.name)}return result}
function create(enemyId="djinn",rng=Math.random,mode="standard",catPolicy="off"){
 let villain=V.find(v=>v.id===enemyId)||V[0];let deck=shuffle([...C,...C],rng);if(!["story","standard","veteran"].includes(mode))mode="standard";let hp=resolveFor(villain,mode);let s={version:2,mode,round:1,maxRounds:mode==="story"?STORY_LIMIT:LIMIT,exposure:mode==="story"?12:28,trust:mode==="story"?82:60,reported:60,guard:0,evidence:0,marks:0,enemy:{...villain,hp,resolve:hp,armor:0},mana:Object.keys(H).map(h=>({h,state:"ready"})),added:false,hand:[],deck,board:[],discard:[],log:[],outcome:null,phase:"player",stunned:false,last:null};
 for(let h of Object.keys(H)){let i=s.deck.findIndex(c=>c.h===h&&c.type==="Vanguard"&&(mode!=="story"||c.dmg));s.hand.push({...s.deck.splice(i,1)[0],uid:++uid})}
 if(mode==="story"){
  s.mana.push({h:villain.weak||"b",state:"ready"});
  for(let h of Object.keys(H)){let i=s.deck.findIndex(c=>c.h===h&&c.type==="Tactic"&&c.dmg&&(h!=="b"||c.id==="patch"));s.hand.push({...s.deck.splice(i,1)[0],uid:++uid})}
  log(s,"Story mode: six attack cards and an extra mana source. Add a source, Tap all, then choose an Attack card.")
 }else{draw(s,3);log(s,"The duel begins. Add a mana source, then tap your sources to play.")}
 if(catPolicy==="guarantee"){s.hand.splice(Math.floor(rng()*(s.hand.length+1)),0,{...CAT,uid:++uid})}
 else if(catPolicy==="rare"&&rng()<.01){s.deck.splice(Math.floor(rng()*Math.min(8,s.deck.length+1)),0,CAT)}
 return s
}
// Treat browser storage as hostile input. Rehydrate only bounded game state
// from the built-in catalog; never trust persisted presentation or effect data.
const isRecord=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
const intIn=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const bool=x=>typeof x==="boolean";
const validMode=x=>["story","standard","veteran"].includes(x);
const validHouse=x=>typeof x==="string"&&Object.prototype.hasOwnProperty.call(H,x);
const cardCatalog=new Map([...C,CAT].map(c=>[c.id,c]));
function restore(s){
 if(!isRecord(s)||s.version!==2||!validMode(s.mode)||s.phase!=="player"||!isRecord(s.enemy))return null;
 const villain=V.find(v=>v.id===s.enemy.id);if(!villain)return null;
 const maxRounds=s.mode==="story"?STORY_LIMIT:LIMIT,hp=resolveFor(villain,s.mode);
 if(s.maxRounds!==maxRounds||!intIn(s.round,1,maxRounds)||!["victory","collapse","timeout",null].includes(s.outcome)||!bool(s.added))return null;
 if(!intIn(s.exposure,0,100)||!intIn(s.trust,0,100)||!intIn(s.reported,0,100)||!intIn(s.guard,0,30)||!intIn(s.evidence,0,4)||!intIn(s.marks,0,3)||!intIn(s.enemy.resolve,0,hp)||!intIn(s.enemy.armor,0,20))return null;
 if(s.outcome==="victory"?s.enemy.resolve!==0:s.outcome==="collapse"?s.exposure!==100&&s.trust!==0:s.outcome==="timeout"?s.round!==maxRounds||s.enemy.resolve===0||s.exposure===100||s.trust===0:s.enemy.resolve===0||s.exposure===100||s.trust===0)return null;
 const base=s.mode==="story"?4:3;
 if(!Array.isArray(s.mana)||!intIn(s.mana.length,base,base+s.round)||s.mana.length<base+(s.added?1:0))return null;
 const mana=[];for(let i=0;i<s.mana.length;i++){const m=s.mana[i];if(!isRecord(m)||!validHouse(m.h)||!["ready","charged","spent","locked"].includes(m.state)||(m.state==="locked"&&i!==0))return null;mana.push({h:m.h,state:m.state})}
 if(!Object.keys(H).every(h=>mana.some(m=>m.h===h)))return null;
 if(!Array.isArray(s.log)||s.log.length>70||s.log.some(x=>typeof x!=="string"||x.length>500))return null;
 const bounds={hand:9,board:4,deck:C.length*2+1,discard:C.length*2+1},piles={},seen=new Set(),copies=new Map();let total=0;
 for(const [pile,max] of Object.entries(bounds)){
  const list=s[pile];if(!Array.isArray(list)||list.length>max)return null;
  piles[pile]=[];
  for(const item of list){
   if(!isRecord(item)||typeof item.id!=="string")return null;
   const c=cardCatalog.get(item.id);if(!c)return null;
   copies.set(c.id,(copies.get(c.id)||0)+1);if(copies.get(c.id)>(c.wipe?1:2))return null;
   total++;let restored={...c};
   if(pile!=="deck"){
    if(!intIn(item.uid,1,Number.MAX_SAFE_INTEGER)||seen.has(item.uid))return null;
    seen.add(item.uid);restored.uid=item.uid;
   }
   if(pile==="board"){
    if(c.type==="Tactic"||!bool(item.used)||!bool(item.stun))return null;
    restored.used=item.used;restored.stun=item.stun;
   }
   piles[pile].push(restored);
  }
 }
 if(total!==C.length*2+(copies.get(CAT.id)||0)||!C.every(c=>copies.get(c.id)===2))return null;
 // Fresh bounded identifiers; a malicious save cannot push the UID counter
 // near MAX_SAFE_INTEGER or inject text into markup/selector attributes.
 for(const pile of ["hand","board","discard"])for(const c of piles[pile])c.uid=++uid;
 return {version:2,mode:s.mode,round:s.round,maxRounds,exposure:s.exposure,trust:s.trust,reported:s.reported,guard:s.guard,evidence:s.evidence,marks:s.marks,
  enemy:{...villain,hp,resolve:s.enemy.resolve,armor:s.enemy.armor},mana,added:s.added,...piles,log:s.log.slice(),outcome:s.outcome,phase:"player",stunned:false,last:null};
}
function log(s,m){s.log.unshift(m);if(s.log.length>70)s.log.pop()}
function currentIntent(s){let a={...s.enemy.intents[(s.round-1)%s.enemy.intents.length]};if(s.mode==="veteran"){a.ex+=3;a.trust+=1}else if(s.mode==="story"){a.ex=Math.max(0,a.ex-6);a.trust=Math.max(0,a.trust-3)}if(s.enemy.resolve<=s.enemy.hp*.3)return {...a,name:"Enraged · "+a.name,ex:a.ex+3,detail:a.detail+" Enraged: +3 exposure."};return a}
function addMana(s,h){if(s.outcome||s.added||s.phase!=="player"||!validHouse(h))return false;s.mana.push({h,state:"ready"});s.added=true;log(s,H[h].name+" mana source added.");return true}
function tap(s,i){if(s.outcome||s.phase!=="player"||!s.mana[i]||!["ready","charged"].includes(s.mana[i].state))return false;s.mana[i].state=s.mana[i].state==="ready"?"charged":"ready";return true}
function chargeAll(s){if(s.outcome||s.phase!=="player")return false;s.mana.forEach(m=>{if(m.state==="ready")m.state="charged"});return true}
function available(s){return s.mana.filter(m=>m.state==="charged")}
function canPay(s,h,cost){let a=available(s);return a.length>=cost&&a.some(m=>m.h===h)}
function spend(s,h,cost){if(!canPay(s,h,cost))return false;s.mana.find(m=>m.state==="charged"&&m.h===h).state="spent";for(let i=1;i<cost;i++)s.mana.find(m=>m.state==="charged").state="spent";return true}
function canPlay(s,c){return !s.outcome&&s.phase==="player"&&!!c&&(c.wipe||canPay(s,c.h,c.cost))&&(c.type==="Tactic"||s.board.length<4)}
function canActivate(s,c){return !s.outcome&&s.phase==="player"&&!!c&&!c.used&&!c.stun&&canPay(s,c.h,1)}
function previewDamage(s,c){if(!s||!c?.dmg)return 0;if(c.wipe)return s.enemy.resolve;const raw=c.dmg+(s.enemy.weak===c.h?1:0)+s.marks*2;return Math.min(s.enemy.resolve,Math.max(0,raw-(c.pierce||c.breakArmor?0:s.enemy.armor)))}
function effect(s,c){
 let e={title:c.name,ability:c.ability,house:c.h,damage:0,blocked:0,guard:0,heal:0,trust:0,marks:0,evidence:0,draw:0,rep:0,broken:0,weakness:false};
 if(c.wipe){e.secret=true;e.damage=s.enemy.resolve;e.broken=s.enemy.armor;s.enemy.resolve=0;s.enemy.armor=0; e.text="All resolve and armor erased.";log(s,c.name+": "+e.text);s.last=e;s.outcome="victory";log(s,s.enemy.name+" defeated. The enterprise endures.");return e}
 if(c.breakArmor&&s.enemy.armor){e.broken=s.enemy.armor;s.enemy.armor=0}
 if(c.dmg){
  let n=c.dmg+(s.enemy.weak===c.h?1:0);e.weakness=s.enemy.weak===c.h;
  if(s.marks){n+=s.marks*2;s.marks=0;e.insight=true}
  if(!c.pierce){e.blocked=Math.min(n,s.enemy.armor);s.enemy.armor-=e.blocked;n-=e.blocked}
  e.damage=Math.min(s.enemy.resolve,n);s.enemy.resolve=Math.max(0,s.enemy.resolve-n)
 }
 if(c.guard){e.guard=Math.min(30-s.guard,c.guard);s.guard+=e.guard}
 if(c.heal){e.heal=Math.min(s.exposure,c.heal);s.exposure-=e.heal}
 if(c.trust){e.trust=Math.min(100-s.trust,c.trust);s.trust+=e.trust}
 if(c.mark){e.marks=Math.min(3-s.marks,c.mark);s.marks+=e.marks}
 if(c.evidence){e.evidence=Math.min(4-s.evidence,c.evidence);s.evidence+=e.evidence}
 if(c.draw)e.draw=draw(s,c.draw).length;
 if(c.rep){e.rep=clamp(s.reported+c.rep)-s.reported;s.reported+=e.rep}
 let details=[];if(e.damage)details.push("−"+e.damage+" resolve");if(e.blocked)details.push(e.blocked+" blocked");if(e.broken)details.push(e.broken+" armor broken");if(e.guard)details.push("+"+e.guard+" guard");if(e.heal)details.push("−"+e.heal+" exposure");if(e.trust)details.push("+"+e.trust+" trust");if(e.marks)details.push("+"+e.marks+" insight");if(e.evidence)details.push("+"+e.evidence+" evidence");if(e.draw)details.push("draw "+e.draw);if(e.rep)details.push(e.rep+" reported");
 e.text=details.join(" · ")||"No extra effect";log(s,c.name+": "+e.text);s.last=e;
 if(s.enemy.resolve===0){s.outcome="victory";log(s,s.enemy.name+" defeated. The enterprise endures.")}
 return e
}
function play(s,id){let i=s.hand.findIndex(c=>c.uid===id),c=s.hand[i];if(!canPlay(s,c))return false;if(!c.wipe)spend(s,c.h,c.cost);s.hand.splice(i,1);if(c.type==="Tactic")s.discard.push(c);else{s.board.push({...c,used:true,stun:false})}return effect(s,c)}
function activate(s,id){let c=s.board.find(x=>x.uid===id);if(!canActivate(s,c))return false;spend(s,c.h,1);c.used=true;return effect(s,c)}
function retire(s,id){let i=s.board.findIndex(c=>c.uid===id);if(i<0||s.phase!=="player"||s.outcome)return false;s.discard.push(s.board.splice(i,1)[0]);log(s,"You retired a council card.");return true}
function enemyAttack(s){if(s.outcome||s.phase!=="player")return false;s.phase="enemy";let a=currentIntent(s),guard=Math.min(s.guard,a.ex),actual=a.ex-guard;let tr=a.trust,blockedSpecial=false,locked=false,stunned=false;
 s.guard=0;s.exposure=clamp(s.exposure+actual);s.trust=clamp(s.trust-tr);
 let special=a.special;if(special&&s.evidence>0){s.evidence--;blockedSpecial=true}
 if(a.armor&&!(special==="illusion"&&blockedSpecial))s.enemy.armor=Math.min(20,s.enemy.armor+a.armor);
 if(a.rep&&!(special==="illusion"&&blockedSpecial))s.reported=clamp(s.reported+a.rep);
 if(!blockedSpecial&&special==="lock")locked=true;if(!blockedSpecial&&special==="stun"&&s.board.length)stunned=true;
 let e={title:s.enemy.name,ability:a.name,damage:actual,trust:tr,guard,blockedSpecial,locked,stunned,armor:!(special==="illusion"&&blockedSpecial)?(a.armor||0):0,text:"+"+actual+" exposure · −"+tr+" trust"+(guard?" · "+guard+" guarded":"")+(blockedSpecial?" · Evidence countered the special":locked?" · Mana source locked":stunned?" · Deployed card stunned":"")};
 s.last=e;s.pending={locked,stunned};log(s,a.name+": "+e.text);
 if(s.exposure>=100||s.trust<=0){s.outcome="collapse";s.phase="player"}else if(s.round>=s.maxRounds){s.outcome="timeout";s.phase="player"}return e
}
function nextTurn(s){if(s.outcome||s.phase!=="enemy")return false;s.round++;s.phase="player";s.added=false;s.mana.forEach(m=>m.state="ready");if(s.pending?.locked&&s.mana.length)s.mana[0].state="locked";s.board.forEach(c=>{c.used=false;c.stun=false});if(s.pending?.stunned&&s.board.length)s.board[0].stun=true;s.pending=null;draw(s,2);log(s,"Turn "+s.round+": mana refreshed. Two cards drawn.");return true}
function description(c){if(c.wipe)return "Wipes out the Villain's resolve and armor. Costs no mana.";let a=[];if(c.breakArmor)a.push("Break all enemy armor");if(c.dmg)a.push(c.dmg+" damage"+(c.pierce?" (piercing)":""));if(c.guard)a.push("+"+c.guard+" guard");if(c.heal)a.push("−"+c.heal+" exposure");if(c.trust)a.push("+"+c.trust+" trust");if(c.mark)a.push("+"+c.mark+" insight");if(c.evidence)a.push("+"+c.evidence+" evidence");if(c.draw)a.push("draw "+c.draw);if(c.rep)a.push(c.rep+" reported compliance");return a.join(" · ")}
for(const house of Object.values(H))Object.freeze(house);
Object.freeze(H);for(const c of C)Object.freeze(c);Object.freeze(C);
for(const v of V){for(const a of v.intents)Object.freeze(a);Object.freeze(v.intents);Object.freeze(v)}Object.freeze(V);
global.Vanguard=Object.freeze({H,C,CAT,V,LIMIT,STORY_LIMIT,catStage,nextCatSchedule,resolveFor,previewDamage,create,restore,draw,currentIntent,description,addMana,tap,chargeAll,available,canPay,canPlay,canActivate,play,activate,retire,enemyAttack,nextTurn});if(typeof module!=="undefined")module.exports=global.Vanguard;
})(typeof window!=="undefined"?window:globalThis);
