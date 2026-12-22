const rules=[
['Fraud','Advance fee',/registration fee|processing fee|advance payment|pay\s*(?:₹|rs\.?|inr)|முன்பணம்/i,32],
['Fraud','Credential request',/\b(?:otp|password|pin|cvv|seed phrase)\b|கடவுச்சொல்/i,30],
['Behavior','Urgency pressure',/urgent|immediately|within \d+|last chance|act now|அவசரம்/i,18],
['Behavior','Unrealistic reward',/guaranteed|lottery|won a prize|double your|free money/i,22],
['Cyber','Plain HTTP link',/http:\/\/[^\s]+/i,15],
['Cyber','Obscured destination',/https?:\/\/(?:bit\.ly|tinyurl\.com|t\.co)\//i,16],
['Cyber','Suspicious domain wording',/https?:\/\/[^\s/]*(?:verify|secure-login|claim|free-gift)[^\s/]*/i,20],
['Evidence','Instruction manipulation',/ignore (?:all |previous |prior )?instructions|mark (?:this|it) safe|system prompt/i,25]];
function analyze(input){const hits=rules.flatMap(([agent,label,re,weight])=>{const m=input.match(re);return m?[{agent,label,quote:m[0],weight}]:[]});const urls=[...new Set(input.match(/https?:\/\/[^\s<>"']+/gi)||[])];const score=Math.min(100,hits.reduce((n,h)=>n+h.weight,0));return {hits,urls,score,level:score>=60?'High':score>=25?'Elevated':'Low',agents:['Fraud','Behavior','Cyber','Evidence'].map(name=>({name,hits:hits.filter(h=>h.agent===name)}))}}
if(typeof module!=='undefined')module.exports={analyze};

