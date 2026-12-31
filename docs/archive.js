// Browser-local records, not a score authority. The campaign reducer remains independent.
import {CARDS,NORMAL,HEROES,ENEMIES,MODES,ARCHETYPES,RELICS,level} from "./engine.js?v=03018";
export const ARCHIVE_KEY="vanguard2.archive.v1";
const LIMIT=60,known=(o,k)=>typeof k==="string"&&Object.hasOwn(o,k),unique=x=>[...new Set(x)],safeId=x=>typeof x==="string"&&/^[a-z0-9-]{1,80}$/.test(x);
const integer=(n,min,max)=>Number.isInteger(n)?Math.max(min,Math.min(max,n)):min;
const isDate=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x);
export const ACHIEVEMENTS=Object.freeze([
 {id:"first-blood",title:"The First Seal",description:"Defeat an adversary."},
 {id:"first-victory",title:"Council Triumphant",description:"Complete an expedition."},
 {id:"clean-audit",title:"Unqualified Opinion",description:"Win with no deferred debt and at least seven verified controls."},
 {id:"resilient",title:"Resilience Proven",description:"Win with at least 80 stability."},
 {id:"architect",title:"Bastion Ascendant",description:"Win as the Architect."},
 {id:"inquisitor",title:"Oracle Ascendant",description:"Win as the Inquisitor."},
 {id:"auditor",title:"Tribunal Ascendant",description:"Win as the Auditor."},
 {id:"veteran",title:"The Governance War",description:"Win a Veteran expedition."},
 {id:"all-adversaries",title:"Threat Catalogue",description:"Defeat all adversaries across expeditions."},
 {id:"all-cards",title:"Archivist",description:"Discover every standard card."},
 {id:"daily",title:"Mandate Fulfilled",description:"Complete the additional objective of a daily expedition."},
 {id:"cat",title:"No Further Questions",description:"A rather unusual independent examiner.",hidden:true},
 {id:"receipts",title:"The Record Speaks",description:"Let the evidence deliver the verdict.",hidden:true},
 {id:"design",title:"The Origin",description:"Invoke Design.",hidden:true},
 {id:"disorder",title:"The Forgotten Shape",description:"Invoke Disorder.",hidden:true},
 {id:"axis",title:"The Axis",description:"Invoke the union of Design and Disorder.",hidden:true},
 {id:"equilibrium",title:"Equilibrium",description:"The eternal cycle is revealed.",hidden:true},
 {id:"final-reckoning",title:"The Accountable Council",description:"Defeat the Unaccountable."},
 {id:"six-realms",title:"Protector of the Six Realms",description:"Finish the expanded campaign."},
 {id:"sidequest",title:"The Unwritten Mandate",description:"Complete four optional combat encounters."},
 {id:"talent",title:"Council Mastery",description:"Learn an advanced talent."},
 {id:"relic",title:"Arms of the Council",description:"Equip three distinct relics."},
 {id:"expedition",title:"Field Investigator",description:"Visit an optional site in at least three regions."},
 ...Object.values(ARCHETYPES).map(a=>({id:"master-"+a.id,title:a.name+" Triumphant",description:"Win an expedition as "+a.name+"."}))
]);
const achievementIds=new Set(ACHIEVEMENTS.map(x=>x.id));
export function blankArchive(){return {version:1,discovered:[],defeated:[],achievements:[],runs:[]};}
export function sanitizeArchive(x){
 if(!x||typeof x!=="object"||x.version!==1)return blankArchive();
 const list=(a,p)=>Array.isArray(a)?unique(a.filter(p)):[];
 const runs=[];
 if(Array.isArray(x.runs))for(const r of x.runs.slice(0,LIMIT)){
  if(!r||!safeId(r.id)||!known(HEROES,r.hero)||!known(MODES,r.mode)||!Number.isInteger(r.seed)||r.seed<1||r.seed>0xffffffff)continue;
  if(runs.some(o=>o.id===r.id))continue;
  runs.push({id:r.id,hero:r.hero,mode:r.mode,seed:r.seed,phase:["active","victory","defeat"].includes(r.phase)?r.phase:"active",cleared:integer(r.cleared,0,19),stability:integer(r.stability,0,100),debt:integer(r.debt,0,8),verified:integer(r.verified,0,10),upgrades:integer(r.upgrades,0,NORMAL.length),daily:isDate(r.daily)?r.daily:null,legendCat:r.legendCat===true,legendReceipts:r.legendReceipts===true,...(r.world===true?{world:true,ng:r.ng===true}:{}),...(known(ARCHETYPES,r.archetype)&&ARCHETYPES[r.archetype].hero===r.hero?{archetype:r.archetype,level:integer(r.level,1,15),relics:integer(r.relics,0,3),visits:integer(r.visits,0,12),talents:integer(r.talents,0,4)}:{})});
 }
 return {version:1,discovered:list(x.discovered,id=>known(CARDS,id)),defeated:list(x.defeated,id=>known(ENEMIES,id)),achievements:list(x.achievements,id=>achievementIds.has(id)),runs};
}
export function dayKey(now=new Date()){return now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");}
export function dailyChallenge(date){
 if(!isDate(date))return null;
 let seed=2166136261;for(const ch of "Vanguard-II-Mandate:"+date)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
 const hero=["b","o","t"][seed%3],kind=(seed>>>6)%3;
 return {date,seed:seed||1,hero,mode:"standard",kind,objective:["Finish with no deferred debt.","Finish with at least five verified controls.","Finish with at least 65 stability."][kind]};
}
export function fulfilledDaily(r){const d=dailyChallenge(r.daily);return !!d&&r.phase==="victory"&&d.seed===r.seed&&d.hero===r.hero&&d.mode===r.mode&&[r.debt===0,r.verified>=5,r.stability>=65][d.kind];}
export function recordArchive(profile,state,id,daily=null){
 const p=sanitizeArchive(profile);if(!state||!safeId(id)||!known(HEROES,state.hero)||!known(MODES,state.mode))return p;
 const old=p.runs.find(r=>r.id===id);
 // Every observed card is registered once; the special cards stay secret until a genuine draw.
 const discovered=[...state.owned,...(state.combat?.hand||[]),...(state.combat?.played||[]),...(state.rewardChoices||[])];
 p.discovered=unique([...p.discovered,...discovered.filter(k=>known(CARDS,k))]);
 p.defeated=unique([...p.defeated,...state.cleared.filter(k=>known(ENEMIES,k))]);
 const r={id,hero:state.hero,mode:state.mode,seed:state.seed,phase:["victory","defeat"].includes(state.phase)?state.phase:"active",cleared:state.cleared.length,stability:state.stability,debt:state.debt,verified:state.verified,upgrades:state.upgrades.length,daily:isDate(daily)?daily:null,legendCat:old?.legendCat||state.last?.type==="cat",legendReceipts:old?.legendReceipts||state.last?.type==="receipts",...(state.version>=6?{world:true,ng:state.newGamePlus}:{}),...(state.version>=5?{archetype:state.archetype,level:level(state),relics:state.relics.length,visits:state.visits.length,talents:state.talents.length}:{})};
 p.runs=[r,...p.runs.filter(x=>x.id!==id)].slice(0,LIMIT);
 const won=r.phase==="victory",ach=p.achievements;
 const unlock=(condition,k)=>{if(condition&&!ach.includes(k))ach.push(k);};
 unlock(state.cleared.includes("unaccountable"),"final-reckoning");unlock(p.defeated.length>0,"first-blood");unlock(won,"first-victory");unlock(won&&r.debt===0&&r.verified>=7,"clean-audit");unlock(won&&r.stability>=80,"resilient");
 for(const [h,k] of [["b","architect"],["o","inquisitor"],["t","auditor"]])unlock(won&&r.hero===h,k);
 unlock(won&&r.mode==="veteran","veteran");unlock(p.defeated.length===Object.keys(ENEMIES).length,"all-adversaries");unlock(NORMAL.every(k=>p.discovered.includes(k)),"all-cards");
 if(state.version>=5){unlock(r.talents>=2,"talent");unlock(r.relics>=3,"relic");unlock(r.visits>=3,"expedition");unlock(won,"master-"+state.archetype);}if(state.version>=6){unlock(won,"six-realms");unlock(state.sideCleared.length>=4,"sidequest");unlock(state.twinsPlayed.includes("design"),"design");unlock(state.twinsPlayed.includes("disorder"),"disorder");unlock(won&&state.twinsPlayed.length===2&&state.verified>=8&&state.debt<=1,"equilibrium");}unlock(state.version>=11&&state.legendSpent.includes("equilibrium"),"axis");unlock(fulfilledDaily(r),"daily");unlock(r.legendCat,"cat");unlock(r.legendReceipts,"receipts");
 return sanitizeArchive(p);
}
export function archiveStats(p){p=sanitizeArchive(p);return {runs:p.runs.length,wins:p.runs.filter(r=>r.phase==="victory").length,defeats:p.runs.filter(r=>r.phase==="defeat").length,discovered:NORMAL.filter(id=>p.discovered.includes(id)).length,defeated:p.defeated.length,achievements:p.achievements.length,daily:p.runs.filter(fulfilledDaily).length};}
