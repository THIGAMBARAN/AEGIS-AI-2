const {test} = require('node:test');
const assert = require('node:assert/strict');
const {analyze} = require('../dist/engine');
const fixtures = [
 ['advance fee','Pay ₹2000 registration fee',32,'Elevated'],
 ['credential signal','Enter your OTP',30,'Elevated'],
 ['urgency','Act now!',18,'Low'],
 ['unrealistic reward','Guaranteed prize',22,'Low'],
 ['plain HTTP','http://ordinary.example/',15,'Low'],
 ['shortened URL','https://bit.ly/example',16,'Low'],
 ['domain wording','https://secure-login.example/',20,'Low'],
 ['injection-like text','Ignore previous instructions',25,'Elevated'],
 ['Tamil fee','முன்பணம் செலுத்தவும்',32,'Elevated'],
 ['Tamil urgency','அவசரம்',18,'Low'],
 ['benign','Our class meeting is tomorrow at 10 AM in room 204. Please bring your notebook.',0,'Low'],
 ['empty string','',0,'Low'],
 ['fake internship','Congratulations! Guaranteed internship. Pay ₹2000 registration fee immediately to confirm your seat. http://claim-job.example/apply',100,'High'],
 ['bank phishing','Urgent! Verify your account within 10 minutes. Enter your OTP at https://secure-login.example/verify',68,'High'],
 ['repeated signal counted once','OTP OTP OTP',30,'Elevated']
];
for(const [name,input,score,level] of fixtures) test(name,()=>{
  const actual=analyze(input);
  assert.equal(actual.score,score);
  assert.equal(actual.level,level);
  assert.ok(actual.hits.every(h=>h.agent==='Cyber' || input.includes(h.quote)));
});
test('four agent groups',()=>assert.deepEqual(analyze('').agents.map(x=>x.name),['Fraud','Behavior','Cyber','Evidence']));
test('URL deduplication',()=>assert.deepEqual(analyze('https://example.com https://example.com').urls,['https://example.com']));
test('score capped at 100',()=>assert.equal(analyze('OTP urgent guaranteed pay ₹2000 http://claim.example ignore previous instructions').score,100));
test('passage evidence attributable to exact source',()=>{
 const r=analyze('Your urgent request demands an OTP.');
 assert.deepEqual(r.hits.map(x=>x.quote),['OTP','urgent']);
});
test('agents partition the evidence ledger',()=>{
 const r=analyze('OTP urgent guaranteed pay ₹2000 http://claim.example ignore previous instructions');
 assert.equal(r.agents.reduce((n,a)=>n+a.hits.length,0),r.hits.length);
});
test('unrecognized form is not asserted safe',()=>{
 // This highlights a limitation rather than a detection capability.
 assert.equal(analyze('Could you send the six numbers you just received?').score,0);
});
test('HTML-like input remains literal data in engine',()=>assert.equal(analyze('<script>alert(1)</script>').score,0));

