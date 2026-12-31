// Original applied GRC scenarios. No combat or economy effects.
// Each prompt is self-contained. Choice IDs are stable across saved replays.
const make=(id,speaker,title,prompt,choices,correct,explanation)=>Object.freeze({
 id,speaker,title,prompt,choices:Object.freeze(choices.map(([id,text,hint])=>Object.freeze({id,text,hint}))),correct,explanation
});
export const TRIALS=Object.freeze([
 make("temporary-treatment","design","Accountable treatment",
 "Your billing platform is no longer supported. Isolation is verified, recovery is tested, and migration is three weeks away. Essential processing must continue tonight. What would complete an accountable temporary risk treatment?",
 [["exception","Approve a time-bound exception with an owner, monitoring and expiry.",""],["closure","Treat verified isolation as permanent risk closure.","Isolation reduces exposure; it does not remove the unsupported platform."],["date","Record the migration date and leave the current risk unassigned.","A date is useful, but who accepts the remaining exposure and monitors it?"]],"exception","A compensating control reduces exposure. Authorized residual risk acceptance still needs an accountable owner, review and expiry."),
 make("population","disorder","Evidence and assurance",
 "Lovely dashboard. Says every access review is done. But HR lists twenty departures, and the review only covers eighteen. Before you trust that result, what would you check?",
 [["signoff","Obtain another manager's sign-off on the dashboard.","More approval does not explain the missing accounts."],["reconcile","Reconcile the full population and test whether access was actually revoked.",""],["hash","Hash the evidence export to confirm its integrity.","An intact file can still contain an incomplete population."]],"reconcile","Evidence integrity is not evidence completeness. Reconcile the population and test the effective access of the omitted accounts."),
 make("recovery-objectives","design","Recoverability",
 "A service must recover within four hours, with no more than thirty minutes of data lost. The exercise restored service in three hours, using a copy two hours old. Which objective has been met?",
 [["both","Both objectives were met.","Three hours is within the recovery time target, but the copy is older than thirty minutes."],["rpo","Only the recovery point objective (RPO).","RPO measures acceptable data loss, not the time taken to restore service."],["rto","Only the recovery time objective (RTO).",""]],"rto","RTO concerns restoration time; RPO concerns recoverable data age. The exercise met RTO, missed RPO, and needs remediation and retesting."),
 make("frequency-magnitude","disorder","Quantifying exposure",
 "Ten threat events a year. A twenty percent chance of loss each time, with an average loss of fifty thousand dollars. A control halves only that chance. What changes directly?",
 [["frequency","The expected frequency of loss events.",""],["magnitude","The average magnitude of each loss.","The control changes the chance a threat event produces loss, not the loss amount."],["both","Both frequency and magnitude of loss events.","The scenario holds loss per event constant. Separate the two inputs."]],"frequency","Under these simplified assumptions, expected loss events fall from two to one per year; average loss remains $50,000. This is not a complete FAIR analysis."),
 make("agent-authority","design","Bounded authority",
 "An agent is approved to summarise tickets. It has just been given a tool that can write to production. Before that expanded capability is used, what must be established?",
 [["benchmark","A strong performance benchmark for its existing ticket task.","Task performance does not establish permission to make production changes."],["approval","Explicit approval of the new scope and tested, externally enforced authorization.",""],["instruction","An instruction telling the agent not to misuse the production tool.","A prompt is not an externally enforced permission boundary."]],"approval","Capability is not authorization. Review the new scope and test enforceable permissions before the agent can act."),
 make("shared-exposure","disorder","Aggregate exposure",
 "Three risks have been accepted separately. Funny thing, though. They all rely on the same recovery service. Before you accept the combined exposure, what do you need to examine?",
 [["average","The average of the three ordinal ratings.","Ordinal ratings do not capture the impact of a shared failure."],["largest","Only the largest individual risk rating.","One individual rating can omit consequences that occur together."],["scenario","The shared failure scenario and its combined impact.",""]],"scenario","Common dependencies can make losses occur together. Assess the shared scenario and its combined consequences against risk appetite.")
]);
export function currentTrial(s){return s?.version>=13&&s.phase==="actEnd"?TRIALS[s.act]??null:null;}
export function trialPassed(s){const t=currentTrial(s);return !!t&&s.trials?.includes(t.id);}
export function trialAnswer(s,id,answer){const t=currentTrial(s);return !!t&&!trialPassed(s)&&id===t.id&&answer===t.correct;}
export function trialAction(s){const t=currentTrial(s);return t&&!trialPassed(s)?{type:"realmAnswer",id:t.id,answer:t.correct}:null;}
