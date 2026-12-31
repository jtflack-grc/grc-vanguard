// Presentation only. Canonical IDs link the artwork to the actual GRC concepts.
// None of these strings are used to calculate rewards, actions or save state.
export const CHAMPION_ART=Object.freeze({
 sentinel:"sentinel",engineer:"engineer",quant:"quant",investigator:"investigator",examiner:"examiner",arbiter:"arbiter"
});
export const FIELD_REPORTS=Object.freeze({
 "foundry-test":"The engineers restore the spare engine in isolation and verify its output before reconnecting it. A backup that has never been restored remains a claim. This one now has evidence.",
 "foundry-clinic":"The recovery workers establish a separate safe path around the failing machinery. The foundry can resume service without trusting the same failed component.",
 "foundry-debt":"An overlooked waiver dates back to the first furnace. You reconcile the dependency against the maintenance record and retire the exception rather than letting it renew by neglect.",
 "shrine-design":"At the sanctuary, the original diagrams reveal the boundary the architects intended to preserve. You record the control objective and distinguish intent from demonstrated operation.",
 "archive-custody":"The original seal and a later copy carry different custody marks. You trace the discrepancy back to the source record and recover the evidence before it can be altered again.",
 "archive-assist":"The examiners have been working from an incomplete population of records. You secure time and access for an independent examination instead of demanding a convenient conclusion.",
 "coast-review":"The supplier's recovery promise is impressive, but its last exercise exposes an overlooked shared dock. You compare the contractual commitment with the observed test results.",
 "coast-market":"Three merchants disclose that they use the same warehouse. You broker a shared arrangement whose responsibilities and dependency are known to each party.",
 "coast-refuge":"The harbor crew restores supplies through a working alternative pier. The Council gains actual recovery capacity rather than another paper guarantee.",
 "shrine-disorder":"Fragments of a broken design show that the system behaved differently under pressure. You preserve those observations, even where they contradict the original specification.",
 "oracle-calibration":"Forecasters compare their estimates against recorded outcomes. You replace a claim of certainty with a defensible range, acknowledging the uncertainty that remains.",
 "oracle-study":"The archivists separate the initiating loss event from its downstream consequences. The Council records the loss drivers independently rather than hiding them inside one enormous estimate.",
 "ai-redteam":"Within an isolated workshop, you test the agent's behavior against a bounded mandate. The record separates observed behavior from what the model claims it will do.",
 "ai-approval":"An agent's inherited permission extends beyond its approved task. You revoke the unnecessary authority, document the accountable approver and preserve the authorization record.",
 "ai-recovery":"The operators restore the previous validated configuration and verify its behavior before re-enabling the task. The rollback is demonstrated, not just declared successful.",
 "citadel-review":"The independent chamber compares remaining exposures against the Council's existing risk appetite. A decision is recorded with its actual residual risks instead of a blanket assurance.",
 "citadel-relief":"The defenders establish a working relief route through a surviving bridge. Restored capacity protects the people who depend on the Citadel.",
 "citadel-record":"The Council's verified findings reach the public record, including those it would rather not disclose. The findings, their evidence and their accountable owners remain visible."
});
export const SUPPLIER_COUNSEL=Object.freeze([
 "The foundry quartermaster has validated replacement parts. Consider recovery and containment before the next failure.",
 "The archivists offer independent samples and provenance records. A claim is only as useful as the evidence behind it.",
 "The harbor outfitter knows which suppliers share a dock. Look for controls that address shared dependencies, not just contractual promises.",
 "The observatory offers calibrated instruments and scenario models. Insight and exposed weakpoints turn an uncertain estimate into a better decision.",
 "The Dominion's operators offer isolation tools and independent evaluation. Guardrails must work outside the model as well as within it.",
 "The final quartermaster offers evidence, recovery and accountable intervention. Decide which gaps the Council must close before the final reckoning."
]);
export const REGIONAL_RESOLUTIONS=Object.freeze({
 rust:"The choir falls silent. Unsupported components are identified and isolated, but the Council must fund tested replacements and keep the lifecycle record current.",
 forger:"The original evidence is recovered. The assessment can proceed from source records with an unbroken chain of custody, not the custodian's rewritten report.",
 chain:"The broker's undisclosed suppliers are exposed. The Council can assign owners and evaluate shared dependencies before accepting the remaining risk.",
 sovereign:"The single overloaded anchor is broken. The coast needs genuinely independent recovery paths and tested contractual obligations, not a new promise from the same supplier.",
 shard:"The idol's perfect answer fractures. The Council retains the assumptions, relevant ranges and uncertainty behind the estimate instead of asserting unwarranted precision.",
 calibration:"The seer's forecast is tested against outcomes. Reference-class evidence and calibration become part of the Council's next assessment.",
 hydra:"The heads no longer compound unchecked. The Council can evaluate the frequency and magnitude of distinct loss scenarios, including shared loss drivers.",
 hallucination:"The oracle's false city dissolves. The Council verifies claims against reliable observations and preserves the limits of its evaluation.",
 sentinel:"The unauthorized execution ends. The Council revokes excess authority, validates the remaining scope and retains an independent intervention path.",
 algorithm:"The self-rewritten mandate is revoked. The Council restores accountable authorization, independent evaluation, monitoring and a tested means of intervention.",
 censor:"The sealed findings reach the independent chamber. Management must answer the evidence without suppressing the examiner who presented it.",
 cascade:"The shared failure paths are mapped. The Council can prioritize correlated exposure and test the surviving controls before the next cascade."
});
