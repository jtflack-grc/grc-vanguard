import {trialAnswer,trialPassed} from "./trials.js";
// Vanguard II: deterministic rules and three-act campaign. No browser APIs.
import {RPG_CARDS,ARCHETYPES,DEFAULT_ARCHETYPE,RELICS,EXPEDITIONS,level,talentPoints,isTalent,canLearn,canVisit as legacyCanVisit} from "./rpg.js?v=03018";
import {WORLD_ACTS,WORLD_ENEMIES,WORLD_CARDS,WORLD_SITES,TWINS,worldSites,sideRoute} from "./world.js";
import {riskRule,riskPressure,readySynergies,counterCards,fieldCase,canField} from "./applied-grc.js";
export {WORLD_ACTS,worldSites,sideRoute};
export {ARCHETYPES,DEFAULT_ARCHETYPE,RELICS,EXPEDITIONS,level,talentPoints,canLearn};
export const HOUSES=Object.freeze({b:{name:"Bastion",symbol:"◈"},o:{name:"Oracle",symbol:"✧"},t:{name:"Tribunal",symbol:"✦"}});
const mk=(id,name,house,cost,art,desc,effect)=>Object.freeze({id,name,house,cost,art,desc,effect:Object.freeze(effect)});
const cards=[
 mk("architect","The Architect","b",2,0,"Design the boundary.",{damage:15,guard:8}),
 mk("enforcer","The Enforcer","b",2,1,"Contain the breach.",{damage:18}),
 mk("custodian","The Custodian","b",1,2,"Restore what was lost.",{heal:10,guard:5}),
 mk("boundary","Boundary Sigil","b",1,3,"Isolate the hostile domain.",{damage:4,guard:8}),
 mk("recovery","Recovery Covenant","b",1,4,"A restoration, proven.",{heal:9,guard:3}),
 mk("patch","Emergency Patch","b",1,5,"No more deferred maintenance.",{damage:9,pierce:true}),
 mk("seal","Seal of Identity","b",2,6,"Two keys. One boundary.",{damage:13,guard:5}),
 mk("quant","The Quant","o",1,7,"Measure the uncertainty.",{insight:2,draw:1}),
 mk("inquisitor","The Inquisitor","o",2,8,"Challenge the assumptions.",{damage:15,insight:2}),
 mk("seer","The Seer","o",2,9,"See the dependency.",{guard:8,insight:3,draw:1}),
 mk("lens","Calibration Lens","o",1,10,"Judgment, sharpened.",{insight:2,draw:1}),
 mk("scenario","Scenario Decomposition","o",1,11,"Ask a better question.",{damage:6,insight:1}),
 mk("sensitivity","Sensitivity Analysis","o",2,12,"Find the true driver.",{damage:10,insight:2,draw:1}),
 mk("challenge","Assumption Challenge","o",1,13,"Challenge the convenient number.",{damage:8,pierce:true}),
 mk("auditor","The Auditor","t",2,14,"Demand evidence.",{damage:15,evidence:2}),
 mk("arbiter","The Arbiter","t",2,15,"Establish accountability.",{damage:11,evidence:2,heal:5}),
 mk("automata","The Automata","t",2,16,"Continuous assurance.",{damage:8,evidence:2,guard:9}),
 mk("ledger","Evidence Ledger","t",1,17,"Proof survives the story.",{evidence:2,guard:4}),
 mk("council","Change Advisory Council","t",1,18,"Review before release.",{damage:5,guard:5,evidence:1}),
 mk("exam","Independent Examination","t",2,19,"Test beyond the document.",{damage:14,pierce:true,evidence:1}),
 mk("revoke","Revoke the Exception","t",1,20,"Every waiver must end.",{damage:7,breakArmor:true}),
 mk("redundancy","Twin Bastions","b",2,36,"Resilience is not a coincidence.",{guard:9,reserveGuard:8}),
 mk("contain","Containment Chains","b",2,37,"Limit the blast radius.",{damage:10,suppress:6}),
 mk("dependency","Dependency Constellation","o",1,38,"See the links that matter.",{expose:2,draw:1}),
 mk("stress","Adversarial Stress Test","o",2,39,"The armor is the target.",{damage:8,armorBonus:true,pierce:true}),
 mk("proof","Verified Recovery","t",1,40,"Only proven controls restore.",{evidence:2,verifyHeal:true}),
 mk("closing","Material Finding","t",2,41,"Spend the evidence where it counts.",{damage:12,evidenceSpend:true})
];
const CAT=mk("black-cat","The Black Cat","k",0,30,"No further questions.",{wipe:true});
const RECEIPTS=mk("receipts","The Receipts","r",3,42,"Let the record speak for itself.",{receipt:true,damage:25,pierce:true,breakArmor:true});
const EQUILIBRIUM=mk("equilibrium","Equilibrium","q",0,117,"Neither may reign alone.",{equilibrium:true});
export const CARDS=Object.freeze(Object.fromEntries([...cards,...RPG_CARDS,...WORLD_CARDS,CAT,RECEIPTS,...TWINS,EQUILIBRIUM].map(c=>[c.id,c])));
export const LEGACY_NORMAL=Object.freeze(cards.map(c=>c.id));
export const V5_NORMAL=Object.freeze([...LEGACY_NORMAL,...RPG_CARDS.map(c=>c.id)]);
export const NORMAL=Object.freeze([...V5_NORMAL,...WORLD_CARDS.map(c=>c.id)]);
export const poolFor=s=>s.version>=6?NORMAL:s.version>=5?V5_NORMAL:LEGACY_NORMAL;
export const actsFor=s=>!s||s.version>=6?WORLD_ACTS:ACTS;
export const canVisit=(s,id)=>s.version<6?legacyCanVisit(s,id):s.phase==="camp"&&worldSites(s).some(v=>v.id===id)&&!s.visits.some(v=>v.act===s.act&&(v.stage===s.stage||v.id===id));
const shopKey=s=>s.version>=6?s.act+"-"+s.stage:s.act;
export const mainCleared=s=>s.cleared.length-(s.sideCleared?.length||0);
export const mainTotal=s=>actsFor(s).length*2+(s?.version>=8?1:0);
export const FINAL_BOSS="unaccountable";
export const FINAL_PHASES=Object.freeze(["The Ledger Opens","The Price of Silence","The Last Reckoning"]);
const LEGEND_IDS=["design","disorder","receipts","black-cat","equilibrium"];
export const isLegend=id=>LEGEND_IDS.includes(id);
// Independent seed domains avoid changing deck shuffle, or shifting placement on optional battles.
function legendHash(seed,salt){let x=(seed^salt)>>>0;x=Math.imul(x^(x>>>16),0x7feb352d)>>>0;x=Math.imul(x^(x>>>15),0x846ca68b)>>>0;return (x^(x>>>16))>>>0;}
// The familiar chooses one of the first two completed acts.
// One independent roll, only after six material governance decisions.
export function equilibriumEligible(s){
 return s.version>=11&&s.verified>=7&&s.debt<=1&&s.decisions.length>=6&&s.decisions.filter(d=>WORLD_ACTS[d.act]?.choices.some(c=>c.id===d.id&&c.verified>0)).length>=4&&legendHash(s.seed,0xe9111b17)%100===0;
}
export const kittyCheckpoint=seed=>2+2*(legendHash(seed,0x4b1771)%2);
export function legendPlan(seed,mode,policy,version=7){
 const patron=legendHash(seed,0x198ece71)%2?"design":"disorder";
 const other=patron==="design"?"disorder":"design";
 const receiptRate=mode==="story"?45:mode==="standard"?12:5;
 const catRate=mode==="story"?30:policy==="rare"?(mode==="standard"?5:2):0;
 const slot=(salt,min,max)=>min+legendHash(seed,salt)%(max-min+1);
 const cat=version>=9&&mode==="story"?kittyCheckpoint(seed):policy==="guarantee"?0:legendHash(seed,0xc3d4e5f6)%100<catRate?slot(0x9c4ac431,2,10):-1;
 let receipts=legendHash(seed,0x7ac512db)%100<receiptRate?slot(0x166abd0c,2,10):-1;
 if(receipts>=0&&receipts===cat)receipts=receipts===10?9:receipts+1;
 return {patron,other,patronSlot:1,otherSlot:legendHash(seed,0xdedcbb19)%100<(mode==="story"?16:8)?slot(0x041e71ba,4,11):-1,cat,receipts};
}
const prepKey=(s,step)=>s.act+"-"+s.stage+":"+step;
export function preparationStep(s){
 if(s.version<7||s.phase!=="camp"||s.stage==="finale")return "ready";
 if(s.stage==="route"&&!s.prepReviews.includes(prepKey(s,"briefing")))return "briefing";
 if(!s.visits.some(v=>v.act===s.act&&v.stage===s.stage))return "explore";
 if(!s.prepReviews.includes(prepKey(s,"report")))return "report";
 if(!s.prepReviews.includes(prepKey(s,"shop")))return "shop";
 if(s.stage==="route"&&!s.prepReviews.includes(prepKey(s,"deck")))return "deck";
 return "ready";
}
const discoverLegend=(s,id)=>{if(!s.legendSpent.includes(id)&&!s.legendReserve.includes(id))s.legendReserve.push(id);};
function dealLegends(s){
 const b=s.combat;
 for(const id of s.legendReserve){
  if(b.hand.length>=7)break;
  if(s.legendSpent.includes(id)||b.hand.includes(id))continue;
  b.hand.unshift(id);
  if(!s.legendSeen.includes(id)){s.legendSeen.push(id);if(["design","disorder"].includes(id))s.twinsSeen.push(id);log(s,CARDS[id].name+" answers the call. The unused card will carry into later battles.");}
 }
}

