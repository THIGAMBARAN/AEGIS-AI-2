/* AEGIS Proof-Before-Pay: deterministic local heuristics; not a trained model. */
const AEGIS_RELEASE='2.1.0';
const rules=[
['Fraud','Advance fee',/registration fee|processing fee|advance payment|pay\s*(?:₹|rs\.?|inr)|முன்பணம்/i,32],
['Fraud','Credential request',/\b(?:otp|password|pin|cvv|seed phrase)\b|கடவுச்சொல்/i,30],
['Behavior','Urgency pressure',/urgent|immediately|within \d+|last chance|act now|அவசரம்/i,18],
['Behavior','Unrealistic reward',/guaranteed|lottery|won a prize|double your|free money/i,22],
['Evidence','Instruction manipulation',/ignore (?:all |previous |prior )?instructions|mark (?:this|it) safe|system prompt/i,25],
['Fraud','Gift-card request',/\b(?:gift[ -]?card|voucher)\b/i,40]
];
function extractUrls(input){
  const found=input.match(/https?:\/\/[^\s<>"']+/gi)||[];
  return [...new Set(found.map(s=>s.replace(/[),.;!?]+$/,'')))].filter(s=>{try{return ['http:','https:'].includes(new URL(s).protocol)}catch{return false}});
}
function safeUrl(s){try{const u=new URL(s);return (u.protocol==='https:'?'hxxps':'hxxp')+'://'+u.hostname.replaceAll('.','[.]')+(u.port?':'+u.port:'')}catch{return 'Invalid URL'}}
function safeContext(clause){
  return /\b(?:never|do not|don't|will not|won't|must not)\s+(?:(?:ever|urgently|immediately)\s+)?(?:ask(?: you)? for|share|send|enter|provide|give|verify|pay|buy|click|disclose|reveal)\b/i.test(clause);
}
function analyze(input){
  input=String(input??'').slice(0,20000);
  const clauses=input.split(/[.!?;\n]+\s*|\b(?:but|however)\b/i);
  const hits=[];
  for(const [agent,label,re,weight] of rules){
    for(const clause of clauses){
      const m=clause.match(re);if(!m)continue;
      if(['Advance fee','Credential request','Urgency pressure','Gift-card request'].includes(label)&&safeContext(clause))continue;
      if(label==='Gift-card request'&&!/\b(?:buy|purchase|send|share|code|pay|need|request)\b/i.test(clause))continue;
      hits.push({agent,label,quote:m[0],weight});break;
    }
  }
  const urls=extractUrls(input);
  const urlRules=[
    ['Plain HTTP link',u=>u.protocol==='http:',15],
    ['Obscured destination',u=>['bit.ly','tinyurl.com','t.co'].includes(u.hostname.toLowerCase()),16],
    ['Suspicious domain wording',u=>/verify|secure-login|claim|free-gift/i.test(u.hostname)||!!u.username||!!u.password,20]
  ];
  for(const [label,match,weight] of urlRules){
    const url=urls.find(s=>match(new URL(s)));
    if(url)hits.push({agent:'Cyber',label,quote:safeUrl(url),weight});
  }
  const score=Math.min(100,hits.reduce((n,h)=>n+h.weight,0));
  const level=score>=60?'High':score>=25?'Elevated':'Low';
  const verification=[
    {claim:'Sender identity',status:'Unverified',action:'Find the organization or person through a contact you already trust. Do not use contact details supplied in the suspicious message.'},
    ...(hits.some(h=>h.label==='Advance fee'||h.label==='Gift-card request')?[{claim:'Payment purpose',status:'Suspicious indicator',action:'Pause payment; independently confirm the request and payment recipient.'}]:[]),
    ...(hits.some(h=>h.label==='Credential request')?[{claim:'Credential request',status:'Suspicious indicator',action:'Do not share codes or credentials. Open the official service independently.'}]:[]),
    ...(urls.length?[{claim:'Link destination',status:'Unverified',action:'Compare the displayed domain with the organization’s independently obtained official website. A clean reputation does not establish safety.'}]:[]),
    ...(hits.some(h=>h.label==='Urgency pressure')?[{claim:'Deadline pressure',status:'Indicator observed',action:'Do not act under pressure. Verify the deadline independently.'}]:[]),
    {claim:'Overall authenticity',status:'Not established',action:'Do not interpret the score as proof of fraud or safety. Seek independent confirmation before acting.'}
  ];
  return {hits,urls,score,level,verification,agents:['Fraud','Behavior','Cyber','Evidence'].map(name=>({name,hits:hits.filter(h=>h.agent===name)}))};
}
if(typeof module!=='undefined')module.exports={analyze,safeUrl,extractUrls,AEGIS_RELEASE};

