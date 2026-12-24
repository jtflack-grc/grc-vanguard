'use strict';
// Independently repeatable, dependency-free release gate. Not a substitute for
// a live external pentest; checks the actual static artifact and state model.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const BASE=fs.existsSync(path.join(__dirname,'dist','engine.js'))?'dist':'docs';
const G=require('./'+BASE+'/engine.js');
const clone=x=>JSON.parse(JSON.stringify(x));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
let rejected=0,canonicalized=0,simulations=0,turns=0,actions=0,restores=0,checks=0;
const verify=(ok,msg)=>{assert(ok,msg);checks++};
const isInt=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const allowed=['story','standard','veteran'];
function invariant(s){
 verify(allowed.includes(s.mode),'mode');
 verify(isInt(s.round,1,s.maxRounds),'round');
 for(const k of ['exposure','trust','reported'])verify(isInt(s[k],0,100),k);
 verify(isInt(s.guard,0,30)&&isInt(s.evidence,0,4)&&isInt(s.marks,0,3),'buff bounds');
 verify(isInt(s.enemy.resolve,0,s.enemy.hp)&&isInt(s.enemy.armor,0,20),'enemy bounds');
 verify(s.board.length<=4&&s.hand.length<=9&&s.log.length<=70,'bounded arrays');
 verify(s.mana.length<=(s.mode==='story'?4:3)+s.round&&s.mana.every(m=>own(G.H,m.h)&&['ready','charged','spent','locked'].includes(m.state)),'mana bounds');
 const all=[...s.deck,...s.hand,...s.board,...s.discard];
 const cats=all.filter(c=>c.id===G.CAT.id);verify(cats.length<=1&&!s.board.some(c=>c.id===G.CAT.id),'secret uniqueness');verify(all.length===42+cats.length,'card conservation');for(const card of G.C)verify(all.filter(c=>c.id===card.id).length===2,'copy conservation');
 const live=[...s.hand,...s.board,...s.discard];
 verify(new Set(live.map(c=>c.uid)).size===live.length&&live.every(c=>isInt(c.uid,1,Number.MAX_SAFE_INTEGER)),'unique card ids');
 if(s.outcome==='victory')verify(s.enemy.resolve===0,'victory condition');
 if(s.outcome==='collapse')verify(s.trust===0||s.exposure===100,'collapse condition');
 if(s.outcome==='timeout')verify(s.round===s.maxRounds,'timeout condition');
}
const fresh=()=>G.create('djinn',()=>.41,'story');
function corrupt(mutator,label){const s=clone(fresh());mutator(s);assert.equal(G.restore(s),null,label);rejected++}
for(const v of [null,undefined,0,true,'x',[],{},JSON.parse('{"version":2,"__proto__":{"phase":"player"}}')]){assert.equal(G.restore(v),null);rejected++}
const bad='<img src=x onerror="document.body.dataset.securityProbe=1">';
const attrs='" onmouseover="document.body.dataset.securityProbe=1" x="';
const mutations=[
 ['version',s=>s.version=999],['invalid mode',s=>s.mode=bad],['mode prototype',s=>s.mode='__proto__'],['phase',s=>s.phase='enemy'],
 ['round string',s=>s.round=bad],['round NaN',s=>s.round=NaN],['round overflow',s=>s.round=1e8],['wrong maxRounds',s=>s.maxRounds=600],
 ['exposure markup',s=>s.exposure=bad],['negative exposure',s=>s.exposure=-1],['trust overflow',s=>s.trust=101],['non-finite',s=>s.reported=Infinity],
 ['guard overflow',s=>s.guard=31],['evidence overflow',s=>s.evidence=5],['insight overflow',s=>s.marks=4],['invalid enemy',s=>s.enemy.id=bad],
 ['resolve markup',s=>s.enemy.resolve=attrs],['resolve too high',s=>s.enemy.resolve=s.enemy.hp+1],['armor overflow',s=>s.enemy.armor=21],
 ['unknown outcome',s=>s.outcome=bad],['false victory',s=>s.outcome='victory'],['false collapse',s=>s.outcome='collapse'],['false timeout',s=>s.outcome='timeout'],
 ['zero resolve in live save',s=>s.enemy.resolve=0],['dead in live save',s=>s.trust=0],
 ['invalid added',s=>s.added='true'],['huge mana',s=>s.mana=Array.from({length:500},()=>({h:'b',state:'ready'}))],
 ['mana class injection',s=>s.mana[0].state=attrs],['house inherited property',s=>s.mana[0].h='__proto__'],['wrong house',s=>s.mana[0].h=attrs],
 ['missing mana',s=>s.mana=[]],['invalid lock',s=>s.mana[1].state='locked'],['mana null',s=>s.mana[0]=null],
 ['unknown card',s=>s.hand[0].id=attrs],['uid injection',s=>s.hand[0].uid=attrs],['uid overflow',s=>s.hand[0].uid=Number.MAX_SAFE_INTEGER+1],
 ['duplicate uid',s=>s.hand[1].uid=s.hand[0].uid],['hand too large',s=>s.hand=Array(10).fill(s.hand[0])],
 ['invalid deck value',s=>s.deck[0]=null],['duplicate copies',s=>s.deck[0]=s.deck[1]=s.deck[2]=s.deck[3]],
 ['missing card',s=>s.deck.pop()],['missing discard',s=>delete s.discard],['log not array',s=>s.log={}],['oversized log',s=>s.log=Array(71).fill('x')],
 ['oversized log line',s=>s.log=['x'.repeat(501)]],['object log',s=>s.log=[{toString:bad}]]
];
for(const [label,apply] of mutations)corrupt(apply,label);
// A crafted persisted card/enemy with a valid identifier cannot control CSS,
// HTML, display fields, abilities, damage, or the next enemy intent.
for(const pile of ['hand','deck','board','discard']){
 const game=fresh();
 if(pile==='board'||pile==='discard'){
  G.addMana(game,'b');G.chargeAll(game);
  const c=game.hand.find(x=>G.canPlay(game,x)&&x.type===(pile==='board'?'Vanguard':'Tactic'));assert(c);G.play(game,c.uid);
 }
 const s=clone(game),c=s[pile][0],id=c.id;
 Object.assign(c,{name:bad,h:attrs,dmg:9999,art:attrs,type:attrs,ability:bad,cost:-100,sub:bad,pierce:'yes'});
 const restored=G.restore(s),base=G.C.find(x=>x.id===id);assert(restored);
 for(const [k,v] of Object.entries(base))assert.equal(restored[pile][0][k],v);
 assert(!JSON.stringify(restored[pile][0]).includes(attrs));canonicalized++;
}
const crafted=clone(fresh());Object.assign(crafted.enemy,{name:bad,art:attrs,weak:attrs,hp:100000,intents:[{name:bad,ex:attrs}]});
Object.defineProperty(crafted,'__proto__',{value:{hacked:true},enumerable:true});
const recovered=G.restore(crafted);assert(recovered);assert.equal(recovered.enemy.name,G.V[0].name);assert.equal(recovered.enemy.hp,33);assert.equal(recovered.enemy.intents,G.V[0].intents);assert.equal({}.hacked,undefined);canonicalized++;
const near=clone(fresh());near.hand[0].uid=Number.MAX_SAFE_INTEGER;assert(G.restore(near).hand[0].uid<Number.MAX_SAFE_INTEGER-1000);canonicalized++;
const safe=fresh();for(const badHouse of ['__proto__','constructor','toString',attrs,null,123])assert.equal(G.addMana(safe,badHouse),false);
const boardSave=fresh();G.addMana(boardSave,'b');G.chargeAll(boardSave);const playable=boardSave.hand.find(c=>G.canPlay(boardSave,c)&&c.type==='Vanguard');G.play(boardSave,playable.uid);const broken=clone(boardSave);broken.board[0].used=attrs;assert.equal(G.restore(broken),null);rejected++;
// Seeded mutation fuzz: bad shapes must either be rejected or safely canonicalized.
let seed=123456789;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
const values=[null,{},[],bad,attrs,1e100,-9999,NaN,Infinity,true,false,0,1,'__proto__'];
for(let i=0;i<2000;i++){
 const s=clone(fresh()),groups=[s,s.enemy,...s.mana,...s.hand,...s.deck],o=groups[Math.floor(rnd()*groups.length)],keys=Object.keys(o),k=keys[Math.floor(rnd()*keys.length)];
 o[k]=values[Math.floor(rnd()*values.length)];const r=G.restore(s);
 if(r){invariant(r);for(const c of [...r.hand,...r.board,...r.deck,...r.discard])assert(G.C.some(base=>base.id===c.id&&base.h===c.h&&base.art===c.art&&base.dmg===c.dmg));canonicalized++}else rejected++;
}
// Playthrough schedule regression: no chance on the first duel, guaranteed
// second fresh duel, and normal rarity forever thereafter. Reload/resume
// preserves the bounded stage. Legacy recipients do not get a duplicate.
assert.deepEqual(G.nextCatSchedule(G.catStage(null,false,false)),{policy:'off',stage:1});
assert.deepEqual(G.nextCatSchedule(G.catStage(1,false,true)),{policy:'guarantee',stage:2});
assert.deepEqual(G.nextCatSchedule(G.catStage(2,false,true)),{policy:'rare',stage:2});
assert.deepEqual(G.nextCatSchedule(G.catStage(null,true,true)),{policy:'rare',stage:2});
assert.deepEqual(G.nextCatSchedule(G.catStage(null,false,true)),{policy:'guarantee',stage:2});
for(const malformed of [undefined,null,{},[],false,true,-1,3,1.5,NaN,Infinity,'1','__proto__',1e100]){
 assert.equal(G.catStage(malformed,false,false),0);
 assert.equal(G.catStage(malformed,true,true),2);
}
for(const villain of G.V)for(const mode of allowed){
 let stage=G.catStage(null,false,false);
 let next=G.nextCatSchedule(stage);
 let first=G.create(villain.id,()=>0,mode,next.policy);
 assert(![...first.hand,...first.deck].some(c=>c.id===G.CAT.id),'first duel must never contain the secret, even with a lucky random roll');
 assert(G.restore(clone(first)));stage=G.catStage(next.stage,false,true);
 next=G.nextCatSchedule(stage);let second=G.create(villain.id,()=>.99,mode,next.policy);
 assert.equal(second.hand.filter(c=>c.id===G.CAT.id).length,1,'second duel guarantees exactly one in the opening hand');
 stage=G.catStage(next.stage,false,true);next=G.nextCatSchedule(stage);
 assert.equal(next.policy,'rare');assert.equal(next.stage,2);
 let third=G.create(villain.id,()=>.99,mode,next.policy);assert(![...third.hand,...third.deck].some(c=>c.id===G.CAT.id));
 let lucky=G.create(villain.id,()=>0,mode,next.policy);assert([...lucky.hand,...lucky.deck].some(c=>c.id===G.CAT.id));
}
console.log('Second-duel schedule verified across 24 villain/difficulty combinations (first off, second guaranteed, later rare; bounded migration).');
// Secret-card path: guaranteed once by the UI; one copy, no mana, all
// armor/resolve removed, no public collection entry, canonical restore.
let guaranteedCats=0,rareCats=0,rareTrials=10000;
assert(!G.C.some(c=>c.id===G.CAT.id));assert(!own(G.H,G.CAT.h));
for(const villain of G.V)for(const mode of allowed)for(let i=0;i<5;i++){
 let s=G.create(villain.id,rnd,mode,'guarantee');invariant(s);guaranteedCats++;
 const cat=s.hand.find(c=>c.id===G.CAT.id);assert(cat);assert.equal(G.available(s).length,0);
 s.enemy.armor=20;const before=s.enemy.resolve;
 const craftedCat=clone(s);Object.assign(craftedCat.hand.find(c=>c.id===G.CAT.id),{name:bad,h:attrs,wipe:false,cost:999,art:attrs});
 s=G.restore(craftedCat);assert(s);const c=s.hand.find(c=>c.id===G.CAT.id);assert(c.wipe);assert.equal(c.art,30);canonicalized++;
 const duplicate=clone(s);duplicate.deck.push({...c});assert.equal(G.restore(duplicate),null);rejected++;
 const deployed=clone(s);deployed.board.push({...deployed.hand.splice(deployed.hand.findIndex(x=>x.id===G.CAT.id),1)[0],used:false,stun:false});assert.equal(G.restore(deployed),null);rejected++;
 assert(G.canPlay(s,c));assert.equal(G.previewDamage(s,c),before);
 const e=G.play(s,c.uid);assert(e.secret);assert.equal(e.damage,before);assert.equal(e.broken,20);assert.equal(s.enemy.armor,0);assert.equal(s.enemy.resolve,0);assert.equal(s.outcome,'victory');assert.equal(G.available(s).length,0);assert.equal(G.play(s,c.uid),false);
 assert(G.restore(clone(s)));invariant(s);
}
for(let i=0;i<rareTrials;i++){
 const s=G.create('djinn',rnd,'story','rare');
 if(s.deck.some(c=>c.id===G.CAT.id)){rareCats++;assert(s.deck.findIndex(c=>c.id===G.CAT.id)<8);invariant(s);assert(G.restore(clone(s)))}
}
assert(rareCats>=60&&rareCats<=145,'rare-card rate outside deterministic statistical sanity bounds');
console.log(JSON.stringify({guaranteedCatPaths:guaranteedCats,randomRareTrials:rareTrials,randomRareInclusions:rareCats},null,2));
// Full duels across all modes. Test both random and damage-oriented strategies.
for(const villain of G.V)for(const mode of allowed)for(let i=0;i<120;i++){
 let s=G.create(villain.id,rnd,mode);simulations++;invariant(s);
 for(let guard=0;!s.outcome&&guard<8;guard++){
  turns++;assert.equal(s.phase,'player');assert(G.addMana(s,Object.keys(G.H)[Math.floor(rnd()*3)]));
  const beforeBad=JSON.stringify(s);assert.equal(G.addMana(s,'b'),false);assert.equal(G.play(s,-1),false);assert.equal(G.activate(s,-1),false);assert.equal(G.tap(s,-1),false);assert.equal(JSON.stringify(s),beforeBad);
  G.chargeAll(s);
  for(let n=0;n<15&&!s.outcome;n++){
   const choices=[...s.hand.filter(c=>G.canPlay(s,c)).map(c=>({c,method:'play'})),...s.board.filter(c=>G.canActivate(s,c)).map(c=>({c,method:'activate'}))];if(!choices.length)break;
   if(i%2===0)choices.sort((a,b)=>(b.c.dmg||0)-(a.c.dmg||0));const choice=choices[i%2===0?0:Math.floor(rnd()*choices.length)],d=G.previewDamage(s,choice.c),mana=G.available(s).length;
   const effect=G[choice.method](s,choice.c.uid);assert(effect);assert.equal(effect.damage,d);assert.equal(G.available(s).length,mana-(choice.method==='play'?choice.c.cost:1));actions++;invariant(s);
  }
  if(!s.outcome&&s.board.length>0&&rnd()<.15){assert(G.retire(s,s.board[0].uid));actions++;invariant(s)}
  // Round-trip a legitimate save, including the result state.
  const r=G.restore(clone(s));assert(r,'valid game rejected by restore');assert.equal(r.enemy.resolve,s.enemy.resolve);assert.equal(r.round,s.round);assert.equal(r.hand.map(x=>x.id).join(','),s.hand.map(x=>x.id).join(','));s=r;restores++;
  if(!s.outcome){assert(G.enemyAttack(s));actions++;assert.equal(G.enemyAttack(s),false);invariant(s);if(!s.outcome){assert(G.nextTurn(s));actions++;invariant(s)}}
 }
 assert(s.outcome,'game did not terminate');invariant(s);
}
console.log(JSON.stringify({rejectedHostileOrInvalidSaves:rejected,acceptedCanonicalizedOrBenignMutations:canonicalized,fullDuels:simulations,turns,actions,saveRoundTrips:restores,invariantAssertions:checks},null,2));
// Static artifact: exact assets, no reparse tricks, no remote executable code.
const dist=path.join(__dirname,BASE),html=fs.readFileSync(path.join(dist,'index.html'),'utf8'),css=fs.readFileSync(path.join(dist,'style.css'),'utf8');
const files=fs.readdirSync(dist,{withFileTypes:true});
assert.deepEqual(files.map(f=>f.name).sort(),['.nojekyll','app.js','assets','engine.js','index.html','style.css'].sort());
const assetNames=fs.readdirSync(path.join(dist,'assets')).sort();
const portraitAssets=G.V.map(v=>'adversary-'+v.id+'.webp');
const fontHashes=Object.freeze({
 'Lora_400Regular.ttf':'7ed00e7c9cdf16ab7e2fd2361fe45d4f0b61263cd60aae398b27b7ee08108827',
 'Lora_400Regular_Italic.ttf':'be627e595184e8afe521f08da0607eee613f1997d423bc8dadc5798995581377',
 'Lora_700Bold.ttf':'7d74015e950c2fb66519c7295b8155621d22200ae2ca2a4c6b43ce3c490cac87',
 'Lora_700Bold_Italic.ttf':'152f87e71f5ddb60d5c57ecd9132807c947e65c42977193c9164e7c5a6690081',
 'Lora-OFL.txt':'1d9a970809ac804b582a6ce7f0ebc4e7fefcbfd7ff6299cad35ee656a21be716'
});
const expected=[...portraitAssets,...Object.keys(fontHashes),'armor-crack.mp3','black-cat.webp','cat-meow.mp3','cat-victory.mp3','cast.mp3','draw.mp3','encounter-hall.webp','guard.mp3','i-on-grc-logo.png','laugh-deep.mp3','laugh-iron.mp3','laugh-wraith.mp3','mana-refresh.mp3','play.mp3','sheet0.webp','sheet1.webp','sheet2.webp','sheet3.webp','sheet4.webp','strike.mp3','tap.mp3','vanguard-organ.flac','vanguard-organ.mp3','victory-hall.webp','victory-hit.mp3','victory.flac','victory.mp3','villain-impact.mp3','windup.mp3'].sort();
assert.deepEqual(assetNames,expected,'unexpected asset');
for(const file of files)assert(!file.isSymbolicLink());
function webpSize(b){
 let pos=12;
 while(pos+8<=b.length){
  const tag=b.toString('ascii',pos,pos+4),len=b.readUInt32LE(pos+4),start=pos+8;
  assert(start+len<=b.length,'mis-sized WebP chunk');
  if(tag==='VP8X'&&len>=10)return [b.readUIntLE(start+4,3)+1,b.readUIntLE(start+7,3)+1];
  if(tag==='VP8 '&&len>=10){assert(b.subarray(start+3,start+6).equals(Buffer.from([157,1,42])));return [b.readUInt16LE(start+6)&0x3fff,b.readUInt16LE(start+8)&0x3fff]}
  if(tag==='VP8L'&&len>=5){assert.equal(b[start],47);const bits=b.readUInt32LE(start+1);return [(bits&0x3fff)+1,((bits>>>14)&0x3fff)+1]}
  pos=start+len+(len%2);
 }
 throw Error('WebP size not found');
}
for(const name of assetNames){const p=path.join(dist,'assets',name);assert(fs.lstatSync(p).isFile()&&!fs.lstatSync(p).isSymbolicLink());const buf=fs.readFileSync(p);assert(buf.length<25*1024*1024);if(own(fontHashes,name)){
 assert.equal(crypto.createHash('sha256').update(buf).digest('hex'),fontHashes[name],'Unexpected font/licence bytes '+name);
 if(name.endsWith('.ttf'))assert.equal(buf.readUInt32BE(0),0x00010000);
 else assert(buf.toString('utf8').includes('SIL OPEN FONT LICENSE Version 1.1'));
}else if(name.endsWith('.webp')){assert(buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP');if(portraitAssets.includes(name)){const [w,h]=webpSize(buf);assert(w===h&&w>=1024&&w<=4096,'portrait resolution '+name)}}else if(name.endsWith('.png'))assert(buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));else if(name.endsWith('.flac'))assert.equal(buf.toString('ascii',0,4),'fLaC');else assert(buf.toString('ascii',0,3)==='ID3'||(buf[0]===255&&(buf[1]&224)===224));}
const csp=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1];assert(csp);for(const term of ["default-src 'none'","script-src 'self'","style-src 'self'","img-src 'self'","font-src 'self'","connect-src 'none'","object-src 'none'","base-uri 'none'","form-action 'none'","worker-src 'none'","frame-src 'none'"])assert(csp.includes(term));assert(!/unsafe-inline|unsafe-eval|https?:|\*/.test(csp));
assert(!/<(?:iframe|object|embed|form|base)\b|\son\w+\s*=|\sstyle\s*=/i.test(html));
assert(html.includes('name="referrer" content="no-referrer"'));
for(const f of ['app.js','engine.js','style.css']){
 const data=fs.readFileSync(path.join(dist,f));
 const h='sha384-'+crypto.createHash('sha384').update(data).digest('base64');
 const revision=crypto.createHash('sha256').update(data).digest('hex').slice(0,16);
 assert(html.includes('="'+f+'?v='+revision+'" integrity="'+h+'"'),'stale/missing SRI or cache revision '+f);
}
const js=fs.readFileSync(path.join(dist,'app.js'),'utf8')+'\n'+fs.readFileSync(path.join(dist,'engine.js'),'utf8');
// First-run manual uses the existing typed preference and local dialogue;
// a rules acknowledgement must not advance any playthrough stage.
assert(html.includes('id="gameTitle">GRC: VANGUARD</h1>'));
assert(html.includes('id="rulesDialog" aria-labelledby="rulesTitle"'));
assert(html.includes('data-close="rulesDialog" autofocus'));
assert(js.includes('rulesDialog.addEventListener("close",()=>put("grc-vanguard-rules-seen",true))'));
assert(js.includes('if(!getBool("grc-vanguard-rules-seen",false))openDialog(rulesDialog)'));

assert(!/\beval\s*\(|\bnew\s+Function\s*\(|\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bsendBeacon\s*\(|\bpostMessage\s*\(|\bserviceWorker\b|\bindexedDB\b|\bdocument\.cookie\b|\bimport\s*\(/.test(js));
// Only two exact, static, user-activated external credit anchors are allowed.
// These are not remote resources. They open with no opener/referrer; CSP
// still forbids all background connections and third-party executable assets.
const creditLinks=['https://jtflack-grc.github.io/portfolio/','https://www.linkedin.com/in/john-flack'];
const seenCredits=[];let creditStripped=html.replace(/<a\b[^>]*>/gi,tag=>{
 const href=tag.match(/\bhref="([^"]+)"/)?.[1];assert(creditLinks.includes(href),'unexpected external anchor');
 assert(/\btarget="_blank"/.test(tag)&&/\brel="noopener noreferrer"/.test(tag),'unsafe credit navigation');
 seenCredits.push(href);return tag.replace('href="'+href+'"','href=""');
});
assert.deepEqual(seenCredits.sort(),creditLinks.slice().sort());
assert(!/https?:\/\/|\/\/cdn\.|@import\s/i.test(creditStripped+js+css));
for(const m of html.matchAll(/\b(src|href)="([^"]+)"/g)){if(m[1]==='href'&&creditLinks.includes(m[2]))continue;const resource=m[2].replace(/^(app\.js|engine\.js|style\.css)\?v=[0-9a-f]{16}$/,'$1');assert(fs.existsSync(path.join(dist,resource)),'missing '+m[2]);}
for(const m of css.matchAll(/url\(["']?([^)"']+)["']?\)/g))assert(fs.existsSync(path.join(dist,m[1])),'missing CSS '+m[1]);
for(const v of G.V)assert(css.includes('.stagePortrait.sheet-'+Math.floor(v.art/6)+'.cell-'+(v.art%6)+'{background-image:url("assets/adversary-'+v.id+'.webp"),var(--sheet)}'),'missing individual portrait '+v.id);

for(const m of js.matchAll(/"assets\/([^"]+\.mp3)"/g))assert(assetNames.includes(m[1]),'missing SFX '+m[1]);
const pkg=JSON.parse(fs.readFileSync(path.join(__dirname,'package.json'))),lock=JSON.parse(fs.readFileSync(path.join(__dirname,'package-lock.json')));
assert.equal(pkg.private,true);for(const k of ['dependencies','devDependencies','peerDependencies','optionalDependencies'])assert.equal(Object.keys(pkg[k]||{}).length,0);
assert.deepEqual(Object.keys(lock.packages),['']);assert(!fs.existsSync(path.join(__dirname,'node_modules')));
const secrets=[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,/\bgh[pousr]_[A-Za-z0-9]{30,}\b/,/\bgithub_pat_[A-Za-z0-9_]{40,}\b/,/\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b/,/\bAIza[A-Za-z0-9_-]{35}\b/,/\b(?:xox[baprs]-)[A-Za-z0-9-]{10,}\b/];
for(const s of secrets)assert(!s.test(html+js+css),'candidate credential pattern');
const manifest=path.join(__dirname,'release-manifest.sha256');assert(fs.existsSync(manifest),'missing artifact manifest');{
 const entries=fs.readFileSync(manifest,'utf8').trim().split(/\r?\n/);
 const names=entries.map(x=>x.slice(66));assert.deepEqual(names.sort(),[...files.filter(x=>x.name!=='assets').map(x=>x.name),...assetNames.map(x=>'assets/'+x)].sort());
 for(const line of entries){const name=line.slice(66);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dist,name))).digest('hex'),line.slice(0,64),'artifact hash '+name)}
}
console.log('Static release gate PASS: '+(assetNames.length+5)+' files; 0 npm dependencies; local resources only; CSP/SRI/asset signatures verified.');
