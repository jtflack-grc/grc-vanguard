'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dir=fs.existsSync(path.join(root,'dist','engine.js'))?'dist':'docs';
for(const f of ['engine.js','app.js'])execFileSync(process.execPath,['--check',path.join(root,dir,f)],{stdio:'inherit'});
