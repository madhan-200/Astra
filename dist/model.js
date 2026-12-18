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

// Keep matching separate from the words that change a symptom's meaning.
function matches(tokens){
 const scores=new Map()
 for(let i=0;i<tokens.length;i++){
  for(let n=1;n<=3 && i+n<=tokens.length;n++){
   const x=features(tokens.slice(i,i+n).join(' '))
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
 return scores
}

const contrast=/^(but|however|yet|except|although|ஆனால்|ஆனா|ஆனாலும்|aana|ana|aanal|anal|aanaa|aanaal)$/
const negativeBefore=/^(no|not|never|without|denies|deny|denied|neither|nor)$/
const negativeAfter=/^(illai|illa|ilai|ila|ille|ile|illae|illainga|illama|kidaiyathu|kedaiyathu|kedaiyadhu|absent|இல்லை|இல்ல|கிடையாது|கிடையா|இல்லாமல்|இல்லைங்க)$/
const positiveAfter=/^(irukku|iruku|irukuthu|irukkunga|irukunga|இருக்கு|இருக்கிறது|உண்டு|உள்ளது|உள்ளன|present)$/
const unsure=/^(maybe|possibly|perhaps|unsure|uncertain|might|தெரியவில்லை|தெரியல|இருக்கலாம்|irukalam|irukkalam)$/
const positiveBefore=/^(have|having|feel|feeling|am|got|experiencing)$/

function analyze(text){
 const input=text.normalize('NFC').toLowerCase()
  .replace(/\b(?:don|doesn|didn|isn|aren|wasn|weren|haven|hasn|hadn|can)['’]?t\b/g,' not ')
  .replace(/\bnot\s+(?:sure|certain)\b/g,' unsure ')
  .replace(/\bnot\s+only\b/g,' ')
  .replace(/\bnot\s+present\b/g,' absent ')
  .replace(/(ல|ள|ன|ர)ி(ல்லை|ல்ல|ருக்கு|ருக்கிறது)(?=[^\p{L}\p{M}]|$)/gu,'$1் இ$2')
  .replace(/\b(kaichal|irumal|thalaivali|sali)um\b/g,'$1')
  .replace(/(இல்லை|இல்ல|கிடையாது)(?=[^\p{L}\p{M}]|$)/gu,' $1')
 const tokens=input.match(/[\p{L}\p{M}]+|[.,;!?\n।]/gu)||[]
 const evidence=new Map()
 let group=[],mode='present',afterJoin=false,comma=false
 // English negation normally precedes a list. Tamil and Tanglish markers
 // usually follow it. Keep the list open until its polarity is known.
 function flush(suffix){
  let polarity=mode
  if(suffix)polarity=mode==='present'?suffix:'uncertain'
  for(const [id,score] of matches(group)){
   const prev=evidence.get(id)
   evidence.set(id,{
    kind:prev && prev.kind!==polarity?'uncertain':polarity,
    score:Math.max(prev?.score||0,score)
   })
  }
  group=[];mode='present';afterJoin=false;comma=false
 }
 for(let i=0;i<tokens.length;i++){
  const token=tokens[i],next=tokens[i+1]
  if(token==='with' && mode==='negated' && matches(group).size){flush();continue}
  if(contrast.test(token)||/^[.;!।\n]$/.test(token)){flush();continue}
  if(token==='?'){flush('uncertain');continue}
  if(token===','){comma=true;afterJoin=true;continue}
  if(negativeBefore.test(token)){
   const doubled=mode!=='present'&&!matches(group).size
   flush();mode=doubled?'uncertain':'negated';continue
  }
  if(unsure.test(token)){
   if(matches(group).size)flush('uncertain')
   else mode='uncertain'
   continue
  }
  if(negativeAfter.test(token)||/வில்லை$/.test(token)){
   if(/வில்லை$/.test(token))group.push(token.replace(/வில்லை$/,''))
   flush('negated');continue
  }
  if(positiveAfter.test(token)){
   flush(mode==='present'?undefined:'uncertain');continue
  }
  // "No fever and I have a cough" starts a fresh assertion.
  if(afterJoin && (positiveBefore.test(token)||token==='i'||token==='my'||token==='எனக்கு'||token==='enaku'))flush()
  // Keep "no fever, cough or cold" together, but split "no fever, cough irukku".
  if(comma && (mode==='present'||positiveAfter.test(next)||negativeAfter.test(next)))flush()
  if(token==='and'||token==='or'||token==='மற்றும்'||token==='அல்லது'){afterJoin=true;continue}
  group.push(token)
 }
 flush()
 const out={present:[],negated:[],uncertain:[]}
 for(const [id,{kind}] of [...evidence].sort((a,b)=>b[1].score-a[1].score))out[kind].push(id)
 return out
}
function predict(text){return analyze(text).present}
if(typeof module==='object')module.exports={predict,analyze,symptoms}
