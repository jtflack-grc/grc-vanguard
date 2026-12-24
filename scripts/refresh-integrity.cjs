'use strict';
// Run only after reviewing deliberate changes to publishable files.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),dir=fs.existsSync(path.join(root,'dist','engine.js'))?'dist':'docs',d=path.join(root,dir);
const p=path.join(d,'index.html');let s=fs.readFileSync(p,'utf8');
for(const f of ['app.js','engine.js','style.css']){
 const data=fs.readFileSync(path.join(d,f));
 const hash='sha384-'+crypto.createHash('sha384').update(data).digest('base64');
 const revision=crypto.createHash('sha256').update(data).digest('hex').slice(0,16);
 // Give each revision its own cache key so stale scripts cannot fail SRI.
 const old=new RegExp('"'+f.replace('.','\\.')+'(?:\\?v=[0-9a-f]{16})?" integrity="[^"]+"');
 if(!old.test(s))throw Error('No integrity attribute for '+f);
 s=s.replace(old,()=>'"'+f+'?v='+revision+'" integrity="'+hash+'"');
}
fs.writeFileSync(p,s);
const files=[...fs.readdirSync(d,{withFileTypes:true}).filter(e=>e.isFile()).map(e=>e.name),...fs.readdirSync(path.join(d,'assets')).map(e=>'assets/'+e)].sort();
fs.writeFileSync(path.join(root,'release-manifest.sha256'),files.map(f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(d,f))).digest('hex')+'  '+f).join('\n')+'\n');
