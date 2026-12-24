'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),source=fs.existsSync(path.join(root,'dist','engine.js'))?'dist':'docs',d=path.join(root,source),dest=path.join(root,'.qa-preview');
const marker=path.join(dest,'.vanguard-qa-generated');
if(fs.existsSync(dest)){if(!fs.existsSync(marker))throw Error('Refusing to overwrite non-QA directory');fs.rmSync(dest,{recursive:true});}
if(process.argv.includes('--clean'))process.exit(0);
fs.cpSync(d,dest,{recursive:true});fs.writeFileSync(marker,'Temporary QA only; never deploy.\n');
const base=path.join(dest,'__audit');fs.mkdirSync(base);
for(const name of ['game','invalid','csp'])fs.cpSync(d,path.join(base,name),{recursive:true});
fs.copyFileSync(path.join(root,'qa','fixture.html'),path.join(base,'qa.html'));fs.copyFileSync(path.join(root,'qa','fixture.js'),path.join(base,'qa.js'));
const probe=path.join(base,'csp','probe.js');fs.writeFileSync(probe,"document.body.dataset.hashProbe='1';\n");
const html=path.join(base,'csp','index.html');fs.writeFileSync(html,fs.readFileSync(html,'utf8').replace('</body>','<script>document.body.dataset.inlineProbe="1";</script><script src="probe.js" integrity="sha384-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"></script></body>'));
console.log('QA prepared in .qa-preview. Serve only locally (e.g. python -m http.server 8080 --bind 127.0.0.1 --directory .qa-preview), then open /__audit/qa.html. Not part of Pages publish directory.');
