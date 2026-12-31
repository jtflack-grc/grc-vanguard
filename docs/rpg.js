// Version-five content. Static fictional game arithmetic; never a real risk model.
const make=(id,name,house,cost,art,desc,effect,lens,rarity="common")=>Object.freeze({id,name,house,cost,art,desc,effect:Object.freeze(effect),lens,rarity});
export const RPG_CARDS=Object.freeze([
 make("wardmatrix","Ward Matrix","b",1,43,"A boundary with layers.",{guard:6,wardPerRound:2},"Layered preventive controls reduce reliance on any one protective measure."),
 make("intercept","Control Intercept","b",1,44,"Turn an intrusion aside.",{damage:7,guard:6,suppress:3},"Detection and response controls can disrupt an attack before impact."),
 make("hardening","Hardened Baseline","b",2,45,"Secure the foundation.",{damage:14,guard:6,wardPerRound:1},"Harden systems to a configuration standard and validate deviations."),
 make("restoretest","Restore Test","b",1,46,"Prove recovery works.",{heal:12,guard:4},"Test restored data and services against recovery objectives."),
 make("leastpriv","Least Privilege","b",1,47,"Only the necessary key.",{damage:7,counterSpecial:true},"Grant only necessary permissions, review access and revoke excess authority."),
 make("rollback","Emergency Rollback","b",2,48,"Reverse the change.",{heal:7,guard:9,counterSpecial:true,suppress:6},"A prepared, tested rollback limits the harm of a failed production change.","rare"),
 make("supplycache","Recovery Supplies","b",1,49,"Prepare before the crisis.",{heal:8,reserveGuard:5,draw:1},"Reserve recovery resources before incidents so restoration is not improvised."),
 make("defensein","Defense in Depth","b",2,50,"No single point of trust.",{guard:11,wardPerRound:3},"Overlapping preventive, detective and corrective controls reduce single-control failure.","rare"),
 make("compensate","Compensating Control","b",2,51,"Protect the gap.",{damage:9,guardBonus:true,guard:6},"A compensating control addresses the same objective when a primary control is infeasible."),
 make("maintwindow","Maintenance Window","b",1,52,"Repair while the cost is low.",{damage:8,pierce:true,heal:4},"Planned maintenance balances risk reduction with operational disruption."),
 make("failover","Validated Failover","b",2,53,"An independent path remains.",{damage:12,reserveGuard:10,heal:5},"Independent failover capability requires tested recovery paths, not merely duplicated infrastructure.","rare"),
 make("containstrike","Containment Strike","b",2,54,"Close the exposed boundary.",{damage:15,weakpointBonus:true,breakArmor:true},"Containment and targeted remediation reduce the scope of an observed exposure."),
 make("losslens","Loss Event Lens","o",1,55,"Frame the event.",{expose:2,insight:1},"Define the loss event and affected asset before quantifying risk."),
 make("lossanatomy","Loss Anatomy","o",2,56,"Decompose the consequences.",{damage:10,weakpointBonus:true,insight:2},"Separate primary and secondary loss components rather than conflating loss sources."),
 make("calibrated","Calibrated Judgment","o",1,57,"Estimate an honest range.",{insight:3,draw:1},"Calibration improves the reliability of subjective estimates through feedback."),
 make("uncertainty","Uncertainty Bounds","o",1,58,"Accept the range.",{guard:6,insight:2,reserveGuard:4},"Represent uncertainty with defensible ranges instead of a falsely precise point estimate."),
 make("recon","Control Reconnaissance","o",1,59,"See the hidden weakness.",{damage:6,expose:2},"Reconnaissance of control design and operation reveals credible attack paths."),
 make("forecast","Threat Forecast","o",2,60,"Anticipate the next move.",{damage:9,forecast:2,suppress:4},"Use threat intelligence and context to prepare for plausible events rather than predict with certainty.","rare"),
 make("simulation","Scenario Simulation","o",2,61,"Explore possible outcomes.",{damage:13,draw:2,insight:1},"A simulation samples modeled assumptions; validate the inputs and interpret uncertainty.","rare"),
 make("evidencequery","Evidence Query","o",1,62,"Ask the record.",{evidence:1,insight:1,draw:2},"Triangulate independent evidence before relying on an estimate."),
 make("sensitivitymap","Sensitivity Map","o",2,63,"Find the decisive assumption.",{damage:11,expose:2,armorBonus:true},"Sensitivity analysis identifies which uncertain inputs materially affect the output."),
 make("priority","Risk Prioritization","o",1,64,"Focus effort where it matters.",{damage:8,pierce:true,weakpointBonus:true},"Prioritize remediation using exposure, likelihood and consequence, not raw finding counts."),
 make("correlation","Correlated Exposure","o",2,65,"Trace shared failure paths.",{damage:13,expose:3},"Correlated losses and shared dependencies can amplify aggregate exposure.","rare"),
 make("vendorgraph","Dependency Mapping","o",1,66,"Trace the hidden connections.",{expose:2,draw:1,counterSpecial:true},"Map upstream suppliers and concentrations to identify plausible cascading failures."),
 make("attestation","Substantiated Attestation","t",1,67,"Evidence before assertion.",{evidence:3,guard:4},"An attestation is meaningful only if reliable evidence supports the claim."),
 make("sampletest","Control Sample","t",1,68,"Test the population.",{damage:7,evidence:2},"Select and evaluate samples with attention to population, scope and sampling risk."),
 make("adjudicate","Independent Verdict","t",2,69,"Findings have consequences.",{damage:15,evidenceSpend:true,pierce:true},"A finding must rest on sufficient appropriate evidence and a clear criterion.","rare"),
 make("fraudtest","Evidence Integrity","t",1,70,"Expose the forged proof.",{damage:8,breakArmor:true,evidence:1},"Check provenance, completeness and integrity before relying on evidence."),
 make("indtest","Independent Challenge","t",2,71,"The owner's word is insufficient.",{damage:11,counterSpecial:true,evidence:2},"Independent challenge reduces conflict of interest but does not guarantee correctness."),
 make("expiry","Exception Expiry","t",1,72,"This waiver is over.",{damage:8,pierce:true,counterSpecial:true},"Time-bound exceptions should expire or be reassessed by accountable risk owners."),
 make("sod","Separation of Duties","t",2,73,"No unilateral authority.",{guard:10,counterSpecial:true,suppress:7},"Split incompatible duties so no single actor can authorize and conceal an improper action.","rare"),
 make("continuous","Continuous Monitoring","t",2,74,"Collect evidence as controls operate.",{evidence:2,monitoring:2,guard:4},"Continuous control monitoring identifies changes between periodic tests.","rare"),
 make("riskcouncil","Risk Council","t",1,75,"Agree on accountability.",{guard:5,evidence:2,heal:4},"A risk committee clarifies delegated authority and accountability for treatment decisions."),
 make("overrule","Overrule the Mandate","t",2,76,"The exception does not stand.",{damage:13,breakArmor:true,counterSpecial:true},"Management override of controls requires oversight, challenge and an accountable record."),
 make("chaincustody","Chain of Custody","t",1,77,"Preserve the trace.",{evidence:2,guard:5,draw:1},"Maintain evidence attribution and custody to support trustworthy evaluation."),
 make("sustain","Sustain the Finding","t",2,78,"Let the record endure.",{damage:12,evidenceSpend:true,monitoring:1},"Track remediation to verified closure; a finding is not resolved by a promise.","rare")
]);
// Advanced talents reinforce specific controls rather than add blanket attack power.
const t=(id,name,level,desc,branch="",requires="",bonus=null)=>Object.freeze({id,name,level,desc,branch,requires,...(bonus?{bonus:Object.freeze(bonus)}:{})});
const advanced={
 sentinel:[
 ["Control Layering","guard","reserveGuard",2,"Guard cards reserve 2 guard for the next round."],
 ["Defense Validation","guardBonus","guard",3,"Guard-based attacks also gain 3 guard."],
 ["Resilience Testing","wardPerRound","reserveGuard",4,"Recurring wards reserve 4 additional guard."],
 ["Containment Discipline","breakArmor","guard",4,"Armor-breaking controls grant 4 guard."]],
 engineer:[
 ["Recovery Assurance","heal","guard",3,"Healing cards also grant 3 guard."],
 ["Verified Remediation","pierce","guard",3,"Piercing controls grant 3 guard."],
 ["Continuity Validation","reserveGuard","heal",4,"Reserve-guard cards restore 4 stability."],
 ["Root Cause Closure","breakArmor","expose",1,"Armor-breaking controls expose another weakpoint."]],
 quant:[
 ["Assumption Review","insight","guard",3,"Insight cards also grant 3 guard."],
 ["Decision Sensitivity","expose","insight",1,"Exposure cards also grant 1 insight."],
 ["Model Assurance","forecast","evidence",1,"Forecast cards yield 1 evidence."],
 ["Loss Attribution","weakpointBonus","guard",4,"Weakpoint attacks also grant 4 guard."]],
 investigator:[
 ["Dependency Evidence","expose","evidence",1,"Exposure cards yield 1 evidence."],
 ["Response Readiness","suppress","guard",3,"Suppression cards grant 3 guard."],
 ["Cascade Containment","weakpointBonus","guard",4,"Weakpoint attacks grant 4 guard."],
 ["Threat Corroboration","forecast","evidence",2,"Forecast cards yield 2 evidence."]],
 examiner:[
 ["Evidence Corroboration","evidence","guard",2,"Evidence cards grant 2 guard."],
 ["Remediation Review","evidenceSpend","guard",3,"Evidence-spending attacks grant 3 guard."],
 ["Assurance Follow-up","monitoring","evidence",1,"Monitoring cards yield 1 evidence."],
 ["Finding Validation","pierce","evidence",1,"Piercing controls yield 1 evidence."]],
 arbiter:[
 ["Delegated Authority","counterSpecial","reserveGuard",3,"Special-counter cards reserve 3 guard."],
 ["Independent Challenge","counterSpecial","insight",1,"Special-counter cards yield 1 insight."],
 ["Accountability Record","evidence","guard",3,"Evidence cards grant 3 guard."],
 ["Escalation Protocol","suppress","evidence",1,"Suppression cards yield 1 evidence."]]
};
const a=(id,hero,name,title,trait,skill,deck,reserve,talents)=>{
 const nodes=[...talents];advanced[id].forEach(([name,flag,stat,delta,desc],i)=>{
 const tier=i<2?8:12,requires=nodes[i+2].id;
 nodes.push(t(id+"-advanced-"+i,name,tier,desc,tier===8?"third":"fourth",requires,{flag,stat,delta}));
 });
 return Object.freeze({id,hero,name,title,trait,skill,deck:Object.freeze(deck),reserve:Object.freeze(reserve),talents:Object.freeze(nodes)});
};
export const ARCHETYPES=Object.freeze({
 sentinel:a("sentinel","b","The Sentinel","Control defense","Start with +6 guard and an enduring ward (+2 guard each new round).","Shield of the Boundary",
 ["boundary","seal","patch","recovery","challenge","ledger","exam","council","wardmatrix","intercept","hardening","defensein","compensate","leastpriv"],["restoretest","rollback","supplycache","failover","maintwindow","containstrike"],
 [t("sentinel-depth","Layered Ward",2,"+3 guard on every new round.","first"),t("sentinel-reflect","Countermeasure",2,"Guard-based attacks gain +5 damage.","first"),t("sentinel-reserve","Resilient Boundary",4,"Start each encounter with +8 guard.","second","sentinel-depth"),t("sentinel-strike","Active Defense",4,"Bastion resonance deals 5 piercing damage.","second","sentinel-reflect")]),
 engineer:a("engineer","b","The Engineer","Recovery & remediation","Start with +5 guard; healing cards restore 3 extra stability.","Restoration Protocol",
 ["patch","seal","recovery","custodian","boundary","challenge","ledger","exam","hardening","restoretest","rollback","maintwindow","failover","containstrike"],["wardmatrix","intercept","leastpriv","supplycache","defensein","compensate"],
 [t("engineer-repair","Proven Repair",2,"Healing cards restore another +4 stability.","first"),t("engineer-fix","Targeted Remediation",2,"Piercing attacks gain +3 damage.","first"),t("engineer-redundant","Independent Recovery",4,"Recover 12 stability after each won encounter.","second","engineer-repair"),t("engineer-zero","Reduced Exposure",4,"Start each encounter with 2 weakpoints.","second","engineer-fix")]),
 quant:a("quant","o","The Quant","Risk quantification","Start with +2 insight; targeting weakpoints deals +2 extra damage.","Loss Event Analysis",
 ["challenge","scenario","lens","sensitivity","patch","seal","ledger","exam","losslens","lossanatomy","calibrated","uncertainty","simulation","sensitivitymap"],["recon","forecast","evidencequery","priority","correlation","vendorgraph"],
 [t("quant-calibration","Calibrated Estimate",2,"Insight cards gain +1 insight.","first"),t("quant-driver","Loss Driver",2,"Weakpoints add +2 damage.","first"),t("quant-model","Model Validation",4,"Gain +1 insight on each new round.","second","quant-calibration"),t("quant-tail","Tail Risk",4,"Attacks with weakpoint bonuses gain +5 damage.","second","quant-driver")]),
 investigator:a("investigator","o","The Investigator","Dependencies & threat analysis","Start with 2 weakpoints and +1 insight.","Expose the Threat",
 ["challenge","scenario","lens","seer","patch","recovery","ledger","exam","recon","forecast","evidencequery","priority","correlation","vendorgraph"],["losslens","lossanatomy","calibrated","uncertainty","simulation","sensitivitymap"],
 [t("investigator-path","Dependency Map",2,"Exposure cards add one extra weakpoint.","first"),t("investigator-watch","Watchful Eye",2,"Suppression cards reduce damage by another 3.","first"),t("investigator-chain","Cascade Analysis",4,"Start each encounter with +2 further weakpoints.","second","investigator-path"),t("investigator-forecast","Early Warning",4,"Gain +2 insight on every new round.","second","investigator-watch")]),
 examiner:a("examiner","t","The Examiner","Independent assurance","Start with +2 evidence; evidence-spending strikes gain +3 damage.","Material Examination",
 ["auditor","exam","ledger","council","revoke","patch","recovery","challenge","attestation","sampletest","adjudicate","fraudtest","chaincustody","sustain"],["indtest","expiry","sod","continuous","riskcouncil","overrule"],
 [t("examiner-proof","Sufficient Evidence",2,"Evidence cards gain +1 evidence.","first"),t("examiner-finding","Materiality",2,"Evidence-spending strikes gain +4 damage.","first"),t("examiner-track","Continuous Assurance",4,"Gain +1 evidence every new round.","second","examiner-proof"),t("examiner-close","Verified Closure",4,"Piercing attacks gain +4 damage.","second","examiner-finding")]),
 arbiter:a("arbiter","t","The Arbiter","Governance & oversight","Start with +1 evidence and +5 guard; counter-special cards add 3 guard.","Objection Sustained",
 ["arbiter","exam","ledger","council","revoke","patch","recovery","challenge","indtest","expiry","sod","continuous","riskcouncil","overrule"],["attestation","sampletest","adjudicate","fraudtest","chaincustody","sustain"],
 [t("arbiter-duty","Accountable Authority",2,"Gain +4 guard from counter-special cards.","first"),t("arbiter-oversight","Independent Oversight",2,"Counter-special cards gain +1 evidence.","first"),t("arbiter-control","Validated Authorization",4,"Gain +2 guard on every new round.","second","arbiter-duty"),t("arbiter-appeal","Right of Challenge",4,"Begin every encounter with the first special attack countered.","second","arbiter-oversight")])
});
export const DEFAULT_ARCHETYPE=Object.freeze({b:"sentinel",o:"quant",t:"examiner"});
export const RELICS=Object.freeze({
 "ward-stone":{name:"Ward Stone",art:43,description:"+5 guard at the beginning of every battle.",lore:"Defense in depth"},
 "tested-backup":{name:"Tested Backup",art:46,description:"Restore 8 stability after every victory.",lore:"Recovery assurance"},
 "change-seal":{name:"Change Seal",art:48,description:"Counter the first enemy special attack each battle.",lore:"Change authorization"},
 "calibration-crystal":{name:"Calibration Crystal",art:55,description:"+2 insight at the beginning of every battle.",lore:"Calibrated estimation"},
 "dependency-compass":{name:"Dependency Compass",art:66,description:"Start each battle with 2 exposed weakpoints.",lore:"Dependency analysis"},
 "assurance-ledger":{name:"Assurance Ledger",art:74,description:"Gain 1 evidence at the start of each round after the first.",lore:"Continuous assurance"},
 "custody-seal":{name:"Custody Seal",art:77,description:"+2 evidence at the beginning of every battle.",lore:"Evidence provenance"},
 "reserve-sigil":{name:"Reserve Sigil",art:49,description:"Gain 3 guard at the start of each round after the first.",lore:"Resilience reserves"},
 "control-lantern":{name:"Control Lantern",art:70,description:"Reduce the enemy's starting armor by 3.",lore:"Control testing"}
});
// One optional expedition site per act. No arbitrary text enters state.
export const EXPEDITIONS=Object.freeze([
 [{id:"archive-proof",name:"Inspect the Archive",type:"Investigation",art:62,description:"Verify the archive's claims against source records.",effect:"−5 stability · +1 verified · +40 XP",heal:-5,verified:1,xp:40},
  {id:"foundry-deal",name:"Negotiate a Waiver",type:"Council hearing",art:75,description:"A supplier offers resources if you accept a temporary exception.",effect:"+2 renown · +1 debt · +30 XP",renown:2,debt:1,xp:30},
  {id:"field-sanctuary",name:"Repair the Outpost",type:"Sanctuary",art:46,description:"Test the recovery path before continuing.",effect:"+20 stability · +25 XP",heal:20,xp:25}],
 [{id:"citadel-test",name:"Challenge the Dashboard",type:"Independent review",art:68,description:"Reconcile the reported control status with an independent sample.",effect:"−6 stability · +1 verified · −1 debt · +40 XP",heal:-6,verified:1,debt:-1,xp:40},
  {id:"citadel-contract",name:"Broker an Emergency Contract",type:"Council hearing",art:75,description:"Accept a short-term dependency to obtain resources.",effect:"+3 renown · +1 debt · +30 XP",renown:3,debt:1,xp:30},
  {id:"citadel-recovery",name:"Test the Citadel's Recovery",type:"Sanctuary",art:53,description:"Demonstrate recovery before relying on it.",effect:"+24 stability · +25 XP",heal:24,xp:25}],
 [{id:"crimson-review",name:"Map the Cascade",type:"Investigation",art:66,description:"Trace shared suppliers and dependent controls before entering the gate.",effect:"−6 stability · +1 verified · −1 debt · +40 XP",heal:-6,verified:1,debt:-1,xp:40},
  {id:"crimson-reserves",name:"Divert Emergency Funds",type:"Council hearing",art:67,description:"Accept a temporary risk to secure desperately needed resources.",effect:"+3 renown · +1 debt · +30 XP",renown:3,debt:1,xp:30},
  {id:"crimson-shelter",name:"Restore the Sanctuary",type:"Sanctuary",art:49,description:"Recover from the cascade before the final confrontation.",effect:"+30 stability · +25 XP",heal:30,xp:25}]
]);
export const XP_STEP=90;
export function level(s){return s.version>=5?Math.min(s.version>=6?15:9,1+Math.floor(s.xp/XP_STEP)):1+Math.floor(s.cleared.length/2);}
export function talentPoints(s){return s.version>=5?Math.max(0,(s.version>=16?[2,4,8,12].filter(n=>level(s)>=n).length:Math.min(2,Math.floor(level(s)/2)))-(s.talents?.length||0)):0;}
export function isTalent(s,id){return s.talents?.includes(id)===true;}
export function canLearn(s,id){if(s.version<5||s.phase!=="camp"||!talentPoints(s))return false;const list=ARCHETYPES[s.archetype]?.talents||[],n=list.find(x=>x.id===id);return !!n&&(s.version>=16||n.level<=4)&&level(s)>=n.level&&!s.talents.includes(id)&&(!n.requires||s.talents.includes(n.requires))&&!list.some(x=>x.branch===n.branch&&s.talents.includes(x.id));}
export function canVisit(s,id){return s.version>=5&&s.phase==="camp"&&!s.visits.some(v=>v.act===s.act)&&EXPEDITIONS[s.act].some(v=>v.id===id);}
