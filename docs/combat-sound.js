// Presentation-only sound vocabulary: all cards use the discipline of their
// particular control, not the player's selected house or a generic blast.
export const COMBAT_FX=Object.freeze([
 "combat-sentinel","combat-engineer","combat-quant","combat-investigator","combat-examiner","combat-arbiter",
 "combat-bastion-ward","combat-oracle-insight","combat-tribunal-evidence"
]);
const specializations=new Map();
for(const [discipline,ids] of Object.entries({
 engineer:"architect patch hardening maintwindow failover drift-monitor safe-deploy resilient-grid",
 sentinel:"enforcer boundary seal contain intercept leastpriv compensate containstrike segmentation-ward least-privilege kill-switch isolation-ring trust-boundary",
 quant:"scenario sensitivity lossanatomy forecast simulation sensitivitymap priority correlation loss-magnitude tail-exposure base-rate sensitivity-map loss-correlation risk-distribution",
 investigator:"inquisitor challenge stress recon model-validation adversarial-probe",
 examiner:"auditor automata exam closing sampletest fraudtest indtest sustain vendor-test operating-test independent-review continuous-test ai-impact",
 arbiter:"arbiter council revoke adjudicate expiry overrule board-mandate authority-limit exception-expiry public-record"
}))for(const id of ids.split(" "))specializations.set(id,discipline);

const legacy={b:"sentinel",o:"quant",t:"examiner"},support={b:"bastion-ward",o:"oracle-insight",t:"tribunal-evidence"};
const champions=new Set(["sentinel","engineer","quant","investigator","examiner","arbiter"]);

// Stable variation in playback pitch and intensity keeps successive casts from
// sounding identical without changing any seed, card effect or stored action.
function pitch(key){let v=0;for(const c of key)v=(v*31+c.charCodeAt(0))>>>0;return .96+v%9*.01;}
export function combatSound(last,definition,archetype,house){
 if(!last||!["card","skill"].includes(last.type))return null;
 const id=definition?.id||last.id||"",h=definition?.house||house;
 const offensive=!!(definition?.effect?.damage||last.damage||last.blocked);
 let family;
 if(last.type==="skill")family=champions.has(archetype)?archetype:legacy[h];
 else family=offensive?specializations.get(id)||legacy[h]:support[h];
 if(!family)return null;
 const power=Math.max(0,Number(last.damage)||0)+Math.max(0,Number(last.blocked)||0);
 const gain=last.type==="skill"?1:offensive?Math.min(1,.92+power*.006):.86;
 return {name:"combat-"+family,volume:gain,rate:pitch(id||archetype||family)*(last.won?.97:1)};
}
