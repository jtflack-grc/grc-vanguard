import {ACTS,ENEMIES,actsFor} from "./engine.js";
import {REGIONAL_RESOLUTIONS} from "./art-direction.js";
import {RPG_CARDS,EXPEDITIONS,ARCHETYPES} from "./rpg.js";
import {WORLD_CHAPTERS,WORLD_ENEMIES,WORLD_CARDS,WORLD_SITES,TWINS} from "./world.js";
export const chaptersFor=s=>!s||s.version>=6?WORLD_CHAPTERS:CHAPTERS;
export const CHAPTERS=Object.freeze([
 {roman:"I",theme:"Control design & technical debt",mission:"Trace the failing boundary, resolve the immediate threat, and decide whether to repair or defer.",setting:"The Archive District",color:"emerald",lesson:"A control that exists on paper does not necessarily work in production."},
 {roman:"II",theme:"Governance & independent assurance",mission:"Investigate unsupported assurances, confront the mandate, and preserve accountability.",setting:"The High Citadel",color:"azure",lesson:"A green dashboard is not a substitute for independent evidence."},
 {roman:"III",theme:"Systemic risk & operational resilience",mission:"Contain the cascade, examine critical dependencies, and face the consequences of earlier choices.",setting:"The Crimson Gate",color:"crimson",lesson:"Residual risk and accepted exceptions come due when dependencies fail."}
]);
export const LENSES=Object.freeze({
 ...Object.fromEntries([...WORLD_CARDS,...TWINS].map(c=>[c.id,c.lens])),
 ...Object.fromEntries(RPG_CARDS.map(c=>[c.id,c.lens])),
 // Practitioner-facing descriptions for the expanded deck. No game values change.
 "segmentation-ward":"Separate trust zones and test that a compromised workload cannot reach neighboring systems.",
 "recovery-drill":"Restore representative workloads and measure recovery time and data loss against the approved objectives.",
 "least-privilege":"Grant only required permissions, review effective access, and remove unused privilege.",
 "drift-monitor":"Compare actual configuration with an approved baseline; investigate unapproved changes.",
 "hardened-gate":"Reduce exposed services, enforce access policy, and validate the shared entry point.",
 "kill-switch":"Test an authorized stop mechanism before relying on it in an emergency.",
 "safe-deploy":"Release changes in limited stages, verify health, and halt expansion when thresholds fail.",
 "isolation-ring":"Isolate affected components while preserving evidence and essential business services.",
 "trust-boundary":"Identify where trust changes and enforce authentication, authorization and validation at that boundary.",
 "rollback-key":"Confirm prerequisites, tested rollback steps and recovery evidence before approving a production change.",
 "runtime-guard":"Enforce tool permissions and output constraints outside the AI model, where they can't be bypassed by its instructions.",
 "resilient-grid":"Test independent recovery paths, including their shared infrastructure and suppliers.",
 "loss-frequency":"Estimate how often a defined loss event occurs; don't equate threat contact frequency with loss frequency.",
 "loss-magnitude":"Separate primary losses from conditional secondary stakeholder losses; quantify defensible ranges.",
 "tail-exposure":"Examine plausible severe outcomes and the uncertainty in their frequency and magnitude.",
 "dependency-graph":"Trace upstream and downstream dependencies to reveal common failure paths.",
 "calibrated-range":"Use calibrated confidence intervals and update estimates when credible evidence changes.",
 "base-rate":"Start from a relevant reference class, then adjust for the scenario's documented differences.",
 "model-validation":"Compare assumptions, outputs and observed outcomes; record limitations before relying on the model.",
 "sensitivity-map":"Vary uncertain inputs to identify which assumptions materially influence the estimated loss.",
 "adversarial-probe":"Test credible misuse and boundary conditions; record failures and remediation evidence.",
 "loss-correlation":"Model common drivers and correlated losses; don't assume unrelated events are independent.",
 "ground-truth":"Reconcile reported results against trustworthy source records and document discrepancies.",
 "risk-distribution":"Communicate a range of annual loss outcomes and probabilities, not a single precise risk number.",
 "evidence-chain":"Record evidence source, collection time, integrity and transfer history to support a reproducible finding.",
 "board-mandate":"Define who may accept risk, within what limits, and when escalation is required.",
 "vendor-test":"Sample evidence of contracted controls in operation; verify scope, period and exceptions.",
 "authority-limit":"Bound delegated authority and independently verify high-impact decisions.",
 "operating-test":"Sample control execution over the relevant period and evaluate deviations against the objective.",
 "independent-review":"Separate review from control ownership so inconvenient findings can be challenged and escalated.",
 "control-owner":"Name an accountable owner, due date and validation criteria for remediation.",
 "exception-expiry":"Record the rationale, compensating controls, accountable owner and expiration; reassess before renewal.",
 "continuous-test":"Monitor meaningful control outcomes and investigate deviations between formal assessments.",
 "ai-impact":"Assess affected people, plausible harms, oversight, monitoring and exit criteria for the specific use case.",
 "risk-appetite":"Compare residual exposure to approved appetite and escalate decisions outside delegated limits.",
 "public-record":"Link findings to evidence, assigned actions and verified closure so decision-makers can trace accountability.",

 architect:"Design controls around assets, trust boundaries and the threats they address.",
 enforcer:"Enforce preventive controls and respond when unauthorized activity occurs.",
 custodian:"Restoration is a control outcome, not just a recovery-plan document.",
 boundary:"Segmentation reduces lateral movement and limits the blast radius.",
 recovery:"Regular restore tests provide evidence that recovery plans actually work.",
 patch:"Risk-based remediation reduces exposure; emergency changes still need review.",
 seal:"Identity, authorization and separation of duties protect privileged access.",
 quant:"Quantify uncertainty with defensible ranges instead of false precision.",
 inquisitor:"Challenge unsupported assumptions and seek disconfirming evidence.",
 seer:"Map dependencies before evaluating cascading risk.",
 lens:"Calibrated estimation improves the reliability of expert judgment.",
 scenario:"Define the asset, threat and loss event before estimating risk.",
 sensitivity:"Identify assumptions that materially change a risk estimate.",
 challenge:"Question a convenient answer when the evidence doesn't support it.",
 auditor:"Seek sufficient, relevant, reliable evidence independent of the control owner.",
 arbiter:"Define accountability, decision rights and risk acceptance authority.",
 automata:"Continuous monitoring detects control deviations between point-in-time assessments.",
 ledger:"Evidence must be attributable, complete and traceable to a control objective.",
 council:"Evaluate impact, authorization, testing and rollback before changing production.",
 exam:"Test operating effectiveness, not merely the presence of a policy.",
 revoke:"Exceptions require ownership, expiry and reevaluation; they aren't permanent waivers.",
 redundancy:"Independent recovery paths and tested failover reduce single points of failure.",
 contain:"Containment prevents an incident from spreading into shared dependencies.",
 dependency:"Dependency mapping reveals concentrations and vulnerable relationships.",
 stress:"Adversarial testing examines controls under credible failure conditions.",
 proof:"Validated recovery capability is stronger assurance than an untested promise.",
 closing:"A material finding connects reliable evidence to a consequential control weakness.",
 "black-cat":"Residual risk? The cat has made an independent determination.",
 equilibrium:"Governance balances resilience, risk appetite and resource allocation. Strong controls reduce exposure without treating all uncertainty as failure.",
 receipts:"A defensible risk analysis, sufficient independent assurance and traceable operational evidence support a decision together. The card rewards verified controls in the campaign; the damage is fictional."
});
export const THREATS=Object.freeze({
 ...Object.fromEntries(Object.entries(WORLD_ENEMIES).map(([id,e])=>[id,e.lens])),
 unaccountable:"Aggregate residual risk, accountable ownership, independent assurance and enterprise risk appetite",
 mimic:"Unverified attestations and evidence integrity",banshee:"Third-party dependency and concentration risk",automaton:"Technical debt, unsupported systems and lifecycle governance",
 djinn:"Compliance theater and operating effectiveness",wraith:"Exception management and risk acceptance",override:"Management override and separation of duties",
 outage:"Change governance, cascading failures and resilience",singularity:"Systemic exposure, interdependency and aggregate residual risk"
});
// A presentation receipt, derived from the canonical won encounter. No awards or save mutations.
const RESOLUTIONS=Object.freeze({
 ...REGIONAL_RESOLUTIONS,
 unaccountable:"The reign of unowned risk ends. The Council accepts responsibility for the evidence, the models and the controls that protect the realms.",
 mimic:"The false attestations are exposed. The Council can finally distinguish a claim from evidence.",
 banshee:"The broken dependency is no longer hidden. The Council can investigate the chain before accepting the risk.",
 automaton:"The foundry is quiet. The immediate failure is contained, but the lifecycle decisions that caused it are still part of the record.",
 djinn:"The green dashboard cracks. Independent examination has revealed what the report concealed.",
 wraith:"The old waiver loses its hold. Exceptions must have owners, expiry dates and a defensible reason to exist.",
 override:"The mandate has been challenged. Accountability is restored to the Council, rather than concentrated in a single decree.",
 outage:"The cascade is contained. Recovery now depends on validated controls, not another emergency promise.",
 singularity:"The final cascade is stopped. The Council's remaining debt and verified controls determine the character of its victory."
});
export function encounterResult(s){
 const b=s?.combat,e=b&&ENEMIES[b.enemy];
 if(!e||!["reward","victory"].includes(s.phase)||s.cleared.at(-1)!==b.enemy||b.hp!==0)return null;
 return {name:e.name,place:e.place,art:e.art,threat:THREATS[b.enemy],resolution:RESOLUTIONS[b.enemy],
  boss:b.boss,cat:s.last?.type==="cat",round:b.round,cleared:s.cleared.length,award:2};
}
export function campaignResult(s){
 const won=s.phase==="victory";
 if(s.version>=6){const equilibrium=won&&s.twinsPlayed.includes("design")&&s.twinsPlayed.includes("disorder")&&s.debt<=1&&s.verified>=8;
 const grade=!won?"The Unfinished Mandate":equilibrium?"Equilibrium · The Rule of the Twins":s.debt===0&&s.verified>=8?"The Assured Realms":s.debt<=2&&s.sideCleared.length>=4?"The Council of Six Realms":s.debt<=2?"A Resilient Council":s.debt<=5?"A Fragile Peace":"A Victory on Borrowed Time";
 const narrative=!won?"The record survives the Council. Return to the evidence, reassess the controls, and begin again.":equilibrium?"Design remembers what was meant to be. Disorder remembers what became. Neither can exist alone. The Council has not eliminated uncertainty; it has learned to govern within it. The cycle endures.":grade==="The Assured Realms"?"The citizens return to a world whose controls have been tested, whose debt has been addressed, and whose Council publishes the evidence. The mandate continues.":grade==="The Council of Six Realms"?"The Council has earned the trust of communities across the six realms. Their cooperation is its greatest defense against the next crisis.":grade==="A Resilient Council"?"The gates close. Some questions remain, but the Council has restored stability and knows the work ahead.":grade==="A Fragile Peace"?"The immediate threats have fallen. Deferred obligations remain. The Council must address them before the next cascade.":"The gates close, the banners rise, and the unresolved risk waits. The next crisis will collect what the Council deferred.";
 return {won,grade,narrative:s.version>=8&&won?"The Unaccountable falls. "+narrative:narrative,ledger:actsFor(s).map((a,i)=>{const d=s.decisions.find(x=>x.act===i),c=a.choices.find(x=>x.id===d?.id),visits=s.visits.filter(v=>v.act===i).map(v=>WORLD_SITES[i].find(x=>x.id===v.id)).filter(Boolean);return {act:a.name,roman:WORLD_CHAPTERS[i].roman,route:s.routes[i]?ENEMIES[s.routes[i]].name:"Not reached",choice:c?.name||"No decision recorded",result:c?.description||"The Council did not make this decision.",visit:visits.map(v=>v.name).join(" · "),visitEffect:visits.map(v=>v.effect).join(" / "),cleared:s.cleared.includes(a.boss)};})};}
 const grade=!won?"The Unfinished Mandate":s.debt===0&&s.verified>=5?"An Assured Kingdom":s.debt<=2?"A Resilient Council":"A Victory on Borrowed Time";
 const narrative=!won?"The Council's mandate remains unfinished. The record of your choices survives. Reconsider how you balance assurance, recovery and uncertainty.":s.debt===0&&s.verified>=5?"The last seal closes. Beyond the walls, trade resumes, the archives reopen and the Council publishes its record for the citizens. Its strength was not merely the cards it held, but the controls it proved and the decisions it was willing to challenge.":s.debt<=2?"The last seal closes and the people return to the streets. The Council has restored stability, but a few unanswered findings remain in the archive. Its next mandate is to sustain the controls that won this war.":"The last seal closes, and the city celebrates. Yet in the vaults, the waivers and unresolved obligations still wait. You won the Governance War. Whether the victory endures depends on the work that comes next.";
 return {won,grade,narrative,ledger:ACTS.map((a,index)=>{
  const decision=s.decisions.find(d=>d.act===index),choice=decision&&a.choices.find(c=>c.id===decision.id);
  const cleared=s.cleared.includes(a.boss),route=s.routes[index];
  const visit=s.visits?.find(v=>v.act===index),site=visit&&EXPEDITIONS[index].find(v=>v.id===visit.id);return {act:a.name,roman:CHAPTERS[index].roman,route:route?ENEMIES[route].name:"Not reached",choice:choice?.name||"No decision recorded",result:choice?.description||"The Council did not make this decision.",visit:site?.name,visitEffect:site?.effect,cleared};
 })};
}
