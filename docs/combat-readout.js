// Read-only display of the next attack as it stands now. Rules and state
// transitions stay in the reducer. Damage is before Story emergency recovery.
export function forecastImpact(s,intent){
 const b=s.combat;
 if(!b||!intent)return null;
 const extra=b.evidence||intent.negated||intent.countered?0:intent.special==="discard"?4:s.version>=6&&intent.special==="cascade"?(s.mode==="story"?3:6):0;
 const incoming=intent.damage+extra,guarded=Math.min(b.guard,incoming),loss=incoming-guarded;
 return {incoming,guarded,loss,extra};
}
