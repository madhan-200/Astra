// Small bilingual nearest-neighbour model. Only proposes editable labels.
// Examples are synthetic. This model never estimates severity or makes referrals.
const symptoms = [
 ['Fever','காய்ச்சல்','high temperature|feeling feverish|feaver|fever|kaichal|kaaichal|kaichchal|காய்ச்சலும்|காய்ச்சலாக|காய்ச்சல்|உடல் சூடு|ஜுரம்'],
 ['Cough','இருமல்','cough|coughing|dry cough|irumal|இருமல்|இருமலும்|இருமுகிறேன்'],
 ['Headache','தலைவலி','headache|head ache|my head hurts|head hurts|தலைவலியும்|head pain|thalaivali|thalai vali|தலை வலி|தலைவலி|தலை வலிக்கிறது'],
 ['Cold','சளி','runny nose|blocked nose|cold|sneezing|sali|சளியும்|சளி|தும்மல்|மூக்கு ஒழுகுகிறது'],
 ['Stomach pain','வயிற்று வலி','stomach ache|stomach pain|belly hurts|tummy ache|vayiru vali|வயிற்று வலி|வயிறு வலிக்கிறது|வயிற்றுவலி'],
 ['Sore throat','தொண்டை வலி','sore throat|throat hurts|throat pain|thondai vali|தொண்டை வலி|தொண்டைவலி'],
 ['Body ache','உடல் வலி','muscle pain|body pain|body aches|body ache|udal vali|உடல் வலி|உடம்பு வலிக்கிறது'],
 ['Dizziness','தலைச்சுற்றல்','dizziness|dizzy|lightheaded|thalai suthuthu|தலைசுற்றல்|தலைச்சுற்றல்|தலை சுற்றுகிறது']
]
function words(s){return s.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}]+/gu)||[]}
function features(s){
 const v=new Set()
 for(const word of words(s)){
   const t='^'+word+'$'
   v.add(word)
   for(let i=0;i<t.length-2;i++)v.add(t.slice(i,i+3))
 }
 return v
}
const samples=symptoms.flatMap(([,,data],label)=>data.split('|').map(s=>({label,x:features(s),n:words(s).length})))
function predict(text){
 const w=words(text), scores=new Map()
 // Abstain for common negations. The patient confirms all suggested tags.
 if(w.some(t=>/^(no|never|without|not|don|denies|illai|illa)$|இல்ல|கிடையா|வில்லை/.test(t)))return []
 for(let i=0; i<w.length;i++){
   for(let n=1; n<=3 && n+i<=w.length;n++){
     const x=features(w.slice(i,i+n).join(' '))
     let best=-1,score=0
     for(const item of samples){
       if(item.n!==n)continue
       let dot=0
       for(const k of item.x)if(x.has(k))dot++
       const sim=dot/Math.sqrt(item.x.size*x.size)
       if(sim>score){score=sim;best=item.label}
     }
     if(score>=.65)scores.set(best,Math.max(score,scores.get(best)||0))
   }
 }
 return [...scores.keys()].sort((a,b)=>scores.get(b)-scores.get(a))
}
if(typeof module==='object')module.exports={predict,symptoms}
