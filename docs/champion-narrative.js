import {NARRATIVE_VOICES} from "./champion-narrative-media.js?v=02505";

// Champion perspective is presentation only. Nothing in this module changes a reducer,
// the save format, RNG, rewards, difficulty or interlude eligibility.
const create=(arrivals,retorts,moments)=>Object.freeze({
 ...Object.fromEntries(arrivals.map((line,i)=>["act-"+i,line])),
 ...Object.fromEntries(retorts.map((line,i)=>["boss-"+i,line])),
 ...Object.fromEntries(["ready","danger","victory","growth","ending"].map((key,i)=>[key,moments[i]]))
});
export const CHAMPION_NARRATIVE=Object.freeze({
 sentinel:create([
  "A boundary is only as strong as the exceptions we permit.",
  "A seal on a report is not the same as a shield.",
  "Our defenses extend as far as the people we depend upon.",
  "I cannot defend a kingdom against a threat we refuse to measure.",
  "Even an intelligent gatekeeper must obey the boundaries of its authority.",
  "Every neglected boundary has led us here. This one must hold."
 ],[
  "Endurance is no excuse for an untested defense.",
  "Then let us test the walls beneath that immaculate paint.",
  "A contract is not a shield. Show me your recovery plan.",
  "I defend against credible threats, not comforting averages.",
  "No mandate grants you the right to cross every boundary.",
  "Layer by layer, your exceptions shall meet their consequences."
 ],[
  "Hold the line. Let us make every control count.",
  "The boundary is failing. We must restore our defenses.",
  "The line held. Now let us strengthen it.",
  "A stronger ward means nothing if we cease testing it.",
  "We have held the line. Those who follow us must know why it mattered."
 ]),
 engineer:create([
  "They have repaired symptoms for generations. Let us find the cause.",
  "A green indicator tells me very little about what is actually running.",
  "A spare component is useless unless the whole service can recover.",
  "We must understand the failure paths before we choose what to repair.",
  "A passing test is a beginning, not a license to deploy.",
  "All those temporary fixes have become one rather permanent problem."
 ],[
  "I admire your uptime. Your maintenance history leaves rather more to be desired.",
  "Show me a restoration test, not another report.",
  "I want to see the failover work before I trust your promise.",
  "A good estimate should tell us which repair actually matters.",
  "Your rollback plan appears to be missing. Allow me to demonstrate one.",
  "Let us repair the cause, rather than restart the kingdom again."
 ],[
  "Right. Let us see what is actually broken.",
  "We can still recover. Prioritize the critical service.",
  "That will hold. Now verify the repair.",
  "A better design, a better test, a better recovery.",
  "Nothing we build endures forever. But we can leave it stronger than we found it."
 ]),
 quant:create([
  "Someone underestimated the cost of postponement. Let us examine that assumption.",
  "If the underlying evidence is corrupted, our estimate is corrupted too.",
  "The exposure follows the dependency, not the boundary of the contract.",
  "Frequency and magnitude. Let us find the shape of the loss.",
  "Model accuracy is not the same thing as acceptable business risk.",
  "We cannot simply add these losses. Their dependencies matter."
 ],[
  "Remaining useful life is an estimate. Denial is not a model.",
  "An assertion is not an observation. Kindly show your workings.",
  "Concentration risk has a rather inconvenient way of ignoring contracts.",
  "Multiple loss drivers, correlated assumptions. At least this should be interesting.",
  "Your confidence score tells me nothing about the magnitude of failure.",
  "Your precision is impressive. I question your assumptions."
 ],[
  "Let us establish the scenario before we draw conclusions.",
  "Our exposure is rising. We need to reduce the loss.",
  "One loss event avoided. Our uncertainty remains.",
  "Better evidence. Better estimates. Not false certainty.",
  "We cannot eliminate uncertainty. We can, however, choose how we confront it."
 ]),
 investigator:create([
  "These failures are not independent. Something connects them.",
  "Look at the provenance, not the polish. The original record is somewhere.",
  "Follow the chain far enough and we shall find the hidden dependency.",
  "Every estimate has a history. I intend to trace this one.",
  "An autonomous action leaves a trail, even when nobody authorized it.",
  "Separate incidents, one pattern. We have finally found the connection."
 ],[
  "Every failure leaves a trace. Even yours.",
  "The record was altered. I wonder who benefited.",
  "Your fourth party is no longer a secret.",
  "Each of your heads traces back to an overlooked assumption.",
  "The logs show actions well beyond your original mandate.",
  "I have followed every exception here. There is nowhere left to hide."
 ],[
  "Keep your eyes on the evidence. There is a trail here.",
  "We are losing the trail. Establish a defensible position.",
  "Another lead resolved. The evidence takes us onward.",
  "A new technique. I wonder what else it might reveal.",
  "The trail ends here, but the evidence remains. Let it guide those who follow."
 ]),
 examiner:create([
  "I wonder when anyone last tested these controls.",
  "Before I accept that attestation, I shall establish its provenance.",
  "Outsourced work does not outsource our obligation to obtain assurance.",
  "I shall examine the assumptions, the inputs, and the evidence behind them.",
  "Demonstrate operating effectiveness, not simply favorable evaluation results.",
  "Every finding requires closure evidence. We have quite a backlog."
 ],[
  "A functioning machine is not evidence of an effective control.",
  "Your assurances are charming. I shall require the source records.",
  "Please produce the evidence behind that recovery commitment.",
  "Your estimate is unsupported. I cannot issue a clean conclusion.",
  "An evaluation report does not excuse unauthorized action.",
  "I have completed my examination. The findings are rather extensive."
 ],[
  "We shall draw our conclusion from the evidence.",
  "We need stronger evidence and compensating controls.",
  "The finding is closed. Record the evidence.",
  "A deeper examination, a conclusion we can defend.",
  "Let the record show that we were here. And that what we did mattered."
 ]),
 arbiter:create([
  "Who authorized this? And to whom were they accountable?",
  "The right to approve a record is not the right to falsify it.",
  "Responsibility cannot be delegated to an empty signature on a contract.",
  "A decision requires a defensible estimate and a named risk owner.",
  "The authority to act must remain subject to the authority to stop.",
  "The Council's failures have accumulated. Today we answer for them."
 ],[
  "You were entrusted with a service, not granted sovereignty.",
  "The Council cannot decree a falsehood into truth.",
  "Your obligations did not expire when you outsourced the work.",
  "Your estimate informs the decision. It does not absolve the decision maker.",
  "You have exceeded your mandate. The authorization is hereby revoked.",
  "Every exception had an owner. At last, we shall name them."
 ],[
  "The Council has a mandate. See that we honor it.",
  "We must act before this risk becomes irreversible.",
  "The decision stands. Preserve the record.",
  "Authority must grow alongside accountability.",
  "We have not conquered risk. We have accepted responsibility for it, at last."
 ])
});
// One canonical voiced challenge per regional boss, shared by all six champions.
export const REGIONAL_CHALLENGES=Object.freeze([
 "Vanguard, would you dismantle the engine that has outlived every Council?",
 "Vanguard, the reports are immaculate. What right have you to challenge them?",
 "Vanguard, I bound your kingdom with promises. Your recovery is no concern of mine.",
 "Vanguard, I shall offer you a single number. Do you dare question it?",
 "Vanguard, my mandate has no boundary. You cannot revoke what you no longer control.",
 "Vanguard, I am the consequence of your Council's exceptions. You cannot disown me now."
]);
export const REGIONAL_CHALLENGE_VOICES=Object.freeze(["automaton","djinn","sovereign","hydra","algorithm","singularity"].map(id=>id+"-challenge"));
export const NARRATIVE_KEYS=Object.freeze(Object.keys(CHAMPION_NARRATIVE.sentinel));
export function narrativeLine(id,key){
 const line=Object.hasOwn(CHAMPION_NARRATIVE,id)&&Object.hasOwn(CHAMPION_NARRATIVE[id],key)?CHAMPION_NARRATIVE[id][key]:null;
 if(!line)return null;
 const cue="champion-"+id+"-"+key;
 return {text:line,voice:NARRATIVE_VOICES.includes(cue)?cue:null};
}
export function narrativeAct(s){return s?.version>=6&&s.act>=0&&s.act<6?s.act:null;}
export const NARRATIVE_BOSSES=Object.freeze(["automaton","djinn","sovereign","hydra","algorithm","singularity"]);
export function narrativeBoss(s){const n=narrativeAct(s);return n!==null&&s.combat?.boss&&s.combat.enemy===NARRATIVE_BOSSES[n]?n:null;}
export function narrativeChampion(s){return s?.version>=6&&Object.hasOwn(CHAMPION_NARRATIVE,s.archetype)?s.archetype:null;}
export function riskCrossed(old,next){return old?.stability>35&&next?.stability>0&&next.stability<=35;}
