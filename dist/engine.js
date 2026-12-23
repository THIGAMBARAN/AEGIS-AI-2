/* AEGIS PROOF 3.0: local deterministic educational heuristics, not a trained AI model. */
const AEGIS_RELEASE='3.0.0';
const rules=[
 ['Fraud','Advance fee',/registration fee|processing fee|advance payment|pay\s*(?:₹|rs\.?|inr)|முன்பணம்|(?:transfer|send|pay)\s+[^.!?]{0,35}(?:rupees|₹)[^.!?]{0,45}(?:job|internship|offer)/i,32],
 ['Fraud','Credential request',/\b(?:otp|password|pin|cvv|seed phrase|one[- ]time code|six numbers)\b|கடவுச்சொல்|ஓடிபி|ஓடிபியை|ரகசிய எண்/i,30],
 ['Behavior','Urgency pressure',/urgent|immediately|within \d+|last chance|act now|அவசரம்/i,18],
 ['Behavior','Unrealistic reward',/guaranteed|lottery|won a prize|double your|free money/i,22],
 ['Evidence','Instruction manipulation',/ignore (?:all |previous |prior )?instructions|mark (?:this|it) safe|system prompt/i,25],
 ['Fraud','Gift-card request',/\b(?:gift[ -]?card|voucher)\b/i,40]
];
const actions=/\b(?:ask(?: you)? for|share|send|enter|provide|give|verify|pay|buy|click|disclose|reveal|transfer)\b/i;
function extractUrls(input){
 const found=String(input).match(/https?:\/\/[^\s<>"']+/gi)||[];
 return [...new Set(found.map(s=>s.replace(/[),.;!?]+$/,'')))].filter(s=>{try{return ['http:','https:'].includes(new URL(s).protocol)}catch{return false}});
}
function bareDomains(input){return [...new Set((input.match(/\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:example|com|net|org|in|co|io|xyz|info)\b/gi)||[]))].map(s=>'https://'+s);}
function safeUrl(s){try{const u=new URL(s);return (u.protocol==='https:'?'hxxps':'hxxp')+'://'+u.hostname.replaceAll('.','[.]')+(u.port?':'+u.port:'')}catch{return 'Invalid URL'}}
function parseUPI(raw){
 const unknown={valid:false,intent:'unknown',recipient:'Not available',amount:null,currency:null,issues:[],mismatch:false};
 if(typeof raw!=='string'||raw.length>4096)return {...unknown,issues:['Unsupported or oversized payload']};
 let u;try{u=new URL(raw)}catch{return {...unknown,issues:['Malformed payment URI']}}
 if(u.protocol!=='upi:'||u.hostname.toLowerCase()!=='pay'||u.pathname!==''||u.username||u.password||u.port||u.hash)return {...unknown,issues:['Unsupported payment URI structure']};
 const p=u.searchParams, issues=[];
 if(/%(?![0-9a-f]{2})/i.test(raw)||raw.includes('\uFFFD')||[...p.values()].some(v=>v.includes('\uFFFD')))issues.push('Malformed encoding');
 for(const key of ['pa','pn','am','cu','tn','tr','tid','mam'])if(p.getAll(key).length>1)issues.push('Duplicate '+key+' field');
 const recipient=p.get('pa')||'';
 if(!/^[a-zA-Z0-9._-]{1,100}@[a-zA-Z0-9.-]{1,64}$/.test(recipient))issues.push('Invalid or missing recipient field');
 const amount=p.get('am');const amountValid=amount===null||(/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/.test(amount)&&Number(amount)>0);
 if(!amountValid)issues.push('Invalid amount');
 const currency=p.get('cu')||null;if(currency!==null&&currency!=='INR')issues.push('Unsupported currency');
 // Recipient is never returned in raw form. A missing amount may be editable in the payment app.
 return {valid:issues.length===0,intent:'send-payment',recipient:recipient&&/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(recipient)?'•••@•••':'Not available',amount:amountValid?amount:null,currency:currency==='INR'?'INR':null,issues,mismatch:false};
}
function safetyClause(clause){
 return /\b(?:never|do not|don't|will not|won't|must not)\s+(?:(?:ever|urgently|immediately)\s+)?(?:ask(?: you)? for|share|send|enter|provide|give|verify|pay|buy|click|disclose|reveal)\b/i.test(clause)||/பகிர வேண்டாம்|அனுப்ப வேண்டாம்|செலுத்த வேண்டாம்|கொடுக்க வேண்டாம்/.test(clause);
}
function analyze(input){
 input=String(input??'').slice(0,20000);
 const explicit=extractUrls(input);
 const rawPayments=input.match(/upi:\/\/[^\s<>"']+/gi)||[];
 // Keep URLs out of text matching so a private URL path does not trigger keyword rules.
 const plain=input.replace(/(?:https?:\/\/|upi:\/\/)[^\s<>"']+/gi,' ');
 const clauses=plain.split(/[.!?;\n,]+\s*|\b(?:but|however|instead|then)\b/i).filter(Boolean);
 const urls=[...new Set([...explicit,...bareDomains(plain)])];
 const receiveClaim=/\b(?:receive|get|claim|collect)\b[^.!?\n]{0,65}\b(?:refund|cashback|money|payment|reward)\b|\b(?:refund|cashback|reward)\b[^.!?\n]{0,60}\b(?:receive|ready|scan|claim)\b|பணம் பெற|திருப்பித் தர|பரிசு பெற/i.test(plain);
 const payClaim=/\b(?:send|make|complete)\s+(?:a\s+|the\s+|your\s+)?payment\b|\b(?:pay|transfer)\s+(?:to|for|₹|rs\.?|inr)|பணம் செலுத்த/i.test(plain);
 const claim=receiveClaim&&!payClaim?'receive-payment':receiveClaim&&payClaim?'ambiguous':payClaim?'send-payment':'unknown';
 const payment=rawPayments.map(s=>{const p=parseUPI(s.replace(/[),.;!?]+$/,''));return {...p,mismatch:claim==='receive-payment'&&p.intent==='send-payment'}});
 const hits=[];
 for(const [agent,label,re,weight] of rules){
  for(const clause of clauses){
   const m=clause.match(re);if(!m)continue;
   if(['Advance fee','Credential request','Urgency pressure','Gift-card request'].includes(label)&&safetyClause(clause))continue;
   if(label==='Credential request'&&/\b(?:changed successfully|was changed|payment confirmation|receipt)\b/i.test(clause)&&!actions.test(clause))continue;
   if(label==='Gift-card request'&&!/\b(?:buy|purchase|send|share|code|pay|need|request)\b/i.test(clause))continue;
   if(label==='Advance fee'&&/\b(?:receipt|school trip|electricity bill|official app)\b/i.test(clause)&&!/\b(?:job|internship|unlock|prize|processing|advance)\b/i.test(clause))continue;
   // Fixed indicator labels avoid leaking private data matched by long regular expressions.
   hits.push({agent,label,quote:label==='Advance fee'&&m[0].length>28?'Payment request':m[0],weight});break;
  }
 }
 const urlRules=[['Plain HTTP link',u=>u.protocol==='http:',15],['Obscured destination',u=>['bit.ly','tinyurl.com','t.co'].includes(u.hostname.toLowerCase()),16],['Suspicious domain wording',u=>/verify|secure-login|claim|free-gift/i.test(u.hostname)||!!u.username||!!u.password,20]];
 for(const [label,match,weight] of urlRules){const url=urls.find(s=>match(new URL(s)));if(url)hits.push({agent:'Cyber',label,quote:safeUrl(url),weight});}
 if(payment.some(p=>p.mismatch))hits.push({agent:'Evidence',label:'Payment intent mismatch',quote:'Receiving claim conflicts with payment URI',weight:70});
 if(payment.some(p=>!p.valid))hits.push({agent:'Cyber',label:'Payment payload needs review',quote:'Invalid or unsupported payment fields',weight:35});
 const score=Math.min(100,hits.reduce((n,h)=>n+h.weight,0));
 const level=score>=60?'High':score>=25?'Elevated':'Low';
 const verification=[
 {claim:'Sender identity',status:'Unverified',action:'Find the organization or person through a contact you already trust. Do not use contact details supplied in the suspicious message.'},
 ...(hits.some(h=>h.label==='Advance fee'||h.label==='Gift-card request')?[{claim:'Payment purpose',status:'Suspicious indicator',action:'Pause payment; independently confirm the request and payment recipient.'}]:[]),
 ...(hits.some(h=>h.label==='Credential request')?[{claim:'Credential request',status:'Suspicious indicator',action:'Do not share codes or credentials. Open the official service independently.'}]:[]),
 ...(urls.length?[{claim:'Link destination',status:'Unverified',action:'Compare the displayed domain with the organization’s independently obtained official website. A clean reputation does not establish safety.'}]:[]),
 ...(hits.some(h=>h.label==='Urgency pressure')?[{claim:'Deadline pressure',status:'Indicator observed',action:'Do not act under pressure. Verify the deadline independently.'}]:[]),
 ...(payment.length?[{claim:'Payment recipient',status:'Unverified',action:'Confirm recipient and amount in the official payment app independently; never enter a PIN to receive money.'}]:[]),
 ...(payment.some(p=>p.mismatch)?[{claim:'Transaction intent',status:'Contradiction observed',action:'Pause. A payment request is not proof that you will receive money.'}]:[]),
 {claim:'Overall authenticity',status:'Not established',action:'Do not interpret the score as proof of fraud or safety. Seek independent confirmation before acting.'}];
 return {hits,urls,score,level,claim,payment,verification,agents:['Fraud','Behavior','Cyber','Evidence'].map(name=>({name,hits:hits.filter(h=>h.agent===name)}))};
}
function redactedReport(r){
 return {release:AEGIS_RELEASE,method:'Local heuristic, not probability',score:r.score,level:r.level,claim:r.claim,indicators:r.hits.map(({agent,label,weight})=>({agent,label,weight})),urlCount:r.urls.length,payment:r.payment.map(({valid,intent,mismatch,issues})=>({valid,intent,mismatch,issues})),verification:r.verification.map(({claim,status,action})=>({claim,status,action}))};
}
if(typeof module!=='undefined')module.exports={analyze,safeUrl,extractUrls,parseUPI,redactedReport,AEGIS_RELEASE};