export const HEROES=Object.freeze({
 b:{name:"The Architect",title:"Bastion",art:0,trait:"Start each battle with 8 guard.",starter:"boundary",bonus:"architect",skill:"Citadel Ward",skillText:"Gain 12 guard and restore 6 stability."},
 o:{name:"The Inquisitor",title:"Oracle",art:8,trait:"Start each battle with 2 insight.",starter:"challenge",bonus:"inquisitor",skill:"Unmask the Threat",skillText:"Gain 3 insight and draw 2 cards."},
 t:{name:"The Auditor",title:"Tribunal",art:14,trait:"Start each battle with 1 evidence.",starter:"council",bonus:"auditor",skill:"Final Examination",skillText:"Deal 10 piercing damage and gain 2 evidence."}
});
const i=(name,damage,special,description)=>Object.freeze({name,damage,special,description});
const e=(name,place,art,hp,description,intents,phase)=>Object.freeze({name,place,art,hp,description,intents:Object.freeze(intents),phase});
export const ENEMIES=Object.freeze({
 ...WORLD_ENEMIES,
 unaccountable:e("The Unaccountable","The Hollow Council","world-enemy-unaccountable.webp",248,"All the failures the Council refused to own have become one sovereign will. It draws strength from deferred debt; tested controls deny its power.",[i("Unowned Exposure",20,"armor","Evidence prevents the adversary from reinforcing its armor."),i("Delegated Without Authority",22,"lock","Evidence prevents the loss of a mana source."),i("Liability Comes Due",24,"summon","Evidence prevents an unmanaged dependency from joining the fight."),i("The Price of Silence",26,"cascade","Evidence prevents the additional cascading loss."),i("Override the Record",28,"adapt","Evidence prevents reactive armor; diversify your house plays."),i("The Last Reckoning",30,"cascade","An escalating systemic loss. Evidence and guard are your final defense.")],"The Last Reckoning"),
 mimic:e("The Evidence Mimic","Archive of Unverified Claims","adversary-mimic.webp",49,"The archive's assurances are too perfect. Something is feeding on the records.",[
 i("Forged Attestation",8,"armor","Adds 7 armor unless evidence exposes the forgery."),i("False Positive",10,"discard","Consumes 1 evidence; otherwise deals 4 additional damage."),i("Audit Ambush",13,null,"A direct assault on the Council's stability.")],"Archive Unsealed"),
 banshee:e("The Vendor Banshee","The Broken Trade Road","adversary-banshee.webp",53,"Every forgotten dependency has a voice.",[
 i("Inherited Exposure",9,null,"A direct attack through the forgotten dependency."),i("Dependency Chain",10,"lock","Locks a mana source next turn unless evidence counters it."),i("Screaming Contract",14,null,"The crisis intensifies.")],"The Chain Screams"),
 automaton:e("The Legacy Revenant","The Foundry of Deferred Change","adversary-automaton.webp",78,"A machine older than the Council powers the city. It remembers every deferred decision.",[
 i("Deferred Maintenance",13,"armor","Adds 7 armor unless evidence counters the failure."),i("Unsupported Dependency",15,"lock","Locks a mana source next turn unless evidence counters it."),i("Critical Failure",19,null,"A cascading failure threatens stability.")],"Foundry Overload"),
 djinn:e("The Compliance Djinn","Palace of the Green Dashboard","adversary-djinn.webp",75,"The palace is pristine. Beneath the paint, every control is failing.",[
 i("Paper Fortress",11,"armor","Adds 7 armor unless evidence challenges the facade."),i("Green Mirage",13,"insight","Erases insight unless evidence counters it."),i("Empty Attestation",16,null,"The perfect report crumbles.")],"The Facade Shatters"),
 wraith:e("The Exception Wraith","Hall of Eternal Waivers","adversary-malboro.webp",80,"The temporary waiver has outlived every owner who signed it.",[
 i("Expired Waiver",12,"lock","Locks a source unless evidence intervenes."),i("Unchecked Authority",15,"discard","Consumes 1 evidence; otherwise adds 4 damage."),i("Permanent Exception",19,null,"An exception becomes an institution.")],"The Permanent Exception"),
 override:e("The Executive Override","Citadel of the Council","adversary-override.webp",103,"The deadline is the only control that matters.",[
 i("Ignore the Finding",15,"insight","Erases insight unless evidence protects it."),i("Emergency Approval",17,"lock","Locks a source unless evidence intervenes."),i("No Accountability",21,"armor","Adds 7 armor unless evidence counters it.")],"The Council Divided"),
 outage:e("The Friday Release","Emberfall Aqueduct","adversary-outage.webp",97,"The change window closes. The incident bridge opens.",[
 i("Unreviewed Change",14,null,"An unexpected production fault."),i("Blast Radius",17,"lock","Locks a source unless evidence limits the spread."),i("Failed Rollback",21,"discard","Consumes 1 evidence; otherwise adds 4 damage.")],"The Cascading Failure"),
 singularity:e("The Uncontrolled Enterprise","The Crimson Gate","adversary-singularity.webp",139,"Budget, pressure, debt and false assurance converge in one final reckoning.",[
 i("Systemic Shock",18,"armor","Adds 7 armor unless evidence holds the line."),i("Governance Breakdown",21,"lock","Locks a source unless evidence intervenes."),i("Irreversible Cascade",25,"insight","Erases insight unless evidence protects it.")],"Irreversible Cascade")
});
export const ACTS=Object.freeze([
 {name:"The Broken Seal",region:"The Archive District",story:"The old seals are failing. The Council must identify the source of the fracture before the foundry goes dark.",routes:["mimic","banshee"],boss:"automaton",decision:"The Broken Seal",brief:"The foundry is failing. You can repair the boundary or take an emergency waiver.",choices:[
 {id:"repair",name:"Repair the seal",description:"Spend up to 10 stability and establish two verified controls.",heal:-10,debt:0,verified:2,icon:"◈"},
 {id:"waive",name:"Authorize a waiver",description:"Restore up to 28 stability, but create two debt that empowers future bosses.",heal:28,debt:2,verified:0,icon:"✦"}],epilogue:"The foundry survives. A letter bearing the Council's seal accuses you of interfering with matters above your authority."},
 {name:"The Council Divided",region:"The High Citadel",story:"Conflicting incentives, unsupported waivers and convenient assurances have divided the houses. The Council's own authority is at stake.",routes:["djinn","wraith"],boss:"override",decision:"The Executive Mandate",brief:"A decree orders the Council to close all outstanding findings before the vote. Challenge it, or cooperate and keep the city functioning.",choices:[
 {id:"challenge",name:"Challenge the mandate",description:"Spend up to 8 stability. Reduce debt by one and establish two verified controls.",heal:-8,debt:-1,verified:2,icon:"✧"},
 {id:"expedite",name:"Expedite the approval",description:"Restore up to 32 stability. Take two debt in exchange for immediate relief.",heal:32,debt:2,verified:0,icon:"✦"}],epilogue:"The Council survives the vote, but emergency changes spread across the city. Beyond the aqueduct, the Crimson Gate has opened."},
 {name:"The Governance War",region:"The Crimson Gate",story:"Everything that was deferred arrives at once. The Council must contain a cascading failure and confront the entity fed by every neglected risk.",routes:["outage"],boss:"singularity",decision:"The Final Risk Decision",brief:"The fallen controls need an independent examination. Or the Council can divert its remaining reserves to an immediate recovery.",choices:[
 {id:"audit",name:"Audit the dependencies",description:"Spend up to 12 stability, reduce debt by two and establish three verified controls.",heal:-12,debt:-2,verified:3,icon:"◈"},
 {id:"mobilize",name:"Mobilize the reserves",description:"Restore up to 36 stability. Take one debt for the uncontrolled dependency.",heal:36,debt:1,verified:0,icon:"✦"}],epilogue:"The gate is sealed. The city will remember the Council's choices for generations."}
]);
export const MODES=Object.freeze({story:{label:"Story",hp:.70,damage:.65,rest:40},standard:{label:"Standard",hp:1.05,damage:1.08,rest:28},veteran:{label:"Veteran",hp:1.32,damage:1.30,rest:20}});
export const ACTION_LIMIT=2048,MIN_DECK=10,MAX_DECK=22,UPGRADE_COST=2,REST_COST=2;
const BASE=["patch","seal","boundary","recovery","scenario","challenge","lens","ledger","council","exam","revoke","sensitivity"];
const RESERVE=["custodian","enforcer","quant","automata","redundancy","dependency","proof"];
const own=(o,k)=>typeof k==="string"&&Object.hasOwn(o,k),clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),count=(xs,k)=>xs.filter(x=>x===k).length;
const seedOK=x=>Number.isSafeInteger(x)&&x>=1&&x<=0xffffffff;
const record=x=>!!x&&typeof x==="object"&&!Array.isArray(x)&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const normal=id=>typeof id==="string"&&NORMAL.includes(id);
const mix=(s)=>{let x=s.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296;};
const shuffle=(s,ids)=>{const a=[...ids];for(let n=a.length-1;n>0;n--){const j=Math.floor(mix(s)*(n+1));[a[n],a[j]]=[a[j],a[n]];}return a;};
function log(s,text){s.log.unshift(text);s.log.length=Math.min(18,s.log.length);}
function outcome(s,type,fields={}){s.last={type,...fields};}
export function rank(s){return s.version>=5?level(s):1+Math.floor(s.cleared.length/2);}
export function modeRest(s){return s.version>=6&&s.mode==="story"?68:s.version>=5&&s.mode==="story"?55:MODES[s.mode].rest;}
export function currentChampion(s){return s.version>=5?ARCHETYPES[s.archetype]:HEROES[s.hero];}
export function heroName(s){return currentChampion(s).name;}
const has=(s,id)=>isTalent(s,id);
const relic=(s,id)=>s.relics?.includes(id)===true;
export function availableShop(s){if(s.version<5||s.phase!=="camp"||s.purchases.includes(shopKey(s)))return [];const candidates=poolFor(s).filter(id=>count(s.owned,id)<2);const offset=((s.seed^Math.imul(s.act+1+(s.version>=6&&s.stage==="boss"?7:0),0x9e3779b9))>>>0)%candidates.length;const ordered=[...candidates.slice(offset),...candidates.slice(0,offset)];const home=ordered.find(id=>CARDS[id].house===s.hero);return [home,...ordered.filter(id=>id!==home)].filter(Boolean).slice(0,3);}
export function relicOffers(s){if(s.version<5||s.relics.length>=3)return [];const pool=Object.keys(RELICS).filter(id=>!s.relics.includes(id));const offset=((s.seed^Math.imul(s.cleared.length,0x85ebca6b))>>>0)%pool.length;return [...pool.slice(offset),...pool.slice(0,offset)].slice(0,2);}
export function rewardOptions(s){return s.version>=5?["recover","renown",...relicOffers(s).map(id=>"relic-"+id)]:[];}
export function evolveLegal(s,id,path){return s.version>=5&&s.phase==="camp"&&s.owned.includes(id)&&poolFor(s).includes(id)&&!s.upgrades.includes(id)&&s.renown>=UPGRADE_COST&&["focus","ward"].includes(path);}
export function starterInfo(id){return ARCHETYPES[id];}
export function cardEffect(s,id){
 const c=CARDS[id],f={...c.effect};
 if(f.receipt)f.damage=25+5*s.verified;
 if(s.upgrades.includes(id)){if(f.damage)f.damage+=4;if(f.heal)f.heal+=3;if(f.guard)f.guard+=3;if(f.evidence)f.evidence+=1;if(f.insight)f.insight+=1;if(f.reserveGuard)f.reserveGuard+=3;if(f.suppress)f.suppress+=2;if(f.expose)f.expose+=1;}
 if(s.version>=5&&!f.wipe&&!f.receipt){
  const spec=s.archetype;
  if(f.heal&&spec==="engineer")f.heal+=3+(has(s,"engineer-repair")?4:0);
  if(f.damage&&f.pierce&&has(s,"engineer-fix"))f.damage+=3;
  if(f.guardBonus&&has(s,"sentinel-reflect"))f.damage+=5;
  if(f.insight&&has(s,"quant-calibration"))f.insight++;
  if(f.weakpointBonus&&has(s,"quant-tail"))f.damage+=5;
  if(f.expose&&has(s,"investigator-path"))f.expose++;
  if(f.suppress&&has(s,"investigator-watch"))f.suppress+=3;
  if(f.evidence&&has(s,"examiner-proof"))f.evidence++;
  if(f.evidenceSpend&&spec==="examiner")f.damage+=3+(has(s,"examiner-finding")?4:0);
  if(f.damage&&f.pierce&&has(s,"examiner-close"))f.damage+=4;
  if(f.counterSpecial&&spec==="arbiter"){f.guard=(f.guard||0)+3+(has(s,"arbiter-duty")?4:0);if(has(s,"arbiter-oversight"))f.evidence=(f.evidence||0)+1;}
  if(s.evolutions?.[id]==="focus"){if(f.damage)f.damage+=3;else if(f.insight)f.insight++;else if(f.evidence)f.evidence++;else if(f.heal)f.heal+=4;else f.draw=(f.draw||0)+1;}
  if(s.evolutions?.[id]==="ward")f.guard=(f.guard||0)+5;
  if(s.version>=16&&!isLegend(id))for(const node of ARCHETYPES[spec].talents){
   if(node.bonus&&has(s,node.id)&&c.effect[node.bonus.flag])f[node.bonus.stat]=(f[node.bonus.stat]||0)+node.bonus.delta;
  }
 }
 return f;
}
export function describe(s,id){const f=cardEffect(s,id),parts=[];if(f.equilibrium)return "Restore mana · Clear locks · +15 stability · Excess guard becomes piercing damage (max 25) · Counter next special · Draw 3 · One use";if(f.twin==="design")return (s.version>=12?"Restore attuned mana":"Restore all mana")+" · Create one charged source per house · Reset ability · Refill hand · One use";if(f.twin==="disorder")return "One of four powerful changes to the battlefield · May incur debt outside Story · One use";if(f.wipe)return "Erase all enemy resolve and armor. Costs no mana.";if(f.receipt)return "One mana from each house · Break armor · "+f.damage+" piercing damage · Cancel next enemy attack";if(f.breakArmor)parts.push("Break armor");if(f.damage)parts.push(f.damage+" damage"+(f.pierce?" (piercing)":""));if(f.guard)parts.push("+"+f.guard+" guard");if(f.heal)parts.push("+"+f.heal+" stability");if(f.insight)parts.push("+"+f.insight+" insight");if(f.evidence)parts.push("+"+f.evidence+" evidence");if(f.draw)parts.push("Draw "+f.draw);if(f.reserveGuard)parts.push("+"+f.reserveGuard+" next-turn guard");if(f.suppress)parts.push("−"+f.suppress+" next enemy damage");if(f.expose)parts.push(f.expose+" weakpoints (+"+(3+(s.archetype==="quant"?2:0)+(has(s,"quant-driver")?2:0))+" per next attack)");if(f.armorBonus)parts.push("Bonus damage equal to armor, up to 8");if(f.verifyHeal)parts.push("Restore 3 per verified control (max 9)");if(f.evidenceSpend)parts.push("Spend up to 3 evidence for +4 damage each");if(f.wardPerRound)parts.push("+"+f.wardPerRound+" guard/round (max 8)");if(f.forecast)parts.push("+"+f.forecast+" insight/round (max 3)");if(f.monitoring)parts.push("+"+f.monitoring+" evidence/round (max 3)");if(f.counterSpecial)parts.push("Counter next enemy special");if(f.guardBonus)parts.push("Bonus damage = current guard (max 10)");if(f.weakpointBonus)parts.push("+5 damage if exposed");return parts.join(" · ");}
// Version 2 replays retain their original RNG and rules. The new legendary uses an independent seed
// stream in version 3, so even rare encounters never perturb existing card draws.
export function receiptEncounter(seed){
 let x=(seed^0x9e3779b9)>>>0;x=Math.imul(x^(x>>>16),0x7feb352d)>>>0;x=Math.imul(x^(x>>>15),0x846ca68b)>>>0;x=(x^(x>>>16))>>>0;
 return x%100<4?2+Math.floor(x/100)%4:-1;
}
export function initial(hero,mode,seed,catPolicy="off",version=2,archetype=null,newGamePlus=false){
 if(!own(HEROES,hero)||!own(MODES,mode)||!seedOK(seed)||!["off","guarantee","rare"].includes(catPolicy)||![2,3,4,5,6,7,8,9,10,11,12,13,14,15,16].includes(version))return null;
 const spec=version>=5?(archetype??DEFAULT_ARCHETYPE[hero]):null;
 if(version>=5&&(!own(ARCHETYPES,spec)||ARCHETYPES[spec].hero!==hero))return null;
 const deck=version>=5?[...ARCHETYPES[spec].deck]:[...BASE,HEROES[hero].starter,HEROES[hero].bonus];
 if(version>=10&&spec==="quant"){deck[deck.indexOf("losslens")]="loss-frequency";deck[deck.indexOf("lossanatomy")]="loss-magnitude";}
 const s={version,hero,mode,seed,rng:seed,catPolicy,secretEncounter:-1,phase:"camp",stage:"route",act:0,stability:100,debt:0,verified:0,renown:0,deck,owned:[...deck,...(version>=5?ARCHETYPES[spec].reserve:RESERVE)],upgrades:[],decisions:[],routes:[],combat:null,cleared:[],rewardChoices:[],last:null,log:["The Council gathers in the fractured archive district."]};
 if(version>=5)Object.assign(s,{archetype:spec,xp:0,talents:[],relics:[],visits:[],purchases:[],evolutions:{}});
 if(version>=3)s.receiptEncounter=receiptEncounter(seed);
 if(version>=6){Object.assign(s,{sideCleared:[],reputation:Array(6).fill(0),twinsFound:[],twinsSeen:[],twinsPlayed:[],newGamePlus:newGamePlus===true});
  s.log=["The Council enters the Ember Foundry. The six realms await."];
  if(s.newGamePlus){s.renown=4;const unlocked={b:"resilient-grid",o:"risk-distribution",t:"public-record"}[hero];s.owned.push(unlocked);s.deck.push(unlocked);}
  if(s.receiptEncounter>=0)s.receiptEncounter=(s.receiptEncounter-2)*2+2;
 }
 if(version>=13)s.trials=[];
 if(version>=10)s.practice={combos:[],field:[],counters:0};
 if(version>=7){Object.assign(s,{legendPlan:legendPlan(seed,mode,catPolicy,version),legendReserve:[],legendSeen:[],legendSpent:[],prepReviews:[]});s.renown+=2;s.secretEncounter=s.legendPlan.cat;s.receiptEncounter=s.legendPlan.receipts;}
 else{if(catPolicy==="guarantee")s.secretEncounter=0;
 if(catPolicy==="rare"&&mix(s)<.01)s.secretEncounter=Math.floor(mix(s)*(version>=6?12:6));}
 return s;
}
function draw(s,n){const b=s.combat;while(n-->0&&b.hand.length<7){if(!b.draw.length){if(!b.discard.length)break;b.draw=shuffle(s,b.discard);b.discard=[];}b.hand.push(b.draw.pop());}}
function bonusArmor(s){return Math.min(35,Math.max(0,s.debt*5-s.verified*3));}
export function bossPressure(s){return {armor:bonusArmor(s),damage:Math.max(0,s.debt*2-Math.floor(s.verified/3))};}
export function encounterVariant(seed,id,encounter){
 let h=(seed^Math.imul(encounter+1,0x85ebca6b))>>>0;for(const ch of id)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
 return ["normal","fortified","exposed","volatile"][h%4];
}
export const VARIANTS=Object.freeze({normal:{name:"",description:""},fortified:{name:"Fortified",description:"+3 starting armor"},exposed:{name:"Exposed",description:"Starts with one weakpoint"},volatile:{name:"Volatile",description:"+2 base attack pressure"}});
function startBattle(s,id,boss,side=false){
 const e=ENEMIES[id],m=MODES[s.mode],ramp=s.version>=16&&s.mode==="standard"?(id===FINAL_BOSS?1.09:([1,1,1.02,1.04,1.06,1.07][s.act]??1)):1,hp=Math.round(ramp*e.hp*(s.version>=12?({story:.66,standard:.88,veteran:1.10}[s.mode])*(s.newGamePlus&&s.mode!=="story"?1.12:1):s.version>=6&&s.mode==="story"?.49:s.version>=5&&s.mode==="story"?.56:m.hp*(s.newGamePlus?1.12:1))),armor=boss?bonusArmor(s):Math.min(12,s.act*2);
 const mana=["b","o","t",s.hero];if(s.act>=1)mana.push(s.hero==="b"?"o":s.hero==="o"?"t":"b");if(s.act===2&&s.mode==="story")mana.push("t");if(s.version>=5&&s.mode==="story")mana.push(s.hero);if(s.version>=6){if(s.act>=2)mana.push("o");if(s.act>=4)mana.push("t");if(s.mode==="story"&&s.act>=3)mana.push("b");}
 s.combat={enemy:id,boss,hp,maxHp:hp,armor,round:1,guard:s.hero==="b"?8:0,insight:s.hero==="o"?2:0,evidence:s.hero==="t"?1:0,hand:[],draw:shuffle(s,s.deck),discard:[],played:[],mana:mana.map(h=>({house:h,state:s.version>=12?"dormant":"ready"})),heroUsed:false,phaseLevel:0,intentIndex:0,reserveGuard:0,suppression:0,weakpoints:0};
 if(s.version>=12)s.combat.growthRemaining=s.mode==="story"?Math.floor(mana.length/2):1;
 if(s.version>=4){
  const v=s.mode==="story"?"normal":encounterVariant(s.seed,id,s.cleared.length);
  Object.assign(s.combat,{variant:v,resonance:{b:0,o:0,t:0},tactic:null,tacticRepeat:0});
  if(v==="fortified")s.combat.armor=clamp(s.combat.armor+3,0,35);
  if(v==="exposed")s.combat.weakpoints=1;
 }
 if(s.version>=5){
  const b=s.combat;Object.assign(b,{wardPerRound:0,forecast:0,monitoring:0,counterSpecial:false,mercyUsed:false});
  switch(s.archetype){case"sentinel":b.guard+=6;b.wardPerRound+=2;break;case"engineer":b.guard+=5;break;case"quant":b.insight+=2;break;case"investigator":b.weakpoints+=2;b.insight++;break;case"examiner":b.evidence+=2;break;case"arbiter":b.evidence++;b.guard+=5;break;}
  if(s.version>=12&&s.mode!=="story"&&["quant","investigator","examiner"].includes(s.archetype)){b.guard+=10;b.wardPerRound+=s.mode==="veteran"?5:3;}
  if(has(s,"sentinel-depth"))b.wardPerRound+=3;if(has(s,"sentinel-reserve"))b.guard+=8;
  if(has(s,"engineer-zero")||has(s,"investigator-chain"))b.weakpoints+=2;
  if(has(s,"quant-model"))b.forecast++;if(has(s,"investigator-forecast"))b.forecast+=2;
  if(has(s,"examiner-track"))b.monitoring++;if(has(s,"arbiter-control"))b.wardPerRound+=2;
  if(has(s,"arbiter-appeal")||relic(s,"change-seal"))b.counterSpecial=true;
  if(relic(s,"ward-stone"))b.guard+=5;if(relic(s,"calibration-crystal"))b.insight+=2;
  if(relic(s,"dependency-compass"))b.weakpoints+=2;if(relic(s,"assurance-ledger"))b.monitoring++;
  if(relic(s,"custody-seal"))b.evidence+=2;if(relic(s,"reserve-sigil"))b.wardPerRound+=3;
  if(relic(s,"control-lantern"))b.armor=Math.max(0,b.armor-3);
  b.guard=clamp(b.guard,0,45);b.insight=clamp(b.insight,0,8);b.evidence=clamp(b.evidence,0,8);b.weakpoints=clamp(b.weakpoints,0,6);b.wardPerRound=clamp(b.wardPerRound,0,8);b.forecast=clamp(b.forecast,0,3);b.monitoring=clamp(b.monitoring,0,3);
 }
 s.phase="battle";draw(s,5);const b=s.combat;
 if(s.version>=6){Object.assign(b,{side,adds:[],target:"main",lastHouse:null,houseStreak:0});if(level(s)>=7)b.guard=clamp(b.guard+5,0,45);if(level(s)>=11){b.insight=clamp(b.insight+1,0,8);b.evidence=clamp(b.evidence+1,0,8);}}
 if(s.version>=10)b.practice={cards:[],combos:[],counter:false};
 if(!b.hand.some(k=>CARDS[k].effect.damage)){const n=b.draw.findIndex(k=>CARDS[k].effect.damage);if(n>=0){b.draw.unshift(b.hand.pop());b.hand.push(b.draw.splice(n+1,1)[0]);}}
 if(s.version<7&&s.secretEncounter===s.cleared.length){b.hand.splice(Math.floor(mix(s)*(b.hand.length+1)),0,"black-cat");}
 if(s.version>=3&&s.version<7&&s.receiptEncounter===s.cleared.length){b.hand.splice(Math.min(b.hand.length,2),0,"receipts");}
 if(s.version===6){for(const twin of ["design","disorder"]){const hash=((s.seed^Math.imul(twin==="design"?31:47,0x85ebca6b))>>>0);const rare=hash%100<10&&Math.floor(hash/100)%12===s.cleared.length;if(b.hand.length<7&&!s.twinsSeen.includes(twin)&&(s.twinsFound.includes(twin)||rare)){b.hand.push(twin);s.twinsSeen.push(twin);log(s,CARDS[twin].name+" answers the call.");}}}
 if(s.version>=7){
  const plan=s.legendPlan,slot=mainCleared(s);
  if(!side){
   if(slot===plan.patronSlot)discoverLegend(s,plan.patron);
   if(slot===plan.otherSlot)discoverLegend(s,plan.other);
   if(slot===plan.receipts)discoverLegend(s,"receipts");
   if(slot===plan.cat)discoverLegend(s,"black-cat");
  }
  // The shrine opens the other twin's path. The promised patron stays reserved for Act I's boss.
  for(const id of s.twinsFound)if(id!==plan.patron||slot>=plan.patronSlot)discoverLegend(s,id);
  // Guarantee the patron occupies a visible opening-hand slot even if previous legends are banked.
  if(!side&&slot===plan.patronSlot&&!s.legendSpent.includes(plan.patron)){s.legendReserve=s.legendReserve.filter(id=>id!==plan.patron);s.legendReserve.unshift(plan.patron);}
  // The Story familiar always gets a visible hand slot after his visit.
  if(s.version>=9&&s.mode==="story"&&!side&&slot===plan.cat&&!s.legendSpent.includes("black-cat")){s.legendReserve=s.legendReserve.filter(id=>id!=="black-cat");s.legendReserve.unshift("black-cat");}
  if(!side&&id===FINAL_BOSS&&equilibriumEligible(s)){discoverLegend(s,"equilibrium");s.legendReserve=s.legendReserve.filter(id=>id!=="equilibrium");s.legendReserve.unshift("equilibrium");}
  dealLegends(s);
 }
 log(s,"Encounter: "+e.name+".");if(b.variant&&b.variant!=="normal")log(s,VARIANTS[b.variant].name+": "+VARIANTS[b.variant].description+".");if(boss)log(s,"The audit exposes "+s.debt+" debt and "+s.verified+" verified controls. Starting armor "+armor+".");outcome(s,"encounter",{enemy:id});
}
// Version 14 preserves every prior replay. Story's field encounters and
// higher modes are unchanged; chapter bosses gradually demand more defense.
export function enemyDamageScale(s){
 if(s.version>=14&&s.mode==="story"&&s.combat?.boss){
  return s.combat.enemy===FINAL_BOSS?.50:[.40,.42,.44,.45,.47,.49][s.act]??.38;
 }
 if(s.version>=16&&s.mode==="standard")return s.combat?.enemy===FINAL_BOSS?.78:([.72,.72,.73,.74,.75,.76][s.act]??.72);
 return s.version>=12?({story:.38,standard:.72,veteran:.93}[s.mode]):s.version>=5&&s.mode==="story"?.44:MODES[s.mode].damage;
}
export function enemyIntent(s){
 if(s.phase!=="battle")return null;
 const b=s.combat,e=ENEMIES[b.enemy],a=e.intents[b.intentIndex],rule=riskRule(s),risk=riskPressure(s,rule),riskDamage=risk.damage,pressure=(b.boss?bossPressure(s).damage:0)+(b.variant==="volatile"?2:0)+(b.adds?.reduce((sum,x)=>sum+x.pressure,0)||0)+(s.newGamePlus&&s.mode!=="story"?2:0),enrage=b.phaseLevel===2&&s.mode!=="story"?5:b.phaseLevel?3:0;
 if(b.negateNext)return {...a,damage:0,special:null,description:"The Receipts cancels this entire attack.",negated:true,pressure,enrage,suppression:b.suppression};
 return {...a,...(b.counterSpecial&&a.special?{special:null,description:"Your control counters the special effect; damage remains.",countered:true}:{}),damage:Math.max(0,Math.round((a.damage+pressure+enrage)*enemyDamageScale(s))-b.suppression)+riskDamage,pressure,enrage,suppression:b.suppression,...(rule?{risk:rule.name,riskDamage,riskArmor:risk.armor,riskCountered:b.practice.counter}:{}),...(s.version>=4?{tactic:b.tactic||null}:{})};
}
// A source is commissioned once per encounter. Tapping an online source never
// consumes the commissioning allowance; untapping cannot refund it.
export function canTap(s,index){
 if(s.phase!=="battle"||!Number.isInteger(index)||index<0||index>=s.combat.mana.length)return false;
 const m=s.combat.mana[index];
 return ["ready","charged"].includes(m.state)||(s.version>=12&&m.state==="dormant"&&s.combat.growthRemaining>0);
}
export function canTapAll(s){
 if(s.phase!=="battle")return false;
 const b=s.combat;
 return b.mana.some(m=>m.state==="ready")||(s.version>=12&&s.mode==="story"&&b.growthRemaining>0&&b.mana.some(m=>m.state==="dormant"));
}
function tapSource(b,index){
 const m=b.mana[index];if(m.state==="dormant"){b.growthRemaining--;m.state="charged";}
 else m.state=m.state==="ready"?"charged":"ready";
}
function chargeAvailable(s){
 const b=s.combat;b.mana.forEach(m=>{if(m.state==="ready")m.state="charged";});
 if(s.version<12||s.mode!=="story")return;
 // Prefer uncovered houses, then the house of playable attacks in the hand.
 while(b.growthRemaining>0){
  const options=b.mana.map((m,index)=>({m,index})).filter(x=>x.m.state==="dormant");
  if(!options.length)break;
  const score=({m})=>{
   const count=b.mana.filter(x=>x.house===m.house&&x.state!=="dormant"&&x.state!=="locked"&&x.state!=="spent").length;
   return (count?0:100)+b.hand.reduce((v,id)=>{const c=CARDS[id];return v+(c.house===m.house?(c.effect.damage||2):0);},0)-count*8;
  };
  options.sort((a,b)=>score(b)-score(a));tapSource(b,options[0].index);
 }
}
function restoreMana(s){s.combat.mana.forEach(m=>{if(s.version<12||m.state!=="dormant")m.state="charged";});}
export function canPlay(s,index){
 if(s.phase!=="battle"||!Number.isInteger(index)||index<0||index>=s.combat.hand.length)return false;
 const b=s.combat,c=CARDS[b.hand[index]];if(c.effect.equilibrium)return s.version>=11&&!s.legendSpent.includes(c.id);if(c.effect.wipe)return true;if(c.effect.twin)return s.version>=6&&!s.twinsPlayed.includes(c.id);const charged=b.mana.filter(m=>m.state==="charged");if(c.effect.receipt)return s.version>=3&&!b.receiptUsed&&["b","o","t"].every(h=>charged.some(m=>m.house===h));return charged.length>=c.cost&&charged.some(m=>m.house===c.house);
}
function rewardSet(s){let pool=poolFor(s).filter(k=>count(s.owned,k)<2);const shuffled=shuffle(s,pool);if(s.version<5)return shuffled.slice(0,3);const first=shuffled.find(k=>CARDS[k].house===s.hero);return [first,...shuffled.filter(k=>k!==first)].filter(Boolean).slice(0,3);}
function finish(s,won){
 const b=s.combat;if(!won){s.phase="defeat";log(s,"The Council has fallen.");outcome(s,"defeat");return;}
 s.cleared.push(b.enemy);s.renown+=2;if(s.version>=6){if(b.side)s.sideCleared.push(s.act);s.reputation[s.act]+=b.boss?3:1;}log(s,ENEMIES[b.enemy].name+" defeated. +2 renown.");
 if(s.version>=5){const xp=b.boss?120:80;s.xp+=xp;log(s,"+"+xp+" XP · Level "+level(s)+".");
  if(s.mode==="story")s.stability=clamp(s.stability+16,0,100);else if(s.version>=12)s.stability=clamp(s.stability+(s.mode==="standard"?10:5),0,100);
  if(has(s,"engineer-redundant"))s.stability=clamp(s.stability+12,0,100);
  if(relic(s,"tested-backup"))s.stability=clamp(s.stability+8,0,100);
 }
 if(b.boss&&s.act===actsFor(s).length-1){
  if(s.version>=8&&b.enemy!==FINAL_BOSS){s.phase=s.version>=13?"actEnd":"camp";s.stage="finale";s.stability=clamp(s.stability+(s.mode==="story"?35:modeRest(s)),1,100);s.rewardChoices=[];log(s,"The Citadel is liberated. Yet the Hollow Council awakens. Final preparations restore stability.");outcome(s,"finalCall");return;}
  s.phase="victory";outcome(s,"victory");return;
 }
 if(s.mode==="story"&&s.version<5)s.stability=clamp(s.stability+8,0,100);
 s.rewardChoices=rewardSet(s);s.phase="reward";outcome(s,"battleWon",{boss:b.boss});
}
function phaseCheck(s){
 const b=s.combat;
 if(s.version>=8&&b.enemy===FINAL_BOSS&&b.hp>0){
  const target=b.hp*4<=b.maxHp?2:b.hp*2<=b.maxHp?1:0;
  if(target>b.phaseLevel){b.phaseLevel=target;b.intentIndex=target*2;
   const armor=s.mode==="story"?Math.max(0,3-Math.floor(s.verified/3)):Math.max(0,8-Math.floor(s.verified/2)+Math.floor(s.debt/2));
   b.armor=clamp(b.armor+armor,0,35);log(s,FINAL_PHASES[target]+": the adversary unveils a deeper layer of systemic exposure"+(armor?" · +"+armor+" armor.":"."));return true;}
  return false;
 }
 if(s.version>=4&&b.boss&&b.phaseLevel===1&&b.hp>0&&b.hp*4<=b.maxHp){
  b.phaseLevel=2;const armor=s.mode==="story"?0:Math.max(0,3-Math.floor(s.verified/3));b.armor=clamp(b.armor+armor,0,35);
  log(s,"Critical phase: "+ENEMIES[b.enemy].phase+(armor?" · +"+armor+" armor.":"."));
  return true;
 }
 if(b.hp>0&&b.hp*2<=b.maxHp&&!b.phaseLevel){
 b.phaseLevel=1;const bonus=b.boss?Math.max(2,6-Math.floor(s.verified/2)):2;b.armor=clamp(b.armor+bonus,0,35);log(s,ENEMIES[b.enemy].phase+"! +"+bonus+" armor; enemy attacks intensify.");return true;}return false;
}
function damageEnemy(s,raw,pierce=false,breakArmor=false){const b=s.combat;if(b.adds?.length&&b.target!=="main"){const add=b.adds.find(x=>x.id===b.target);if(add){const damage=Math.min(raw,add.hp);add.hp-=damage;if(!add.hp){b.adds=b.adds.filter(x=>x.hp>0);b.target="main";log(s,add.name+" contained. Enemy pressure reduced.");}return {damage,blocked:0,target:add.name};}}if(b.weakpoints){b.weakpoints--;raw+=3+(s.archetype==="quant"?2:0)+(has(s,"quant-driver")?2:0);}if(breakArmor)b.armor=0;let blocked=0;if(!pierce){blocked=Math.min(raw,b.armor);b.armor-=blocked;raw-=blocked;}const damage=Math.min(b.hp,raw);b.hp-=damage;return{damage,blocked};}
function play(s,index){
 const b=s.combat,id=b.hand[index],c=CARDS[id],f=cardEffect(s,id);
 b.hand.splice(index,1);b.played.push(id);if(s.version>=7&&isLegend(id)){s.legendSpent.push(id);s.legendReserve=s.legendReserve.filter(k=>k!==id);}
 if(f.equilibrium){
  restoreMana(s);s.stability=clamp(s.stability+15,0,100);
  const power=clamp(b.guard-12,0,25);b.guard-=power;
  const damage=Math.min(b.hp,power);b.hp-=damage;
  b.counterSpecial=true;b.practice.counter=true;draw(s,3);
  const change="The Axis restores stability and mana, turns surplus guard into "+damage+" piercing damage, and counters the next special.";
  log(s,change);const phaseShift=phaseCheck(s);if(!b.hp)finish(s,true);outcome(s,"equilibrium",{id,damage,change,won:b.hp===0,phaseShift});return;
 }
 if(f.twin){s.twinsPlayed.push(id);let damage=0,change;
  if(id==="design"){restoreMana(s);for(const house of ["b","o","t"])b.mana.push({house,state:"charged",divine:true});b.heroUsed=false;draw(s,7);change="The Origin restores "+(s.version>=12?"active":"every")+(s.version>=12?" sources":" source")+", grants three additional sources, resets the champion and refills the hand.";}
  else {const roll=Math.floor(mix(s)*4);if(roll===0){b.armor=0;damage=Math.min(b.hp,60);b.hp-=damage;change="A broken assumption: armor erased and "+damage+" piercing damage.";}else if(roll===1){restoreMana(s);for(const house of ["b","o","t"])b.mana.push({house,state:"charged",divine:true});draw(s,7);b.insight=8;change="Unexpected capacity: mana multiplied, hand refilled and insight maximized.";}else if(roll===2){b.weakpoints=6;b.insight=8;damage=Math.min(b.hp,45);b.hp-=damage;change="Emergent exposure: six weakpoints, insight and "+damage+" damage.";}else{b.adds=[];b.target="main";damage=Math.min(b.hp,75);b.hp-=damage;if(s.mode!=="story")s.debt=clamp(s.debt+1,0,8);change="Uncontrolled cascade: dependencies erased and "+damage+" damage"+(s.mode==="story"?".":"; one new debt.");}}
  log(s,change);if(!b.hp)finish(s,true);outcome(s,"twin",{id,damage,change,won:b.hp===0,phaseShift:phaseCheck(s)});return;
 }
 if(f.wipe){b.hp=0;b.armor=0;if(b.adds)b.adds=[];log(s,"The evidence has claws. The enemy has no further questions.");finish(s,true);outcome(s,"cat",{victory:s.phase==="victory"});return;}
 if(f.receipt){
  for(const h of ["b","o","t"])b.mana.find(m=>m.house===h&&m.state==="charged").state="spent";
  b.receiptUsed=true;b.armor=0;const damage=Math.min(b.hp,f.damage);b.hp-=damage;
  log(s,"The Receipts substantiates "+s.verified+" verified controls. "+damage+" piercing damage. Armor revoked.");
  if(!b.hp)finish(s,true);else b.negateNext=true;
  const phaseShift=b.hp>0?phaseCheck(s):false;
  // The verdict strips ALL armor, including any gained by entering the enraged phase.
  b.armor=0;outcome(s,"receipts",{id,damage,verified:s.verified,won:b.hp===0,phaseShift});return;
 }
 if(s.version>=6){b.houseStreak=b.lastHouse===c.house?b.houseStreak+1:1;b.lastHouse=c.house;}b.mana.find(m=>m.house===c.house&&m.state==="charged").state="spent";for(let n=1;n<c.cost;n++){
  let options=b.mana.filter(m=>m.state==="charged");
  if(s.version>=12){const counts=h=>options.filter(m=>m.house===h).length;options.sort((a,b)=>counts(b.house)-counts(a.house)||(b.house===c.house)-(a.house===c.house));}
  options[0].state="spent";
 }
 let hit={damage:0,blocked:0};if(f.damage){const spend=f.evidenceSpend?Math.min(3,b.evidence):0;b.evidence-=spend;const bonus=spend*4+(f.armorBonus?Math.min(8,b.armor):0)+(f.guardBonus?Math.min(10,b.guard):0)+(f.weakpointBonus&&b.weakpoints?5:0);hit=damageEnemy(s,f.damage+b.insight*2+bonus,f.pierce,f.breakArmor);b.insight=0;if(spend)log(s,"Spent "+spend+" evidence to substantiate the finding.");}else if(f.breakArmor)b.armor=0;
 if(s.version>=5){b.wardPerRound=clamp(b.wardPerRound+(f.wardPerRound||0),0,8);b.forecast=clamp(b.forecast+(f.forecast||0),0,3);b.monitoring=clamp(b.monitoring+(f.monitoring||0),0,3);if(f.counterSpecial)b.counterSpecial=true;}
 b.reserveGuard=clamp(b.reserveGuard+(f.reserveGuard||0),0,20);b.suppression=clamp(b.suppression+(f.suppress||0),0,15);b.weakpoints=clamp(b.weakpoints+(f.expose||0),0,6);
 b.guard=clamp(b.guard+(f.guard||0),0,45);b.insight=clamp(b.insight+(f.insight||0),0,8);b.evidence=clamp(b.evidence+(f.evidence||0),0,8);const previous=s.stability;s.stability=clamp(s.stability+(f.heal||0)+(f.verifyHeal?Math.min(9,s.verified*3):0),0,100);draw(s,f.draw||0);
 log(s,c.name+(s.upgrades.includes(id)?" +":"")+(hit.damage?" deals "+hit.damage+" damage":" played")+(hit.blocked?" ("+hit.blocked+" blocked)":"")+".");
 if(b.resonance&&b.resonance[c.house]<2){
  b.resonance[c.house]++;
  if(b.resonance[c.house]===2){
   if(c.house==="b"){b.guard=clamp(b.guard+3,0,45);if(has(s,"sentinel-strike")&&b.hp>0){const extra=damageEnemy(s,5,true);hit.damage+=extra.damage;log(s,"Active Defense deals "+extra.damage+" piercing damage.");}}
   else if(c.house==="o")b.insight=clamp(b.insight+1,0,8);
   else b.evidence=clamp(b.evidence+1,0,8);
   log(s,HOUSES[c.house].name+" resonance: "+(c.house==="b"?"+3 guard":c.house==="o"?"+1 insight":"+1 evidence")+".");
  }
 }
 let combos=[];
 if(s.version>=10){
  const p=b.practice;
  if(counterCards(s,id)&&!p.counter){p.counter=true;s.practice.counters++;log(s,"Risk response: "+riskRule(s).name+" disrupted.");}
  for(const [key,x] of readySynergies(s,id)){
   p.combos.push(key);if(!s.practice.combos.includes(key))s.practice.combos.push(key);
   const e=x.effect;combos.push(x.name);b.evidence=clamp(b.evidence+(e.evidence||0),0,8);b.guard=clamp(b.guard+(e.guard||0),0,45);b.insight=clamp(b.insight+(e.insight||0),0,8);s.stability=clamp(s.stability+(e.heal||0),0,100);
   if(e.counter)b.counterSpecial=true;
   if(e.pierce&&b.hp>0){const extra=damageEnemy(s,e.pierce,true);hit.damage+=extra.damage;}
   log(s,x.name+" · "+x.lesson);
  }
  if(!p.cards.includes(id))p.cards.push(id);
 }
 if(!b.hp){finish(s,true);outcome(s,"card",{id,...hit,won:true,heal:s.stability-previous,...(combos.length?{combos}:{})});}else outcome(s,"card",{id,...hit,heal:s.stability-previous,phaseShift:phaseCheck(s),...(combos.length?{combos}:{})});
}
function examinerDamage(s,r){return (s.version>=15?10:13)+3*r;}
export function skillDescription(s){if(s.version>=5){const r=Math.min(5,rank(s)-1);
 return {sentinel:"Gain "+(16+3*r)+" guard and deal 5 piercing damage.",engineer:"Restore "+(13+2*r)+" stability and gain 8 guard.",quant:"Gain "+(3+Math.floor(r/2))+" insight, expose 2 weakpoints and draw 1.",investigator:"Expose 3 weakpoints, suppress 6 damage and draw 1.",examiner:"Deal "+examinerDamage(s,r)+" piercing damage and gain 3 evidence.",arbiter:"Gain 3 evidence, "+(9+2*r)+" guard and counter the next special."}[s.archetype];}
 const r=rank(s);return s.hero==="b"?"Gain "+(12+4*(r-1))+" guard and restore "+(6+3*(r-1))+" stability.":s.hero==="o"?"Gain "+(3+r-1)+" insight and draw 2 cards.":"Deal "+(10+5*(r-1))+" piercing damage and gain "+(2+r-1)+" evidence.";}
