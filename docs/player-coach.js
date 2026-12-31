import {canPlay,cardEffect,enemyIntent,reduce,isLegend,CARDS} from "./engine.js?v=03018";
// A view-only recommendation. The authoritative reducer evaluates ordinary
// cards on a copied state; no replay action is committed, and we never preview
// a legendary's random outcome. A state object is immutable after commitment.
import {readySynergies,counterCards} from "./applied-grc.js";
const cache=new WeakMap();
export function suggestCard(s){
 if(s?.phase!=="battle"||s.mode!=="story")return -1;
 if(cache.has(s))return cache.get(s);
 const b=s.combat,need=Math.max(0,enemyIntent(s).damage-b.guard);
 let best=-1,bestScore=-Infinity;
 for(let i=0;i<b.hand.length;i++){
  if(!canPlay(s,i))continue;
  const id=b.hand[i],f=cardEffect(s,id);let score;
  if(isLegend(id))score=f.equilibrium?130000:f.twin?120000:f.wipe?110000:100000;
  else{
   const next=reduce(s,{type:"play",index:i});
   if(!next)continue;
   const n=next.combat,hit=next.last?.damage||0;
   const killed=next.phase==="reward"||next.phase==="victory"||next.phase==="camp"&&next.last?.won;
   const guard=Math.max(0,n.guard-b.guard),armor=Math.max(0,b.armor-n.armor);
   const blocked=next.last?.blocked||0;
   score=(killed?10000:0)+hit*2.8+Math.max(armor,blocked)*1.15
    +Math.min(guard,need)*1.6+guard*.18
    +Math.max(0,next.stability-s.stability)*(s.stability<75?2.2:.45)
    +Math.max(0,n.evidence-b.evidence)*(b.evidence<1?4:1.25)
    +Math.max(0,n.insight-b.insight)*3+Math.max(0,n.weakpoints-b.weakpoints)*3
    +(f.draw||0)*2+(f.wardPerRound||0)*2+(f.monitoring||0)*2
    +(s.version>=10?(readySynergies(s,id).length*7+(counterCards(s,id)&&!b.practice.counter?5:0)):0)+(f.forecast||0)*2+(f.counterSpecial&&!b.counterSpecial?3:0)-(CARDS[id].cost||0)*.4;
  }
  if(score>bestScore){best=i;bestScore=score;}
 }
 cache.set(s,best);return best;
}
