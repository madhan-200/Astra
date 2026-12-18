// Score suggested (present) labels only. Use the same fixtures on both revisions.
const cases=require('./negation.json')
const {predict,symptoms}=require(process.argv[2] || '../dist/model.js')
function measure(rows){
 let exact=0,tp=0,fp=0,fn=0
 for(const {input,present} of rows){
  const found=predict(input).map(i=>symptoms[i][0])
  const hits=found.filter(label=>present.includes(label)).length
  tp+=hits; fp+=found.length-hits; fn+=present.length-hits
  if(hits===present.length && hits===found.length)exact++
 }
 const pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'N/A'
 return {exact:exact+'/'+rows.length,tp,fp,fn,precision:pct(tp,tp+fp),recall:pct(tp,tp+fn),F1:pct(2*tp,2*tp+fp+fn)}
}
for(const lang of ['en','ta','ta-Latn','all']){
 console.log(lang,measure(cases.filter(row=>lang==='all'||row.language===lang)))
}
