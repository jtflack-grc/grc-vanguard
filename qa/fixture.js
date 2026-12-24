'use strict';
const s=JSON.parse(JSON.stringify(Vanguard.create('djinn',()=>.41,'story')));
const probe='<img src=x onerror="document.body.dataset.probe=1">';
Object.assign(s.enemy,{name:probe,art:probe,weak:probe,sub:probe,hp:9999,intents:[{name:probe,ex:probe}]});
Object.assign(s.hand[0],{name:probe,h:probe,type:probe,art:probe,dmg:9999,ability:probe});
s.log.unshift(probe);
const save=(path,key,value)=>localStorage.setItem('grc-vanguard:'+path+':'+key,JSON.stringify(value));
save('/__audit/game/','grc-vanguard-duel-v2',s);
save('/__audit/game/','grc-vanguard-volume',{'untrusted':true});
save('/__audit/game/','grc-vanguard-muted','false');
save('/__audit/invalid/','grc-vanguard-duel-v2',{...s,round:probe});
save('/__audit/invalid/','grc-vanguard-volume',999);
const out=document.getElementById('report'),states={};
function report(){out.textContent=JSON.stringify(states,null,2)}
for(const [id,src] of [['valid','game/'],['invalid','invalid/'],['csp','csp/']]){
 const frame=document.getElementById(id);
 frame.onload=()=>{const w=frame.contentWindow,d=frame.contentDocument;
  const title=d.querySelector('.stageDetails h2')?.textContent,volume=d.querySelector('#volume')?.value;
  states[id]={title,volume,resume:!!d.querySelector('[data-act="resume"]'),injected:!!d.querySelector('[onerror]')||d.body.dataset.probe==='1',
   scrollWidth:d.documentElement.scrollWidth,viewport:w.innerWidth,
   externalResources:w.performance.getEntriesByType('resource').filter(r=>!r.name.startsWith(location.origin+'/')).map(r=>r.name),
   flac:!!d.querySelector('audio')?.canPlayType('audio/flac'),inlineScriptExecuted:d.body.dataset.inlineProbe==='1',badIntegrityExecuted:d.body.dataset.hashProbe==='1'};
  if(id==='valid')states[id].pass=title==='The Compliance Djinn'&&volume==='45'&&states[id].resume&&!states[id].injected;
  if(id==='invalid')states[id].pass=title==='The Compliance Djinn'&&volume==='45'&&!states[id].resume&&!states[id].injected;
  if(id==='csp')states[id].pass=title==='The Compliance Djinn'&&!states[id].inlineScriptExecuted&&!states[id].badIntegrityExecuted;
  report();
 };frame.src=src
}