function skill(s){const b=s.combat,r=rank(s)-1;b.heroUsed=true;let hit={damage:0,blocked:0};
 if(s.version>=5){const n=Math.min(5,r);
  switch(s.archetype){
   case"sentinel":b.guard=clamp(b.guard+16+3*n,0,45);hit=damageEnemy(s,5,true);break;
   case"engineer":s.stability=clamp(s.stability+13+2*n,0,100);b.guard=clamp(b.guard+8,0,45);break;
   case"quant":b.insight=clamp(b.insight+3+Math.floor(n/2),0,8);b.weakpoints=clamp(b.weakpoints+2,0,6);draw(s,1);break;
   case"investigator":b.weakpoints=clamp(b.weakpoints+3,0,6);b.suppression=clamp(b.suppression+6,0,15);draw(s,1);break;
   case"examiner":hit=damageEnemy(s,examinerDamage(s,n),true);b.evidence=clamp(b.evidence+3,0,8);break;
   case"arbiter":b.evidence=clamp(b.evidence+3,0,8);b.guard=clamp(b.guard+9+2*n,0,45);b.counterSpecial=true;break;
  }
 }else if(s.hero==="b"){b.guard=clamp(b.guard+12+4*r,0,45);s.stability=clamp(s.stability+6+3*r,0,100);}
 else if(s.hero==="o"){b.insight=clamp(b.insight+3+r,0,8);draw(s,2);}
 else{hit=damageEnemy(s,10+5*r,true);b.evidence=clamp(b.evidence+2+r,0,8);}
 log(s,currentChampion(s).skill+" activated.");if(!b.hp)finish(s,true);outcome(s,"skill",{...hit,won:b.hp===0,phaseShift:phaseCheck(s)});
}
function chooseIntent(s,old,prior){
 const b=s.combat,e=ENEMIES[b.enemy],next=(old+1)%e.intents.length;
 if(s.version>=8&&b.enemy===FINAL_BOSS){b.tactic=null;b.tacticRepeat=0;const first=b.phaseLevel*2;return old===first?first+1:first;}
 if(s.version>=4&&s.mode!=="story"){
  const noEvidence=prior.evidence===0,lowArmor=b.armor<=3,insight=prior.insight>=3;
  let target=null,reason=null;
  switch(b.enemy){
   case "mimic":if(noEvidence&&lowArmor){target="armor";reason="Exploits unsupported attestations";}else if(noEvidence){target="discard";reason="Challenges missing evidence";}break;
   case "banshee":if(noEvidence){target="lock";reason="Exploits the unverified dependency";}break;
   case "automaton":if(lowArmor&&noEvidence){target="armor";reason="Reinforces the unsupported platform";}else if(noEvidence){target="lock";reason="Targets exposed dependencies";}break;
   case "djinn":if(insight){target="insight";reason="Obscures the analysis";}else if(lowArmor&&noEvidence){target="armor";reason="Rebuilds the paper facade";}break;
   case "wraith":if(noEvidence){target="lock";reason="Exploits an unowned waiver";}else if(prior.evidence===1){target="discard";reason="Challenges the last evidence";}break;
   case "override":if(insight){target="insight";reason="Suppresses inconvenient findings";}else if(noEvidence){target="lock";reason="Overrides an unprotected control";}break;
   case "outage":if(noEvidence){target=prior.guard>8?"discard":"lock";reason="Targets a weak recovery path";}break;
   case "singularity":if(insight){target="insight";reason="Targets the Council's analysis";}else if(noEvidence){target=lowArmor?"armor":"lock";reason="Exploits residual exposure";}break;
  }
  const match=target?e.intents.findIndex(a=>a.special===target):-1;
  if(match>=0&&(match!==old||b.tacticRepeat===0)){b.tactic=reason;b.tacticRepeat=match===old?1:0;return match;}
  b.tactic=null;b.tacticRepeat=0;return next;
 }
 // Preserve the exact original version 2/3 and gentle Story behavior.
 if(b.boss&&b.round%3===0){const match=e.intents.findIndex(a=>a.special===(b.evidence===0?"lock":b.insight>2?"insight":"armor"));if(match>=0&&match!==old)return match;}
 return next;
}
function end(s){
 const b=s.combat,a=enemyIntent(s),prior={guard:b.guard,evidence:b.evidence,insight:b.insight};let damage=a.damage,lock=false,prevented=false;
 const cancelled=!!b.negateNext;if(a.countered&&!cancelled){b.counterSpecial=false;prevented=true;log(s,"A control countered the special effect of "+a.name+".");}if(cancelled){b.negateNext=false;prevented=true;log(s,"The Receipts cancels "+a.name+".");}
 if(["armor","lock","insight"].includes(a.special)){if(b.evidence){b.evidence--;prevented=true;log(s,"Evidence prevented "+a.name+".");}else if(a.special==="armor")b.armor=clamp(b.armor+7,0,35);else if(a.special==="lock")lock=true;else b.insight=0;}
 if(a.special==="discard"){if(b.evidence){b.evidence--;prevented=true;}else damage+=4;}
 if(s.version>=6&&["summon","drift","adapt","cascade"].includes(a.special)){if(b.evidence){b.evidence--;prevented=true;log(s,"Evidence prevented "+a.name+".");}else if(a.special==="summon"){if(b.adds.length<2){const hp=s.mode==="story"?9:16+s.act*2;b.adds.push({id:"dep-"+b.round,name:"Uncontrolled dependency",hp,maxHp:hp,pressure:s.mode==="story"?1:3});log(s,"An uncontrolled dependency joins the battle.");}}else if(a.special==="drift"){b.insight=Math.max(0,b.insight-2);lock=true;}else if(a.special==="adapt"){b.armor=clamp(b.armor+(b.houseStreak>=2?9:5),0,35);}else damage+=s.mode==="story"?3:6;}
 if(!cancelled&&a.riskArmor){b.armor=clamp(b.armor+a.riskArmor,0,35);log(s,a.risk+": +"+a.riskArmor+" armor.");}
 if(!cancelled&&a.riskCountered){b.evidence=clamp(b.evidence+1,0,8);log(s,"Risk response substantiated: +1 evidence.");}
 if(b.practice)b.practice.counter=false;
 const blocked=Math.min(b.guard,damage),loss=damage-blocked;s.stability=clamp(s.stability-loss,0,100);log(s,a.name+": "+loss+" stability lost"+(blocked?" ("+blocked+" guarded)":"")+".");
 if(s.version>=5&&s.mode==="story"&&s.stability===0&&!b.mercyUsed){b.mercyUsed=true;s.stability=25;log(s,"Emergency recovery restored 25 stability (once per encounter in Story).");}
 if(s.stability===0||b.round>=(s.version>=12?16:12)){finish(s,false);if(s.version>=14)outcome(s,"defeat",{damage:loss,blocked,prevented,lock,name:a.name,...(cancelled?{cancelled:true}:{})});return;}
 b.round++;b.guard=clamp(b.reserveGuard+(b.wardPerRound||0),0,45);b.reserveGuard=0;b.suppression=0;if(s.version>=6)b.mana=b.mana.filter(m=>!m.divine);b.mana.forEach(m=>{if(s.version<12||m.state!=="dormant")m.state="ready";});if(s.version>=12)b.growthRemaining=1;if(lock){const source=b.mana.find(m=>m.state==="ready");if(source)source.state="locked";}b.intentIndex=chooseIntent(s,b.intentIndex,prior);if(b.resonance)b.resonance={b:0,o:0,t:0};
 if(s.version>=5){b.insight=clamp(b.insight+b.forecast,0,8);b.evidence=clamp(b.evidence+b.monitoring,0,8);if(s.mode==="story"&&b.round%(s.version>=6?2:3)===0)b.heroUsed=false;else if(s.version>=12&&s.mode!=="story"&&(b.round-1)%3===0)b.heroUsed=false;}
 if(s.version>=7){
  b.discard.push(...b.hand.filter(id=>!isLegend(id)),...b.played.filter(id=>!isLegend(id)));
  b.hand=b.hand.filter(id=>isLegend(id)&&!s.legendSpent.includes(id));b.played=[];draw(s,5);dealLegends(s);
 }else{b.discard.push(...b.hand,...b.played.filter(id=>!["receipts","design","disorder"].includes(id)));b.hand=[];b.played=[];draw(s,5);}
 outcome(s,"enemy",{damage:loss,blocked,prevented,lock,name:a.name,...(cancelled?{cancelled:true}:{})});
}
function decide(s,id){const c=actsFor(s)[s.act].choices.find(x=>x.id===id);s.stability=clamp(s.stability+c.heal,1,100);s.debt=clamp(s.debt+c.debt,0,8);s.verified=clamp(s.verified+c.verified,0,10);s.decisions.push({act:s.act,id});if(s.version>=6)s.reputation[s.act]+=c.verified?2:0;s.stage="boss";s.phase="camp";log(s,c.name+". Debt "+s.debt+"; verified "+s.verified+".");outcome(s,"decision",{id});}
export function reduce(prev,a){
 if(!prev||!record(a)||typeof a.type!=="string")return null;
 const p=prev.phase,b=prev.combat,t=a.type,act=actsFor(prev)[prev.act];let legal=false;
 switch(t){
 case"route":legal=p==="camp"&&prev.stage==="route"&&preparationStep(prev)==="ready"&&act.routes.includes(a.id);break;
 case"side":legal=p==="camp"&&preparationStep(prev)==="ready"&&sideRoute(prev)===a.id&&!!a.id;break;
 case"target":legal=p==="battle"&&prev.version>=6&&(a.id==="main"||b.adds.some(x=>x.id===a.id));break;
 case"boss":legal=p==="camp"&&((prev.stage==="boss"&&preparationStep(prev)==="ready")||(prev.version>=8&&prev.stage==="finale"&&prev.cleared.includes(actsFor(prev).at(-1).boss)&&!prev.cleared.includes(FINAL_BOSS)));break;
 case"prepare":legal=prev.version>=7&&p==="camp"&&["briefing","report","shop","deck"].includes(a.id)&&preparationStep(prev)===a.id;break;
 case"tap":legal=canTap(prev,a.index);break;
 case"tapAll":legal=canTapAll(prev);break;
 case"play":legal=canPlay(prev,a.index);break;
 case"skill":legal=p==="battle"&&!b.heroUsed;break;
 case"end":legal=p==="battle";break;
 case"reward":legal=p==="reward"&&(prev.rewardChoices.includes(a.id)||a.id==="skip"||rewardOptions(prev).includes(a.id));break;
 case"decision":legal=p==="decision"&&act.choices.some(x=>x.id===a.id);break;
 case"realmAnswer":legal=trialAnswer(prev,a.id,a.answer);break;
 case"nextAct":legal=p==="actEnd"&&(prev.version>=13?trialPassed(prev)&&(prev.act<actsFor(prev).length-1||prev.stage==="finale"):prev.act<actsFor(prev).length-1);break;
 case"add":legal=p==="camp"&&poolFor(prev).includes(a.id)&&prev.deck.length<MAX_DECK&&count(prev.deck,a.id)<count(prev.owned,a.id);break;
 case"remove":legal=p==="camp"&&poolFor(prev).includes(a.id)&&prev.deck.length>MIN_DECK&&prev.deck.includes(a.id)&&canRemove(prev,a.id);break;
 case"upgrade":legal=p==="camp"&&poolFor(prev).includes(a.id)&&prev.owned.includes(a.id)&&!prev.upgrades.includes(a.id)&&prev.renown>=UPGRADE_COST;break;
 case"rest":legal=p==="camp"&&prev.renown>=REST_COST&&prev.stability<100;break;
 case"learn":legal=canLearn(prev,a.id);break;
 case"field":legal=canField(prev,a.id)&&preparationStep(prev)==="report";break;
 case"visit":legal=canVisit(prev,a.id)&&(prev.version<7||preparationStep(prev)==="explore");break;
 case"buy":legal=prev.version>=5&&p==="camp"&&prev.renown>=2&&availableShop(prev).includes(a.id)&&(prev.version<7||["shop","deck","ready"].includes(preparationStep(prev)));break;
 case"evolve":legal=evolveLegal(prev,a.id,a.path);break;
 }
 if(!legal)return null;
 const s=structuredClone(prev),c=s.combat;s.last=null;
 switch(t){
 case"prepare":s.prepReviews.push(prepKey(s,a.id));log(s,a.id==="briefing"?"The Council hears the mandate.":a.id==="report"?"The Council records the regional findings.":a.id==="shop"?"The quartermaster confirms the expedition supplies.":"The champion confirms the active deck and preparations.");break;
 case"route":s.routes.push(a.id);startBattle(s,a.id,false);break;
 case"side":startBattle(s,a.id,false,true);break;
 case"target":c.target=a.id;break;
 case"boss":startBattle(s,s.version>=8&&s.stage==="finale"?FINAL_BOSS:act.boss,true);break;
 case"tap":tapSource(c,a.index);break;
 case"tapAll":chargeAvailable(s);break;
 case"play":play(s,a.index);break;
 case"skill":skill(s);break;
 case"end":end(s);break;
 case"reward":
 if(a.id==="recover"){s.stability=clamp(s.stability+22,0,100);log(s,"Field recovery restores up to 22 stability.");}
 else if(a.id==="renown"){s.renown+=2;log(s,"The Council claims two additional renown.");}
 else if(a.id.startsWith("relic-")){const id=a.id.slice(6);s.relics.push(id);log(s,"Equipped "+RELICS[id].name+".");}
 else if(a.id!=="skip"){s.owned.push(a.id);if(s.deck.length<MAX_DECK)s.deck.push(a.id);log(s,CARDS[a.id].name+" joins the collection.");}else log(s,"The Council keeps its current deck.");s.phase=c.side?"camp":c.boss?"actEnd":"decision";s.rewardChoices=[];break;
 case"decision":decide(s,a.id);break;
 case"realmAnswer":s.trials.push(a.id);break;
 case"nextAct":if(s.version>=13&&s.stage==="finale"){s.phase="camp";outcome(s,"finalCall");break;}s.act++;s.stage="route";s.phase="camp";s.combat=null;s.stability=clamp(s.stability+modeRest(s),1,100);log(s,"The Council advances to "+actsFor(s)[s.act].name+". Stability restored by up to "+modeRest(s)+".");break;
 case"add":s.deck.push(a.id);break;
 case"remove":s.deck.splice(s.deck.indexOf(a.id),1);break;
 case"upgrade":s.upgrades.push(a.id);s.renown-=UPGRADE_COST;log(s,CARDS[a.id].name+" upgraded.");break;
 case"learn":s.talents.push(a.id);log(s,"Talent learned: "+ARCHETYPES[s.archetype].talents.find(x=>x.id===a.id).name+".");break;
 case"field":{const c=fieldCase(s).choices[a.id];s.practice.field.push({act:s.act,stage:s.stage,id:a.id});s.verified=clamp(s.verified+(c.verified||0),0,10);s.stability=clamp(s.stability+(c.heal||0),1,100);s.renown+=c.renown||0;log(s,c.name+": "+c.result);break;}
 case"visit":{const site=(s.version>=6?worldSites(s):EXPEDITIONS[s.act]).find(x=>x.id===a.id);s.visits.push({act:s.act,id:a.id,...(s.version>=6?{stage:s.stage}:{})});if(s.version>=6){s.reputation[s.act]++;if(site.legend&&!s.twinsFound.includes(site.legend))s.twinsFound.push(site.legend);}s.stability=clamp(s.stability+(site.heal||0),1,100);s.verified=clamp(s.verified+(site.verified||0),0,10);s.debt=clamp(s.debt+(site.debt||0),0,8);s.renown+=site.renown||0;s.xp+=site.xp;log(s,site.name+" · "+site.effect+".");break;}
 case"buy":s.renown-=2;s.owned.push(a.id);if(s.deck.length<MAX_DECK)s.deck.push(a.id);s.purchases.push(shopKey(s));log(s,"Purchased "+CARDS[a.id].name+".");break;
 case"evolve":s.upgrades.push(a.id);s.evolutions[a.id]=a.path;s.renown-=UPGRADE_COST;log(s,CARDS[a.id].name+" evolved: "+a.path+".");break;
 case"rest":s.renown-=REST_COST;s.stability=clamp(s.stability+20,1,100);log(s,"The Council rests. Up to 20 stability restored.");break;
 }return s;
}
const actionId=id=>typeof id==="string"&&/^[a-z0-9-]{1,80}$/.test(id)&&!["constructor","prototype"].includes(id);
export function canonicalAction(a){if(!record(a))return null;switch(a.type){case"realmAnswer":return actionId(a.id)&&actionId(a.answer)?{type:a.type,id:a.id,answer:a.answer}:null;case"evolve":return actionId(a.id)&&["focus","ward"].includes(a.path)?{type:a.type,id:a.id,path:a.path}:null;case"field":case"prepare":case"side":case"target":case"learn":case"visit":case"buy":case"route":case"reward":case"decision":case"add":case"remove":case"upgrade":return actionId(a.id)?{type:a.type,id:a.id}:null;case"tap":case"play":return Number.isInteger(a.index)?{type:a.type,index:a.index}:null;case"tapAll":case"end":case"boss":case"skill":case"nextAct":case"rest":return{type:a.type};default:return null;}}
export function replay(raw){
 if(!record(raw)||![2,3,4,5,6,7,8,9,10,11,12,13,14,15,16].includes(raw.version)||!Array.isArray(raw.actions)||raw.actions.length>ACTION_LIMIT)return null;
 let state=initial(raw.hero,raw.mode,raw.seed,raw.catPolicy,raw.version,raw.archetype,raw.newGamePlus);if(!state)return null;const actions=[];
 for(const item of raw.actions){const a=canonicalAction(item);if(!a)return null;state=reduce(state,a);if(!state)return null;actions.push(a);}
 return{state,actions};
}
export function canRemove(s,id){return s.phase==="camp"&&s.deck.length>MIN_DECK&&s.deck.includes(id)&&s.deck.filter((k,n)=>n!==s.deck.indexOf(id)&&CARDS[k].effect.damage).length>=(s.version>=5?3:1);}

// A v7 action log in progress can be replayed under v8 only if no existing
// result changes. Completed legacy campaigns retain their original victory.
export function resumeCampaign(raw){const original=replay(raw);if(!original||raw.version!==7||["victory","defeat"].includes(original.state.phase))return original;const upgraded=replay({...raw,version:8});if(upgraded&&JSON.stringify({...original.state,version:8})===JSON.stringify(upgraded.state))return upgraded;return original;}
