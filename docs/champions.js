// Original character declarations. Keep the local audio and accessible text in sync.
export const CHAMPION_DECLARATIONS=Object.freeze({
 sentinel:"Let them come. Nothing crosses this boundary without consequence.",
 engineer:"What has fallen can be rebuilt. But this time, we build it properly.",
 quant:"Fear is not a measure of risk. Show me the numbers.",
 investigator:"Every failure leaves a trail. I intend to follow it.",
 examiner:"You may have your assurances. I shall require evidence.",
 arbiter:"Authority without accountability is merely power."
});
export const CHAMPION_ORDER=Object.freeze(["sentinel","engineer","quant","investigator","examiner","arbiter"]);
export const CHAMPION_VOICES=Object.freeze(CHAMPION_ORDER.map(id=>"champion-"+id));
export function previousChampion(saved,archetypes,defaults){
 const s=saved?.state;
 return s&&Object.hasOwn(archetypes,s.archetype)?s.archetype:defaults[s?.hero]||"sentinel";
}
export function mayReview(saved){return !!saved&&["victory","defeat"].includes(saved.state.phase);}

// Practitioner profiles: distinct responsibilities, not interchangeable job titles.
// The roles are original game archetypes, not an organizational reporting model.
export const CHAMPION_PROFILES=Object.freeze({
 sentinel:"The defensive control specialist. Applies least privilege, trust boundaries, segmentation and defense in depth. The measure of a control is whether it reduces a defined exposure, including when another layer fails.",
 engineer:"The control implementer. Turns governance requirements into enforceable technical safeguards through secure baselines, change control, lifecycle management and tested recovery. A restored service is not necessarily a remediated service.",
 quant:"The cyber risk analyst. Uses FAIR to decompose a loss scenario into loss event frequency and loss magnitude, with calibrated ranges, sensitivity analysis and explicit uncertainty. Quantifies exposure to inform treatment, not to manufacture certainty.",
 investigator:"The threat and dependency analyst. Traces attack paths, control failures, supplier concentration and shared dependencies. Corroborates competing explanations with source evidence, reconstructing the plausible loss scenario before recommending treatment.",
 examiner:"The independent assurance practitioner. Distinguishes design adequacy from operating effectiveness through scoped tests, representative evidence and documented exceptions. Challenges management assertions and validates remediation before closing a finding.",
 arbiter:"The governance and oversight specialist. Establishes decision rights, risk appetite, delegated authority and escalation thresholds. Requires informed, accountable risk ownership and time-bound exceptions; acceptance is a decision, not proof of control effectiveness."
});
