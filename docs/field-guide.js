// Static explanations; preferences are UI only and never enter campaign saves.
export const HELP=Object.freeze({
 stability:["Stability","Your remaining health across the expedition. Incoming damage not absorbed by Guard reduces it; at zero you lose. Recovery cards, rewards and rest restore it. Think operational resilience, not a real risk score."],
 guard:["Guard","Absorbs incoming damage before Stability is lost. Ordinary Guard expires after the enemy turn; reserve Guard and recurring wards protect subsequent rounds."],
 insight:["Insight","Each point adds two damage to your next ordinary damaging card; that attack consumes your Insight. Use analysis before committing to treatment."],
 evidence:["Evidence","Spend one automatically to counter many enemy special effects, or spend up to three on evidence-spending attacks. Evidence can prevent the special effect without preventing its damage."],
 renown:["Renown","Spendable expedition resources, not experience. Earn two per victory and spend two on a purchase, upgrade or rest in camp. Invest where your deck or recovery needs it."],
 mana:["Mana","Attune dormant sources before tapping them. Story starts with half the pool; Standard and Veteran start with one. Each subsequent round allows one new source. Previously attuned sources recharge. A card needs at least one matching House."],
 verified:["Verified controls","Evidence-backed control decisions reduce boss defenses and pressure. Verification represents demonstrated effectiveness, not merely a policy on paper."],
 debt:["Deferred debt","Risk you have postponed or accepted for short-term relief. Outstanding debt increases boss pressure. Find opportunities to remediate it."],
 relics:["Relics","Permanent passive benefits for this expedition. Choose one instead of another victory reward; it equips immediately. Up to three can be held. Inspect them in Champion progression."],
 xp:["Experience (XP)","Earn XP from victories and regional site visits. Each 90 XP increases your level, up to 15 in the six-realm campaign. Talent points unlock at specific levels; higher levels also improve certain starting resources or your ability."],
 talents:["Talent points","Spend points in camp. Choose one professional specialization path at level 2 and follow its matching continuation. New expeditions grant points at 2, 4, 8 and 12. Choices last for the expedition."]
});
export function guideActive(s,mode="auto"){
 return !!s&&(mode==="always"||(mode==="auto"&&s.act===0&&s.stage!=="finale"&&!["actEnd","victory","defeat"].includes(s.phase)&&(!s.combat?.boss||s.phase==="battle")));
}
// Keep the guide throughout the first boss battle, but not its reward.
export function showGuide(s,mode="auto"){
 return guideActive(s,mode);
}
export function talentMilestones(s){return s.version>=16?[2,4,8,12]:[2,4];}
