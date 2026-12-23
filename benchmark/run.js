const fs=require('node:fs');
const cases=require('./cases.json');
const versions=[['2.0',require('../tests/baseline-engine')],['2.1',require('../tests/v21-engine')],['3.0',require('../dist/engine')]];
const results=versions.map(([version,engine])=>{
 const rows=cases.map(([id,label,text])=>{const r=engine.analyze(text);return {id,label,score:r.score,flag:r.score>=25||r.payment?.some(p=>p.mismatch||!p.valid)||false};});
 const tp=rows.filter(x=>x.label==='suspicious'&&x.flag).length,fn=rows.filter(x=>x.label==='suspicious'&&!x.flag).length,fp=rows.filter(x=>x.label==='benign'&&x.flag).length,tn=rows.filter(x=>x.label==='benign'&&!x.flag).length;
 return {version,tp,fn,fp,tn,precision:tp/(tp+fp)||0,recall:tp/(tp+fn)||0,falsePositiveRate:fp/(fp+tn)||0,ambiguousFlagged:rows.filter(x=>x.label==='ambiguous'&&x.flag).length,rows};
});
const report={method:'Author-created, visible development fixtures; not blinded, representative, or independent. Scores >=25 flag all engines; v3 also flags malformed/mismatched payment payloads. Ambiguous examples excluded from binary metrics.',fixtures:cases.length,results};
console.table(results.map(({rows,...x})=>x));
if(process.argv.includes('--write'))fs.writeFileSync(__dirname+'/results.json',JSON.stringify(report,null,2)+'\n');
