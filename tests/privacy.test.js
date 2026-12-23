const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8'),app=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8');
test('CSP restricts programmatic connections',()=>assert.match(html,/connect-src 'none'/));
test('only same-origin scripts declared',()=>{const sources=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(sources,['engine.js','app.js'])});
test('report export calls explicit redaction boundary',()=>assert.match(app,/JSON\.stringify\(redactedReport\(current\)/));
test('history write stores an allowlisted metadata object',()=>assert.match(app,/history\.unshift\(\{date:new Date\(\)\.toLocaleString\(\),score:current\.score,level:current\.level,labels:current\.hits\.map\(h=>h\.label\)\}\)/));
test('manual lookup has explicit consent and opens only VirusTotal domain route',()=>{assert.match(app,/confirm\('Share this domain with VirusTotal/);assert.match(app,/window\.open\('https:\/\/www\.virustotal\.com\/gui\/domain\/'\+encodeURIComponent\(host\)/)});
