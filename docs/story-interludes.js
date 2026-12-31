// These scenes are presentation-only: their timing cannot alter combat RNG,
// the special cards, or campaign progression.
import {mainCleared,kittyCheckpoint} from "./engine.js";
const IDS=["midpoint","kitty"];
const SAFE_PHASES=["camp","reward","decision","actEnd"];
function hash32(x){x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;}
export function normalizeInterludes(value){return IDS.filter(id=>Array.isArray(value)&&value.includes(id));}
export function interludePlan(s){
 if(!s||s.version<6)return {kittyAt:null};
 const chance=hash32((s.seed^0x7157c47)>>>0);
 return {kittyAt:s.mode==="story"||chance%100<30?kittyCheckpoint(s.seed):null};
}
export function pendingInterludes(s,seen=[]){
 if(!s||s.version<6||!SAFE_PHASES.includes(s.phase))return [];
 const ids=normalizeInterludes(seen),pending=[],{kittyAt}=interludePlan(s);
 // Let the player finish the regional reward first. Catch up on resumed saves.
 if(kittyAt!==null&&mainCleared(s)>=kittyAt&&(s.phase==="actEnd"||s.act>=kittyAt/2)&&!ids.includes("kitty"))pending.push("kitty");
 if(s.act>=3&&!ids.includes("midpoint"))pending.push("midpoint");
 return pending;
}
