const assert=require('node:assert/strict'),G=require(require('node:fs').existsSync(require('node:path').join(__dirname,'dist','engine.js'))?'./dist/engine.js':'./docs/engine.js');
let s=G.create('djinn',()=>0.4);assert.equal(s.hand.length,6);assert.equal(s.mana.length,3);assert(!G.play(s,s.hand[0].uid));assert(G.addMana(s,'b'));assert(!G.addMana(s,'o'));assert(G.tap(s,0));assert(G.tap(s,0));assert.equal(G.available(s).length,0);G.chargeAll(s);let v=s.hand[0];let old=s.enemy.resolve;let result=G.play(s,v.uid);assert(result);assert.equal(s.board[0].used,true);assert.equal(s.mana.filter(m=>m.state==='spent').length,2);assert(!G.activate(s,v.uid));if(v.dmg)assert(s.enemy.resolve<old);
G.enemyAttack(s);assert.equal(s.phase,'enemy');assert(!G.enemyAttack(s));G.nextTurn(s);assert.equal(s.round,2);assert(!s.board[0].used);assert(s.mana.every(m=>m.state==='ready'));assert.equal(s.phase,'player');G.chargeAll(s);assert(G.activate(s,s.board[0].uid));assert(!G.activate(s,s.board[0].uid));let json=JSON.parse(JSON.stringify(s));assert(G.restore(json));
assert.equal(new Set([...G.C,...G.V].map(c=>c.art)).size,29);
let wins={};
for(const villain of G.V){let result={victory:0,collapse:0,timeout:0};for(let seed=1;seed<=100;seed++){
 let x=seed,rng=()=>{x=(x*1664525+1013904223)>>>0;return x/2**32};let s=G.create(villain.id,rng);
 while(!s.outcome){
  let h=Object.keys(G.H).sort((a,b)=>(s.board.filter(c=>c.h===b).length+s.hand.filter(c=>c.h===b).length*.4-s.mana.filter(c=>c.h===b).length)-(s.board.filter(c=>c.h===a).length+s.hand.filter(c=>c.h===a).length*.4-s.mana.filter(c=>c.h===a).length))[0];
  G.addMana(s,h);G.chargeAll(s);let guard=0;
  while(!s.outcome&&guard++<35){
   let score=c=>(c.dmg||0)+(c.guard||0)*.35+(c.heal||0)*(s.exposure>45?.55:.1)+(c.trust||0)*(s.trust<25?.5:.05)+(c.mark||0)*1.3+(c.evidence||0)*.6+(c.draw||0)*.6+(c.pierce?Math.min(s.enemy.armor,5):0)+(c.breakArmor?Math.min(s.enemy.armor,5):0)+(c.h===s.enemy.weak&&c.dmg?1:0);
   let actions=[...s.hand.filter(c=>G.canPlay(s,c)).map(c=>({id:c.uid,type:'play',score:score(c)/c.cost+(c.type!=='Tactic'&&s.round<4?3:0)})),...s.board.filter(c=>G.canActivate(s,c)).map(c=>({id:c.uid,type:'activate',score:score(c)}))].sort((a,b)=>b.score-a.score);
   if(!actions.length)break;let a=actions[0];G[a.type](s,a.id)
  }if(!s.outcome){G.enemyAttack(s);if(!s.outcome)G.nextTurn(s)}
 }result[s.outcome]++;}wins[villain.id]=result;}console.log(wins);
const evidence=G.create("djinn");evidence.guard=3;evidence.evidence=1;const prior=evidence.exposure;const e=G.enemyAttack(evidence);assert.equal(e.damage,7);assert.equal(evidence.exposure,prior+7);assert.equal(evidence.evidence,0);assert.equal(evidence.enemy.armor,0);assert.equal(evidence.reported,60);
const locked=G.create("banshee");locked.round=2;G.enemyAttack(locked);G.nextTurn(locked);assert.equal(locked.mana[0].state,"locked");assert(!G.tap(locked,0));
const veteran=G.create("djinn",()=>.4,"veteran");assert(veteran.enemy.hp>G.V[0].hp);assert.equal(G.currentIntent(veteran).ex,13);
const story=G.create("djinn",()=>.4,"story");assert(story.enemy.hp<G.V[0].hp);assert.equal(G.currentIntent(story).ex,4);assert.equal(story.maxRounds,7);assert.equal(story.enemy.hp,33);assert.equal(story.exposure,12);assert.equal(story.trust,82);assert.equal(story.mana.length,4);assert(story.hand.every(c=>c.dmg));assert(story.hand.some(c=>c.id==="patch"));assert.equal(story.hand.length+story.deck.length,42);story.round=6;G.enemyAttack(story);assert.equal(story.outcome,null);G.nextTurn(story);assert.equal(story.round,7);assert(G.restore(JSON.parse(JSON.stringify(story))));G.enemyAttack(story);assert.equal(story.outcome,"timeout");

// Verify every Story opening is playable and damage previews match actual resolve loss.
for(const villain of G.V)for(let seed=1;seed<=100;seed++){
 let x=seed,rng=()=>{x=(x*1664525+1013904223)>>>0;return x/2**32};const s=G.create(villain.id,rng,"story");
 assert.equal(s.hand.length,6);assert.equal(s.mana.length,4);assert(s.hand.every(c=>c.dmg>0));assert.equal(new Set(s.hand.map(c=>c.h)).size,3);assert(s.hand.some(c=>c.id==="patch"));
 assert(G.addMana(s,villain.weak||"b"));G.chargeAll(s);const attack=s.hand.find(c=>G.canPlay(s,c)&&c.dmg);assert(attack);s.enemy.armor=3;s.marks=1;const expected=G.previewDamage(s,attack);assert.equal(G.play(s,attack.uid).damage,expected);
}
console.log("800 Story openings and damage projections verified.");
