// Original game abstractions, not risk measurements or certification criteria.
// No randomness, browser APIs, or persistent I/O.
const synergy=(name,a,b,effect,lesson)=>Object.freeze({name,a,b,effect,lesson});
export const SYNERGIES=Object.freeze({
 validation:synergy("Control validated",["architect","boundary","segmentation-ward","hardening","trust-boundary"],["exam","sampletest","operating-test","continuous-test"],{evidence:2,guard:5},"A scoped operating test supports a control objective; design alone is not assurance."),
 exposure:synergy("Exposure quantified",["loss-frequency"],["loss-magnitude"],{insight:3,pierce:6},"Frequency and magnitude are distinct inputs to loss analysis; model uncertainty in both."),
 scope:synergy("Loss scenario decomposed",["scenario","losslens"],["lossanatomy","sensitivity","sensitivitymap","risk-distribution"],{insight:2,pierce:5},"Define the loss event and examine its drivers before relying on an estimate."),
 recovery:synergy("Recovery path validated",["dependency","dependency-graph","vendorgraph","seer"],["recovery-drill","restoretest","failover","proof","vendor-test"],{heal:8,guard:6},"Map dependencies and demonstrate recovery against business objectives."),
 finding:synergy("Supported finding",["ledger","chaincustody","evidence-chain","evidencequery"],["independent-review","indtest","exam","fraudtest"],{evidence:2,pierce:6},"Traceable evidence and independent challenge support a defensible conclusion."),
 exception:synergy("Governed exception",["control-owner","riskcouncil","board-mandate","arbiter"],["exception-expiry","expiry","revoke"],{guard:8,evidence:1},"Acceptance needs accountable authority, rationale, time limits and reassessment."),
 agency:synergy("Bounded agency",["authority-limit","leastpriv","least-privilege"],["runtime-guard","kill-switch","sod","overrule"],{guard:8,counter:true},"Enforce delegated authority independently of the actor and test intervention."),
 maintenance:synergy("Repair verified",["patch","maintwindow","safe-deploy","rollback"],["restoretest","proof","recovery-drill","exam"],{heal:6,evidence:1},"Recovery and evidence of remediation are separate; test the corrected state.")
});
const rule=(name,ids,lesson,effect)=>Object.freeze({name,ids,lesson,effect});
const lifecycle=rule("Deferred maintenance",["patch","maintwindow","hardening","drift-monitor","restoretest","operating-test","exam"],"Remediate or test the aging control before further exposure accumulates.","armor");
const assurance=rule("Unsubstantiated claims",["ledger","chaincustody","evidence-chain","exam","indtest","independent-review","sampletest","ground-truth","fraudtest"],"Corroborate reports against independent records and test operating effectiveness.","armor");
const supplier=rule("Shared dependency",["dependency","dependency-graph","vendorgraph","seer","vendor-test","proof","restoretest","recovery-drill","failover","correlation","loss-correlation"],"Map or test shared dependencies to limit the next cascade.","damage");
const model=rule("Unexamined assumptions",["scenario","lens","calibrated","calibrated-range","base-rate","loss-frequency","loss-magnitude","losslens","lossanatomy","sensitivity","sensitivitymap","model-validation","stress"],"Challenge the scenario, inputs or assumptions rather than trusting a precise number.","armor");
const ai=rule("Unbounded authority",["leastpriv","least-privilege","authority-limit","runtime-guard","kill-switch","ground-truth","adversarial-probe","ai-impact","sod","overrule","exam"],"Test behavior, enforce permissions or exercise intervention before the next action.","damage");
const governance=rule("Unowned exposure",["council","riskcouncil","control-owner","exception-expiry","expiry","revoke","risk-appetite","board-mandate","arbiter","independent-review","exam","indtest","overrule","loss-correlation","correlation"],"Establish accountable authority, challenge unsupported acceptance or trace common exposure.","damage");
const release=rule("Untested change",["council","safe-deploy","rollback","rollback-key","restoretest","recovery-drill","proof","patch","maintwindow"],"Review the change and validate rollback or recovery before the next failure.","damage");
export const RISKS=Object.freeze({rust:lifecycle,automaton:lifecycle,outage:release,mimic:assurance,forger:assurance,djinn:assurance,banshee:supplier,chain:supplier,sovereign:supplier,shard:model,calibration:model,hydra:model,hallucination:ai,sentinel:ai,algorithm:ai,censor:governance,wraith:governance,override:governance,cascade:supplier,singularity:governance,unaccountable:governance});
export function riskRule(s){return s?.version>=10&&s.phase==="battle"&&s.combat?RISKS[s.combat.enemy]||null:null;}
export function riskPressure(s,rule=riskRule(s)){
 if(!rule||s.combat.practice.counter)return {damage:0,armor:0};
 if(rule.effect==="armor")return {damage:0,armor:s.mode==="story"?0:rule===assurance&&s.combat.evidence===0?4:3};
 if(s.mode==="story")return {damage:1,armor:0};
 return {damage:rule===supplier?Math.min(6,2+s.combat.adds.length*2):rule===governance?2+Math.min(4,Math.floor(s.debt/2)):rule===ai?Math.min(5,2+s.combat.phaseLevel):3,armor:0};
}
export function synergyCandidates(s,id){if(s?.version<10)return [];return Object.entries(SYNERGIES).filter(([,x])=>x.a.includes(id)||x.b.includes(id));}
export function partnerIds(x,id){return x.a.includes(id)?x.b:x.a;}
export function readySynergies(s,id){const b=s.combat;if(s.version<10||s.phase!=="battle"||!b?.practice)return [];return synergyCandidates(s,id).filter(([key,x])=>!b.practice.combos.includes(key)&&partnerIds(x,id).some(k=>k!==id&&b.practice.cards.includes(k)));}
export function counterCards(s,id){return !!riskRule(s)?.ids.includes(id);}
const choice=(name,benefit,result,values)=>Object.freeze({name,benefit,result,...values});
const field=(scene,choices)=>Object.freeze({scene,choices:Object.freeze(choices)});
export const FIELD_CASES=Object.freeze([
 field("Elsewhere in the foundry, a service owner reports a successful backup. No restore test has been performed on that workload.",{test:choice("Restore a representative workload","+1 verified control","Test data integrity and elapsed recovery against the required objectives.",{verified:1}),relief:choice("Stabilize the service first","+10 stability","Contain disruption now; keep recovery validation open with an assigned owner.",{heal:10})}),
 field("The archivist presents a signed access review. The population and exceptions are missing.",{test:choice("Reconcile source records","+1 verified control","Check completeness, review period and actual entitlement changes before relying on the claim.",{verified:1}),relief:choice("Escalate the scope limitation","+1 renown","Do not certify effectiveness; secure time for independent testing.",{renown:1})}),
 field("A supplier promises recovery within four hours. A subcontractor provides its only identity service.",{test:choice("Exercise shared dependency failure","+1 verified control","Observe actual recovery time and data loss, including the identity dependency.",{verified:1}),relief:choice("Fund a temporary contingency","+10 stability","Preserve service with a fallback, named risk owner and expiry pending the test.",{heal:10})}),
 field("The Council has one annual loss number. It must decide whether to fund additional protection.",{test:choice("Model frequency and magnitude ranges","+1 renown","Document uncertainty, common drivers and assumptions; compare treatments using the distribution.",{renown:1}),relief:choice("Use a provisional estimate for triage","+10 stability","Make the immediate decision with explicit limitations and schedule a fuller analysis.",{heal:10})}),
 field("An agent passes its accuracy benchmark but can also execute changes in production.",{test:choice("Test effective permissions and shutdown","+1 verified control","Use an isolated environment to test denied actions and intervention outside the model.",{verified:1}),relief:choice("Restrict deployment pending validation","+10 stability","Limit tools and scope; assign authority and stop criteria before expanding use.",{heal:10})}),
 field("Three accepted risks share a critical recovery service. A crisis is approaching.",{test:choice("Review aggregate residual exposure","+1 renown","Identify common drivers, compare with appetite, and escalate exposure beyond delegated authority.",{renown:1}),relief:choice("Contain the immediate impact","+10 stability","Restore critical services first; record the remaining risk and independent follow-up.",{heal:10})})
]);
const BOSS_CASES=Object.freeze([
 field("The platform is back online. The same unsupported component remains in production.",{test:choice("Verify the corrected configuration","+1 verified control","Compare the running state with the approved baseline; verify compensating controls.",{verified:1}),relief:choice("Prioritize critical processing","+10 stability","Maintain service under a time-limited exception; schedule a validated repair.",{heal:10})}),
 field("A control owner asks to close a finding based on a remediation promise.",{test:choice("Reperform the failed control","+1 verified control","Obtain independent evidence that the correction actually works.",{verified:1}),relief:choice("Agree a corrective-action deadline","+1 renown","Keep the finding open, assign ownership and define closure criteria.",{renown:1})}),
 field("Two alternate suppliers rely on the same upstream service.",{test:choice("Exercise an independent fallback","+1 verified control","Prove the fallback works without the shared service; nominal redundancy is insufficient.",{verified:1}),relief:choice("Reserve emergency capacity","+10 stability","Fund a temporary response, document concentration and reassess the supplier options.",{heal:10})}),
 field("Two analysts disagree about the frequency of a loss event. Both claim high confidence.",{test:choice("Test sensitivity and calibration","+1 renown","Examine relevant base rates and the impact of uncertain inputs on the decision.",{renown:1}),relief:choice("Record the uncertainty for now","+10 stability","Do not erase the disagreement; make a reversible decision until evidence improves.",{heal:10})}),
 field("An approved AI system gains a new tool and can access sensitive data.",{test:choice("Re-evaluate changed permissions","+1 verified control","Test scope, harmful outcomes and intervention before expanding its authority.",{verified:1}),relief:choice("Disable the new capability","+10 stability","Contain the change pending reassessment; maintain authorized operations.",{heal:10})}),
 field("A senior official asks to omit an unresolved material finding from the final report.",{test:choice("Escalate with the original evidence","+1 verified control","Preserve independent judgment and report the unresolved exposure through authorized channels.",{verified:1}),relief:choice("Protect the evidence and arrange review","+1 renown","Keep the finding open and secure a timely independent escalation.",{renown:1})})
]);
export const ROLE_PROMPTS=Object.freeze({
 sentinel:["Check whether the boundary holds under failure.","Find the control that prevents the next event."],
 engineer:["What can be recovered now, and what remains broken?","Validate the repair rather than merely restart."],
 investigator:["Which dependency or source record would change this decision?","Look beyond the visible adversary."],
 quant:["Which assumption drives the loss scenario?","Separate frequency, magnitude and uncertainty."],
 examiner:["What population, period and exception evidence is missing?","A claim is not independent assurance."],
 arbiter:["Who may accept the remaining risk, and until when?","Escalate exposure outside delegated authority."]
});
export function fieldCase(s){return s?.version>=10&&s.stage!=="finale"?(s.stage==="boss"?BOSS_CASES:FIELD_CASES)[s.act]||null:null;}
export function fieldRecord(s){return s?.practice?.field.find(x=>x.act===s.act&&x.stage===s.stage)||null;}
export function canField(s,id){return !!(fieldCase(s)&&s.phase==="camp"&&s.visits.some(v=>v.act===s.act&&v.stage===s.stage)&&!fieldRecord(s)&&Object.hasOwn(fieldCase(s).choices,id));}
