const {test}=require('node:test');
const assert=require('node:assert/strict');
const {analyze,safeUrl,extractUrls}=require('../dist/engine');
const baseline=require('./baseline-engine');
const cases=[
['Never share your OTP or password. Do not urgently verify your bank account through unknown links.',0],
['We will never ask for your password.',0],
["Don't immediately share your OTP.",0],
['Never share your OTP. Enter your password now.',30],
['Hi friend, I changed my number. Could you buy a gift card today and send me the code?',40],
['Purchase a gift-card and send the code.',40],
['Gift card design competition tomorrow.',0],
['https://ordinary.example/verify',0],
['https://secure-login.example/verify',20],
['https://secure-login.example@ordinary.example/path',20],
['http://ordinary.example',15],
['https://bit.ly/test',16],
['https://bit.ly.evil.example/test',0],
['https://example.com/path?token=secret',0],
['Never share your OTP; urgent! Enter your OTP.',48]
];
for(const [input,expected] of cases)test(input,()=>assert.equal(analyze(input).score,expected));
test('URL display omits userinfo, path, query and fragment',()=>assert.equal(safeUrl('https://name:secret@example.com:8443/a?token=123#x'),'hxxps://example[.]com:8443'));
test('HTTP distinction preserved',()=>assert.equal(safeUrl('http://example.com'),'hxxp://example[.]com'));
test('invalid URL excluded',()=>assert.deepEqual(extractUrls('https://'),[]));
test('verification does not claim authenticity',()=>assert.equal(analyze('hello').verification.at(-1).status,'Not established'));
test('verification includes credential safety',()=>assert.ok(analyze('Enter OTP').verification.some(x=>x.claim==='Credential request')));
test('verification includes payment safety',()=>assert.ok(analyze('Buy a gift card').verification.some(x=>x.claim==='Payment purpose')));
test('verification includes link safety',()=>assert.ok(analyze('https://example.com').verification.some(x=>x.claim==='Link destination')));
test('detected URL quotes omit credentials',()=>assert.ok(!JSON.stringify(analyze('https://user:secret@verify.example/a?token=secret').hits).includes('secret')));
test('input limit enforced',()=>assert.equal(analyze('x'.repeat(20000)+' OTP').score,0));
test('baseline known warning and gift-card failures reproduced',()=>{assert.equal(baseline.analyze(cases[0][0]).score,48);assert.equal(baseline.analyze(cases[4][0]).score,0)});
